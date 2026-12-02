"""Verify that the test-only raptors stay on their respective species cards."""

import threading

from playwright.sync_api import expect, sync_playwright

from test_egret_models import WEBGL_ARGS
from test_pilot_offline_new_sighting import Quiet, Server, boot
from test_plumage_compare_layout import open_species


BIRDS = (
    ('Buizerd', 'sp005', ['midden', 'licht', 'donker']),
    ('Ruigpootbuizerd', 'sp253', ['adult']),
)
VIEWS = {'under': -89, 'top': 89, 'side': 0, 'quarter': -30}


def display_bird(page, name, species, *, title=None):
    open_species(page, name, species)
    page.get_by_role('button', name='3D bekijken', exact=True).click()
    view = page.get_by_role('dialog', name=title or f'{name} · 3D-veldproef', exact=True)
    expect(view).to_have_attribute('data-m3d-state', 'ready', timeout=30_000)
    expect(view).to_have_attribute('data-m3d-species', species)
    return view


def pixels(view):
    return view.evaluate("el => { el.m3d.render(); return el.querySelector('canvas').toDataURL(); }")


def check_bird(page, base, bird):
    name, species, variants = bird
    requested = []

    def observe(request):
        if request.url.endswith('.glb'):
            requested.append(request.url.rsplit('/', 1)[-1])

    page.on('request', observe)
    try:
        boot(page, base + '?3dtest=1')
        view = display_bird(page, name, species)
        expect(view.locator('.m3d-vplabel')).to_have_count(1)
        expect(view.locator('.m3d-vplabel')).to_have_text('Mannetje · AI-model')
        assert view.locator('[data-variant]').evaluate_all('els => els.map(el => el.dataset.variant)') == variants
        assert view.locator('[data-view]').count() == 4
        for key, angle in VIEWS.items():
            view.locator(f'[data-view="{key}"]').click()
            assert abs(view.evaluate('el => el.m3d.camera().elevation') - angle) < 1, (name, key)
        view.locator('[data-view="under"]').click()
        camera = view.evaluate('el => el.m3d.camera()')
        male = pixels(view)
        view.get_by_role('button', name='Vrouwtje', exact=True).click()
        expect(view).to_have_attribute('data-m3d-sex', 'female')
        expect(view.locator('.m3d-vplabel')).to_have_text('Vrouwtje · AI-model')
        assert pixels(view) != male
        assert view.evaluate('el => el.m3d.camera()') == camera
        if species == 'sp005':
            outcomes = {pixels(view)}
            for key in ('licht', 'donker'):
                view.locator(f'[data-variant="{key}"]').click()
                expect(view).to_have_attribute('data-m3d-variant', key)
                expect(view).to_have_attribute('data-m3d-sex', 'female')
                outcomes.add(pixels(view))
            assert len(outcomes) == 3
        if species == 'sp253':
            view.get_by_role('button', name='Mannetje', exact=True).click()
            expect(view).to_have_attribute('data-m3d-sex', 'male')
        view.get_by_role('button', name='Staartbanden', exact=True).click()
        expect(view.locator('[data-chip-panel]')).to_be_visible()
        expect(view.locator('[data-pointer="a"]')).to_be_visible()
        view.locator('[data-view="under"]').click()
        expect(view.locator('[data-pointer="a"]')).to_be_hidden()
        expected = {'sp005-tripo-v3-vlucht.glb'} if species == 'sp005' else {f'{species}-tripo-flight.glb'}
        if species == 'sp253':
            expected.add('sp253-tripo-flight-man.glb')
            assert requested[0] == 'sp253-tripo-flight-man.glb', requested
        assert set(requested) == expected, requested
        assert page.evaluate('document.documentElement.scrollWidth') <= page.viewport_size['width']
        page.keyboard.press('Escape')
        expect(view).to_have_count(0)
        expect(page.get_by_role('button', name='3D bekijken', exact=True)).to_be_focused()
    finally:
        page.remove_listener('request', observe)


def run():
    with Server(('127.0.0.1', 0), Quiet) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_address[1]}/'
        browser = pw.chromium.launch(args=WEBGL_ARGS)
        for width in (320, 390):
            page = browser.new_page(viewport={'width': width, 'height': 850}, service_workers='block',
                                    reduced_motion='reduce')
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            for bird in BIRDS:
                boot(page, base + '?3dtest=0')
                open_species(page, *bird[:2])
                expect(page.locator('[data-open-species-model]')).to_have_count(0)
                check_bird(page, base, bird)
            assert not errors, errors
            print(f'ROOFVOGELS-3D {width}px PASS · soortscheiding, geslacht, kleed, vier aanzichten en aanwijzers', flush=True)
            page.close()
        browser.close()


if __name__ == '__main__':
    run()
