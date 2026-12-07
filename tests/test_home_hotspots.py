"""Birdspot Home hotspot regression: GPS pins have a geographic preview plus readable offline fallback.

1.27.183 (eigenaar 07-12-2026, akkoordbeeld 02): Home toont geen minikaart meer, maar een compacte lijst
(pin + plaatsnaam, max. drie) met één knop 'Bekijk volledige kaart'. Selectie, rangorde, jaarfilter en
favorieten zijn ongewijzigd; bezoekdagen en soorten staan in het toegankelijke label.

This Chromium test intentionally blocks external map/CDN requests. It checks Home never
returns the previous unlabelled SVG dot and always gives a useful place-card/map route.
It does NOT claim OpenStreetMap tiles or real-device GPS have been physically verified.
"""
import json
import threading
from datetime import date
from playwright.sync_api import sync_playwright, expect
from test_cinematic_wetland import Server, Quiet, OUT
from test_explorer_species_cluster import LEAFLET_STUB

YEAR = date.today().year
ROWS = [
    {"id":"home-hotspot-1","speciesId":"sp045","speciesName":"Merel","locationName":"Vijverpad",
     "lat":51.92440,"lon":4.47770,"placeId":"plaats-a","date":f"{YEAR}-11-16","time":"10:25",
     "observationMethod":"seen","count":1,"photoIds":[],"certainty":"certain"},
    {"id":"home-hotspot-2","speciesId":"sp029","speciesName":"Koolmees","locationName":"Vijverpad",
     "lat":51.92443,"lon":4.47774,"placeId":"plaats-a","date":f"{YEAR}-11-16","time":"10:26",
     "observationMethod":"heard","count":1,"photoIds":[],"certainty":"certain"},
    {"id":"home-hotspot-3","speciesId":"sp092","speciesName":"Kuifeend","locationName":"Overkant",
     "lat":51.92444,"lon":4.47771,"placeId":"plaats-b","date":f"{YEAR}-11-16","time":"10:27",
     "observationMethod":"seen","count":1,"photoIds":[],"certainty":"certain"},
]
ONE = [ROWS[0]]

def ready(page):
    page.locator('#birdspotSplash').wait_for(state="detached",timeout=25000)

def seed(page, data):
    page.evaluate("rows => localStorage.setItem('birdspot-sightings', JSON.stringify({schemaVersion:2,sightings:rows}))",data)
    page.reload(wait_until="domcontentloaded")
    ready(page)

def check_favorite_places(browser, url):
    rows = []
    for i, (name, year, days) in enumerate((
        ("Rietveld", YEAR, [1, 2, 3]), ("Bosrand", YEAR, [1, 1, 1]),
        ("Veen", YEAR, [1, 2]), ("Plas", YEAR, [1]), ("Duinen", YEAR - 1, [1]),
    )):
        rows.extend(dict(ONE[0], id=f"favoriet-{i}-{j}", placeId=None, locationName=name,
                         lat=52 + i * .05, lon=5 + i * .05, date=f"{year}-01-{day:02}")
                    for j, day in enumerate(days))

    ctx = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True,
                              reduced_motion="reduce", service_workers="allow")
    ctx.route('**/*', lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
    ctx.add_init_script(LEAFLET_STUB + """
        (() => {
          const originalMap = L.map, originalLayer = L.tileLayer, originalCircle = L.circleMarker;
          L.map = (el, options) => {
            if (el.id === 'homeHotspotMap') window.homeHotspotOptions = options;
            return originalMap(el, options);
          };
          L.tileLayer = url => Object.assign(originalLayer(url), {
            on(event, handler) { if (event === 'load') queueMicrotask(handler); return this; }
          });
          L.circleMarker = (coords, options) => {
            const marker = originalCircle(coords, options);
            const originalAdd = marker.addTo;
            marker.addTo = function(map) {
              if (map.el?.id !== 'homeHotspotMap') return originalAdd.call(this, map);
              const dot = document.createElement('i');
              dot.className = 'qa-hotspot-pin';
              map.el.append(dot);
              return this;
            };
            marker.bindTooltip = marker.on = function() { return this; };
            return marker;
          };
        })();
    """)
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(url, wait_until="domcontentloaded")
    ready(page)
    seed(page, rows)
    section = page.locator('#hotspotsSection')
    cards = section.locator('.hotspot-place')
    expect(cards.locator('strong')).to_have_text(["Rietveld", "Veen", "Bosrand"])
    cards.first.scroll_into_view_if_needed()
    assert section.locator('#homeHotspotMap').count() == 0, 'Home-minikaart hoort weg (akkoordbeeld 02)'
    assert page.evaluate("() => window.homeHotspotOptions === undefined")
    section.get_by_role('button', name='Bekijk volledige kaart', exact=True).tap()
    expect(page.locator('#screen-map')).to_be_visible()
    expect(page.locator('#mapDetailSheet')).to_have_attribute('inert', '')
    favorites = page.get_by_role('dialog', name='Favoriete plekken')
    page.locator('#mapFavoritesBtn').click()
    expect(favorites).to_contain_text('Open een pin')
    page.keyboard.press('Escape')
    expect(favorites).to_be_hidden()
    expect(page.locator('#mapFavoritesBtn')).to_be_focused()
    for name in ("Rietveld", "Bosrand", "Veen", "Plas", "Duinen"):
        page.locator('#mapSpeciesSearch').fill(name)
        page.locator('#mapSearchResults').get_by_role('button', name=name, exact=False).click()
        favorite = page.get_by_role('button', name='Favoriete plek', exact=True)
        expect(favorite).to_have_attribute('aria-pressed', 'false')
        favorite.click()
        expect(favorite).to_have_attribute('aria-pressed', 'true')
        page.locator('#mapSheetClose').click()

    page.locator('.nav-item[data-route="home"]').click()
    expect(cards.locator('strong')).to_have_text(["Rietveld", "Veen", "Bosrand"])
    expect(section.locator('.hotspot-meta')).to_contain_text('Favorieten met een bezoek')
    expect(section.locator('.hotspot-meta')).to_contain_text('4 locaties')
    expect(cards.first).to_have_attribute('aria-label', 'Open Rietveld op de kaart, 3 bezoekdagen, Merel')
    section.locator('#hotspotYear').select_option(str(YEAR - 1))
    expect(cards.locator('strong')).to_have_text(['Duinen'])
    section.get_by_role('button', name='Bekijk volledige kaart', exact=True).click()
    expect(page.locator('#screen-map')).to_be_visible()
    page.locator('#mapFavoritesBtn').click()
    expect(favorites.locator('[data-favorite-place]')).to_have_count(5)
    favorites.get_by_role('button', name='Duinen').click()
    expect(page.locator('#mapSheetName')).to_have_text('Duinen')
    expect(page.locator('#placeFavorite')).to_have_attribute('aria-pressed', 'true')
    page.locator('#mapSheetClose').click()
    page.go_back()
    expect(section.locator('#hotspotYear')).to_have_value(str(YEAR - 1))

    page.wait_for_function("() => !!navigator.serviceWorker.controller", timeout=45000)
    ctx.set_offline(True)
    page.reload(wait_until='domcontentloaded')
    ready(page)
    assert page.evaluate("() => fetch('/api/qa-favorite-probe', {cache:'no-store'}).then(() => false, () => true)")
    expect(section.locator('#hotspotYear')).to_have_value(str(YEAR - 1))
    expect(cards.locator('strong')).to_have_text(['Duinen'])
    section.locator('#hotspotYear').select_option(str(YEAR))
    expect(cards.locator('strong')).to_have_text(["Rietveld", "Veen", "Bosrand"])
    section.get_by_role('button', name='Bekijk volledige kaart', exact=True).click()
    page.locator('#mapFavoritesBtn').click()
    expect(favorites.locator('[data-favorite-place]')).to_have_count(5)
    favorites.get_by_role('button', name='Duinen').click()
    page.locator('#placeFavorite').click()
    expect(page.locator('#placeFavorite')).to_have_attribute('aria-pressed', 'false')
    page.locator('#mapSheetClose').click()
    page.locator('#mapFavoritesBtn').click()
    expect(favorites.locator('[data-favorite-place]')).to_have_count(4)
    page.locator('#mapFavoritesDialog button[type="submit"]').click()
    page.evaluate("""async () => {
        const { withPlacesTx } = await import('/src/data/places.js');
        await withPlacesTx(() => ({ put: [{id:'qa-unnamed', lat:53, lon:6, favorite:true}] }));
    }""")
    page.locator('#mapFavoritesBtn').click()
    favorites.get_by_role('button', name='Locatie zonder naam').click()
    expect(page.locator('#mapSheetName')).to_have_text('Locatie zonder naam')
    page.locator('#mapSheetClose').click()
    page.locator('.nav-item[data-route="home"]').click()
    section.locator('#hotspotYear').select_option(str(YEAR - 1))
    expect(cards).to_have_count(0)
    expect(section.locator('.hotspot-meta')).to_contain_text('Geen bezoeken')
    assert not errors, errors
    ctx.close()

def main():
    with Server(('127.0.0.1', 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url=f'http://127.0.0.1:{server.server_address[1]}/'
        with sync_playwright() as pw:
            browser=pw.chromium.launch()
            for width in (320,390):
                ctx=browser.new_context(viewport={"width":width,"height":844},reduced_motion="reduce",service_workers="block")
                ctx.route('**/*',lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
                page=ctx.new_page()
                errors=[]
                page.on('pageerror',lambda error: errors.append(str(error)))
                page.goto(url,wait_until="domcontentloaded")
                ready(page)
                seed(page,ONE)
                section=page.locator('#hotspotsSection')
                expect(section.locator('.hotspot-place')).to_have_count(1)
                assert section.locator('#homeHotspotMap').count() == 0
                expect(section.locator('.hotspot-meta')).to_contain_text('1 locatie')
                expect(section.locator('.hotspot-meta')).to_contain_text('1 waarneming')
                expect(section.locator('.hotspot-place')).to_contain_text('Vijverpad')
                expect(section.locator('.hotspot-place')).to_have_attribute('aria-label', 'Open Vijverpad op de kaart, 1 bezoekdag, Merel')
                assert section.locator('svg.hotspot-map').count() == 0, 'Old unlabeled SVG-dot map still visible'
                section.locator('.hotspot-place').scroll_into_view_if_needed()
                assert (section.locator('.hotspot-place').bounding_box() or {}).get('height', 0) >= 44
                assert section.evaluate('el => el.scrollWidth <= el.clientWidth+2')
                assert json.loads(page.evaluate("localStorage.getItem('birdspot-sightings')"))['sightings']==ONE
                if width == 390: section.screenshot(path=str(OUT / 'home_hotspots_offline_390.png'))
                section.locator('.hotspot-place').first.click()
                expect(page.locator('#screen-map')).to_be_visible()
                page.locator('.nav-item[data-route="home"]').click()
                expect(page.locator('#hotspotsSection .hotspot-place')).to_have_count(1)
                section.get_by_role('button', name='Bekijk volledige kaart', exact=True).press('Enter')
                expect(page.locator('#screen-map')).to_be_visible()
                assert not errors,errors
                ctx.close()

            ctx=browser.new_context(viewport={"width":390,"height":844},reduced_motion="reduce",service_workers="block")
            ctx.route('**/*',lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
            page=ctx.new_page()
            page.goto(url,wait_until="domcontentloaded")
            ready(page)
            seed(page,ROWS)
            section=page.locator('#hotspotsSection')
            expect(section.locator('.hotspot-place')).to_have_count(2)
            expect(section.locator('.hotspot-meta')).to_contain_text('2 locaties')
            expect(section.locator('.hotspot-meta')).to_contain_text('3 waarnemingen')
            expect(section.locator('.hotspot-place').first).to_have_attribute('aria-label', 'Open Vijverpad op de kaart, 1 bezoekdag, Koolmees · Merel')
            expect(section.locator('.hotspot-place').nth(1)).to_contain_text('Overkant')
            assert section.evaluate('el => el.scrollWidth <= el.clientWidth+2')
            ctx.close()
            check_favorite_places(browser, url)
            browser.close()
        server.shutdown()
    print('HOTSPOT-BROWSER PASS: 320/390 px, compacte lijst max. 3, date ranking, calendar filter, favorites, offline reopen and removal',flush=True)

if __name__=='__main__':
    main()
