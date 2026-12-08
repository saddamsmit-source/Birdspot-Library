#!/usr/bin/env python3
"""GPS-01 (26-11-2026): Home gebruikt live GPS voor weer en zon; nooit een standaardstad.

Eigenaarmelding Samsung-preview 1.27.34: onder Weercondities stond "Amsterdam (standaardlocatie)".
Oorzaak in 3a03c84/3644487: getLocation() viel bij ELKE fout (ook time-out van 5 s bij verleende toestemming)
terug op Amsterdam en noemde dat "geen locatietoestemming"; zon en weer vroegen elk apart een positie op.

Lokale Chromium. Playwright-geolocatie = echte browser-API met een vaste testpositie; time-out en
'geen signaal' zijn SIMULATIE via een stub op getCurrentPosition. Geen fysieke GPS: Samsung NOT TESTED.
G1  toestemming + GPS: weer en zon voor de GPS-positie, één locatieaanvraag, geen hoge nauwkeurigheid/watch
G2  toestemming geweigerd: geen weer voor een verzonnen stad, wel handmatige keuze, zon wacht
G3  [simulatie] time-out zonder eerdere positie: 'niet te bepalen', geen weerverzoek
G4  [simulatie] time-out met laatst bekende positie (< 24 u): gebruikt, gemarkeerd 'niet actueel · GPS van hh:mm'
G5  laatst bekende positie ouder dan 24 u wordt niet gebruikt
G6  geweigerd met opgeslagen laatst bekende positie: positie vergeten
G7  zelf een plek kiezen (kaartkiezer met eigen teksten): weer en zon voor die plek, als 'zelf gekozen' benoemd
G8  GPS weer beschikbaar na handmatige plek: locatieknop op Kaart → actuele GPS gaat voor
G9  weer-cache: terug naar Home binnen 15 min = geen nieuw weerverzoek; hervatten na ≥ 10 min en verplaatst → nieuwe positie en weer
G10 weer-API offline: bestaande melding, zon blijft werken
G11 320/390/430 px: melding en knoppen zonder overloop, knoppen ≥ 44 px
G15 handmatige locatie blijft voor weer en zon beschikbaar als de opslag vol is
G16 bij uitval van de weerservice blijven de locatieknoppen werken en herstelt weer na GPS-retry
G17 locatieknop vraagt ook GPS op zonder kaartbibliotheek, met afzonderlijke kaartmelding
G18 locatieknop centreert de geladen kaart en toont een eigen locatiemarkering
G19 eerste start vraagt om toestemming; bij heropenen na wegklikken komt de vraag niet opnieuw
G20 kaartknoppen blijven rechtsonder, bereikbaar en vrij van Pin waarneming op smalle schermen
G13 kaart 'mijn locatie' zonder toestemming: melding in plaats van stil falen
G14 offline: elke vanuit src/app.js geïmporteerde module (statisch en dynamisch) staat in de app-shell van sw.js
G12 privacy: nergens coördinaten in weer/zon; weerverzoek met afgeronde coördinaten; opslag afgerond op 2 decimalen
Tegenproef: G1 faalt op 3644487 (zonkaart toont coördinaten) en G2 faalt (toont Amsterdam).
"""
import json
import pathlib
import re
import threading
import time

from playwright.sync_api import expect, sync_playwright

from test_cinematic_wetland import Server, Quiet
from test_feature_reconciliation import boot, open_species
from test_explorer_species_cluster import LEAFLET_STUB

RESULTS = []
WEATHER = 'https://api.open-meteo.com/v1/forecast?*'
PAYLOAD = {'current': {'temperature_2m': 6.2, 'apparent_temperature': 3.9, 'weather_code': 2, 'wind_speed_10m': 4,
                       'wind_direction_10m': 220, 'relative_humidity_2m': 85, 'is_day': 1}}
GPS = {'latitude': 51.9237, 'longitude': 4.4703}  # fictieve testpositie (Rotterdam)
SUN = """window.SunCalc = { getTimes: d => { const t = h => { const x = new Date(d); x.setHours(h, 0, 0, 0); return x; };
  return { sunrise: t(8), sunset: t(17), goldenHourEnd: t(9), goldenHour: t(16) }; } };"""
GEO = """(() => {
  const G = window.__geo = { mode: 'real', calls: [], watch: 0 };
  const geo = navigator.geolocation, real = geo.getCurrentPosition.bind(geo), realWatch = geo.watchPosition.bind(geo);
  geo.getCurrentPosition = (ok, fail, opts) => {
    G.calls.push(opts || null);
    if (G.mode === 'timeout') return setTimeout(() => fail({ code: 3, message: 'Timeout' }), 50);
    if (G.mode === 'unavailable') return setTimeout(() => fail({ code: 2, message: 'Unavailable' }), 50);
    return real(ok, fail, opts);
  };
  geo.watchPosition = (...a) => { G.watch++; return realWatch(...a); };
})();"""
COORD = re.compile(r'\d{1,2}[.,]\d{2,}\s*°')


def check(code, name, ok, detail=''):
    RESULTS.append((code, bool(ok)))
    print(f"{code} {name} {'PASS' if ok else 'FAIL'}{' — ' + str(detail) if detail != '' else ''}", flush=True)


def home(browser, url, *, geo=None, mode='real', storage=None, width=390, places=None):
    ctx = browser.new_context(viewport={'width': width, 'height': 844}, is_mobile=True, has_touch=True,
                              reduced_motion='reduce', service_workers='block', timezone_id='Europe/Amsterdam',
                              geolocation=geo, permissions=['geolocation'] if geo else [])
    ctx.add_init_script(SUN)
    ctx.add_init_script(LEAFLET_STUB)
    ctx.add_init_script(GEO)
    ctx.add_init_script(f"window.__geo.mode = {json.dumps(mode)};")
    for key, value in (storage or {}).items():
        ctx.add_init_script(f"if (!sessionStorage.getItem('seeded-{key}')) {{ localStorage.setItem({json.dumps(key)}, {json.dumps(json.dumps(value))}); sessionStorage.setItem('seeded-{key}', '1'); }}")
    if places:
        ctx.add_init_script("localStorage.setItem('birdspot-places', JSON.stringify({schemaVersion: 1, places: " + json.dumps(places) + "}));")
    page = ctx.new_page()
    page.weather_requests = []
    page.errors = []
    page.on('pageerror', lambda e: page.errors.append(str(e)))

    def handle(route):
        page.weather_requests.append(route.request.url)
        if getattr(page, 'weather_down', False):
            return route.abort()
        return route.fulfill(status=200, json=PAYLOAD)
    page.route(WEATHER, handle)
    boot(page, url)
    settle(page)
    return ctx, page


def open_weather(page):
    """1.27.183 (akkoordbeeld 02): Weer & gouden uur is standaard ingeklapt; de locatiekeuze staat in de kop."""
    page.locator('#weatherSection').wait_for(state='attached', timeout=25000)
    toggle = page.locator('#homeWeatherToggle')
    if toggle.count() and toggle.get_attribute('aria-expanded') != 'true':  # oudere versies (tegenproef) hebben geen inklapknop
        toggle.locator('.home-disclosure__label').click()


def settle(page):
    open_weather(page)
    page.locator('#weatherSection').scroll_into_view_if_needed()
    page.wait_for_function("""() => document.querySelector('#weatherSection .weather-card, #weatherSection .dash-section__error')
      && document.querySelector('#sunSection .sun-card, #sunSection .dash-section__error')""", timeout=25000)


def info(page):
    return page.evaluate("""() => { const w = document.querySelector('#weatherSection'), s = document.querySelector('#sunSection');
      const btn = [...document.querySelectorAll('.home-weather [data-location-action]')].filter(b => !b.hidden && b.getClientRects().length).map(b => ({ a: b.dataset.locationAction, h: b.getBoundingClientRect().height,
        w: b.getBoundingClientRect().width, r: b.getBoundingClientRect().right }));
      const card = w.querySelector('.weather-card');
      return { weather: w.innerText, sun: s.innerText, place: w.querySelector('.weather-place')?.innerText || null,
        kind: w.querySelector('.weather-place')?.dataset.locationKind || null,
        reason: w.querySelector('[data-location-reason]')?.dataset.locationReason || null,
        sunPlace: s.querySelector('.sun-location')?.innerText || null, sunKind: s.querySelector('.sun-location')?.dataset.locationKind || null,
        sunNote: s.querySelector('.sun-nolocation')?.innerText || null, error: w.querySelector('.dash-section__error')?.innerText || null,
        buttons: btn, overflow: card ? Math.max(0, ...[...card.querySelectorAll('*')].map(e => e.getBoundingClientRect().right)) - card.getBoundingClientRect().right : 0,
        geoCalls: window.__geo.calls, watch: window.__geo.watch,
        last: localStorage.getItem('birdspot-last-location'), manual: localStorage.getItem('birdspot-weather-location') }; }""")


def latlon(url):
    m = re.search(r'latitude=([-\d.]+)&longitude=([-\d.]+)', url)
    return (float(m.group(1)), float(m.group(2))) if m else None


def no_amsterdam(i):
    return 'Amsterdam' not in (i['weather'] + i['sun'])


def shell_coverage():
    """Statische module-graaf vanaf src/app.js; elke lokale import moet in de precachelijst van sw.js staan,
    anders start de app offline niet (GPS-01-regressie: nieuwe src/services/location.js ontbrak)."""
    root = pathlib.Path(__file__).resolve().parents[1]
    shell = set(re.findall(r"'((?:src|data)/[^']+\.js)'", (root / 'sw.js').read_text(encoding='utf-8')))
    static = re.compile(r"""^\s*(?:import|export)\s[^;]*?from\s*['"](\.{1,2}/[^'"]+)['"]|^\s*import\s*['"](\.{1,2}/[^'"]+)['"]""", re.M)
    dynamic = re.compile(r"""import\(\s*['"](\.{1,2}/[^'"]+)['"]\s*\)""")
    seen, stack, missing = set(), ['src/app.js'], []
    while stack:
        rel = stack.pop()
        if rel in seen:
            continue
        seen.add(rel)
        text = (root / rel).read_text(encoding='utf-8')
        specs = [m.group(1) or m.group(2) for m in static.finditer(text)] + [m.group(1) for m in dynamic.finditer(text)]
        for spec in specs:
            target = (root / rel).parent.joinpath(spec).resolve().relative_to(root).as_posix()
            if target not in shell:
                missing.append(f'{target} (uit {rel})')
            stack.append(target)
    return len(seen), sorted(set(missing))


def choose_manual_location(page):
    page.locator('[data-location-action="pick"]').click()
    dialog = page.get_by_role('dialog', name='Kies een plek voor weer en zon')
    dialog.locator('#pinLat').fill('52.15612')
    dialog.locator('#pinLon').fill('5.38763')
    dialog.locator('#pinConfirm').click()
    expect(dialog).to_have_count(0)
    settle(page)


def locate_from_map(page):
    page.locator('.nav-item[data-route="map"]').click()
    page.locator('#mapLocateBtn').click()
    expect(page.locator('.toast.show:not(.app-update)')).to_contain_text('Locatie gevonden')
    page.locator('.nav-item[data-route="home"]').click()
    settle(page)


def check_startup_permission(browser, url):
    context = browser.new_context(reduced_motion='reduce', service_workers='block')
    context.add_init_script(SUN)
    context.add_init_script("""(() => {
        const original = navigator.permissions.query.bind(navigator.permissions);
        navigator.permissions.query = options => options.name === 'geolocation'
          ? Promise.resolve({state: 'prompt'}) : original(options);
        navigator.geolocation.getCurrentPosition = (_, denied) => {
            const key = 'native-location-calls';
            sessionStorage.setItem(key, Number(sessionStorage.getItem(key) || '0') + 1);
            sessionStorage.setItem('location-during-intro', Boolean(document.querySelector('#birdspotSplash:not([hidden])')));
            denied({code: 1});
        };
    })();""")
    try:
        page = context.new_page()
        boot(page, url)
        settle(page)
        first = page.evaluate("sessionStorage.getItem('native-location-calls')")
        during_intro = page.evaluate("sessionStorage.getItem('location-during-intro')")
        page.reload(wait_until='domcontentloaded')
        settle(page)
        again = page.evaluate("sessionStorage.getItem('native-location-calls')")
        reason = page.locator('[data-location-reason]').get_attribute('data-location-reason')
        check('G19', 'een native vraag na de intro; bij heropenen na wegklikken geen herhaling',
              first == again == '1' and during_intro == 'false' and reason == 'permission',
              (first, again, during_intro, reason))
    finally:
        context.close()


def check_manual_location_recovery(browser, url):
    context, page = home(browser, url)
    try:
        page.evaluate("""() => {
            const save = Storage.prototype.setItem;
            Storage.prototype.setItem = function (key, value) {
                if (key === 'birdspot-weather-location') {
                    throw new DOMException('Quota exceeded', 'QuotaExceededError');
                }
                return save.call(this, key, value);
            };
        }""")
        choose_manual_location(page)
        current = info(page)
        check(
            'G15', 'handmatige plek werkt in de sessie bij volle opslag',
            current['kind'] == current['sunKind'] == 'manual'
            and 'alleen deze sessie' in (current['place'] or '')
            and 'alleen deze sessie' in (current['sunPlace'] or '')
            and current['manual'] is None
            and bool(page.weather_requests) and latlon(page.weather_requests[-1]) == (52.16, 5.39),
            (current['place'], current['sunPlace'], current['manual']),
        )
    finally:
        context.close()

    context, page = home(browser, url)
    try:
        page.weather_down = True
        choose_manual_location(page)
        failure = info(page)
        controls = [button['a'] for button in failure['buttons']]
        usable = (
            failure['error'] == 'Weer niet beschikbaar'
            and failure['sunKind'] == 'manual'
            and controls == ['pick']
        )
        if usable:
            page.locator('[data-location-action="pick"]').click()
            dialog = page.get_by_role('dialog', name='Kies een plek voor weer en zon')
            expect(dialog).to_be_visible()
            page.keyboard.press('Escape')
            expect(dialog).to_have_count(0)
            assert info(page)['manual'] == failure['manual']
            context.set_geolocation(GPS)
            context.grant_permissions(['geolocation'])
            page.weather_down = False
            locate_from_map(page)
            current = info(page)
            usable = (
                current['kind'] == current['sunKind'] == 'gps'
                and not current['buttons']
                and latlon(page.weather_requests[-1]) == (51.92, 4.47)
            )
        check('G16', 'locatiekeuze, annuleren en GPS-herstel na uitval van de weerservice',
              usable, (failure['error'], failure['sunKind'], controls))
    finally:
        context.close()


def check_map_location(browser, url):
    context = browser.new_context(geolocation=GPS, permissions=['geolocation'],
                                  service_workers='block', reduced_motion='reduce')
    context.add_init_script(GEO)
    context.route('https://cdnjs.cloudflare.com/ajax/libs/**', lambda route: route.abort())
    try:
        page = context.new_page()
        boot(page, url)
        page.locator('.nav-item[data-route="map"]').click()
        page.locator('.map-offline-notice').wait_for()
        calls_before = page.evaluate('window.__geo.calls.length')
        page.locator('#mapLocateBtn').click()
        toast = page.locator('.toast.show:not(.app-update)')
        expect(toast).to_contain_text('Locatie gevonden. De kaartlaag is nu niet beschikbaar.')
        check('G17', 'GPS werkt ook zonder kaartbibliotheek en meldt kaartuitval afzonderlijk',
              page.evaluate('window.__geo.calls.length') == calls_before + 1)
    finally:
        context.close()

    context, page = home(browser, url, geo=GPS)
    try:
        page.evaluate("""() => {
            const marker = window.L.marker;
            window.L.marker = (position, options) => {
                if (options.icon?.className === 'map-current-location') {
                    window.__gpsMapMarker = position;
                }
                return marker(position, options);
            };
        }""")
        page.locator('.nav-item[data-route="map"]').click()
        page.wait_for_function('window.__gpsMapMarker')
        position = [GPS['latitude'], GPS['longitude']]
        initial = page.evaluate('window.__birdspotMapTest.map.getCenter()')
        page.locator('#mapLocateBtn').click()
        expect(page.locator('.toast.show:not(.app-update)')).to_contain_text('Locatie gevonden op de kaart.')
        center = page.evaluate('window.__birdspotMapTest.map.getCenter()')
        check('G18', 'locatiemarkering automatisch, de locatieknop centreert de kaart',
              [initial['lat'], initial['lng']] != position and [center['lat'], center['lng']] == position
              and page.evaluate('window.__gpsMapMarker') == position)
        sizes = {}
        for width in (320, 360, 390, 430):
            page.set_viewport_size({'width': width, 'height': 667})
            sizes[width] = page.locator('#mapScreen').evaluate("""screen => {
              const rect = id => screen.querySelector('#' + id).getBoundingClientRect();
              const frame = screen.getBoundingClientRect();
              const location = rect('mapLocateBtn'), layer = rect('mapLayerBtn'), pin = rect('mapAddPinBtn');
              return {right: frame.right - location.right, bottom: frame.bottom - location.bottom,
                target: Math.min(location.width, location.height, layer.width, layer.height),
                overlap: [location, layer].some(b => b.left < pin.right && b.right > pin.left
                  && b.top < pin.bottom && b.bottom > pin.top)};
            }""")
        check('G20', 'kaart- en locatieknop binnen de hoek, zonder overlap en tikvlak ≥ 44 px',
              all(0 <= s['right'] <= 8 and 16 <= s['bottom'] <= 32 and s['target'] >= 44
                  and not s['overlap'] for s in sizes.values()), sizes)
    finally:
        context.close()


def check_gps_retry_after_startup(browser, url):
    with browser.new_context(geolocation=GPS, permissions=['geolocation'], service_workers='block',
                             reduced_motion='reduce') as context:
        context.add_init_script(LEAFLET_STUB)
        context.add_init_script("""(() => {
          let real = navigator.geolocation.getCurrentPosition.bind(navigator.geolocation);
          window.gpsCalls = 0;
          navigator.geolocation.getCurrentPosition = (ok, fail, options) => {
            if (window.gpsCalls++ === 0) window.failStartupGps = () => fail({code: 3});
            else real(ok, fail, options);
          };
        })();""")
        context.route(WEATHER, lambda route: route.fulfill(status=200, json=PAYLOAD))
        page = context.new_page()
        boot(page, url)
        page.wait_for_function("() => typeof window.failStartupGps === 'function'")
        page.locator('.nav-item[data-route="map"]').click()
        page.locator('#mapLocateBtn').click()
        expect(page.locator('#mapLocateBtn')).to_have_attribute('aria-busy', 'true')
        page.evaluate('window.failStartupGps()')
        expect(page.locator('.toast.show:not(.app-update)')).to_contain_text('Locatie gevonden op de kaart.')
        expect(page.locator('#mapLocationStatus')).to_be_hidden()
        check('G21', 'tik tijdens mislukte startmeting vraagt opnieuw GPS en toont de positie',
              page.evaluate('window.gpsCalls') == 2)


def open_photography(page, from_species=False):
    if from_species:
        page.locator('#sdTab-herkenning').click()
        page.locator('#sdPanel-herkenning [data-photography-entry]').click()
    else:
        page.locator('.home-phototip').click()
    expect(page.get_by_role('heading', name='Vogelfotografie')).to_be_visible()
    page.get_by_role('button', name='Camera-instellingen', exact=True).click()
    return page.get_by_role('region', name='Foto-instellingen')


def leave_photo_settings(page):
    back = page.locator('.photography__back')
    back.click()
    expect(page.get_by_role('button', name='Camera-instellingen', exact=True)).to_be_focused()
    back.click()


def check_photo_settings(browser, url):
    with browser.new_context(viewport={'width': 320, 'height': 740}, geolocation=GPS,
                             permissions=['geolocation'], service_workers='block',
                             reduced_motion='reduce') as context:
        requests = []
        def weather(route):
            requests.append(latlon(route.request.url))
            route.fulfill(status=200, json={'current': {**PAYLOAD['current'], 'weather_code': 0, 'cloud_cover': 10}})
        context.route(WEATHER, weather)
        page = context.new_page()
        boot(page, url)
        expect(page.locator('#homePhotoTip')).to_have_text('Let op detail in lichte veren.')
        summary = page.locator('#homePhotoTip').inner_text()
        panel = open_photography(page)
        expect(page.locator('[data-photography-tip]')).to_have_text(summary)
        expect(panel.locator('[data-photo-source]')).to_contain_text('Helder licht · automatisch')
        expect(panel.locator('[data-photo-shutter]')).to_have_text('1/800 s')
        leave_photo_settings(page)
        expect(page.locator('.home-phototip')).to_be_focused()
        open_species(page, 'IJsvogel', 'sp075')
        panel = open_photography(page, from_species=True)
        expect(panel.locator('[data-photo-shutter]')).to_have_text('1/1000 s')
        panel.get_by_role('button', name='Dichtbij', exact=True).click()
        expect(panel.locator('[data-photo-aperture]')).to_have_text('f/7,1–8')
        panel.get_by_role('button', name='In vlucht', exact=True).click()
        expect(panel.locator('[data-photo-shutter]')).to_have_text('1/3200 s')
        panel.get_by_role('button', name='Schemer', exact=True).click()
        expect(panel.locator('[data-photo-shutter]')).to_have_text('1/1600 s')
        expect(panel.locator('[data-photo-aperture]')).to_have_text('Grootste lensopening')
        expect(panel.locator('[data-photo-iso]')).to_have_text('Auto')
        leave_photo_settings(page)
        expect(page.locator('#sdTab-herkenning')).to_have_attribute('aria-selected', 'true')
        expect(page.locator('[data-photography-entry]')).to_be_focused()
        check('F1', 'Home en IJsvogel delen afgerond weer; beweging, afstand en licht wijzigen het advies',
              requests == [(51.92, 4.47)], requests)

    context, page = home(browser, url, geo=None, width=320)
    with context:
        panel = open_photography(page)
        expect(panel.locator('[data-photo-source]')).to_contain_text('Startadvies bij bewolking')
        panel.get_by_role('button', name='Schemer', exact=True).click()
        expect(panel.locator('[data-photo-shutter]')).to_have_text('1/400 s')
        check('F2', 'foto-instellingen zonder GPS of weerservice; tikvlakken van 44 px',
              not page.weather_requests and all(
                  box['height'] >= 44 and box['x'] + box['width'] <= 320
                  for box in (button.bounding_box() for button in panel.locator('button:visible').all())))

    with browser.new_context(viewport={'width': 320, 'height': 740}, geolocation=GPS,
                             permissions=['geolocation'], service_workers='block',
                             reduced_motion='reduce') as context:
        day = '2026-12-02T'
        forecast = {'current': {
            **PAYLOAD['current'], 'time': day + '12:15', 'weather_code': 0,
            'cloud_cover': 10, 'shortwave_radiation': 210,
        }, 'hourly': {
            'time': [day + hour for hour in ('11:00', '13:00', '15:00', '17:00')] + ['2026-12-03T08:00'],
            'weather_code': [0, 0, 3, 95, 1],
            'cloud_cover': [0, 10, 90, 100, 25],
            'is_day': [1, 1, 1, 0, 1],
            'shortwave_radiation': [150, 195, 40, 0, 100],
            'wind_speed_10m': [2, 9, 3, 9, 4],
        }}
        forecast_requests = []

        def weather_today(route):
            forecast_requests.append(route.request.url)
            route.fulfill(status=200, json=forecast)

        context.route(WEATHER, weather_today)
        page = context.new_page()
        boot(page, url)
        panel = open_photography(page)
        time = page.get_by_role('group', name='Tijd', exact=True)
        expect(time.get_by_role('button')).to_have_text(['Nu', '13:00', '15:00', '17:00'])
        expect(panel.locator('[data-photo-shutter]')).to_have_text('1/800 s')
        time.get_by_role('button', name='Verwachting 13:00').click()
        expect(panel.locator('[data-photo-shutter]')).to_have_text('1/1000 s')
        expect(panel.locator('[data-photo-tip]')).to_contain_text('Bij wind')
        time.get_by_role('button', name='Verwachting 15:00').click()
        expect(page.locator('[data-photo-period]')).to_have_text('Verwachting · 15:00')
        expect(panel.locator('[data-photo-aperture]')).to_have_text('Grootste lensopening')
        expect(panel.locator('[data-photo-shutter]')).to_have_text('1/400 s')
        panel.get_by_role('button', name='Helder', exact=True).click()
        expect(panel.locator('[data-photo-source]')).to_contain_text('zelf gekozen')
        expect(panel.locator('[data-photo-shutter]')).to_have_text('1/800 s')
        time.get_by_role('button', name='Verwachting 17:00').click()
        expect(panel.locator('[data-photo-shutter]')).to_have_text('—')
        expect(panel.locator('[data-photo-tip]')).to_contain_text('onweer')
        leave_photo_settings(page)
        open_species(page, 'IJsvogel', 'sp075')
        panel = open_photography(page, from_species=True)
        page.get_by_role('button', name='Verwachting 15:00').click()
        panel.get_by_role('button', name='In vlucht', exact=True).click()
        expect(panel.locator('[data-photo-shutter]')).to_have_text('1/1600 s')
        expect(panel.locator('[data-photo-iso]')).to_have_text('Auto')
        check('F3', 'vandaag per uur, wind, daglicht, handmatige keuze en soortprofiel',
              len(forecast_requests) == 1 and 'forecast_days=1' in forecast_requests[0])


def run():
    modules, missing = shell_coverage()
    check('G14', 'offline: alle vanuit src/app.js geïmporteerde modules staan in de app-shell van sw.js', modules > 40 and not missing,
          {'modules': modules, 'ontbreekt': missing})
    with Server(('127.0.0.1', 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_address[1]}/'
        with sync_playwright() as pw:
            b = pw.chromium.launch(headless=True)
            now_ms = int(time.time() * 1000)

            # G1 toestemming + GPS
            ctx, p = home(b, url, geo=GPS)
            i = info(p)
            req = latlon(p.weather_requests[0]) if p.weather_requests else None
            check('G1', 'GPS: weer en zon voor de GPS-positie, één gedeelde aanvraag, geen hoge nauwkeurigheid of watch',
                  i['kind'] == 'gps' and 'Je huidige omgeving' in (i['place'] or '') and i['sunKind'] == 'gps' and 'Je huidige omgeving' in (i['sunPlace'] or '')
                  and req == (51.92, 4.47) and len(p.weather_requests) == 1 and len(i['geoCalls']) == 1
                  and i['geoCalls'][0].get('enableHighAccuracy') is False and i['watch'] == 0 and no_amsterdam(i) and not i['buttons'],
                  {'place': i['place'], 'sun': i['sunPlace'], 'req': req, 'calls': i['geoCalls']})
            stored = json.loads(i['last'] or 'null')
            g12a = stored and stored['lat'] == 51.92 and stored['lon'] == 4.47 and not COORD.search(i['weather'] + i['sun']) \
                and not re.search(r'\d{1,2}[.,]\d{3,}', i['weather'] + i['sun'])
            # G9 cache + hervatten
            p.locator('.nav-item[data-route="species"]').click(); p.wait_for_timeout(400)
            p.locator('.nav-item[data-route="home"]').click(); settle(p)
            cached = len(p.weather_requests) == 1
            ctx.set_geolocation({'latitude': 52.0907, 'longitude': 5.1214})  # ± 35 km verplaatst
            p.evaluate("Date.now = (orig => () => orig() + 11 * 60 * 1000)(Date.now); document.dispatchEvent(new Event('visibilitychange'))")
            p.wait_for_function("() => window.__geo.calls.length >= 3", timeout=15000)
            settle(p); p.wait_for_timeout(500)
            moved = latlon(p.weather_requests[-1]) if p.weather_requests else None
            check('G9', 'weer-cache binnen 15 min; hervatten na ≥ 10 min en verplaatst → nieuwe positie en nieuw weer',
                  cached and moved == (52.09, 5.12) and len(p.weather_requests) == 2, {'requests': p.weather_requests, 'moved': moved})
            g12_errors = list(p.errors)
            ctx.close()

            # G2 geweigerd
            ctx, p = home(b, url, geo=None)
            i = info(p)
            check('G2', 'geweigerd: eerlijke reden, handmatige plek en zon wacht',
                  i['reason'] == 'denied' and 'geen toegang tot je locatie' in i['weather'] and not p.weather_requests and no_amsterdam(i)
                  and [x['a'] for x in i['buttons']] == ['pick'] and i['sunNote'] and 'locatie bekend' in i['sunNote'],
                  {'weather': i['weather'][:160], 'sun': i['sunNote'], 'requests': p.weather_requests})

            # G7 zelf een plek kiezen
            p.locator('[data-location-action="pick"]').click()
            dlg = p.get_by_role('dialog', name='Kies een plek voor weer en zon')
            expect(dlg).to_be_visible()
            expect(dlg.locator('#pinClear')).to_be_hidden()
            dlg.locator('#pinLat').fill('52.15612'); dlg.locator('#pinLon').fill('5.38763')
            dlg.locator('#pinConfirm').click()
            expect(dlg).to_have_count(0)
            settle(p); p.wait_for_timeout(300)
            i = info(p)
            manual = json.loads(i['manual'] or 'null')
            check('G7', 'zelf gekozen plek: weer en zon daarvoor, benoemd als zelf gekozen, opgeslagen afgerond',
                  i['kind'] == 'manual' and 'Zelf gekozen plek' in (i['place'] or '') and 'zelf gekozen, geen GPS' in (i['place'] or '')
                  and i['sunKind'] == 'manual' and latlon(p.weather_requests[-1]) == (52.16, 5.39) and manual and manual['lat'] == 52.16
                  and [x['a'] for x in i['buttons']] == ['pick'] and no_amsterdam(i), {'place': i['place'], 'manual': manual})

            # G8 GPS weer beschikbaar → gaat voor
            ctx.grant_permissions(['geolocation']); ctx.set_geolocation(GPS)
            locate_from_map(p)
            p.wait_for_function("() => document.querySelector('#weatherSection .weather-place')?.dataset.locationKind === 'gps'", timeout=15000)
            i = info(p)
            check('G8', 'GPS na handmatige plek: actuele GPS gaat weer voor',
                  'Je huidige omgeving' in (i['place'] or '') and latlon(p.weather_requests[-1]) == (51.92, 4.47)
                  and not i['buttons'] and any(call.get('maximumAge') == 0 for call in i['geoCalls']), i['place'])
            g12_errors += p.errors
            ctx.close()

            # G3 time-out zonder eerdere positie (simulatie)
            ctx, p = home(b, url, geo=GPS, mode='timeout')
            i = info(p)
            check('G3', '[simulatie] time-out zonder eerdere positie: "niet te bepalen", geen weerverzoek, geen stad',
                  i['reason'] == 'timeout' and 'niet te bepalen' in i['weather'] and not p.weather_requests and no_amsterdam(i), i['weather'][:120])
            ctx.close()

            # G4 time-out met laatst bekende positie (simulatie)
            ten = now_ms - 40 * 60 * 1000
            ctx, p = home(b, url, geo=GPS, mode='unavailable', storage={'birdspot-last-location': {'lat': 51.44, 'lon': 5.47, 'at': ten}})
            i = info(p)
            check('G4', '[simulatie] geen signaal met laatst bekende positie: gebruikt en gemarkeerd "niet actueel · GPS van hh:mm"',
                  i['kind'] == 'last' and 'Laatst bekende locatie' in (i['place'] or '') and re.search(r'niet actueel · GPS van \d\d:\d\d', i['place'] or '')
                  and latlon(p.weather_requests[0]) == (51.44, 5.47) and 'niet actueel' in (i['sunPlace'] or '') and [x['a'] for x in i['buttons']] == ['pick'],
                  (i['place'], i['sunPlace']))
            ctx.close()

            # G5 te oude laatst bekende positie
            ctx, p = home(b, url, geo=GPS, mode='timeout', storage={'birdspot-last-location': {'lat': 51.44, 'lon': 5.47, 'at': now_ms - 25 * 3600 * 1000}})
            i = info(p)
            check('G5', 'laatst bekende positie ouder dan 24 u niet gebruikt', i['reason'] == 'timeout' and not p.weather_requests, i['weather'][:80])
            ctx.close()

            # G6 geweigerd vergeet laatst bekende positie
            ctx, p = home(b, url, geo=None, storage={'birdspot-last-location': {'lat': 51.44, 'lon': 5.47, 'at': now_ms - 60000}})
            i = info(p)
            # G13 kaart: locatieknop zonder toestemming meldt het probleem
            p.locator('.nav-item[data-route="map"]').click()
            p.locator('#mapLocateBtn').wait_for(state='visible', timeout=15000)
            p.locator('#mapLocateBtn').click()
            status = p.locator('#mapLocationStatus')
            expect(status).to_be_visible(timeout=8000)
            check('G13', "kaart 'mijn locatie' zonder toestemming: zichtbare stappen om toegang te herstellen",
                  'Locatie is geblokkeerd' in status.inner_text(), status.inner_text())
            check('G6', 'geweigerd/ingetrokken: laatst bekende positie vergeten en niet gebruikt', i['reason'] == 'denied' and i['last'] is None and not p.weather_requests,
                  i['last'])
            ctx.close()

            # G10 weer-API offline
            ctx, p = home(b, url, geo=GPS)
            ctx.close()
            ctx2 = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block', geolocation=GPS, permissions=['geolocation'])
            ctx2.add_init_script(SUN); ctx2.add_init_script(GEO)
            p = ctx2.new_page(); p.route(WEATHER, lambda r: r.abort())
            boot(p, url); settle(p)
            i = info(p)
            check('G10', 'weer-API onbereikbaar: "Weer niet beschikbaar", zon blijft voor GPS-positie', i['error'] == 'Weer niet beschikbaar' and i['sunKind'] == 'gps',
                  (i['error'], i['sunPlace']))
            ctx2.close()

            # G11 breedtes
            sizes = {}
            for width in (320, 390, 430):
                ctx, p = home(b, url, geo=None, width=width)
                i = info(p)
                sizes[width] = (round(i['overflow'], 1), [round(x['h']) for x in i['buttons']], max([x['r'] for x in i['buttons']] or [0]) <= width)
                if width == 390:
                    p.locator('.home-weather').screenshot(path='tests/screenshots/gps01_geen_locatie_390.png')
                ctx.close()
            check('G11', '320/390/430 px: geen overloop, knoppen ≥ 44 px binnen beeld',
                  all(o <= 1 and all(h >= 44 for h in hs) and inside for o, hs, inside in sizes.values()), sizes)

            check('G12', 'privacy: geen coördinaten in weer/zon, weerverzoek en opslag afgerond, geen paginafouten', g12a and not g12_errors, g12_errors)
            check_manual_location_recovery(b, url)
            check_map_location(b, url)
            check_startup_permission(b, url)
            check_gps_retry_after_startup(b, url)
            check_photo_settings(b, url)
            b.close()
    failed = [c for c, ok in RESULTS if not ok]
    print(f"GPS-01: {len(RESULTS) - len(failed)}/{len(RESULTS)} PASS{' — FAIL ' + str(failed) if failed else ''}")
    raise SystemExit(1 if failed else 0)


if __name__ == '__main__':
    run()
