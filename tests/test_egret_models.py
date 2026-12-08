"""Verify that each egret card opens only that species, with separate sex choices."""
import threading

from playwright.sync_api import expect, sync_playwright

from test_pilot_offline_new_sighting import Quiet, Server, boot
from test_plumage_compare_layout import open_species

EGRETS = (
    ('Koereiger', 'sp245', 'koereiger', 'stevige, gele snavel'),
    ('Kleine Zilverreiger', 'sp082', 'kleine-zilverreiger', 'lange, donkere snavel'),
)
WEBGL_ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']


def display_bird(page, name, species):
    open_species(page, name, species)
    sheet = page.locator('.signature-species-detail-overlay').last
    button = sheet.get_by_role('button', name='3D bekijken', exact=True)
    expect(button).to_be_visible()
    button.click()
    return page.get_by_role('dialog', name=f'{name} · 3D', exact=True)


def check_species(page, base, bird):
    name, species, _, _ = bird
    requested = []
    def observe(request):
        if request.url.endswith('.glb'):
            requested.append(request.url.rsplit('/', 1)[-1])
    page.on('request', observe)
    try:
        boot(page, base)
        dialog = display_bird(page, name, species)
        expect(dialog).to_have_attribute('data-m3d-state', 'ready', timeout=60_000)
        expect(dialog).to_have_attribute('data-m3d-species', species)
        expect(dialog.locator('.m3d-vplabel')).to_have_count(1)
        expect(dialog.locator('.m3d-vplabel')).to_have_text('Mannetje · AI-model')
        assert requested == [f'{species}-tripo-hoofdkleed.glb'], requested

        canvas = dialog.locator('canvas')
        page.wait_for_function("Number(document.querySelector('.m3d-overlay').dataset.m3dFrames) > 0")
        male = canvas.evaluate('el => el.toDataURL()')
        camera = dialog.evaluate('el => el.m3d.camera()')
        next_frame = int(dialog.get_attribute('data-m3d-frames')) + 1
        dialog.get_by_role('button', name='Vrouwtje', exact=True).click()
        expect(dialog).to_have_attribute('data-m3d-sex', 'female')
        expect(dialog.get_by_role('button', name='Vrouwtje', exact=True)).to_have_attribute('aria-pressed', 'true')
        expect(dialog.locator('.m3d-vplabel')).to_have_text('Vrouwtje · AI-model')
        page.wait_for_function("frame => Number(document.querySelector('.m3d-overlay').dataset.m3dFrames) >= frame", arg=next_frame)
        assert canvas.evaluate('el => el.toDataURL()') != male, f'{name}: an actual model change must render'
        assert dialog.evaluate('el => el.m3d.camera()') == camera
        assert len(requested) == 1, 'Sex choice should reuse the already loaded geometry'

        expect(dialog.locator('[data-variant]')).to_have_count(2)
        painted_female = canvas.evaluate('el => el.toDataURL()')
        dialog.get_by_role('button', name='Buiten broedkleed', exact=True).click()
        expect(dialog).to_have_attribute('data-m3d-variant', 'winter', timeout=30_000)
        expect(dialog).to_have_attribute('data-m3d-sex', 'female')
        expect(dialog.locator('.m3d-vplabel')).to_have_text('Vrouwtje · AI-model')
        dialog.evaluate('el => el.m3d.render()')
        assert canvas.evaluate('el => el.toDataURL()') != painted_female
        assert requested == [f'{species}-tripo-hoofdkleed.glb'], requested
        dialog.get_by_role('button', name='Broedkleed', exact=True).click()
        expect(dialog).to_have_attribute('data-m3d-variant', 'tripo')
        dialog.evaluate('el => el.m3d.render()')
        assert canvas.evaluate('el => el.toDataURL()') == painted_female, 'Winter albedo must not replace the original map'
        dialog.get_by_role('button', name='Snavel', exact=True).click()
        expect(dialog.locator('[data-chip-panel]')).to_be_visible()
        assert dialog.evaluate('el => el.m3d.camera().distance') < camera['distance']
        assert page.evaluate('document.documentElement.scrollWidth') <= page.viewport_size['width']
        page.keyboard.press('Escape')
        expect(dialog).to_have_count(0)
        expect(page.get_by_role('button', name='3D bekijken', exact=True)).to_be_focused()
    finally:
        page.remove_listener('request', observe)


def check_failed_load(browser, base):
    context = browser.new_context(viewport={'width': 390, 'height': 844}, service_workers='block')
    try:
        page = context.new_page()
        for name, species, slug, hint in EGRETS:
            mask = f'**/{species}-tripo-hoofdkleed.glb'
            page.route(mask, lambda route: route.abort())
            boot(page, base)
            dialog = display_bird(page, name, species)
            expect(dialog).to_have_attribute('data-m3d-state', 'fallback', timeout=60_000)
            image = dialog.locator('img')
            expect(image).to_have_count(1)
            assert image.get_attribute('src').endswith(f'/{slug}.jpg')
            image.evaluate('image => image.decode()')
            assert hint in dialog.inner_text()
            page.unroute(mask)

        mask = '**/sp245-tripo-winter-albedo.webp'
        page.route(mask, lambda route: route.abort())
        boot(page, base)
        dialog = display_bird(page, 'Koereiger', 'sp245')
        expect(dialog).to_have_attribute('data-m3d-state', 'ready')
        dialog.get_by_role('button', name='Vrouwtje', exact=True).click()
        expect(dialog).to_have_attribute('data-m3d-sex', 'female')
        dialog.get_by_role('button', name='Buiten broedkleed', exact=True).click()
        error = dialog.locator('[data-m3d-variant-error]')
        expect(error).to_be_visible()
        expect(error).to_have_text('Dit kleed kon niet laden. Probeer het opnieuw.')
        expect(dialog).to_have_attribute('data-m3d-variant', 'tripo')
        expect(dialog).to_have_attribute('data-m3d-sex', 'female')
        page.unroute(mask)
        dialog.get_by_role('button', name='Buiten broedkleed', exact=True).click()
        expect(dialog).to_have_attribute('data-m3d-variant', 'winter')
    finally:
        context.close()


def check_offline(browser, base):
    context = browser.new_context(viewport={'width': 390, 'height': 844})
    try:
        page = context.new_page()
        for name, species, _, _ in EGRETS:
            boot(page, base)
            dialog = display_bird(page, name, species)
            expect(dialog).to_have_attribute('data-m3d-state', 'ready', timeout=60_000)
            dialog.get_by_role('button', name='Bewaar offline', exact=True).click()
            expect(dialog.get_by_role('button', name='Wis offline 3D', exact=True)).to_be_enabled(timeout=60_000)
            page.keyboard.press('Escape')
        page.wait_for_function("navigator.serviceWorker.controller !== null")
        context.set_offline(True)
        boot(page, base)
        dialog = display_bird(page, 'Koereiger', 'sp245')
        expect(dialog).to_have_attribute('data-m3d-state', 'ready', timeout=60_000)
        dialog.get_by_role('button', name='Buiten broedkleed', exact=True).click()
        expect(dialog).to_have_attribute('data-m3d-variant', 'winter')
        dialog.get_by_role('button', name='Wis offline 3D', exact=True).click()
        expect(dialog.get_by_role('button', name='Bewaar offline', exact=True)).to_be_enabled()
        cached = page.evaluate("""
          async () => (await (await caches.open('aviandra-models-v1')).keys())
            .map(request => new URL(request.url).pathname)
            .filter(path => path.endsWith('.glb'))
        """)
        assert cached == ['/assets/models3d/sp082-tripo-hoofdkleed.glb'], cached

        boot(page, base)
        dialog = display_bird(page, 'Kleine Zilverreiger', 'sp082')
        expect(dialog).to_have_attribute('data-m3d-state', 'ready', timeout=60_000)
        dialog.get_by_role('button', name='Vrouwtje', exact=True).click()
        dialog.get_by_role('button', name='Buiten broedkleed', exact=True).click()
        expect(dialog).to_have_attribute('data-m3d-variant', 'winter', timeout=30_000)
        expect(dialog).to_have_attribute('data-m3d-sex', 'female')
    finally:
        context.close()


def main():
    with Server(('127.0.0.1', 0), Quiet) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_address[1]}/'
        browser = pw.chromium.launch(args=WEBGL_ARGS)
        try:
            for width in (320, 360, 390):
                context = browser.new_context(viewport={'width': width, 'height': 844}, reduced_motion='reduce', service_workers='block')
                try:
                    page = context.new_page()
                    errors = []
                    page.on('pageerror', lambda error: errors.append(str(error)))
                    for bird in EGRETS:
                        check_species(page, base, bird)
                    assert not errors, errors
                finally:
                    context.close()
                print(f'REIGERS-3D {width}px PASS · eigen soort, mannen/vrouwen, kleed, close-up en toetsenbord', flush=True)
            check_failed_load(browser, base)
            check_offline(browser, base)
            print('REIGERS-3D PASS · soortspecifieke terugval en gescheiden offline opslag', flush=True)
        finally:
            browser.close()


if __name__ == '__main__':
    main()
