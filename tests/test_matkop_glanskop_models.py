"""Verify independent adult Matkop and Glanskop models in the 3D field trial."""

from hashlib import sha256
import json
import os
from pathlib import Path
import threading

from playwright.sync_api import expect, sync_playwright

from test_mezen_models import visible_change
from test_plumage_compare_layout import open_species
from test_raptor_models import WEBGL_ARGS, Quiet, Server, boot, display_bird, pixels

ROOT = Path(__file__).resolve().parents[1]
BIRDS = (
    ('Matkop', 'sp031', 'doorgaans donker'),
    ('Glanskop', 'sp032', 'klein bleek vlekje'),
)
WING_LENGTHS = {'sp031': ('60,4 mm', '59 mm'), 'sp032': ('63,3 mm', '61,5 mm')}


def model_files():
    models = json.loads((ROOT / 'assets/models3d/manifest.json').read_text())['models']
    files = {}
    for name, species, _ in BIRDS:
        model, = (m for m in models if m.get('species') == species)
        assert model['id'] == name.lower() and model['mode'] == 'single'
        assert model['guideStatus'] == 'TEST_ONLY'
        variant, = model['variants']
        male, female = model['sexes']
        assert male['key'] == 'male' and female['key'] == 'female'
        for item in (variant, female):
            binary = (ROOT / item['file']).read_bytes()
            assert binary[:8] == b'glTF\x02\x00\x00\x00'
            assert len(binary) == item['bytes'] and sha256(binary).hexdigest() == item['sha256']
        files[species] = [variant['file'], female['file'], model['fallbackImage']]
    assert len({path for paths in files.values() for path in paths}) == 6
    return files


def check_cards(page, base, files):
    for name, species, bill_mark in BIRDS:
        boot(page, base + '?3dtest=0')
        open_species(page, name, species)
        expect(page.get_by_role('button', name='3D bekijken', exact=True)).to_have_count(0)
        boot(page, base + '?3dtest=1')
        requested = []

        def observe(request):
            if request.url.endswith('.glb'):
                requested.append(request.url.rsplit('/', 1)[-1])

        page.on('request', observe)
        try:
            view = display_bird(page, name, species)
            expect(view).to_have_attribute('data-render-mode', 'webgl')
            assert requested == [Path(files[species][0]).name], requested
            expect(view.locator('.m3d-vplabel')).to_have_text('Mannetje · AI-model')
            expect(view.locator('[data-m3d-variants]')).to_be_hidden()
            expect(view.locator('canvas')).to_have_count(1)
            for label in ('Vergelijk de soorten', 'Vergelijk met'):
                expect(view.get_by_role('button', name=label, exact=True)).to_have_count(0)
            view.get_by_role('button', name='Bovenaanzicht', exact=True).click()
            assert view.evaluate('el => el.m3d.camera().elevation') > 85
            original = view.evaluate('el => el.m3d.camera()')
            for feature in ('Snavelbasis', 'Wang', 'Vleugel', 'Kruin'):
                view.get_by_role('button', name=feature, exact=True).click()
                panel = view.locator('[data-chip-panel]')
                expect(panel).to_be_visible()
                if feature == 'Snavelbasis':
                    expect(panel).to_contain_text(bill_mark)
                expect(view.locator('[data-pointer="a"]')).to_be_visible()
                assert view.evaluate('el => el.m3d.camera().distance') < original['distance']
            view.get_by_role('button', name='Vleugel', exact=True).click()
            panel = view.locator('[data-chip-panel]')
            expect(panel).to_contain_text(WING_LENGTHS[species][0])
            before = pixels(view)
            camera = view.evaluate('el => el.m3d.camera()')
            view.get_by_role('button', name='Vrouwtje', exact=True).click()
            expect(view).to_have_attribute('data-m3d-sex', 'female')
            expect(view.locator('.m3d-vplabel')).to_have_text('Vrouwtje · AI-model')
            expect(panel).to_contain_text(WING_LENGTHS[species][1])
            expect(panel).to_contain_text('Maten overlappen')
            assert view.evaluate('el => el.m3d.camera()') == camera
            assert visible_change(before, pixels(view)) > .0001
            assert requested == [Path(file).name for file in files[species][:2]], requested
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
            page.keyboard.press('Escape')
            expect(view).to_have_count(0)
            expect(page.get_by_role('button', name='3D bekijken', exact=True)).to_be_focused()
        finally:
            page.remove_listener('request', observe)


def check_offline(browser, base, files):
    context = browser.new_context(viewport={'width': 390, 'height': 850})
    page = context.new_page()
    all_paths = [path for paths in files.values() for path in paths]
    in_cache = """async paths => {
      const cache = await caches.open('aviandra-models-v1');
      return (await Promise.all(paths.map(path => cache.match('/' + path)))).map(Boolean);
    }"""
    for index, (name, species, _) in enumerate(BIRDS, 1):
        boot(page, base + '?3dtest=1')
        view = display_bird(page, name, species)
        view.get_by_role('button', name='Bewaar offline', exact=True).click()
        expect(view.get_by_role('button', name='Wis offline 3D', exact=True)).to_be_enabled(timeout=40_000)
        assert page.evaluate(in_cache, all_paths) == [True] * (index * 3) + [False] * (6 - index * 3)
        page.keyboard.press('Escape')
    page.wait_for_function('navigator.serviceWorker.controller !== null', timeout=55_000)
    context.set_offline(True)
    for name, species, mark in BIRDS:
        boot(page, base)
        view = display_bird(page, name, species)
        view.get_by_role('button', name='Vrouwtje', exact=True).click()
        expect(view).to_have_attribute('data-m3d-sex', 'female')
        view.get_by_role('button', name='Snavelbasis', exact=True).click()
        expect(view.locator('[data-chip-panel]')).to_contain_text(mark)
        page.keyboard.press('Escape')
    boot(page, base)
    first = display_bird(page, *BIRDS[0][:2])
    first.get_by_role('button', name='Wis offline 3D', exact=True).click()
    expect(first.get_by_role('button', name='Bewaar offline', exact=True)).to_be_enabled()
    assert page.evaluate(in_cache, all_paths) == [False] * 3 + [True] * 3
    context.close()


def check_fallback(browser, base, files):
    page = browser.new_page(viewport={'width': 390, 'height': 850}, service_workers='block')
    for name, species, mark in BIRDS:
        page.route('**/' + files[species][0], lambda route: route.abort())
        boot(page, base + '?3dtest=1')
        open_species(page, name, species)
        page.get_by_role('button', name='3D bekijken', exact=True).click()
        view = page.get_by_role('dialog', name=f'{name} · 3D-veldproef', exact=True)
        expect(view).to_have_attribute('data-m3d-state', 'fallback')
        expect(view.locator('[data-m3d-fallback]')).to_contain_text(mark)
        image = view.locator('img')
        assert image.get_attribute('src').endswith(files[species][2])
        image.evaluate('image => image.decode()')
        page.keyboard.press('Escape')
    page.close()


if __name__ == '__main__':
    files = model_files()
    with Server(('127.0.0.1', 0), Quiet) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_address[1]}/'
        browser = pw.chromium.launch(args=WEBGL_ARGS, executable_path=os.getenv('AVIANDRA_CHROMIUM'))
        for width in (320, 390):
            page = browser.new_page(viewport={'width': width, 'height': 850}, service_workers='block',
                                    reduced_motion='reduce')
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            check_cards(page, base, files)
            assert not errors, errors
            print(f'MATKOP/GLANSKOP {width}px PASS · distinct cards, models and feature close-ups', flush=True)
            page.close()
        check_offline(browser, base, files)
        check_fallback(browser, base, files)
        print('MATKOP/GLANSKOP PASS · separate offline assets, reopen, removal and fallback', flush=True)
        browser.close()
