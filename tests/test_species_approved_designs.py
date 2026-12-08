"""Browser acceptance for the guide detail, paired comparison and historical month map."""
import os
import re
import threading
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from test_guide_photos import assert_clear_hero
from test_species_redesign import Server, Quiet, close_species, guide, layout
from test_ux03c_afwerking import SMALL, SWEEP

SHOTS = os.environ.get('AVIANDRA_DESIGN_SHOTS')


def open_bird(page, sid, name):
    page.locator('#speciesSearch').fill(name)
    page.locator(f'.species-row[data-id="{sid}"] .species-row__name').click()
    panel = page.get_by_role('dialog', name=name, exact=True)
    expect(panel).to_be_visible()
    return panel


def screenshot(page, name):
    if SHOTS:
        path = Path(SHOTS) / name
        path.parent.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(path), animations='disabled')


def assert_accessibility(page, selector):
    low_contrast = page.evaluate(SWEEP, selector)
    small_targets = page.evaluate(SMALL, selector)
    assert not low_contrast and not small_targets, (selector, low_contrast, small_targets)


def verify_comparison(page, detail):
    juvenile = detail.get_by_role('button',name='Foto 2 · Juveniel',exact=True)
    source = juvenile.get_attribute('data-gallery-image')
    juvenile.click()
    viewer = page.locator('.sd-photo-viewer.is-guide-viewer')
    expect(viewer.locator('.sd-photo-frame img')).to_have_attribute('src',source)
    viewer.get_by_role('button',name='Sluit foto',exact=True).click()
    detail.get_by_role('tab', name='Leefwijze', exact=True).click()
    trigger = detail.get_by_role('button', name='Vergelijk met Koolmees', exact=True)
    trigger.evaluate("el => el.scrollIntoView({block:'center', behavior:'instant'})")
    offset = detail.evaluate('el => el.scrollTop')
    trigger.click()
    comparison = page.get_by_role('dialog', name='Vergelijk soorten', exact=True)
    expect(comparison).to_be_visible()
    expect(comparison.get_by_role('button', name='Juveniel')).to_have_attribute('aria-pressed', 'true')
    expect(comparison.locator('article h3')).to_have_text(['Pimpelmees', 'Koolmees'])
    expect(comparison.locator('tbody tr')).to_have_count(3)
    assert comparison.locator('article').evaluate_all(
        'els => Math.abs(els[0].getBoundingClientRect().width-els[1].getBoundingClientRect().width) <= 1')
    assert comparison.locator('.guide-compare-image').evaluate_all('''els => {
      const [left, right] = els.map(el => el.getBoundingClientRect());
      return Math.abs(left.height - right.height) <= 1 && Math.abs(left.width / left.height - 4/3) < 0.02;
    }''')
    expect(comparison.locator('img[data-compare-framing]')).to_have_count(2)
    assert all(comparison.locator('.guide-compare-roles button, .guide-compare-back, [data-compare-picker]').evaluate_all(
        'els => els.map(el => el.offsetHeight >= 44 && el.offsetWidth >= 44)'))
    assert_accessibility(page, '.guide-compare-panel')
    comparison.get_by_role('button', name='Mannetje').click()
    expect(comparison.get_by_text('Geen foto voor mannetje', exact=True)).to_have_count(1)
    expect(comparison.get_by_role('button', name='Mannetje')).to_have_attribute('aria-pressed', 'true')
    comparison.get_by_role('button', name='Vrouwtje').click()
    expect(comparison.get_by_text('Geen foto voor vrouwtje', exact=True)).to_have_count(1)
    comparison.get_by_role('button', name='In vlucht').click()
    expect(comparison.get_by_text(re.compile('verschillende kijkrichtingen'))).to_be_visible()
    comparison.get_by_role('button', name='Juveniel').click()
    comparison.get_by_role('button', name='Vergroot Pimpelmees').click()
    zoom = page.get_by_role('button', name='Inzoomen', exact=True)
    zoom.click()
    expect(page.locator('.sd-photo-viewport')).to_have_class(re.compile('is-zoomed'))
    page.get_by_role('button', name='Sluit foto', exact=True).click()
    comparison.get_by_role('button', name='Geluid', exact=True).click()
    sounds = comparison.locator('audio')
    sounds.nth(0).evaluate('a => a.play()')
    second = comparison.locator('audio[aria-label$="van Koolmees"]').first
    second.evaluate('a => a.play()')
    assert sounds.nth(0).evaluate('a => a.paused')
    assert not second.evaluate('a => a.paused')
    comparison.get_by_role('button', name='Foto’s', exact=True).click()
    comparison.get_by_role('button', name='Wijzig soort').click()
    picker = page.locator('#speciesPickerOverlay')
    page.keyboard.press('Escape')
    expect(picker).to_have_count(0)
    expect(comparison.locator('article h3')).to_have_text(['Pimpelmees', 'Koolmees'])
    expect(comparison.get_by_role('button', name='Juveniel')).to_have_attribute('aria-pressed', 'true')
    comparison.get_by_role('button', name='Wijzig soort').click()
    picker.get_by_role('searchbox').fill('Fluiter')
    picker.locator('.species-row[data-id=sp058]').press('Enter')
    expect(comparison.locator('article h3')).to_have_text(['Pimpelmees', 'Fluiter'])
    expect(comparison.get_by_role('button', name='Juveniel')).to_have_attribute('aria-pressed', 'true')
    page.go_back()
    expect(comparison).to_have_count(0)
    expect(detail.get_by_role('tab', name='Leefwijze', exact=True)).to_have_attribute('aria-selected', 'true')
    expect(trigger).to_be_focused()
    returned = detail.evaluate('el => el.scrollTop')
    assert abs(returned - offset) <= 1, (offset, returned)
    expect(detail.locator('#guideGalleryCount')).to_have_text('2 / 3')
    expect(detail.locator('#guideGalleryLabel')).to_have_text('Juveniel')


def open_map_source(month_map):
    source = month_map.locator('details.guide-month-source')
    if not source.evaluate('el => el.open'):
        source.locator(':scope > summary').click()
    expect(source).to_have_attribute('open', '')
    return source


def map_source_value(source, field, value):
    expect(source.get_by_text(field, exact=True).locator('..').locator('dd')).to_have_text(value)


def verify_maps(page):
    detail = open_bird(page, 'sp114','Boerenzwaluw')
    detail.locator('[data-guide-anchor=guideDistribution]').click()
    month_map = detail.locator('.guide-month-map')
    expect(month_map.locator('output')).to_have_text('juli')
    assert_accessibility(page, '.guide-month-map')
    expect(month_map.locator('[data-month-kind=zomergast]')).to_have_text('Zomergast')
    july = month_map.locator('.guide-month-mark').count()
    assert july >= 10
    source = open_map_source(month_map)
    source.locator(':scope > summary').click()
    expect(source.locator('dl')).to_be_hidden()
    source = open_map_source(month_map)
    map_source_value(source, 'Bron', 'eBird via GBIF')
    map_source_value(source, 'Periode', 'juli · 2020–2025')
    map_source_value(source, 'Peildatum', '3 december 2026')
    map_source_value(source, 'Dekking', f'{july} kaartvakken met getoonde gegevens')
    legend = source.locator('[data-source-disclosure=legend]')
    links = source.locator('[data-source-disclosure=links]')
    legend.locator('summary').click()
    expect(legend.locator('.guide-month-metric')).to_have_text('Openbare meldingen per vak · Nederland · vakken van circa 24 km')
    expect(links.locator('a').first).to_be_hidden()
    expect(legend.get_by_text(re.compile('Ook een leeg vak.*waar de soort aanwezig was'))).to_be_visible()
    links.locator('summary').click()
    expect(links.get_by_role('link', name='EOD – eBird Observation Dataset via GBIF')).to_have_attribute('href', 'https://doi.org/10.15468/aomfnb')
    coverage = source.get_by_role('button', name='Toon vakdekking op de kaart')
    coverage.click()
    expect(coverage).to_have_attribute('aria-pressed', 'true')
    month_map.get_by_role('button', name='Kaart inzoomen').click()
    view = month_map.locator('.guide-month-svg')
    zoomed = view.get_attribute('viewBox')
    month_map.locator('.guide-season-menu summary').click()
    month_map.get_by_role('button', name='Winter', exact=True).click()
    expect(month_map.locator('output')).to_have_text('januari')
    assert month_map.locator('.guide-month-mark').count() < july
    expect(month_map.locator('.guide-month-ticks .is-current')).to_have_text(re.compile('jan',re.I))
    expect(view).to_have_attribute('viewBox', zoomed)
    expect(month_map.locator('[data-coverage=empty]').first).to_be_attached()
    expect(month_map.locator('[data-coverage=insufficient]').first).to_be_attached()
    slider = month_map.get_by_role('slider')
    slider.focus()
    page.keyboard.press('End')
    expect(slider).to_have_attribute('aria-valuetext','december')
    assert slider.evaluate("el => getComputedStyle(el).outlineStyle !== 'none'")
    map_source_value(open_map_source(month_map), 'Periode', 'december · 2020–2025')
    month_map.get_by_role('button', name='Jaarrondkaart', exact=True).click()
    map_source_value(open_map_source(month_map), 'Periode', '2020–2025')
    expect(month_map.locator('.sd-distribution-mark').first).to_be_visible()
    month_map.get_by_role('button', name='Broedkaart', exact=True).click()
    expect(month_map.get_by_text('Voor deze soort zijn geen gegevens voor een broedkaart beschikbaar.')).to_be_visible()
    close_species(page)

    detail = open_bird(page, 'sp130','Smient')
    detail.locator('[data-guide-anchor=guideDistribution]').click()
    month_map = detail.locator('.guide-month-map')
    expect(month_map.locator('[data-month-kind=wintergast]')).to_have_text('Wintergast')
    month_map.get_by_role('button', name='Overwintering').click()
    expect(month_map.locator('.guide-map-badge')).to_have_text('Vlaanderen · januari · 2010–2016')
    assert month_map.locator('.guide-month-mark').count() >= 5
    source = open_map_source(month_map)
    map_source_value(source, 'Periode', 'januari · 2010–2016')
    source.locator('[data-source-disclosure=links] summary').click()
    expect(source.get_by_role('link', name='INBO Watervogels via GBIF')).to_have_attribute('href','https://doi.org/10.15468/lj0udq')
    close_species(page)

    detail = open_bird(page, 'sp030','Pimpelmees')
    detail.locator('[data-guide-anchor=guideDistribution]').click()
    month_map = detail.locator('.guide-month-map')
    month_map.get_by_role('button', name='Broedkaart').click()
    expect(month_map.locator('.guide-map-badge')).to_have_text('Nederland · broedseizoen 2023')
    assert month_map.locator('.guide-month-mark').count() == 2
    source = open_map_source(month_map)
    map_source_value(source, 'Periode', 'broedseizoen 2023')
    source.locator('[data-source-disclosure=links] summary').click()
    expect(source.get_by_role('link', name='NIOO-KNAW / SPI-Birds via GBIF')).to_have_attribute('href', 'https://doi.org/10.15468/n3rm4u')
    month_map.get_by_role('button', name='Waarnemingen',exact=True).click()
    slider = month_map.get_by_role('slider')
    slider.fill('4')
    month_map.get_by_role('button', name='Kaart inzoomen').click()
    zoomed = month_map.locator('.guide-month-svg').get_attribute('viewBox')
    map_button = detail.locator('#sdShowOnMap')
    map_button.click()
    expect(page.locator('#screen-map.active')).to_be_visible()
    expect(page.locator('#appBackBar')).to_have_attribute('data-active-route','map')
    assert not page.locator('#app-nav').evaluate("el => getComputedStyle(el).getPropertyValue('--guide-ground').trim()")
    page.go_back()
    expect(map_button).to_be_focused()
    expect(slider).to_have_attribute('aria-valuetext','april')
    expect(month_map.locator('.guide-month-svg')).to_have_attribute('viewBox',zoomed)
    detail.get_by_role('tab',name='Mijn waarnemingen',exact=True).click()
    own = detail.locator('#sdAllSightings')
    own.click()
    expect(page.locator('#screen-sightings.active')).to_be_visible()
    expect(page.locator('#appBackBar')).to_have_attribute('data-active-route', 'sightings')
    expect(page.locator('#main-view')).to_have_css('background-color', 'rgb(13, 35, 26)')
    page.go_back()
    expect(own).to_be_focused()
    close_species(page)

    detail = open_bird(page, 'sp026','Gaai')
    detail.locator('[data-guide-anchor=guideDistribution]').click()
    expect(detail.get_by_text('Maandgegevens zijn nog niet beschikbaar.', exact=True)).to_be_visible()
    expect(detail.locator('.guide-month-annual')).to_be_visible()
    expect(detail.locator('.guide-month-map input[type="range"]')).to_be_hidden()
    expect(detail.locator('.guide-month-annual h4')).to_have_text('Verspreiding in Nederland · jaarrond')
    close_species(page)

    detail = open_bird(page, 'sp029','Koolmees')
    detail.locator('[data-guide-anchor=guideDistribution]').click()
    expect(detail.get_by_role('button', name='Jaarrondkaart', exact=True)).to_have_attribute('aria-pressed','true')
    expect(detail.locator('.guide-month-annual .sd-distribution-map')).to_be_visible()
    detail.get_by_role('button', name='Broedkaart', exact=True).click()
    expect(detail.locator('.guide-map-badge')).to_have_text('Nederland · broedseizoen 2023')
    expect(detail.locator('.guide-month-map input[type="range"]')).to_be_hidden()
    close_species(page)

    detail = open_bird(page, 'sp007','Havik')
    detail.locator('[data-guide-anchor=guideDistribution]').click()
    expect(detail.get_by_text('Kaartgegevens zijn nog niet beschikbaar.')).to_be_visible()
    expect(detail.locator('[data-month-layer]')).to_have_count(3)
    expect(detail.locator('.guide-month-svg')).to_have_count(0)
    close_species(page)


def verify_gallery(page, detail, touch_swipe):
    hero = detail.locator('.sd-guide-stock .sd-hero-photo')
    image = hero.locator('img')
    expect(image).to_be_visible()
    assert image.evaluate('img => img.decode().then(() => img.naturalWidth > 0)')
    counter = detail.locator('#guideGalleryCount')
    expect(counter).to_have_text('1 / 3')
    expect(hero).to_have_attribute('aria-label',re.compile('Portret.*1 van 3'))
    note = detail.locator('.guide-photo-note')
    checked = {'Juveniel':'gelige wang', 'In vlucht':'blauwe kruin'}
    for role, phrase in checked.items():
        thumb = detail.get_by_role('button',name=re.compile('Foto [23] · ' + role))
        source = thumb.get_attribute('data-gallery-image')
        thumb.click()
        viewer = page.locator('.sd-photo-viewer')
        expect(viewer.locator('.sd-photo-frame img')).to_have_attribute('src',source)
        viewer.get_by_role('button',name='Sluit foto',exact=True).click()
        expect(hero).to_have_attribute('aria-label',re.compile(role))
        expect(note.locator('h3')).to_have_text(role)
        expect(note.locator('[data-guide-photo-description]')).to_contain_text(phrase)
    note.get_by_role('button',name='Meer vluchtkenmerken').click()
    row = detail.locator('[data-recognition-row=flight]')
    expect(row).to_have_attribute('open','')
    expect(row.locator('summary')).to_be_focused()
    expect(note.locator('[data-guide-photo-description]')).to_contain_text('Let op de blauwe kruin')
    expect(row.get_by_text('Let op de blauwe kruin',exact=False)).to_have_count(0)
    expect(detail.locator('.guide-recognition-rows img')).to_have_count(0)
    row.get_by_role('button',name='Naar foto 3 · In vlucht').click()
    flight = detail.get_by_role('button',name='Foto 3 · In vlucht',exact=True)
    expect(flight).to_be_focused()
    expect(flight).to_have_attribute('aria-pressed','true')
    expect(note.locator('h3')).to_have_text('In vlucht')
    if page.viewport_size['width'] == 320:
        for locator in (detail.locator('.guide-gallery-strip'),note):
            assert locator.evaluate('''element => {
              const {top,bottom}=element.getBoundingClientRect();
              const header=document.querySelector('.guide-detail-header').getBoundingClientRect();
              return top >= header.bottom && bottom <= document.querySelector('#app-nav').getBoundingClientRect().top;
            }''')
        expect(detail.get_by_role('tab',name='Mijn waarnemingen')).to_have_css('word-break','normal')
    flight.press('ArrowLeft')
    expect(note.locator('h3')).to_have_text('Juveniel')
    expect(detail.get_by_role('button',name='Foto 2 · Juveniel',exact=True)).to_be_focused()
    assert detail.get_by_role('button',name='Foto 2 · Juveniel',exact=True).evaluate("el => el.matches(':focus-visible')")
    flight.press('Home')
    expect(note.locator('h3')).to_have_text('Portret')
    hero.click()
    viewer = page.get_by_role('dialog',name='Vogelfoto bekijken')
    expect(viewer).to_be_visible()
    page.keyboard.press('Escape')
    expect(viewer).to_have_count(0)
    hero.press('ArrowRight')
    hero.press('ArrowRight')
    hero.press('ArrowLeft')
    expect(counter).to_have_text('2 / 3')
    hero.press('ArrowLeft')
    expect(counter).to_have_text('1 / 3')
    if touch_swipe:
        rect = hero.bounding_box()
        x, y = round(rect['x'] + rect['width'] * .72), round(rect['y'] + rect['height'] * .36)
        device = page.context.new_cdp_session(page)
        for state, points in [('touchStart',[{'x':x,'y':y}]),('touchMove',[{'x':x-105,'y':y}]),('touchEnd',[])]:
            device.send('Input.dispatchTouchEvent',{'type':state,'touchPoints':points})
        expect(counter).to_have_text('2 / 3')
        expect(page.get_by_role('dialog',name='Vogelfoto bekijken')).to_have_count(0)
        hero.press('ArrowLeft')
    expect(counter).to_have_text('1 / 3')
    header = detail.locator('.guide-detail-header').bounding_box()
    tabbar = detail.locator('.sd-tabs').bounding_box()
    nav = page.locator('#app-nav').bounding_box()
    assert tabbar['y'] >= header['y'] and tabbar['y'] + tabbar['height'] <= header['y'] + header['height']
    assert tabbar['y'] + tabbar['height'] <= nav['y'] + 1, (tabbar, nav)
    controls = detail.locator('.sd-tabs [role=tab], .guide-gallery-thumb:not([hidden]), .guide-detail-tiles button:not([hidden]), .guide-audio-toggle, [data-open-species-model], .guide-photo-note button')
    assert controls.evaluate_all('els => els.every(el => el.offsetWidth >= 44 && el.offsetHeight >= 44)')


def verify_photo_roles(browser, base):
    ctx = browser.new_context(viewport={'width':390,'height':844}, reduced_motion='reduce')
    page = ctx.new_page()
    page.goto(base + '?soort=sp030&fotoproef=pimpelmees',wait_until='domcontentloaded')
    detail = page.get_by_role('dialog', name='Pimpelmees', exact=True)
    expect(page.locator('.guide-detail.open')).to_have_attribute('data-blue-tit-photo-trial','')
    thumbs = detail.locator('.guide-gallery-thumb[data-gallery-image]')
    expect(thumbs).to_have_count(6)
    descriptions = set()
    for i, button in enumerate(thumbs.all(),1):
        source = button.get_attribute('data-gallery-image')
        button.click()
        viewer = page.locator('.sd-photo-viewer')
        expect(viewer.locator('.sd-photo-frame img')).to_have_attribute('src',source)
        viewer.get_by_role('button',name='Sluit foto',exact=True).click()
        expect(detail.locator('#guideGalleryCount')).to_have_text(f'{i} / 6')
        expect(detail.locator('.sd-guide-stock .sd-hero-photo')).to_have_attribute('data-guide-image',source)
        expect(detail.locator('#guideGalleryLabel')).to_have_text(button.inner_text().strip())
        descriptions.add(detail.locator('[data-guide-photo-description]').inner_text())
    assert len(descriptions) == 6
    close_species(page)
    guide(page)
    bird = open_bird(page,'sp104','Aalscholver')
    cases = (('adult','Man en vrouw lijken op elkaar'),('juv','lichtere onderzijde'),
             ('jaarling','volgens de fotograaf'),('breeding','Witte dijvlekken'),('winter','winterkleed'))
    for role, phrase in cases:
        item = bird.locator(f'[data-recognition-row={role}]')
        item.locator('summary').click()
        expect(item).to_contain_text(re.compile(phrase,re.I))
        if role in ('juv','breeding','winter'):
            expect(item.locator('[data-guide-gallery-return]')).to_have_count(0)
        item.locator('summary').click()
    bird.locator('.guide-gallery-thumb[data-recognition-roles~=flight]').click()
    page.locator('.sd-photo-viewer').get_by_role('button',name='Sluit foto',exact=True).click()
    expect(bird.locator('.guide-photo-note')).to_contain_text('vooruitgestrekte hals')
    notice = bird.locator('#guideAudioWarning')
    expect(notice).to_have_text(re.compile('nog niet onafhankelijk bevestigd'))
    expect(notice).to_be_visible()
    expect(bird.get_by_role('button',name='Speel opname af')).to_have_attribute('aria-describedby','guideAudioWarning')
    bird.get_by_role('button',name='Alle opnamen en credits').click()
    expect(bird.locator('.sd-audio-status')).to_have_text(re.compile('nog niet onafhankelijk bevestigd'))
    expect(bird.locator('.sd-audio-status')).to_be_visible()
    close_species(page)
    bird = open_bird(page,'sp057','Fitis')
    expect(bird.locator('.guide-gallery-strip')).to_be_hidden()
    expect(bird.locator('.guide-photo-note')).to_be_visible()
    close_species(page)
    bird = open_bird(page,'sp593','Noordse Waterlijster')
    expect(bird.locator('.guide-hero-missing')).to_be_visible()
    expect(bird.locator('.guide-photo-note')).to_be_hidden()
    ctx.close()
    print('PASS zes proefbeelden, leeftijd en kleden Aalscholver, één en nul gidsfoto’s',flush=True)


def review(browser, base):
    sizes = ((320,568),(360,780),(390,844),(430,932),(650,844),(780,844),(1024,844),(1366,1024))
    for (width,height),theme in ((size,palette) for size in sizes for palette in ('dark','light')):
        offline = width == 390 and theme == 'light'
        ctx = browser.new_context(viewport={'width':width,'height':height}, color_scheme=theme,
                                  is_mobile=width<500,has_touch=width<500,reduced_motion='reduce',
                                  service_workers='allow' if offline else 'block')
        page = ctx.new_page()
        page.goto(base, wait_until='domcontentloaded')
        page.locator('#birdspotSplash').wait_for(state='detached',timeout=20000)
        guide(page)
        page.locator('[data-quick-filter=group]').click()
        page.locator('#guideGroupFilter').select_option('10')
        page.locator('#guideFilterClose').click()
        detail = open_bird(page, 'sp030','Pimpelmees')
        layout(page,'.guide-detail .sheet')
        expect(detail.locator('.guide-detail-media-bar')).to_contain_text('Zang en roep')
        expect(detail.locator('.guide-detail-media-bar')).to_contain_text('3D bekijken')
        assert detail.locator('.guide-gallery-thumb img').evaluate_all(
            'els => els.every(img => getComputedStyle(img).objectFit === "contain")')
        expect(detail.locator('.guide-gallery-thumb').first).to_contain_text('Portret')
        verify_gallery(page,detail,width == 390 and theme == 'dark')
        assert_clear_hero(page, 'sp030', width)
        assert_accessibility(page, '.guide-detail .sheet')
        verify_comparison(page,detail)
        close_species(page)
        expect(page.locator('#speciesSearch')).to_have_value('Pimpelmees')
        expect(page.locator('#guideGroupFilter')).to_have_value('10')
        page.locator('#guideAll').click()
        verify_maps(page)
        if offline:
            page.wait_for_function('navigator.serviceWorker.controller !== null',timeout=30000)
            ctx.set_offline(True)
            page.reload(wait_until='domcontentloaded')
            page.locator('#birdspotSplash').wait_for(state='detached',timeout=20000)
            guide(page)
            detail = open_bird(page, 'sp114','Boerenzwaluw')
            detail.locator('[data-guide-anchor=guideDistribution]').click()
            expect(detail.locator('.guide-map-badge')).to_have_text('Nederland · juli')
            assert detail.locator('.guide-month-mark').count() >= 10
        ctx.close()
        print(f'PASS soortdetail, vergelijking en maandkaart op {width}×{height}, {theme}',flush=True)


def capture(browser, base):
    context = browser.new_context(viewport={'width':390,'height':1050}, is_mobile=True,has_touch=True,
                                  color_scheme='dark',reduced_motion='reduce')
    page = context.new_page()
    page.goto(base,wait_until='domcontentloaded')
    page.locator('#birdspotSplash').wait_for(state='detached',timeout=20000)
    guide(page)
    detail = open_bird(page,'sp030','Pimpelmees')
    detail.locator('.sd-hero-photo img').evaluate('img => img.decode()')
    screenshot(page,'01-Soortdetail-Pimpelmees.png')
    detail.get_by_role('button',name='Vergelijk met Koolmees',exact=True).click()
    comparison = page.get_by_role('dialog',name='Vergelijk soorten',exact=True)
    comparison.locator('.guide-compare-photo img').evaluate_all('imgs => Promise.all(imgs.map(img => img.decode()))')
    screenshot(page,'02-Vergelijk-Pimpelmees-Koolmees.png')
    comparison.get_by_role('button',name='Terug naar soortdetail').click()
    close_species(page)
    detail = open_bird(page,'sp114','Boerenzwaluw')
    detail.locator('[data-guide-anchor=guideDistribution]').click()
    screenshot(page,'03-Maandkaart-Boerenzwaluw.png')
    context.close()


if __name__ == '__main__':
    with Server(('127.0.0.1',0),Quiet) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser = pw.chromium.launch()
        base = f'http://127.0.0.1:{server.server_address[1]}/'
        review(browser,base)
        verify_photo_roles(browser,base)
        if SHOTS:
            capture(browser,base)
