"""Verify the integrated Aviandra follow-up through its real entry points."""
import argparse
import threading
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from test_aviandra_review import VERSION, check_targets, choose_trait, contrast, home, no_overflow, open_app
from test_cinematic_wetland import Quiet, Server


SIZES = ((320, 568), (360, 780), (390, 844), (430, 932), (1366, 1024))
LANGUAGES = {
    'nl': ('Nederlands', 'Profiel & instellingen', 'Instellingen', 'Vogel vinden', 'Visdief', 'Waar', 'Pimpelmees'),
    'en': ('English', 'Profile & settings', 'Settings', 'Find a bird', 'Common Tern', 'Distribution', 'Eurasian Blue Tit'),
    'de': ('Deutsch', 'Profil & Einstellungen', 'Einstellungen', 'Vogel bestimmen', 'Flussseeschwalbe', 'Verbreitung', 'Blaumeise'),
}
THEMES = ('dark', 'medium', 'light')
FILTER_LABELS = {
    'nl': ('Habitat', 'Staartlengte', 'Staartvorm', 'Zoet water & oever', 'Duikt', 'Zwemt'),
    'en': ('Habitat', 'Tail length', 'Tail shape', 'Fresh water & banks', 'Dives', 'Swims'),
    'de': ('Lebensraum', 'Schwanzlänge', 'Schwanzform', 'Süßwasser & Ufer', 'Taucht', 'Schwimmt'),
}
PHOTO_LANGUAGES = {
    'nl': ('sluitertijd', 'Sluitertijd', 'Hoe beweegt de vogel?', 'Weerlocatie', 'Breedtegraad'),
    'en': ('shutter speed', 'Shutter speed', 'How is the bird moving?', 'Weather location', 'Latitude'),
    'de': ('Verschlusszeit', 'Verschlusszeit', 'Wie bewegt sich der Vogel?', 'Wetterstandort', 'Breitengrad'),
}


def settings(page):
    page.locator('#appAccountButton').click()
    expect(page.locator('#profileAvatarHeading')).to_be_visible()


def select_language(page, language):
    toggle = page.locator('#profileLanguageToggle')
    if not toggle.evaluate('el => el.parentElement.open'):
        toggle.click()
    target = page.locator(f'.profile-language label:has(input[value="{language}"])')
    target.click()
    expect(page.locator('html')).to_have_attribute('lang', language)
    expect(page.locator('#profileLanguage input:checked')).to_have_value(language)
    expect(page.locator('#profileLanguageToggle .profile-language__value')).to_have_text(LANGUAGES[language][0])
    expect(page.locator('#profileAvatarHeading')).to_have_text(LANGUAGES[language][1])
    assert page.locator('#profileLanguage').evaluate('el => el.open')


def select_theme(page, theme):
    page.locator('#profileOpenSettings').click()
    expect(page.locator('#settingsHeading')).to_be_visible()
    page.locator(f'.profile-appearance label:has(input[value="{theme}"])').click()
    expect(page.locator('html')).to_have_attribute('data-theme', theme)
    page.emulate_media(color_scheme='light' if theme == 'dark' else 'dark')
    expect(page.locator('html')).to_have_attribute('data-theme', theme)
    expect(page.locator('.profile-appearance input:checked')).to_have_value(theme)
    contrast(page, '#settingsHeading', '.profile-review__preferences')
    contrast(page, '.profile-appearance label:has(:checked)', '.profile-appearance label:has(:checked)')
    expect(page.locator('.profile-appearance label').filter(has=page.locator('input:checked'))).to_be_visible()
    page.locator('#screen-profile .profile-back').click()
    expect(page.locator('#profileAvatarHeading')).to_be_visible()


def home_frame(page):
    expect(page.locator('#featuredBirdImage')).to_be_visible()
    expect(page.locator('#slideshow')).to_have_attribute('data-bird-id', 'sp165')
    page.locator('#featuredBirdImage').evaluate('img => img.decode()')
    page.locator('#main-view').evaluate('el => el.scrollTop=0')
    geometry = page.evaluate("""() => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      const p = rect('#slideshow'), i = rect('#featuredBirdImage');
      const f = rect('.home-identify'), m = rect('#homeMoreFeatures'), a = rect('.home-phototip');
      return {order: p.bottom <= f.top && f.bottom <= m.top && m.bottom <= a.top,
        full: i.top >= p.top && i.bottom <= p.bottom && i.left >= p.left && i.right <= p.right
          && getComputedStyle(document.getElementById('featuredBirdImage')).objectFit === 'contain',
        touchTarget: f.height >= 44, plus: rect('#fab').width >= 44};
    }""")
    assert all(geometry.values()), geometry
    finder = page.locator('.home-identify')
    finder.scroll_into_view_if_needed()
    assert finder.evaluate("""button => {
      const {left, top, width, height, bottom} = button.getBoundingClientRect();
      const nav = document.querySelector('#app-nav').getBoundingClientRect();
      return top >= 0 && bottom <= nav.top + 1 && button.contains(document.elementFromPoint(left+width/2, top+height/2));
    }""")
    contrast(page, '.home-identify strong', '.home-identify')
    no_overflow(page)


def dual_vagrant_route(page, outfile):
    page.locator('#app-nav [data-route="species"]').click()
    page.locator('#speciesCollection').click()
    page.locator('#guideCollectionTabs [data-collection="vagrants"]').click()
    expect(page.locator('[data-vagrant-section=historic]')).not_to_have_attribute('open', '')
    assert page.locator('[data-vagrant-section=historic] [data-guide-bird]').evaluate_all('xs => xs.map(x => x.dataset.guideBird).sort()') == ['sp376', 'sp479']
    page.screenshot(path=str(outfile / '03-Dwaalgasten-Mijn-soorten.png'))
    search = page.locator('#speciesSearch')
    search.fill('Ringsnaveleend')
    page.locator('[data-guide-bird=sp362]').click()
    expect(page.locator('.guide-detail.open')).to_have_attribute('data-species-id', 'sp362')
    page.go_back()
    expect(search).to_have_value('Ringsnaveleend')
    expect(page.locator('[data-guide-bird=sp362]')).to_be_focused()
    page.locator('#guideCatalogue').click()
    page.locator('[data-guide-view="Groepen"]').click()
    tile = page.locator('[data-guide-group=vagrants]')
    tile.click()
    expect(tile).to_have_attribute('aria-pressed', 'true')
    page.screenshot(path=str(outfile / '04-Dwaalgasten-Groepen.png'))
    search.fill('Aythya collaris')
    page.locator('[data-guide-bird=sp362]').click()
    expect(page.locator('.guide-detail.open')).to_have_attribute('data-species-id', 'sp362')
    page.go_back()
    expect(search).to_have_value('Aythya collaris')
    expect(tile).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('[data-guide-bird=sp362]')).to_be_focused()
    search.fill('Siberische Lijster')
    expect(page.locator('[data-vagrant-section=rare] [data-guide-bird=sp537]')).to_be_visible()
    search.fill('Bandijsvogel')
    history = page.locator('[data-vagrant-section=historic]')
    history.locator('summary').click()
    history.locator('[data-guide-bird=sp479]').click()
    expect(page.locator('.guide-detail.open')).to_have_attribute('data-species-id', 'sp479')
    page.go_back()
    expect(history).to_have_attribute('open', '')
    print(f'PASS {VERSION} Dwaalgasten · beide routes, stabiele ID’s, zoeken, focus, selectie en aanvaarde historische gevallen', flush=True)


def finder_filters(page, language, outfile):
    habitat_label, length_label, shape_label, water_label, dives_label, swims_label = FILTER_LABELS[language]
    folds = page.locator('.identify-folds details')
    assert folds.evaluate_all('elements => elements.map(el => el.dataset.collapse)') == ['habitat', 'tail', 'behavior']
    for fold in folds.all():
        fold.locator('summary').press('Enter')
        expect(fold).to_have_attribute('open', '')
    expect(folds.first.locator('summary')).to_have_text(habitat_label)
    expect(page.locator('.identify-tail-part h3')).to_have_text([length_label, shape_label])
    expect(page.locator('.identify-grid--habitat button')).to_have_count(8)
    expect(page.locator('.identify-grid--behavior button')).to_have_count(8)
    expect(page.locator('.identify-grid--tailLength button')).to_have_count(3)
    expect(page.locator('.identify-grid--tailShape button')).to_have_count(4)
    original_size = page.viewport_size
    for width, height in SIZES:
        page.set_viewport_size({'width':width, 'height':height})
        check_targets(page, '.identify-folds', 'button,summary')
        no_overflow(page)
    page.set_viewport_size(original_size)
    contrast(page, '.identify-grid--habitat button', '.identify-grid--habitat button')
    contrast(page, '.identify-grid--behavior button', '.identify-grid--behavior button')

    length = choose_trait(page, 'tailLength', 'long')
    shape = choose_trait(page, 'tailShape', 'forked')
    expect(length).to_have_attribute('aria-pressed', 'true')
    expect(shape).to_have_attribute('aria-pressed', 'true')
    page.locator('.identify-submit').click()
    swallow = page.locator('[data-result-bird]').first
    expect(swallow).to_have_attribute('data-result-bird', 'sp114')
    expect(swallow).to_contain_text(length_label)
    expect(swallow).to_contain_text(shape_label)
    page.locator('[data-identify-clear]').click()

    for field, selected, third in (
        ('habitat', ('freshwater', 'reedMarsh'), 'woods'),
        ('behavior', ('dives', 'swims'), 'hovers'),
    ):
        first = choose_trait(page, field, selected[0])
        second = choose_trait(page, field, selected[1])
        expect(first.locator('.identify-check')).to_be_visible()
        expect(second.locator('.identify-check')).to_be_visible()
        blocked = choose_trait(page, field, third)
        expect(blocked).to_have_attribute('aria-pressed', 'false')
        notice = f'[data-limit-notice={field}]'
        expect(page.locator(notice)).not_to_have_text('')
        contrast(page, notice, f'details[data-collapse={field}]')
        second.click()
        blocked.click()
        expect(blocked).to_have_attribute('aria-pressed', 'true')
        blocked.click()
        second.click()
        expect(page.locator(f'[data-field={field}][aria-pressed=true]')).to_have_count(2)

    if outfile:
        page.locator('.identify-folds').evaluate("""el => {
          const body = el.closest('.identify-body');
          body.scrollTop += el.getBoundingClientRect().top - body.getBoundingClientRect().top - 4;
        }""")
        page.screenshot(path=str(outfile / '02b-Habitat-Staart-Gedrag.png'))
    page.locator('.identify-submit').click()
    kingfisher = page.locator('[data-result-bird=sp075]')
    expect(kingfisher).to_contain_text(water_label)
    expect(kingfisher).to_contain_text(dives_label)
    expect(kingfisher).not_to_contain_text(swims_label)
    assert 1 <= page.locator('[data-result-bird]').count() <= 4
    if outfile:
        page.locator('.identify-result__image img').evaluate_all("""images => Promise.all(images.map(image => {
          image.loading = 'eager';
          return image.decode().catch(() => {});
        }))""")
        page.screenshot(path=str(outfile / '02c-Resultaten-met-Habitat-en-Gedrag.png'))
    kingfisher.click()
    expect(page.locator('.guide-detail.open')).to_have_attribute('data-species-id', 'sp075')
    page.go_back()
    expect(kingfisher).to_be_focused()
    expect(folds.first).to_have_attribute('open', '')
    expect(page.locator('[data-field=habitat][aria-pressed=true]')).to_have_count(2)
    expect(page.locator('[data-field=behavior][aria-pressed=true]')).to_have_count(2)
    page.locator('[data-identify-clear]').click()
    expect(page.locator('.identify-screen [data-field][aria-pressed=true]')).to_have_count(0)
    expect(page.locator('.identify-results')).to_be_hidden()


def finder(page, language, outfile=None):
    page.locator('.home-identify').click()
    expect(page.locator('.identify-heading h1')).to_have_text(LANGUAGES[language][3])
    expect(page.locator('.identify-grid--size small')).to_have_text(['6–20 cm', '21–40 cm', '41–80 cm', '81–170 cm'])
    expect(page.locator('.identify-grid--legs small')).to_have_text(['1–3 cm', '3–6 cm', '7–15 cm', '16–40 cm'])
    shapes = page.locator('.identify-grid--size .identify-art, .identify-grid--legs .identify-art, .identify-grid--bill .identify-art').evaluate_all("""icons => icons.map(svg => {
      const view = svg.viewBox.baseVal;
      return [...svg.querySelectorAll('path,circle')].every(part => {
        const b = part.getBBox();
        return b.x >= view.x + 2 && b.y >= view.y + 2 && b.x+b.width <= view.x+view.width-2 && b.y+b.height <= view.y+view.height-2;
      });
    })""")
    assert shapes == [True] * 12
    initial_size = page.viewport_size
    for width, height in SIZES:
        page.set_viewport_size({'width':width, 'height':height})
        metrics = page.locator('.identify-choice:has(> .identify-art):visible').evaluate_all("""buttons => buttons.map(button => {
          const target = button.getBoundingClientRect();
          const svg = button.querySelector('.identify-art').getBoundingClientRect();
          return { field: button.dataset.field, y: target.y, width: target.width, height: target.height,
            within: svg.left >= target.left && svg.right <= target.right && svg.top >= target.top && svg.bottom <= target.bottom };
        })""")
        assert len(metrics) == 12
        assert all(len({target['y'] for target in metrics if target['field'] == field}) == 1 for field in ('size', 'legs', 'bill'))
        assert all(target['within'] and min(target['width'], target['height']) >= 44 for target in metrics), (language, width, metrics)
        no_overflow(page)
    page.set_viewport_size(initial_size)
    for fold in page.locator('.identify-folds details').all():
        summary = fold.locator('summary')
        summary.press('Enter')
        expect(fold).to_have_attribute('open', '')
        summary.press('Enter')
        expect(fold).not_to_have_attribute('open', '')
    contrast(page, '.identify-heading p', '.identify-screen')
    contrast(page, '.identify-submit', '.identify-submit')
    for key in ('blue','yellow','white'):
        swatch = page.locator(f'[data-field=colors][data-key={key}]')
        swatch.click()
    assert page.locator('.identify-grid--colors [aria-pressed=true]').count() == 2
    expect(page.locator('.identify-notice')).not_to_have_text('')
    contrast(page, '.identify-notice', '.identify-screen')
    page.locator('.identify-submit').click()
    result = page.locator('[data-result-bird=sp030]')
    expect(result).to_contain_text(LANGUAGES[language][6])
    assert page.locator('[data-result-bird]').count() <= 4
    result.click()
    expect(page.locator('.guide-detail.open')).to_have_attribute('data-species-id', 'sp030')
    expect(page.locator('#guideDetailSpeciesName')).to_have_text(LANGUAGES[language][6])
    page.go_back()
    expect(result).to_be_focused()
    expect(page.locator('[data-field=colors][data-key=yellow]')).to_have_attribute('aria-pressed', 'true')
    no_overflow(page)
    if outfile:
        page.locator('.identify-body').evaluate('el => el.scrollTop=0')
        page.screenshot(path=str(outfile / '02-Vogel-vinden.png'))
    page.locator('[data-identify-clear]').click()
    finder_filters(page, language, outfile)


def map_route(page, language):
    page.locator('#homeSearchTrigger').click()
    page.locator('#homeSearch').fill(LANGUAGES[language][6])
    page.locator('#appSearchDialog').get_by_role('button', name=LANGUAGES[language][6]).first.click()
    page.get_by_role('tab', name=LANGUAGES[language][5], exact=True).click()
    for layer in ('records', 'annual', 'breed'):
        page.locator(f'[data-month-layer={layer}]').click()
        expect(page.locator('.guide-map-card')).to_have_attribute('data-active-map-layer', layer)
        expect(page.locator('.guide-month-svg')).to_be_visible()
    page.locator('[data-month-layer=records]').click()
    selector = page.locator('#guideMonthSelect')
    selector.select_option('7')
    expect(page.locator('#guideMonthInput')).to_have_attribute('aria-valuetext', {'nl':'juli', 'en':'July', 'de':'Juli'}[language])
    contrast(page, '.guide-source-facts dt', '.guide-month-source')
    page.go_back()
    page.locator('#app-nav [data-route=map]').click()
    expect(page.locator('#screen-map')).to_be_visible()


def photography_language(page, language):
    term, shutter, question, location, latitude = PHOTO_LANGUAGES[language]
    species = LANGUAGES[language][6]
    search = page.locator('#homeSearchTrigger')
    search.click()
    expect(page.locator('#homeSearch')).to_be_focused()
    contrast(page, '#appSearchTitle', '#appSearchDialog')
    page.locator('#homeSearch').fill(f'{species} {term}')
    dialog = page.locator('#appSearchDialog')
    dialog.get_by_role('button', name=species, exact=False).first.click()
    expect(page.locator('#photoSpecies')).to_have_text(species)
    expect(page.locator('[data-photo-settings] dt', has_text=shutter)).to_be_visible()
    location_picker = page.locator('[data-photo-location-pick]')
    expect(location_picker).to_have_accessible_name(location)
    location_picker.click()
    sheet = page.locator('.manual-pin-sheet')
    expect(sheet.get_by_text(latitude, exact=True)).to_be_visible()
    expect(sheet.locator('#pinConfirm')).to_be_disabled()
    contrast(page, '.manual-pin-sheet h2', '.manual-pin-sheet')
    page.keyboard.press('Escape')
    expect(location_picker).to_be_focused()
    page.locator('#photoQuizTab').click()
    expect(page.locator('#photoQuestion')).to_have_text(question)
    for value in ('flight', 'bright', 'near', 'shutter'):
        page.locator(f'label:has(input[data-quiz-answer][value={value}])').click()
        page.locator('[data-quiz-next]').click()
    expect(page.locator('.photography__result dt', has_text=shutter)).to_be_visible()
    no_overflow(page)
    home(page)


def weather(page, language, width):
    pick = page.locator('.home-weather__pick')
    expect(pick).to_be_visible()
    title = page.locator('#homeWeatherToggle .home-disclosure__label')
    for enlarge in (False, True, False):
        title.evaluate("""(node, large) => { node.style.fontSize = large ? '1.8rem' : '';
            node.style.letterSpacing = large ? '.08em' : ''; }""", enlarge)
        bounds = title.evaluate("""node => {
          const a = node.getBoundingClientRect(), b = document.querySelector('.home-weather__pick').getBoundingClientRect();
          return { a: a.toJSON(), b: b.toJSON(),
            intersect: a.left < b.right-1 && a.right > b.left+1 && a.top < b.bottom-1 && a.bottom > b.top+1 };
        }""")
        assert not bounds['intersect'], (language, width, enlarge, bounds)
    pick.click()
    expect(page.get_by_role('dialog')).to_be_visible()
    page.keyboard.press('Escape')
    expect(page.get_by_role('dialog')).to_have_count(0)


def verify(browser, origin, folder):
    context = browser.new_context(viewport={'width':390, 'height':844}, is_mobile=True, has_touch=True,
                                  color_scheme='dark', reduced_motion='reduce')
    context.add_init_script("""localStorage.setItem('aviandra-location-requested','1');
      Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition(_, reject){reject({code:1})},watchPosition(){return 1},clearWatch(){}}});""")
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    open_app(page, origin)
    saved = page.evaluate("""async () => {
      const { addSightings } = await import('/src/data/sightings.js');
      await addSightings([{ id:'test-vervolg-opslag', speciesId:'sp050', speciesName:'Roodborst',
        date:'2026-11-04', count:1, observationMethod:'seen', identificationSource:'self',
        locationName:'Home', notes:'Eigen notitie – English und Deutsch', photoIds:[] }]);
      return localStorage.getItem('birdspot-sightings');
    }""")
    settings(page)
    select_theme(page, 'dark')
    home(page)
    home_frame(page)
    page.locator('#main-view').evaluate('el => el.scrollTop=0')
    page.screenshot(path=str(folder / '01-Home.png'))
    dual_vagrant_route(page, folder)
    home(page)
    finder(page, 'nl', folder)
    for language in LANGUAGES:
        home(page)
        settings(page)
        select_language(page, language)
        if language == 'nl':
            page.screenshot(path=str(folder / '05-Taalkeuze.png'))
        for theme in THEMES:
            select_theme(page, theme)
            if language == 'nl':
                page.set_viewport_size({'width':390,'height':844})
                page.locator('#profileLanguageToggle').evaluate('el => el.parentElement.open = true')
                page.locator('#main-view').evaluate('el => el.scrollTop=0')
                page.screenshot(path=str(folder / f'06-Weergave-{theme}.png'))
            home(page)
            expect(page.locator('#featuredBirdName')).to_have_text(LANGUAGES[language][4])
            for width,height in SIZES:
                page.set_viewport_size({'width':width,'height':height})
                home_frame(page)
            page.set_viewport_size({'width':320,'height':568})
            weather(page, language, 320)
            photography_language(page, language)
            finder(page, language)
            home(page)
            map_route(page, language)
            home(page)
            settings(page)
            print(f'PASS {VERSION} {language}/{theme} · 320/360/390/430/1366 Home en vogelfilters, 320 weer, zoeken, fotografie, quiz, gids, kaart, profiel en contrast', flush=True)
    expect(page.locator('#appVersion')).to_have_attribute('data-version', VERSION, timeout=60000)
    expect(page.locator('#appVersion')).to_have_attribute('data-offline', 'true', timeout=60000)
    context.set_offline(True)
    page.reload(wait_until='domcontentloaded')
    expect(page.locator('html')).to_have_attribute('lang', 'de')
    expect(page.locator('html')).to_have_attribute('data-theme', 'light')
    expect(page.locator('#profileAvatarHeading')).to_have_text(LANGUAGES['de'][1])
    home(page)
    finder(page, 'de')
    assert page.evaluate("localStorage.getItem('birdspot-sightings')") == saved
    assert not errors, errors
    print(f'PASS {VERSION} herstart offline · taal, weergave en de nieuwe vogelfilters blijven beschikbaar', flush=True)
    context.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--proof-dir', type=Path, default=Path('tests/screenshots'))
    args = parser.parse_args()
    args.proof_dir.mkdir(parents=True, exist_ok=True)
    with Server(('127.0.0.1', 0), Quiet) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        with pw.chromium.launch() as browser:
            verify(browser, f'http://127.0.0.1:{server.server_address[1]}/', args.proof_dir)
