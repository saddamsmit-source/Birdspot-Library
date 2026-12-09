"""Integrated five-screen route and visual captures through Aviandra's own entry points."""
import argparse
import datetime as dt
import os
import re
import threading
from pathlib import Path

from playwright.sync_api import TimeoutError as PlaywrightTimeoutError, expect, sync_playwright

from test_cinematic_wetland import Quiet, Server

ROOT = Path(__file__).resolve().parents[1]
VISDIEF = dt.datetime(2027, 3, 16, 11, tzinfo=dt.timezone.utc)
VERSION = re.search(r"APP_VERSION = '([^']+)'", (ROOT / 'sw.js').read_text()).group(1)


def open_app(page, origin):
    page.clock.set_fixed_time(VISDIEF)
    page.goto(origin, wait_until='domcontentloaded')
    skip = page.locator('#birdspotSplashSkip')
    if skip.is_visible():
        try:
            skip.click(timeout=1500)
        except PlaywrightTimeoutError:
            # The intro may have finished while Playwright waited for a stable tap target.
            pass
    page.locator('#birdspotSplash').wait_for(state='detached')
    expect(page.locator('#homeSearchTrigger')).to_be_visible()


def search(page, query=None, name=None):
    trigger = page.locator('#homeSearchTrigger')
    trigger.click()
    field = page.locator('#homeSearch')
    expect(field).to_be_focused()
    if query is not None:
        field.fill(query)
    if name:
        page.locator('#appSearchDialog').get_by_role('button', name=name).first.click()


def home(page):
    page.locator('#app-nav [data-route="home"]').click()
    expect(page.locator('#homeSearchTrigger')).to_be_visible()


def no_overflow(page):
    sizes = page.evaluate('''() => [...document.querySelectorAll(
      '#main-view,#screen-home,#screen-identify,#screen-profile,#appSearchDialog,.signature-species-detail-sheet')
    ].filter(x => x.getClientRects().length).map(x => [x.id || x.className, x.scrollWidth - x.clientWidth])''')
    assert all(delta <= 1 for _, delta in sizes), sizes


def check_targets(page, scope, selectors):
    controls = page.locator(scope).locator(selectors).all()
    assert controls, (scope, selectors)
    for control in controls:
        if not control.is_visible():
            continue
        box = control.bounding_box()
        assert box['width'] >= 43.8 and box['height'] >= 43.8, (control.inner_text(), box)


def contrast(page, foreground, background, minimum=4.5):
    ratio = page.evaluate('''([fg, bg]) => {
      function luminance(css) {
        const c = css.match(/[\\d.]+/g).slice(0, 3).map(v => {
          const s = Number(v) / 255;
          return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4;
        });
        return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
      }
      const a = luminance(getComputedStyle(document.querySelector(fg)).color);
      const b = luminance(getComputedStyle(document.querySelector(bg)).backgroundColor);
      return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    }''', [foreground, background])
    assert ratio >= minimum, (foreground, background, ratio)


STEP_FOR_FIELD = {
    'size': 0, 'legs': 0, 'colors': 1, 'bill': 2, 'tailLength': 2, 'tailShape': 2,
    'habitat': 3, 'behavior': 4,
}


def step_button(page, step):
    return page.locator(f'[data-identify-step="{step}"]')


def check_step(page, step):
    expect(page.locator('[data-identify-step][aria-expanded=true]')).to_have_count(1)
    expect(page.locator('.identify-step__panel:visible')).to_have_count(1)
    button = step_button(page, step)
    expect(button).to_have_attribute('aria-expanded', 'true')
    expect(page.locator(f'#identify-step-panel-{step}')).to_be_visible()
    return button


def open_step(page, step):
    button = step_button(page, step)
    if button.get_attribute('aria-expanded') != 'true':
        button.click()
    return check_step(page, step)


def choose_trait(page, field, key):
    open_step(page, STEP_FOR_FIELD[field])
    choice = page.locator(f'[data-field="{field}"][data-key="{key}"]')
    choice.click()
    return choice


def show_possible_species(page):
    open_step(page, 4)
    page.locator('[data-identify-next]').click()
    expect(page.locator('.identify-results')).to_be_visible()


def map_display(page, species='Pimpelmees'):
    search(page, species, species)
    page.locator('#sdTab-waar').click()
    return page.locator('.guide-month-map')


def capture(page, folder, name):
    if not folder:
        return
    page.evaluate('document.fonts.ready')
    page.screenshot(path=folder / name)


def layout_check(browser, origin, width, height, theme):
    with browser.new_context(viewport={'width': width, 'height': height}, is_mobile=width < 700,
                             has_touch=width < 700, color_scheme=theme, reduced_motion='reduce',
                             service_workers='block') as context:
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        open_app(page, origin)
        photo = page.locator('#featuredBirdImage')
        expect(page.locator('#featuredBirdName')).to_have_text('Visdief')
        photo.evaluate('img => img.decode()')
        expect(photo).to_have_css('object-fit', 'contain')
        assert photo.evaluate('img => img.naturalWidth > 0 && img.naturalHeight > 0')
        check_targets(page, '#screen-home', '#homeSearchTrigger,#appAccountButton,.home-identify,.field-featured-actions button,.field-featured-actions summary')
        header = page.locator('.app-header').evaluate('el => [...el.children].map(c => [c.offsetTop, c.getBoundingClientRect().right])')
        assert max(y for y, _ in header) - min(y for y, _ in header) <= 5, header
        no_overflow(page)
        contrast(page, '#homeSearchTrigger span', '#homeSearchTrigger')
        search(page)
        expect(page.get_by_text('Snel naar', exact=True)).to_be_visible()
        contrast(page, '#appSearchTitle', '#appSearchDialog')
        contrast(page, '.app-search-result strong', '.app-search-stack')
        check_targets(page, '#appSearchDialog', 'button')
        no_overflow(page)
        page.keyboard.press('Escape')
        expect(page.locator('#homeSearchTrigger')).to_be_focused()
        page.locator('.home-identify').click()
        expect(check_step(page, 0)).to_be_focused()
        check_targets(page, '#screen-identify', 'button,summary')
        contrast(page, '.identify-heading p', '.identify-screen')
        contrast(page, '.identify-submit', '.identify-submit')
        no_overflow(page)
        home(page)
        page.locator('#appAccountButton').click()
        expect(page.locator('#profileStatusHeading')).to_be_visible()
        check_targets(page, '#screen-profile', 'button')
        contrast(page, '#profileAvatarHeading', '#screen-profile')
        contrast(page, '#profileOpenSightings span', '#profileOpenSightings')
        contrast(page, '#btnExport', '#btnExport')
        no_overflow(page)
        home(page)
        where = map_display(page)
        expect(where.locator('svg.guide-month-svg')).to_be_visible()
        contrast(page, '.guide-source-facts dt', '.guide-month-source')
        check_targets(page, '.guide-month-map', 'button,summary,select,input[type="range"]')
        no_overflow(page)
        assert not errors, errors
    print(f'PASS layout, focus, touch and contrast {width}×{height} {theme}', flush=True)


def integration(browser, origin, folder):
    with browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
                             color_scheme='dark', reduced_motion='reduce', accept_downloads=True) as context:
        page = context.new_page()
        open_app(page, origin)

        paces = [
            ('Vogelfotografie', 'Vogelfotografie', '#photoTipsTab[aria-selected="true"]'),
            ('tips tricks', 'Tips & tricks', '#photoTipsTab[aria-selected="true"]'),
            ('instellingenquiz', 'Sneladvies', '#photoAdviceTab[aria-selected="true"]'),
            ('oefenquiz', 'Oefenquiz', '#photoQuizTab[aria-selected="true"]'),
            ('iso', 'Camera-instellingen', '#photoCameraTitle'),
            ('Eurasian blue tit diafragma', 'Foto-instellingen · Pimpelmees', '#photoCameraTitle'),
        ]
        for query, label, destination in paces:
            search(page, query, label)
            expect(page.locator(destination)).to_be_visible()
            if 'Pimpelmees' in label:
                expect(page.locator('#photoSpecies')).to_have_text('Pimpelmees')
            page.locator('.photography__back').click()
            expect(page.locator('#homeSearchTrigger')).to_be_focused()
        search(page, 'gouden uur', 'Gouden uur')
        expect(page.locator('#sunSection')).to_be_visible()
        page.go_back()
        expect(page.locator('#homeSearchTrigger')).to_be_focused()
        print('PASS search destinations and back focus', flush=True)

        page.locator('.home-identify').click()
        expect(check_step(page, 0)).to_be_focused()
        expect(page.locator('.identify-progress')).to_have_text('Stap 1 van 5')
        choose_trait(page, 'size', 'veryLarge')
        choose_trait(page, 'legs', 'long')
        page.locator('[data-identify-next]').press('Enter')
        expect(check_step(page, 1)).to_be_focused()
        expect(step_button(page, 0)).to_contain_text('Zeer groot')
        choose_trait(page, 'colors', 'white')
        choose_trait(page, 'colors', 'black')
        third = choose_trait(page, 'colors', 'red')
        expect(third).to_have_attribute('aria-pressed', 'false')
        expect(page.locator('[data-limit-notice=colors]')).to_contain_text('Wis eerst')
        expect(page.locator('[data-field="colors"][aria-pressed="true"]')).to_have_count(2)
        page.locator('[data-identify-next]').click()
        expect(check_step(page, 2)).to_be_focused()
        page.locator('[data-identify-previous]').click()
        expect(check_step(page, 1)).to_be_focused()
        expect(page.locator('[data-field=colors][aria-pressed=true]')).to_have_count(2)
        step_button(page, 2).press('Enter')
        expect(check_step(page, 2)).to_be_focused()
        choose_trait(page, 'bill', 'long')
        for step in (3, 4):  # Leave unknown traits empty and advance.
            page.locator('[data-identify-next]').click()
            expect(check_step(page, step)).to_be_focused()
            assert step_button(page, step).evaluate("""button => {
              const rect = button.getBoundingClientRect();
              const body = button.closest('.identify-body').getBoundingClientRect();
              return rect.top >= body.top - 1 && rect.bottom <= body.bottom + 1;
            }""")
        page.locator('[data-identify-next]').click()
        expect(page.locator('.identify-heading h1')).to_have_text('Mogelijke soorten')
        expect(page.locator('.identify-heading h1')).to_be_focused()
        expect(page.locator('.identify-steps')).to_be_hidden()
        matches = page.locator('[data-result-bird]')
        expect(matches.first).to_contain_text('Ooievaar')
        ids = matches.evaluate_all('rows => rows.map(row => row.dataset.resultBird)')
        assert 1 <= len(ids) == len(set(ids)) <= 4, ids
        capture(page, folder, '07_Vogel_vinden_resultaat_390.png')
        matches.first.click()
        expect(page.locator('#guideDetailSpeciesName')).to_have_text('Ooievaar')
        page.locator('.signature-species-detail-close').click()
        expect(matches.first).to_be_focused()
        expect(page.locator('[data-field="colors"][aria-pressed="true"]')).to_have_count(2)
        expect(page.locator('.identify-chips button')).to_have_count(5)
        white = page.get_by_role('button', name='Wis kenmerk Kleur verenkleed: Wit')
        white.click()
        expect(white).to_have_count(0)
        expect(page.locator('[data-field=colors][data-key=white]')).to_have_attribute('aria-pressed', 'false')
        expect(page.locator('.identify-chips button')).to_have_count(4)
        assert matches.evaluate_all('rows => rows.map(row => row.dataset.resultBird)') == ['sp081', 'sp170']
        page.get_by_role('button', name='Kenmerken aanpassen').click()
        expect(check_step(page, 4)).to_be_focused()
        expect(page.locator('.identify-chips button')).to_have_count(4)
        open_step(page, 1)
        page.get_by_role('button', name='Wis kenmerk Kleur verenkleed: Zwart').click()
        expect(page.locator('[data-field=colors][data-key=black]')).to_have_attribute('aria-pressed', 'false')
        page.locator('[data-identify-clear]').click()
        expect(check_step(page, 0)).to_be_focused()
        expect(page.locator('.identify-chips button')).to_have_count(0)
        capture(page, folder, '08_Vogel_vinden_keuzes_gewist_390.png')
        choose_trait(page, 'tailLength', 'short')
        choose_trait(page, 'behavior', 'swims')
        choose_trait(page, 'size', 'veryLarge')
        choose_trait(page, 'bill', 'conical')
        choose_trait(page, 'colors', 'green')
        choose_trait(page, 'colors', 'brown')
        show_possible_species(page)
        expect(page.get_by_text('Geen onderbouwde soort gevonden.', exact=False)).to_be_visible()
        page.locator('[data-identify-clear]').click()
        show_possible_species(page)
        expect(page.get_by_text('Kies minstens één kenmerk', exact=False)).to_be_visible()
        home(page)
        print('PASS identify selections, matching, no result, back and focus', flush=True)

        page.locator('#appAccountButton').click()
        expect(page.locator('#appVersion')).to_have_attribute('data-version', VERSION)
        assert page.locator('#btnCsv').is_disabled()
        expect(page.locator('#backupStatus')).to_contain_text('Nog geen back-up')
        for action, destination in (
            ('profileOpenSightings', '#screen-sightings'),
            ('profileOpenLists', '#listsHeading'),
            ('profileOpenInsights', '#screen-insights'),
            ('profileOpenFavorites', '#guideResultCount'),
            ('profileOpenSettings', '#settingsHeading'),
        ):
            page.locator('#' + action).click()
            expect(page.locator(destination)).to_be_visible()
            if action == 'profileOpenFavorites':
                expect(page.locator('#speciesOnlyFavorites')).to_have_attribute('aria-pressed', 'true')
            page.go_back()
            expect(page.locator('#' + action)).to_be_focused()

        page.locator('#importFile').set_input_files({'name': 'ongeldig.zip', 'mimeType': 'application/zip', 'buffer': b'ongeldig'})
        expect(page.locator('#btnImport')).to_be_enabled()
        expect(page.locator('#backupStatus')).to_contain_text('Nog geen back-up')
        expect(page.locator('#confirmOverlay')).to_be_hidden()
        print('PASS profile routes, empty profile, actual version and invalid import', flush=True)

        home(page)
        where = map_display(page)
        layers = where.locator('[data-month-layer]')
        assert [x.strip() for x in layers.all_inner_texts()] == ['Waarnemingen', 'Jaarrondkaart', 'Broedkaart']
        slider = where.locator('#guideMonthInput')
        expect(slider).to_have_attribute('aria-valuetext', 'april')
        expect(where.locator('.guide-source-facts')).to_contain_text('3 december 2026')
        svg = where.locator('svg.guide-month-svg')
        markers = svg.locator('.guide-month-mark')
        april = markers.evaluate_all('rows => rows.map(p => [p.getAttribute("cx"),p.getAttribute("cy"),p.dataset.band])')
        assert len(april) >= 10, april
        where.locator('#guideMonthSelect').select_option('5')
        assert markers.evaluate_all('rows => rows.map(p => [p.getAttribute("cx"),p.getAttribute("cy"),p.dataset.band])') != april
        where.locator('#guideMonthSelect').select_option('4')
        initial = svg.get_attribute('viewBox')
        where.get_by_role('button', name='Kaart inzoomen').click()
        zoomed = svg.get_attribute('viewBox')
        svg.press('ArrowRight')
        moved = svg.get_attribute('viewBox')
        assert initial != zoomed != moved
        assert markers.evaluate_all('rows => rows.map(p => [p.getAttribute("cx"),p.getAttribute("cy"),p.dataset.band])') == april
        assert svg.locator('.guide-month-mark:not([data-outside-view])').count() <= len(april)
        layers.filter(has_text='Jaarrondkaart').click()
        expect(where.locator('.guide-source-facts')).to_contain_text('8 november 2026')
        expect(slider).to_be_hidden()
        layers.filter(has_text='Broedkaart').click()
        expect(where.locator('.guide-source-facts')).to_contain_text('NIOO-KNAW via GBIF')
        expect(where.locator('.guide-source-facts')).to_contain_text('broedseizoen 2023')
        expect(where.locator('.guide-month-mark')).to_have_count(2)
        page.locator('.signature-species-detail-close').click()
        where = map_display(page)
        expect(where.locator('[data-month-layer="breed"]')).to_have_attribute('aria-pressed', 'true')
        expect(where.locator('svg.guide-month-svg')).to_have_attribute('viewBox', moved)
        where.locator('[data-month-layer="records"]').click()
        expect(where.locator('#guideMonthInput')).to_have_attribute('aria-valuetext', 'april')
        capture(page, folder, '08_Pimpelmees_geografische_zoom_390.png')
        page.locator('.signature-species-detail-close').click()

        page.wait_for_function('() => Boolean(navigator.serviceWorker.controller)', timeout=90000)
        context.set_offline(True)
        page.reload(wait_until='domcontentloaded')
        where = map_display(page)
        expect(where.locator('.guide-month-mark').first).to_be_visible()
        page.locator('.signature-species-detail-close').click()
        page.locator('.home-identify').click()
        choose_trait(page, 'colors', 'blue')
        choose_trait(page, 'colors', 'yellow')
        show_possible_species(page)
        expect(page.locator('[data-result-bird="sp030"]')).to_be_visible()
        print('PASS real map layers, month, geographic anchoring, back, offline map, search and identification', flush=True)


def reference_images(browser, origin, folder):
    for width, height, step in [(426, 923, 'home'), (431, 913, 'identify'), (432, 911, 'profile-map')]:
        with browser.new_context(viewport={'width': width, 'height': height}, device_scale_factor=2,
                                 is_mobile=True, has_touch=True, color_scheme='dark', reduced_motion='reduce') as context:
            page = context.new_page()
            open_app(page, origin)
            if step == 'home':
                page.locator('#featuredBirdImage').evaluate('img => img.decode()')
                capture(page, folder, '01_Home_Visdief_852.png')
                search(page)
                capture(page, folder, '02_Zoeken_snelmenu_852.png')
                page.locator('#homeSearch').fill('fotografie')
                expect(page.locator('#appSearchDialog').get_by_role('button', name=re.compile('Vogelfotografie'))).to_be_visible()
                capture(page, folder, '06_Zoekresultaten_fotografie_852.png')
            if step == 'identify':
                page.locator('.home-identify').click()
                for field, key in [('size', 'veryLarge'), ('colors', 'white'), ('colors', 'black'), ('legs', 'long'), ('bill', 'long')]:
                    choose_trait(page, field, key)
                page.evaluate('document.querySelector(".identify-body").scrollTop = 0')
                capture(page, folder, '03_Vogel_vinden_862.png')
            if step == 'profile-map':
                page.locator('#appAccountButton').click()
                expect(page.locator('#appVersion')).to_have_attribute('data-offline', 'true', timeout=90000)
                capture(page, folder, '04_Profiel_864.png')
                home(page)
                where = map_display(page)
                expect(where.locator('.guide-month-mark').first).to_be_visible()
                capture(page, folder, '05_Waar_Pimpelmees_april_864.png')
                where.locator('.guide-month-source').scroll_into_view_if_needed()
                capture(page, folder, '09_Waar_bron_en_dekking_864.png')
    with browser.new_context(viewport={'width': 1920, 'height': 1080}, device_scale_factor=2,
                             color_scheme='dark', reduced_motion='reduce') as context:
        page = context.new_page()
        open_app(page, origin)
        page.locator('#featuredBirdImage').evaluate('img => img.decode()')
        capture(page, folder, '10_Home_3840x2160.png')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--proof-dir', type=Path)
    parser.add_argument('--only', choices=['layout', 'integration', 'images'])
    args = parser.parse_args()
    folder = args.proof_dir
    if folder:
        folder.mkdir(parents=True, exist_ok=True)
    with Server(('127.0.0.1', 0), Quiet) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        origin = os.environ.get('AVIANDRA_TEST_URL') or f'http://127.0.0.1:{server.server_address[1]}/'
        with pw.chromium.launch() as browser:
            print(f'Chromium {browser.version} · Aviandra {VERSION}', flush=True)
            if args.only in (None, 'layout'):
                for width, height in ((320, 568), (360, 780), (390, 844), (430, 932), (1366, 1024)):
                    for theme in ('light', 'dark'):
                        layout_check(browser, origin, width, height, theme)
            if args.only in (None, 'integration'):
                integration(browser, origin, folder)
            if folder and args.only in (None, 'images'):
                reference_images(browser, origin, folder)


if __name__ == '__main__':
    main()
