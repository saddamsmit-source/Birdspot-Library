"""Browser acceptance for catalogue layout, history and detail navigation."""
import threading

from playwright.sync_api import expect, sync_playwright
from test_species_detail import Quiet, Server
from test_species_redesign import layout


def open_guide(page, url):
    page.goto(url, wait_until='domcontentloaded')
    page.locator('#birdspotSplash').wait_for(state='detached', timeout=20000)
    page.locator('.nav-item[data-route="species"]').click()
    expect(page.locator('#speciesSearch')).to_be_visible()


def select_layout(page, layout):
    button = page.locator(f'[data-guide-layout="{layout}"]')
    button.click()
    expect(button).to_have_attribute('aria-pressed', 'true')


def guide_rows(page):
    return page.locator('#speciesList .species-row').evaluate_all("""rows => rows.map(row => [
      row.dataset.id, row.querySelector('.species-row__name span').textContent,
      row.querySelector('.species-row__sci').textContent, row.querySelector('.guide-row-meta').textContent,
    ])""")


def recent_ids(page):
    return page.locator('[data-guide-recent-bird]').evaluate_all('cards => cards.map(card => card.dataset.guideRecentBird)')


def open_from_results(page, query, species_id):
    page.locator('#speciesSearch').fill(query)
    page.locator(f'#speciesList [data-id="{species_id}"] .species-row__name').click()
    return page.locator(f'.guide-detail.open[data-species-id="{species_id}"]')


def close_detail(page):
    page.locator('.guide-detail.open .signature-species-detail-close').click()
    expect(page.locator('.guide-detail')).to_have_count(0)


def test_layout(browser, url):
    with browser.new_context(viewport={'width': 390, 'height': 844},
                             reduced_motion='reduce', service_workers='block') as context:
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        open_guide(page, url)
        expect(page.get_by_role('button', name='Lijst', exact=True)).to_have_attribute('aria-pressed', 'true')
        expected = page.evaluate("""async () => {
          const {SPECIES} = await import('/src/data/species.js');
          const {nl} = await import('/src/features/species/guideViews.js');
          return [...SPECIES].sort((a,b) => nl.compare(a.nameNL,b.nameNL)).map(b => b.id);
        }""")
        page.locator('#speciesShowAll').click()
        original = guide_rows(page)
        expect(page.locator('#guideResultCount')).to_have_text(f'{len(expected)} soorten')
        assert [row[0] for row in original] == expected
        headings = page.locator('#speciesList .species-group__label').all_text_contents()
        page.locator('#main-view').evaluate('el => { el.scrollTop = 0; }')
        select_layout(page, 'grid')
        assert guide_rows(page) == original
        assert page.locator('#speciesList .species-group__label').all_text_contents() == headings
        expect(page.locator('#guideResultCount')).to_have_text(f'{len(expected)} soorten')

        page.locator('#speciesSearch').fill('mees')
        page.locator('[data-quick-filter=group]').click()
        page.locator('#guideGroupFilter').select_option('10')
        page.locator('#guideFilterClose').click()
        expect(page.locator('#guideResultCount')).to_have_text('6 soorten')
        one = page.locator('#guide-letter-B .species-row')
        two = page.locator('#guide-letter-K .species-row')
        expect(one).to_have_count(1)
        expect(two).to_have_count(2)
        assert abs(one.bounding_box()['width'] - two.first.bounding_box()['width']) <= 1
        expect(one).to_contain_text('Foto ontbreekt')
        page.locator('#guideLetter').select_option('K')
        expect(page.locator('#guide-label-K')).to_be_focused()
        main = page.locator('#main-view')
        main.evaluate('el => { el.scrollTop = 0; }')
        target = page.locator('#speciesList [data-id="sp029"] .species-row__name')
        target.click()
        scroll = main.evaluate('el => el.scrollTop')
        page.locator('.guide-detail.open .signature-species-detail-close').click()
        expect(target).to_be_focused()
        expect(main).to_have_js_property('scrollTop', scroll)
        expect(page.locator('#speciesSearch')).to_have_value('mees')
        expect(page.locator('#guideGroupFilter')).to_have_value('10')
        expect(page.locator('[data-guide-layout=grid]')).to_have_attribute('aria-pressed', 'true')

        page.locator('[data-guide-view="Groepen"]').click()
        scoped = guide_rows(page)
        select_layout(page, 'list')
        assert guide_rows(page) == scoped
        expect(page.locator('[data-guide-view="Groepen"]')).to_have_attribute('aria-pressed', 'true')
        expect(page.locator('[data-guide-group="10"]')).to_have_attribute('aria-pressed', 'true')
        select_layout(page, 'grid')
        open_guide(page, url)
        expect(page.locator('[data-guide-layout=grid]')).to_have_attribute('aria-pressed', 'true')
        page.evaluate("localStorage.setItem('birdspot-guide-layout', 'ongeldig')")
        open_guide(page, url)
        expect(page.locator('[data-guide-layout=list]')).to_have_attribute('aria-pressed', 'true')
        assert not errors, errors
        print(f'PASS QW01 · {len(expected)} soort-ID’s, volgorde en status gelijk. Groepen, letters, terug en voorkeur.')


def test_recent(browser, url):
    with browser.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce') as context:
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        open_guide(page, url)
        expect(page.locator('#guideRecent')).to_be_hidden()
        fixture = page.evaluate("""async () => {
          const {addSightings} = await import('/src/data/sightings.js');
          const {savePhoto} = await import('/src/data/db.js');
          const blob = await (await fetch('/assets/species/sp030.webp')).blob();
          await addSightings([{id:'qw-sighting',speciesId:'sp030',date:'2026-12-06',
            observationMethod:'seen',certainty:'certain',identificationSource:'self',photoIds:['qw-photo']}]);
          await savePhoto({id:'qw-photo',speciesId:'sp030',sightingId:'qw-sighting',type:blob.type,blob});
          return blob.size;
        }""")
        for i, (name, species_id) in enumerate([
            ('Buidelmees', 'sp265'), ('Goudhaantje', 'sp063'), ('IJsvogel', 'sp075'), ('Pimpelmees', 'sp030'),
        ]):
            expect(open_from_results(page, name, species_id)).to_be_visible()
            close_detail(page)
            assert recent_ids(page)[0] == species_id
            assert len(recent_ids(page)) == min(i + 1, 3)
            if i == 0:
                expect(page.locator('#guideRecentCards')).to_contain_text('Foto ontbreekt')
        assert recent_ids(page) == ['sp030', 'sp075', 'sp063']

        page.get_by_role('button', name='Recent bekeken inklappen').click()
        expect(page.locator('#guideRecentCards')).to_be_hidden()
        page.get_by_role('button', name='Recent bekeken uitklappen').click()
        expect(page.locator('#guideRecentCards')).to_be_visible()
        page.locator('#speciesSearch').fill('Pimpelmees')
        page.locator('[data-quick-filter=group]').click()
        page.locator('#guideGroupFilter').select_option('10')
        page.locator('#guideFilterClose').click()
        select_layout(page, 'grid')
        expect(page.locator('#guideResultCount')).to_have_text('1 soort')
        recent = page.locator('[data-guide-recent-bird="sp063"]')
        recent.click()
        expect(page.locator('.guide-detail.open[data-species-id="sp063"]')).to_be_visible()
        close_detail(page)
        expect(recent).to_be_focused()
        expect(page.locator('#speciesSearch')).to_have_value('Pimpelmees')
        expect(page.locator('#guideGroupFilter')).to_have_value('10')
        expect(page.locator('[data-guide-layout=grid]')).to_have_attribute('aria-pressed', 'true')
        assert recent_ids(page) == ['sp063', 'sp030', 'sp075']

        page.wait_for_function('() => !!navigator.serviceWorker.controller', timeout=25000)
        context.set_offline(True)
        page.close()
        page = context.new_page()
        page.on('pageerror', lambda error: errors.append(str(error)))
        open_guide(page, url)
        assert recent_ids(page) == ['sp063', 'sp030', 'sp075']
        expect(page.locator('[data-guide-layout=grid]')).to_have_attribute('aria-pressed', 'true')
        page.get_by_role('button', name='Kijkgeschiedenis wissen').click()
        expect(page.locator('#guideRecent')).to_be_hidden()
        page.close()
        page = context.new_page()
        open_guide(page, url)
        expect(page.locator('#guideRecent')).to_be_hidden()
        retained = page.evaluate("""async () => {
          const {getSightings} = await import('/src/data/sightings.js');
          const {getPhoto} = await import('/src/data/db.js');
          const record = (await getSightings()).find(item => item.id === 'qw-sighting');
          return [record?.photoIds?.[0], (await getPhoto('qw-photo'))?.blob?.size,
            localStorage.getItem('birdspot-guide-recent')];
        }""")
        assert retained == ['qw-photo', fixture, None], retained
        assert not errors, errors
        print('PASS QW02 · eerste, vierde en herhaalde opening, inklappen, filter, wissen, offline openen en eigen media.')


def test_browsing(browser, url):
    with browser.new_context(viewport={'width': 390, 'height': 844},
                             reduced_motion='reduce', service_workers='block') as context:
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        open_guide(page, url)
        page.locator('#speciesSearch').fill('mees')
        page.locator('[data-quick-filter=group]').click()
        page.locator('#guideGroupFilter').select_option('10')
        page.locator('#guideFilterClose').click()
        select_layout(page, 'grid')
        ids = [row[0] for row in guide_rows(page)]
        sheet = page.locator('.guide-detail.open')
        previous = sheet.get_by_role('button', name='Vorige soort', exact=True)
        following = sheet.get_by_role('button', name='Volgende soort', exact=True)
        origin = page.locator(f'#speciesList [data-id="{ids[0]}"] .species-row__name')
        origin.click()
        expect(previous).to_be_disabled()
        rapid = page.evaluate("""length => Array.from({length}, () => {
          document.querySelector('.guide-detail.open .signature-species-detail-intro [data-guide-browse="next"]').click();
          return document.querySelector('.guide-detail.open').dataset.speciesId;
        })""", len(ids) - 1)
        assert rapid == ids[1:], rapid
        expect(following).to_be_disabled()
        close_detail(page)
        expect(origin).to_be_focused()
        assert recent_ids(page) == ids[-3:][::-1]

        for tab in ['herkenning', 'status', 'waar', 'mijn']:
            start = page.locator('#speciesList [data-id="sp030"] .species-row__name')
            start.click()
            sheet.locator('#sdTab-' + tab).click()
            previous.click()
            expect(sheet).to_have_attribute('data-species-id', 'sp033')
            expect(sheet.locator('#sdTab-' + tab)).to_have_attribute('aria-selected', 'true')
            if tab == 'waar':
                expect(sheet.locator('#guideDistribution')).to_have_text('Kuifmees')
                expect(sheet.locator('[data-guide-month-map]')).to_have_attribute('data-guide-month-map', 'sp033')
            else:
                expect(sheet.locator('#guideDetailSpeciesName')).to_have_text('Kuifmees')
            following.click()
            expect(sheet).to_have_attribute('data-species-id', 'sp030')
            expect(sheet.locator('#sdTab-' + tab)).to_have_attribute('aria-selected', 'true')
            close_detail(page)
            expect(start).to_be_focused()
            expect(page.locator('#speciesSearch')).to_have_value('mees')
            expect(page.locator('#guideGroupFilter')).to_have_value('10')
            expect(page.locator('[data-guide-layout=grid]')).to_have_attribute('aria-pressed', 'true')

        select_layout(page, 'list')
        assert [row[0] for row in guide_rows(page)] == ids
        expect(open_from_results(page, 'Pimpelmees', 'sp030')).to_be_visible()
        expect(previous).to_be_disabled()
        expect(following).to_be_disabled()
        close_detail(page)
        page.locator('[data-guide-recent-bird="sp033"]').click()
        expect(sheet).to_have_attribute('data-species-id', 'sp033')
        expect(sheet.locator('[data-guide-browse]')).to_have_count(0)
        close_detail(page)
        page.goto(url + '?soort=sp030', wait_until='domcontentloaded')
        expect(sheet).to_have_attribute('data-species-id', 'sp030', timeout=20000)
        expect(sheet.locator('[data-guide-browse]')).to_have_count(0)
        assert not errors, errors
        print('PASS QW03 · grenzen, één resultaat, snel bladeren, vier tabs, terugfocus, Recent en directe link.')


def test_screens(browser, url):
    sizes = [(320, 568), (360, 800), (390, 844), (430, 932), (1280, 900)]
    for theme in ['light', 'dark']:
        for width, height in sizes:
            with browser.new_context(viewport={'width': width, 'height': height},
                                     is_mobile=width < 700, has_touch=width < 700, color_scheme=theme,
                                     reduced_motion='reduce', service_workers='block') as context:
                page = context.new_page()
                open_guide(page, url)
                page.evaluate("theme => { document.documentElement.dataset.theme = theme; }", theme)
                longest = page.evaluate("""async () => {
                    const {SPECIES} = await import('/src/data/species.js');
                    return SPECIES.reduce((a,b) => a.nameNL.length >= b.nameNL.length ? a : b);
                }""")
                button = page.get_by_role('button', name='Raster', exact=True)
                page.keyboard.press('Tab')
                button.focus()
                button.press('Enter')
                expect(button).to_be_focused()
                expect(button).to_have_attribute('aria-pressed', 'true')
                assert button.evaluate("node => getComputedStyle(node).outlineStyle") != 'none'
                detail = open_from_results(page, longest['nameSci'], longest['id'])
                expect(detail.locator('#guideDetailSpeciesName')).to_have_text(longest['nameNL'])
                for tab in ['herkenning', 'waar']:
                    detail.locator('#sdTab-' + tab).click()
                    heading = detail.locator('.guide-browse-heading:visible')
                    assert heading.locator('button').count() == 2
                    layout(page, '.guide-detail .sheet')
                    dimensions = heading.evaluate("""heading => {
                      const title = heading.firstElementChild.getBoundingClientRect();
                      const group = heading.lastElementChild.getBoundingClientRect();
                      return {
                        separate: title.right <= group.left + 1,
                        fits: group.right <= innerWidth && group.left >= 0,
                        buttons: [...heading.querySelectorAll('button')].map(button => [button.offsetWidth, button.offsetHeight]),
                      };
                    }""")
                    assert dimensions['separate'] and dimensions['fits'], dimensions
                    assert all(min(size) >= 44 for size in dimensions['buttons']), dimensions
                close_detail(page)
                layout(page, '.guide-page')
                cards = page.locator('#guideRecentCards button')
                expect(cards).to_have_count(1)
                assert cards.first.bounding_box()['height'] >= 44
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
    print('PASS UX-T09 · 320×568, 360/390/430 px en 1280 px in licht en donker. Contrast, focus, 44 px en lange namen.')


def main():
    with Server(('127.0.0.1', 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_address[1]}/'
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch()
            test_layout(browser, url)
            test_recent(browser, url)
            test_browsing(browser, url)
            test_screens(browser, url)


if __name__ == '__main__':
    main()
