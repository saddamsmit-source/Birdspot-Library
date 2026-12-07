"""Photos from pre-1.27.184 guide covers remain private and survive ZIP restore."""
import base64
import io
import re
import threading
from tempfile import TemporaryDirectory
from pathlib import Path

from PIL import Image
from playwright.sync_api import expect, sync_playwright

from test_species_detail import Quiet, Server, ROOT


def open_app(page, origin):
    page.goto(origin, wait_until='domcontentloaded')
    skip = page.locator('#birdspotSplashSkip')
    if skip.is_visible():
        skip.click()
    expect(page.locator('#homeSearchTrigger')).to_be_visible()


def seed_legacy_cover(page):
    with Image.open(ROOT / 'assets/species/plumage/sp092-hero-male.webp') as image:
        content = io.BytesIO()
        image.convert('RGB').save(content, format='JPEG')
    page.evaluate('''async encoded => {
      const { savePhoto } = await import('/src/data/db.js');
      const blob = new Blob([Uint8Array.from(atob(encoded), c => c.charCodeAt(0))], {type:'image/jpeg'});
      await savePhoto({ id:'guide-sp092-hero', speciesId:'sp092', filename:'oude-eigen-cover.jpg',
        blob, type:blob.type, guideCoverFirst:true, addedAt:'2026-11-02T10:00:00Z' });
    }''', base64.b64encode(content.getvalue()).decode())


def check_private_image(page):
    page.locator('#app-nav [data-route="home"]').click()
    page.locator('#homeSearchTrigger').click()
    page.locator('#homeSearch').fill('oude-eigen-cover.jpg')
    page.get_by_role('button', name='oude-eigen-cover.jpg').click()
    viewer = page.get_by_role('dialog', name='Fotoweergave')
    expect(viewer).to_be_visible()
    viewer.locator('img').evaluate('img => img.decode()')
    viewer.get_by_role('button', name='Foto sluiten').click()


def check_editorial_guide(page):
    page.locator('#app-nav [data-route="species"]').click()
    page.locator('#speciesSearch').fill('Kuifeend')
    row = page.locator('.species-row[data-id="sp092"]')
    expect(row.locator('img')).to_have_attribute('src', re.compile(r'/assets/species/'))
    row.locator('.species-row__body').click()
    panel = page.get_by_role('dialog', name='Kuifeend', exact=True)
    expect(panel.locator('.signature-species-detail-image img')).to_have_attribute('src', re.compile(r'/assets/species/'))
    expect(panel.locator('.sd-guide-action,.sd-guide-cover-choices,[data-gallery-index="-1"]')).to_have_count(0)
    panel.get_by_role('tab', name='Mijn waarnemingen', exact=True).click()
    expect(panel.locator('#speciesDetailPhotos img')).to_have_count(1)
    panel.locator('.signature-species-detail-close').click()


def main():
    with Server(('127.0.0.1', 0), Quiet) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        origin = f'http://127.0.0.1:{server.server_address[1]}/'
        settings = {'viewport': {'width': 390, 'height': 844}, 'is_mobile': True,
                    'has_touch': True, 'service_workers': 'block', 'accept_downloads': True,
                    'reduced_motion': 'reduce'}
        with TemporaryDirectory() as temp, pw.chromium.launch() as browser, browser.new_context(**settings) as first:
            page = first.new_page()
            open_app(page, origin)
            seed_legacy_cover(page)
            check_editorial_guide(page)
            check_private_image(page)
            page.locator('#app-nav [data-route="home"]').click()
            page.locator('#appAccountButton').click()
            with page.expect_download() as downloaded:
                page.locator('#btnExport').click()
            zip_path = Path(temp, 'aviandra-legacy-cover.zip')
            downloaded.value.save_as(zip_path)
            assert zip_path.is_file()
            with browser.new_context(**settings) as restored:
                page = restored.new_page()
                open_app(page, origin)
                page.locator('#appAccountButton').click()
                for _ in range(2):
                    page.locator('#importFile').set_input_files(zip_path)
                    page.locator('#confirmOk').click()
                    expect(page.locator('#confirmOverlay')).to_be_hidden()
                    expect(page.locator('#restoreCard')).to_be_visible()
                    expect(page.locator('#btnImport')).to_be_enabled()
                check_private_image(page)
                check_editorial_guide(page)
    print('PASS legacy cover read, editorial guide isolation, private media search and repeat ZIP import')


if __name__ == '__main__':
    main()
