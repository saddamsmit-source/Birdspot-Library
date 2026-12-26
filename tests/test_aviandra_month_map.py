"""Exercise the shared map controls against the live DOM at mobile sizes."""
import os
import threading

from playwright.sync_api import expect, sync_playwright
from test_species_approved_designs import Quiet, Server, assert_accessibility, open_bird
from test_species_redesign import close_species, guide, layout


SIZES = ((320, 568), (360, 780), (390, 844), (430, 932), (1366, 1024))


def boot(page, origin, species=None):
    page.goto(origin + ('?soort=' + species if species else ''), wait_until='domcontentloaded')
    page.locator('#birdspotSplash').wait_for(state='detached', timeout=20000)


def shown_between_bars(locator):
    return locator.evaluate('''element => {
      const {top, bottom} = element.getBoundingClientRect();
      const header = document.querySelector('.guide-detail-header').getBoundingClientRect();
      const nav = document.querySelector('#app-nav').getBoundingClientRect();
      return top >= header.bottom - 1 && bottom <= nav.top + 1;
    }''')


def settled_top(page, locator, height=None):
    """Return the top once the card layout is complete and unchanged for three frames.

    The app focuses the entry first and corrects its scroll position in the next frames,
    while late card details still change the height. Position is not judged here.
    """
    page.wait_for_function('''([element, height]) => {
      const sheet = element.closest('.sheet');
      const now = {top: element.getBoundingClientRect().top, height: sheet.scrollHeight};
      const last = window.__settled;
      const same = last?.element === element && last.top === now.top && last.height === now.height;
      window.__settled = {element, ...now, frames: same ? last.frames + 1 : 0};
      return window.__settled.frames >= 3 && (height === null || now.height === height);
    }''', arg=[locator.element_handle(), height], polling='raf')
    return locator.evaluate('el => el.getBoundingClientRect().top')


def drag_slider(page, slider, start_fraction, end_fraction):
    box = slider.bounding_box()
    start = box['x'] + 8 + start_fraction * (box['width'] - 16)
    end = box['x'] + 8 + end_fraction * (box['width'] - 16)
    y = box['y'] + box['height'] / 2
    page.mouse.move(start, y)
    page.mouse.down()
    page.mouse.move(end, y, steps=12)
    page.mouse.up()


def verify_month_and_return(page, origin, width):
    boot(page, origin, 'sp114')
    bird = page.get_by_role('dialog', name='Boerenzwaluw', exact=True)
    bird.get_by_role('tab', name='Waar', exact=True).click()
    month = bird.locator('.guide-month-map')
    chart = month.locator('.guide-month-svg')
    slider = month.get_by_role('slider')
    expect(slider).to_have_attribute('aria-valuetext', 'juli')
    assert month.locator('.guide-map-card').evaluate('el => el.contains(el.querySelector("input")) && el.contains(el.querySelector("svg.guide-month-svg"))')
    if width == 390:
        month.locator('.guide-map-card').evaluate("el => el.scrollIntoView({block:'start'})")
        assert shown_between_bars(slider) and shown_between_bars(chart)
        assert shown_between_bars(month.locator('.guide-month-source summary'))
    layout(page, '.signature-species-detail-sheet')
    assert_accessibility(page, '.guide-month-map')
    assert slider.bounding_box()['height'] >= 44
    july = chart.locator('.guide-month-mark').count()
    assert july >= 10
    slider.evaluate("el => el.scrollIntoView({block:'center'})")
    drag_slider(page, slider, 6 / 11, 0)
    expect(month.locator('output')).to_have_text('januari')
    expect(chart.locator('.guide-month-mark')).to_have_count(0)
    expect(month.get_by_text('Geen getoonde meldingen in januari.', exact=True)).to_be_visible()
    slider.press('ArrowRight')
    expect(month.locator('output')).to_have_text('februari')
    assert slider.evaluate('el => el.matches(":focus-visible")')
    slider.click(position={'x':slider.bounding_box()['width'] * .57,'y':20})
    expect(month.locator('output')).to_have_text('juli')
    expect(chart.locator('.guide-month-mark')).to_have_count(july)
    month.get_by_text('Seizoen', exact=True).click()
    month.get_by_role('button', name='Winter', exact=True).click()
    expect(month.locator('output')).to_have_text('januari')
    month.get_by_role('button', name='Kaart inzoomen').click()
    zoomed = chart.get_attribute('viewBox')
    chart.evaluate("el => el.scrollIntoView({block:'center'})")
    box = chart.bounding_box()
    x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 24, y + 15, steps=3)
    page.mouse.up()
    panned = chart.get_attribute('viewBox')
    assert panned != zoomed
    slider.press('ArrowRight')
    expect(chart).to_have_attribute('viewBox', panned)
    month.get_by_role('button',name='Jaarrondkaart',exact=True).click()
    expect(slider).to_be_hidden()
    expect(chart).to_have_attribute('viewBox', panned)
    month.get_by_role('button',name='Waarnemingen',exact=True).click()
    expect(slider).to_have_attribute('aria-valuetext','februari')
    expect(chart).to_have_attribute('viewBox', panned)
    source = month.get_by_text('Bron en kaartdekking', exact=True)
    source.click()
    assert shown_between_bars(source)
    expect(month.get_by_text('Openbare meldingen per vak · Nederland · 2020–2025 · vakken van circa 24 km',exact=True)).to_be_visible()
    expect(month.get_by_role('link', name='CC BY 4.0')).to_be_visible()
    month.get_by_role('button',name='Toon vakdekking op de kaart').click()
    expect(chart.locator('.guide-month-grid')).to_have_css('visibility','visible')
    source.click()
    bird.get_by_role('tab',name='Herkenning',exact=True).click()
    photo = bird.get_by_role('button',name='Vogelfotografie',exact=True)
    photo.scroll_into_view_if_needed()
    offset = settled_top(page, photo)
    height = photo.evaluate("el => el.closest('.sheet').scrollHeight")
    photo.click()
    expect(page.get_by_role('tab',name='Tips & tricks')).to_be_visible()
    page.locator('.photography__back').click()
    expect(photo).to_be_focused()
    expect(bird.get_by_role('tab',name='Herkenning',exact=True)).to_have_attribute('aria-selected','true')
    assert abs(settled_top(page, photo, height) - offset) <= 2
    bird.get_by_role('tab',name='Waar',exact=True).click()
    expect(slider).to_have_attribute('aria-valuetext','februari')
    expect(chart).to_have_attribute('viewBox', panned)
    expect(chart.locator('.guide-month-grid')).to_have_css('visibility','visible')
    close_species(page)


def verified_fallbacks(page, origin):
    boot(page, origin)
    guide(page)
    for sid, name in (('sp026','Gaai'),('sp007','Havik'),('sp029','Koolmees'),('sp130','Smient'),('sp030','Pimpelmees')):
        bird = open_bird(page, sid, name)
        bird.get_by_role('tab',name='Waar',exact=True).click()
        month = bird.locator('.guide-month-map')
        if sid == 'sp026':
            expect(month.locator('.guide-map-status')).to_have_text('Standvogel')
            expect(month.locator('.guide-map-badge')).to_have_text('Nederland · 2020–2025')
            expect(month.get_by_text('Maandgegevens zijn nog niet beschikbaar.')).to_be_visible()
            expect(month.get_by_role('slider')).to_have_count(0)
        elif sid == 'sp007':
            expect(month.get_by_text('Kaartgegevens zijn nog niet beschikbaar.')).to_be_visible()
            expect(month.locator('svg.guide-month-svg')).to_have_count(0)
            habitat = bird.get_by_text('Leefgebied',exact=True).locator('visible=true')
            habitat.click()
            expect(bird.locator('.sd-habitats')).to_be_visible()
        elif sid in ('sp029','sp030'):
            expect(month.locator('.guide-map-status')).to_have_text('Standvogel')
            month.get_by_role('button',name='Broedkaart').click()
            expect(month.locator('.guide-map-badge')).to_have_text('Nederland · broedseizoen 2023')
            expect(month.get_by_role('slider')).to_have_count(0)
            expect(month.locator('.guide-month-svg .guide-month-mark')).to_have_count(2)
        elif sid == 'sp130':
            month.get_by_role('button',name='Overwintering').click()
            expect(month.locator('.guide-map-badge')).to_have_text('Vlaanderen · januari · 2010–2016')
            month.get_by_text('Seizoen',exact=True).click()
            month.get_by_role('button',name='Zomer',exact=True).click()
            expect(month.locator('.guide-month-absence')).to_have_text('Geen wintertellingen voor juli. De Vlaamse bron telt van oktober tot en met maart.')
            month.get_by_role('button',name='Waarnemingen').click()
            expect(month.locator('.guide-map-badge')).to_have_text('Nederland · juli')
        close_species(page)
    bird = open_bird(page,'sp067','Taigaboomkruiper')
    expect(bird.locator('.signature-species-detail-intro h2')).to_have_text('Taigaboomkruiper')
    assert bird.locator('.guide-bird-facts').evaluate('el => [...el.querySelectorAll(".sd-tile__label,.guide-breeding span")].every(label => label.scrollWidth <= label.clientWidth + 1)')
    assert bird.locator('.guide-bird-facts').evaluate('el => el.scrollWidth <= el.clientWidth + 1')
    close_species(page)
    bird = open_bird(page,'sp031','Matkop')
    bird.get_by_role('button',name='Foto 2 · Juveniel',exact=True).click()
    bird.get_by_role('button',name='Meer kenmerken',exact=True).click()
    row = bird.locator('[data-recognition-row="juv"]')
    expect(row).to_have_attribute('open','')
    expect(row.locator('img')).to_have_count(0)
    row.get_by_role('button',name='Naar foto 2 · Juveniel').click()
    expect(bird.get_by_role('button',name='Foto 2 · Juveniel',exact=True)).to_be_focused()
    expect(bird.get_by_role('button',name='Foto 2 · Juveniel',exact=True)).to_have_attribute('aria-pressed','true')
    close_species(page)


def check_map_failure(page, origin):
    boot(page, origin)
    page.evaluate("""async () => {
      const {MONTH_MAPS} = await import('/src/data/speciesMonthMaps.js');
      MONTH_MAPS.sp114[6] = undefined;
    }""")
    guide(page)
    bird = open_bird(page,'sp114','Boerenzwaluw')
    bird.get_by_role('tab',name='Waar',exact=True).click()
    where = bird.locator('.guide-month-map')
    expect(where.get_by_text('De kaart kon niet worden geladen.',exact=False)).to_be_visible()
    expect(where.get_by_text('Kaartgegevens zijn nog niet beschikbaar.',exact=True)).to_have_count(0)
    where.get_by_role('button',name='Jaarrondkaart').click()
    expect(where.locator('.guide-month-svg')).to_be_visible()


if __name__ == '__main__':
    with Server(('127.0.0.1',0),Quiet) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        origin = os.environ.get('AVIANDRA_TEST_URL') or f'http://127.0.0.1:{server.server_address[1]}/'
        browser = pw.chromium.launch()
        print(f'Chromium {browser.version} · {origin}',flush=True)
        for width, height in SIZES:
            for theme in ('light','dark'):
                with browser.new_context(viewport={'width':width,'height':height},is_mobile=width<500,
                                         has_touch=width<500,color_scheme=theme,reduced_motion='reduce',
                                         service_workers='block') as context:
                    context.add_init_script("localStorage.setItem('aviandra-location-requested','1')")
                    page = context.new_page()
                    errors = []
                    page.on('pageerror', lambda error: errors.append(str(error)))
                    verify_month_and_return(page, origin, width)
                    if width in (320,390):
                        verified_fallbacks(page, origin)
                    if width == 390 and theme == 'dark':
                        check_map_failure(page, origin)
                    assert not errors, errors
                print(f'PASS {width}×{height} {theme} · maand, slepen, tikken, toetsenbord, bron, zoom en terug',flush=True)
