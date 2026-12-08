"""Aviandra 1.27.183 · Home volgens akkoordbeelden 01 en 02.

Chromium-proef met lokale server; externe hosts geblokkeerd (geen kaarttegels of CDN).
Controleert opbouw en volgorde, het gouden fotokader met beide acties (ook op een andere dagfoto),
de vier bestemmingen van Meer ontdekken, Weer & gouden uur (uitklappen, geweigerde locatie,
weer onbeschikbaar), maximaal twee recente registraties, Media, de uitklapbare maandgrafiek,
de hotspotlijst met jaarkeuze en kaartroutes, water en riet met pauzeren, en de vier breedtes
in licht en donker (geen horizontale overloop, touchdoelen >= 44 px).
Bewijst niets over een fysiek toestel.
"""
import functools
import http.server
import socketserver
import sys
import threading
from datetime import date, datetime
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tests' / 'screenshots'
OUT.mkdir(parents=True, exist_ok=True)
YEAR = date.today().year
VISDIEF_DAY = datetime(2027, 3, 16, 10, 0)   # dagfoto Visdief (sp165), zoals akkoordbeeld 01
STEENUIL_DAY = datetime(2027, 3, 17, 10, 0)  # volgende dagfoto (Steenuil, sp014)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def row(i, species_id, name, day, place, lat, lon, method='seen'):
    return {"id": f"h183-{i}", "speciesId": species_id, "speciesName": name, "locationName": place,
            "lat": lat, "lon": lon, "date": day, "time": "10:00", "observationMethod": method,
            "count": 1, "photoIds": [], "certainty": "certain"}


ROWS = [
    row(1, 'sp104', 'Aalscholver', f'{YEAR}-12-06', 'Biesbosch', 51.76, 4.80),
    row(2, 'sp075', 'IJsvogel', f'{YEAR}-12-02', 'Plek 1', 51.92, 4.47),
    row(3, 'sp045', 'Merel', f'{YEAR}-11-20', 'Plek 1', 51.92, 4.47, 'heard'),
]
WEATHER = dict(temperature_2m=6, apparent_temperature=4, weather_code=3, wind_speed_10m=2.3,
               relative_humidity_2m=88, is_day=1)
ORDER = ['app-header', 'slideshow', 'home-identify', 'homeMoreFeatures', 'home-phototip', 'home-weather', 'recentSection',
         'stat-photos', 'monthlySection', 'hotspotsSection']


def ready(page):
    page.locator('#birdspotSplash').wait_for(state='detached', timeout=30000)


def seed(page, rows):
    page.evaluate("r => localStorage.setItem('birdspot-sightings', JSON.stringify({schemaVersion:2,sightings:r}))", rows)
    page.reload(wait_until='domcontentloaded')
    ready(page)


def context(browser, url, *, width=390, height=844, scheme='light', geo=True, weather=True, when=None):
    kwargs = dict(viewport={'width': width, 'height': height}, is_mobile=True, has_touch=True,
                  service_workers='block', color_scheme=scheme, reduced_motion='reduce')
    if geo:
        kwargs.update(geolocation={'latitude': 51.92, 'longitude': 4.47}, permissions=['geolocation'])
    ctx = browser.new_context(**kwargs)
    # Playwright kiest de laatst geregistreerde route eerst: eerst alles afschermen, dan het weer nabootsen.
    ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
    if weather:
        ctx.route('https://api.open-meteo.com/**', lambda r: r.fulfill(json={'current': WEATHER}))
    else:
        ctx.route('https://api.open-meteo.com/**', lambda r: r.fulfill(status=503, body='down'))
    ctx.add_init_script("localStorage.setItem('aviandra-location-requested','1')")
    page = ctx.new_page()
    if when:
        page.clock.set_system_time(when)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url, wait_until='domcontentloaded')
    ready(page)
    return ctx, page, errors


def home(page):
    nav = page.locator('#app-nav [data-route="home"]')
    if nav.is_visible():
        nav.click()
    else:  # Filmstudio verbergt de ondernavigatie; de normale terugweg is Terug.
        page.go_back()
    expect(page.locator('#screen-home')).to_be_visible()


def check_structure_and_photo(browser, url):
    ctx, page, errors = context(browser, url, when=VISDIEF_DAY)
    seed(page, ROWS)
    screen = page.locator('#screen-home')
    order = screen.evaluate("""(el, ids) => ids.map(id => el.querySelector('#' + id) || el.querySelector('.' + id))
      .map(node => node ? node.getBoundingClientRect().top + node.closest('#main-view').scrollTop : null)""", ORDER)
    assert None not in order and order == sorted(order), ('volgorde', order)
    assert screen.evaluate("el => el.querySelector('.home-identify').nextElementSibling.id") == 'homeMoreFeatures'
    assert screen.locator('#statsRow, .home-core-actions, .stat-tile').count() == 0, 'oude snelvakken staan nog op Home'
    # Eén gouden kader rond foto en acties.
    card = screen.locator('#slideshow')
    assert card.evaluate("el => getComputedStyle(el).borderTopStyle === 'solid' && parseFloat(getComputedStyle(el).borderTopWidth) >= 1")
    expect(card.locator('#featuredBirdName')).to_have_text('Visdief')
    expect(card.locator('#featuredBirdLatin')).to_have_text('Sterna hirundo')
    species_btn = card.locator('[data-featured-species]')
    notes = card.locator('details.field-featured-notes')
    assert species_btn.bounding_box()['x'] < notes.bounding_box()['x'], 'Bekijk soortkaart staat links'
    assert abs(species_btn.bounding_box()['y'] - notes.bounding_box()['y']) < 4
    box, frame = notes.bounding_box(), card.bounding_box()
    notes.locator('summary').click()
    expect(notes).to_have_attribute('open', '')
    expect(card.locator('#featuredBirdWhere')).to_contain_text('Herkenning')
    opened = notes.bounding_box()
    assert frame['x'] <= opened['x'] and opened['x'] + opened['width'] <= frame['x'] + frame['width'] + 1
    assert card.evaluate("(el) => el.contains(el.querySelector('.field-featured-notes__body'))")
    notes.locator('summary').click()
    page.screenshot(path=str(OUT / 'home183_visdief_390.png'))
    expect(species_btn).to_have_attribute('data-featured-species', 'sp165')
    species_btn.click()
    expect(page.get_by_role('dialog', name='Visdief', exact=True)).to_be_visible()
    assert not errors, errors
    ctx.close()
    # Een andere dagfoto: alle acties volgen de afgebeelde soort.
    ctx, page, errors = context(browser, url, when=STEENUIL_DAY)
    card = page.locator('#slideshow')
    expect(card.locator('#featuredBirdName')).to_have_text('Steenuil')
    expect(card.locator('[data-featured-species]')).to_have_attribute('data-featured-species', 'sp014')
    card.locator('details.field-featured-notes summary').click()
    expect(card.locator('#featuredBirdPresence')).to_contain_text('In Nederland')
    card.locator('#featuredBirdZoom').click()
    expect(page.locator('.photo-viewer, [role="dialog"]').first).to_be_visible()
    page.keyboard.press('Escape')
    card.locator('[data-featured-species]').click()
    expect(page.get_by_role('dialog', name='Steenuil', exact=True)).to_be_visible()
    assert not errors, errors
    ctx.close()
    print('HOME183-01 PASS · opbouw, volgorde, gouden fotokader, Veldkenmerken binnen het kader, dynamisch per dagfoto', flush=True)


def check_more_and_lists(browser, url):
    ctx, page, errors = context(browser, url)
    for route in ('journal', 'insights', 'film', 'map'):
        more = page.locator('#homeMoreFeatures')
        if not more.evaluate('el => el.open'):
            more.locator('summary').click()
        more.locator(f'[data-signature-route="{route}"]').click()
        expect(page.locator(f'#screen-{route}')).to_be_visible()
        home(page)
    # Recente registraties: 0, 1 en meer dan twee.
    expect(page.locator('#recentList .empty-state')).to_be_visible()
    seed(page, ROWS[:1])
    expect(page.locator('#recentList .recent-item')).to_have_count(1)
    seed(page, ROWS)
    expect(page.locator('#recentList .recent-item')).to_have_count(2)
    expect(page.locator('#recentList .recent-item').first).to_contain_text('Aalscholver')
    page.locator('#recentList .recent-item').first.click()
    sheet = page.locator('#detailSightingSheet')
    expect(sheet).to_be_visible()
    expect(sheet).to_contain_text('Aalscholver')  # het juiste record
    page.keyboard.press('Escape')
    expect(sheet).to_be_hidden()
    home(page)
    page.locator('#allSightingsBtn').click()
    expect(page.locator('#screen-sightings')).to_be_visible()
    home(page)
    # Media zonder losse 0.
    expect(page.locator('#stat-photos .stat-tile__value')).to_be_hidden()
    # Maandgrafiek: dicht, daarna open met maandknoppen.
    toggle = page.locator('#homeMonthlyToggle')
    expect(toggle).to_have_attribute('aria-expanded', 'false')
    expect(page.locator('#homeMonthlyPanel')).to_be_hidden()
    toggle.click()
    expect(page.locator('#homeMonthlyPanel .monthly-chart')).to_be_visible()
    assert page.locator('#homeMonthlyPanel [data-home-month]').count() >= 1
    # Hotspots: jaarkeuze, compacte lijst, doorklik en volledige kaart.
    section = page.locator('#hotspotsSection')
    expect(section.locator('#hotspotYear')).to_have_value(str(YEAR))
    places = section.locator('.hotspot-place')
    assert 1 <= places.count() <= 3
    expect(places).to_have_text(['Plek 1', 'Biesbosch'])  # bestaande ranking: bezoekdagen
    assert section.locator('#homeHotspotMap').count() == 0
    places.first.click()
    expect(page.locator('#screen-map')).to_be_visible()
    page.go_back()  # Terug herstelt de Home-stand
    expect(page.locator('#screen-home')).to_be_visible()
    expect(page.locator('#homeMonthlyToggle')).to_have_attribute('aria-expanded', 'true')
    page.locator('#hotspotsSection').get_by_role('button', name='Bekijk volledige kaart').click()
    expect(page.locator('#screen-map')).to_be_visible()
    home(page)
    section.locator('#hotspotYear').select_option(str(YEAR - 1)) if section.locator(f'#hotspotYear option[value="{YEAR - 1}"]').count() else None
    # Water en riet blijven achter de onderste panelen; pauzeren en hervatten.
    wetland = page.locator('#ambientWetland')
    assert wetland.evaluate("el => el.contains(document.querySelector('#monthlySection')) && el.contains(document.querySelector('#hotspotsSection'))")
    pause = page.locator('#ambientWetlandToggle')
    before = pause.get_attribute('aria-pressed')
    pause.click()
    assert pause.get_attribute('aria-pressed') != before
    pause.click()
    assert pause.get_attribute('aria-pressed') == before
    assert not errors, errors
    ctx.close()
    print('HOME183-02 PASS · Meer ontdekken (4 routes), 0/1/>2 registraties, Media, maandgrafiek, hotspots en kaart, water en riet', flush=True)


def check_weather(browser, url):
    ctx, page, errors = context(browser, url)
    toggle = page.locator('#homeWeatherToggle')
    expect(toggle).to_have_attribute('aria-expanded', 'false')
    expect(page.locator('#homeWeatherPanel')).to_be_hidden()
    toggle.locator('.home-disclosure__label').click()
    expect(page.locator('#weatherSection .weather-temp')).to_have_text('6 °C')
    expect(page.locator('#sunSection .sun-card, #sunSection .dash-section__error').first).to_be_visible()
    expect(page.locator('.home-weather__pick')).to_be_hidden()
    ctx.close()
    # Geweigerde locatie: plekkeuze in de kop, eerlijke reden in de kaart.
    ctx, page, errors = context(browser, url, geo=False)
    pick = page.locator('.home-weather__pick')
    expect(pick).to_be_visible()
    assert page.locator('[data-location-action="pick"]').count() == 1
    title, chip = page.locator('#homeWeatherToggle .home-disclosure__label').bounding_box(), pick.bounding_box()
    assert title['x'] + title['width'] <= chip['x'] + 1 or title['y'] + title['height'] <= chip['y'] + 1, 'titel en plekkeuze overlappen'
    # Bredere letters (ander toestel-/CI-lettertype): de plekkeuze schuift gemeten onder de titel.
    label = page.locator('#homeWeatherToggle .home-disclosure__label')
    widest = """
      () => {
        const title = document.querySelector('#homeWeatherToggle .home-disclosure__label').getBoundingClientRect();
        const pick = document.querySelector('.home-weather__pick').getBoundingClientRect();
        return { stacked: title.bottom <= pick.top + 1,
          overlap: title.left < pick.right && title.right > pick.left && title.top < pick.bottom && title.bottom > pick.top };
      }
    """
    initial = page.evaluate(widest)
    label.evaluate("el => { el.style.fontSize = '1.8rem'; el.style.letterSpacing = '.08em'; }")
    assert page.evaluate(widest) == {'stacked': True, 'overlap': False}
    label.evaluate("el => { el.style.fontSize = ''; el.style.letterSpacing = ''; }")
    assert page.evaluate(widest) == initial
    page.locator('#homeWeatherToggle .home-disclosure__label').click()
    expect(page.locator('#weatherSection .weather-nolocation')).to_be_visible()
    page.screenshot(path=str(OUT / 'home183_geen_locatie_390.png'))
    pick.click()
    expect(page.get_by_role('dialog', name='Kies een plek voor weer en zon')).to_be_visible()
    page.keyboard.press('Escape')
    assert not errors, errors
    ctx.close()
    # Weergegevens onbeschikbaar.
    ctx, page, errors = context(browser, url, weather=False)
    page.locator('#homeWeatherToggle .home-disclosure__label').click()
    expect(page.locator('#weatherSection')).to_contain_text('Weer niet beschikbaar')
    assert not errors, errors
    ctx.close()
    print('HOME183-03 PASS · Weer & gouden uur dicht/open, geweigerde locatie met Kies zelf een plek, weer onbeschikbaar', flush=True)


def check_widths(browser, url):
    for scheme in ('light', 'dark'):
        for width in (320, 360, 390, 430):
            height = 568 if width == 320 else 844
            ctx, page, errors = context(browser, url, width=width, height=height, scheme=scheme, when=VISDIEF_DAY)
            seed(page, ROWS)
            page.locator('#homeWeatherToggle .home-disclosure__label').click()
            page.locator('#homeMonthlyToggle').click()
            report = page.evaluate("""() => {
              const screen = document.querySelector('#screen-home');
              const overflow = screen.scrollWidth > screen.clientWidth + 1;
              const small = [...screen.querySelectorAll('button, summary, select, a')]
                .filter(el => el.offsetParent && !el.closest('.chart-month-actions, .chart-counts, .photo-info, .featured-photo-info'))
                .map(el => [el, el.getBoundingClientRect()])
                .filter(([, r]) => r.width && (r.height < 43.5 || r.width < 43.5))
                .map(([el, r]) => (el.id || el.className || el.textContent.trim()).slice(0, 40) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
              const nav = document.querySelector('#app-nav').getBoundingClientRect().top;
              const main = document.querySelector('#main-view');
              main.scrollTop = main.scrollHeight;
              const lastBottom = document.querySelector('#hotspotsSection .hotspot-open').getBoundingClientRect().bottom;
              return { overflow, small, clearOfNav: lastBottom <= nav + 1 };
            }""")
            assert not report['overflow'], (scheme, width, 'horizontale overloop')
            assert not report['small'], (scheme, width, report['small'])
            assert report['clearOfNav'], (scheme, width, 'laatste actie onder de ondernavigatie')
            if width in (390,):
                page.evaluate("document.querySelector('#main-view').scrollTop = 0")
                page.screenshot(path=str(OUT / f'home183_{scheme}_{width}.png'))
            assert not errors, errors
            ctx.close()
    print('HOME183-04 PASS · 320/360/390/430 px in licht en donker: geen overloop, touchdoelen >= 44 px, vrij van de ondernavigatie', flush=True)


def main():
    with Server(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))) as srv:
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{srv.server_address[1]}/'
        with sync_playwright() as pw:
            browser = pw.chromium.launch(headless=True)
            check_structure_and_photo(browser, url)
            check_more_and_lists(browser, url)
            check_weather(browser, url)
            check_widths(browser, url)
            browser.close()
    print('HOME183 PASS: Home volgens akkoordbeelden 01 en 02', flush=True)


if __name__ == '__main__':
    sys.exit(main())
