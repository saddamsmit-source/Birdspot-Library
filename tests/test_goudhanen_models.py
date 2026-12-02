"""Exercise the two independent 3D species cards."""

import json
import os
from pathlib import Path
import re
import threading

from playwright.sync_api import expect, sync_playwright

from test_mezen_models import visible_change
from test_plumage_compare_layout import open_species
from test_raptor_models import WEBGL_ARGS, Quiet, Server, boot, display_bird, pixels


BIRDS = (('Goudhaantje', 'sp063'), ('Vuurgoudhaan', 'sp064'))
ROOT = Path(__file__).resolve().parents[1]


def model_files():
    models = json.loads((ROOT / 'assets/models3d/manifest.json').read_text())['models']
    assert not any(model['id'] == 'goudhanen' for model in models)
    return {
        model['species']: (
            model['variants'][0]['file'],
            next(sex['albedo'] for sex in model['sexes'] if sex['key'] == 'female'),
            model['fallbackImage'],
        )
        for model in models if model.get('species') in {'sp063', 'sp064'}
    }


def check_cards(page, base, files):
    for name, species in BIRDS:
        boot(page, base + '?3dtest=0')
        model_url = '**/' + files[species][0]
        with page.expect_request(model_url, timeout=30_000):
            view = display_bird(page, name, species, title=f'{name} · 3D')
        for label in ('Vergelijk de soorten', 'Vergelijk met'):
            expect(page.get_by_role('button', name=label, exact=True)).to_have_count(0)
        expect(view.locator('[data-vp]')).to_have_count(1)
        expect(view.locator('.m3d-vplabel')).to_have_text('Mannetje · AI-model')
        opening = view.evaluate('el => el.m3d.camera()')
        assert 24 < opening['elevation'] < 29
        opening_male = pixels(view)
        view.get_by_role('button', name='Vrouwtje', exact=True).click()
        expect(view).to_have_attribute('data-m3d-sex', 'female')
        assert visible_change(opening_male, pixels(view)) > .0008, (name, page.viewport_size)
        assert view.evaluate('el => el.m3d.camera()') == opening
        view.get_by_role('button', name='Mannetje', exact=True).click()
        expect(view).to_have_attribute('data-m3d-sex', 'male')
        view.get_by_role('button', name='Bovenaanzicht', exact=True).click()
        assert view.evaluate('el => el.m3d.camera().elevation') > 85
        view.get_by_role('button', name='Kruin', exact=True).click()
        panel = view.locator('[data-chip-panel]')
        expect(panel).to_contain_text('oranje')
        expect(view.locator('[data-pointer="a"]')).to_be_visible()
        camera = view.evaluate('el => el.m3d.camera()')
        male = pixels(view)
        view.get_by_role('button', name='Vrouwtje', exact=True).click()
        expect(view).to_have_attribute('data-m3d-sex', 'female')
        expect(panel).to_contain_text(re.compile(r'ge(?:el|le)'))
        assert visible_change(male, pixels(view)) > .002, (name, page.viewport_size)
        assert view.evaluate('el => el.m3d.camera()') == camera
        view.get_by_role('button', name='Gezicht', exact=True).click()
        expect(panel).to_contain_text('wenkbrauw')
        expect(view.locator('[data-pointer="a"]')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth') <= page.viewport_size['width']
        page.keyboard.press('Escape')
        expect(view).to_have_count(0)
        expect(page.get_by_role('button', name='3D bekijken', exact=True)).to_be_focused()


def check_offline(browser, base, files):
    context = browser.new_context(viewport={'width': 390, 'height': 850})
    page = context.new_page()
    cache_has = """async names => {
      const store = await caches.open('aviandra-models-v1');
      return (await Promise.all(names.map(name => store.match('/' + name)))).map(Boolean);
    }"""
    paths = [asset for _, species in BIRDS for asset in files[species]]
    for index, bird in enumerate(BIRDS):
        boot(page, base)
        view = display_bird(page, *bird, title=f'{bird[0]} · 3D')
        view.get_by_role('button', name='Bewaar offline', exact=True).click()
        expect(view.get_by_role('button', name='Wis offline 3D', exact=True)).to_be_enabled(timeout=40_000)
        assert page.evaluate(cache_has, paths) == [True] * (3 * (index + 1)) + [False] * (3 * (1 - index))
        page.keyboard.press('Escape')
    page.wait_for_function('navigator.serviceWorker.controller !== null', timeout=55_000)
    context.set_offline(True)
    for bird in BIRDS:
        boot(page, base)
        view = display_bird(page, *bird, title=f'{bird[0]} · 3D')
        view.get_by_role('button', name='Vrouwtje', exact=True).click()
        expect(view).to_have_attribute('data-m3d-sex', 'female')
        page.keyboard.press('Escape')
    context.set_offline(False)
    boot(page, base)
    view = display_bird(page, *BIRDS[0], title=f'{BIRDS[0][0]} · 3D')
    view.get_by_role('button', name='Wis offline 3D', exact=True).click()
    expect(view.get_by_role('button', name='Bewaar offline', exact=True)).to_be_enabled()
    assert page.evaluate(cache_has, paths) == [False] * 3 + [True] * 3
    context.close()


def check_fallback(browser, base, files):
    page = browser.new_page(viewport={'width': 390, 'height': 850}, service_workers='block')
    for name, species in BIRDS:
        page.route('**/' + files[species][0], lambda route: route.abort())
        boot(page, base)
        open_species(page, name, species)
        page.get_by_role('button', name='3D bekijken', exact=True).click()
        view = page.get_by_role('dialog', name=f'{name} · 3D', exact=True)
        expect(view).to_have_attribute('data-m3d-state', 'fallback')
        expect(view.locator('[data-m3d-fallback]')).to_contain_text('vrouwtje')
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
        for width in (320, 390, 1280):
            page = browser.new_page(viewport={'width': width, 'height': 850}, service_workers='block',
                                    reduced_motion='reduce')
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            check_cards(page, base, files)
            assert not errors, errors
            print(f'GOUDHANEN {width}px PASS · separate models, crown, sex and focus', flush=True)
            page.close()
        check_offline(browser, base, files)
        check_fallback(browser, base, files)
        print('GOUDHANEN PASS · separate offline assets and fallback images', flush=True)
        browser.close()
