"""Browser acceptance for catalogue layout, history and detail navigation."""
import threading

from playwright.sync_api import expect, sync_playwright
from test_species_detail import Quiet, Server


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


def main():
    with Server(('127.0.0.1', 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_address[1]}/'
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch()
            test_layout(browser, url)


if __name__ == '__main__':
    main()
