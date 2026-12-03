"""Mobile guide search and same-origin application updates."""
import re
import threading
from http.server import ThreadingHTTPServer

from playwright.sync_api import expect, sync_playwright

from test_cinematic_wetland import Quiet, ROOT


def guide(browser, url, width):
    with browser.new_context(viewport={'width': width, 'height': 740}, is_mobile=True,
                             has_touch=True, reduced_motion='reduce', service_workers='block') as context:
        page = context.new_page()
        page.goto(url)
        page.locator('#birdspotSplashSkip').click()
        home_camera = page.locator('[aria-controls="homePhotoSettings"]')
        home_camera.click()
        expect(page.locator('#homePhotoSettings')).to_be_focused()
        page.locator('[data-route="species"]').click()
        filters = page.locator('#speciesFilterPanelToggle')
        expect(filters).to_have_attribute('aria-expanded', 'false')
        search = page.locator('#speciesSearch')
        search.fill('specht')
        search.press('Enter')
        expect(search).not_to_be_focused()
        rows = page.locator('#speciesList .species-row')
        assert rows.count() >= 4
        row = rows.first.bounding_box()
        nav = page.locator('#app-nav').bounding_box()
        assert 0 < row['y'] and row['y'] + 44 < nav['y'], (width, row, nav)
        for index in range(3):
            selected = rows.nth(index).locator('.species-row__name')
            selected.click()
            if index == 0:
                page.locator('#sdTab-waar').click()
                expect(page.locator('#sdPanel-waar [data-photo-settings]')).to_be_visible()
            if index == 1:
                page.go_back()
            else:
                page.locator('.signature-species-detail-close').click()
            expect(selected).to_be_focused()
            expect(search).to_have_value('specht')

        filters.click()
        expect(page.locator('#speciesFilterPanel')).to_be_visible()
        page.locator('#gebiedFiltersToggle').click()
        page.locator('[data-region="bos"]').click()
        page.keyboard.press('Escape')
        page.keyboard.press('Escape')
        expect(filters).to_be_focused()
        expect(filters).to_have_attribute('aria-expanded', 'false')
        expect(page.locator('#speciesFilterCount')).to_have_text('1')
        expect(search).to_have_value('specht')
        expect(page.get_by_role('button',name='Mijn collectie',exact=True)).to_be_visible()
        expect(page.get_by_role('button',name='Mijn fotocollectie',exact=True)).to_be_visible()
        overflow = page.locator('#main-view').evaluate('''el => [...el.querySelectorAll('button:not([hidden]),input')].filter(b =>
            b.offsetWidth && b.getBoundingClientRect().right > el.clientWidth).map(b => [b.id, b.className, b.getBoundingClientRect().right])''')
        assert not overflow, (width, overflow)

        page.locator('#speciesOpenSightings').click()
        expect(page.locator('#screen-sightings')).to_be_visible()
        page.go_back()
        expect(search).to_have_value('specht')
        search.clear()
        expect(search).to_have_value('')
        print(f'GUIDE {width}px — zoeken, Enter, drie kaarten, filter, historie en foto-ingangen PASS')


def update(browser, url, release):
    with browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True) as context:
        page = context.new_page()
        page.goto(url)
        page.locator('#birdspotSplashSkip').click()
        page.evaluate('navigator.serviceWorker.ready')
        page.wait_for_function('navigator.serviceWorker.controller !== null')
        page.locator('[data-route="profile"]').click()
        version = page.locator('#appVersion')
        expect(version).to_have_attribute('data-version', release['base'])
        button = page.locator('#profileUpdate')
        status = page.locator('#profileUpdateStatus')
        assert button.bounding_box()['y'] < 315
        button.click()
        expect(status).to_have_text('Je gebruikt de nieuwste versie.')
        context.set_offline(True)
        button.click()
        expect(status).to_contain_text('Je bent offline')
        context.set_offline(False)
        expect(page.locator('#appUpdate')).to_be_hidden()
        page.evaluate('localStorage.setItem("test-update-preserve", "unchanged")')
        # The manual check must bypass the normal cooldown and find a version that is not waiting yet.
        release['version'] = release['next']
        with page.expect_navigation(timeout=90000):
            button.click()
        expect(version).to_have_attribute('data-version', release['next'])
        assert page.evaluate('localStorage.getItem("test-update-preserve")') == 'unchanged'
        context.set_offline(True)
        page.reload(wait_until='domcontentloaded')
        expect(version).to_have_attribute('data-version', release['next'])
        print('UPDATE — huidige versie, offline, één druk, gegevensbehoud en offline heropening PASS')


def main():
    source = (ROOT / 'sw.js').read_bytes()
    base = re.search(rb"const APP_VERSION = '([^']+)'", source).group(1).decode()
    major, minor, patch = base.split('.')
    release = {'base': base, 'version': base, 'next': f'{major}.{minor}.{int(patch) + 1}'}

    class Handler(Quiet):
        def do_GET(self):
            if self.path != '/sw.js':
                return super().do_GET()
            self.send_response(200)
            self.send_header('Content-Type', 'text/javascript')
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            self.wfile.write(source.replace(f"'{base}'".encode(), f"'{release['version']}'".encode(), 1))

    with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_address[1]}/'
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            for width in (320, 390):
                guide(browser, url, width)
            update(browser, url, release)
        server.shutdown()


if __name__ == '__main__':
    main()
