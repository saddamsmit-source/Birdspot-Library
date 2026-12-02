"""Exercise the two test-only species cards and their linked 3D comparison."""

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
PAIR_TITLE = 'Goudhaantje en Vuurgoudhaan · 3D-veldproef'
ROOT = Path(__file__).resolve().parents[1]


def open_pair(page):
    page.get_by_role('button', name='Vergelijk de soorten', exact=True).click()
    view = page.get_by_role('dialog', name=PAIR_TITLE, exact=True)
    expect(view).to_have_attribute('data-m3d-state', 'ready', timeout=30_000)
    return view


def check_cards(page, base):
    for name, species in BIRDS:
        boot(page, base + '?3dtest=0')
        open_species(page, name, species)
        for label in ('3D bekijken', 'Vergelijk de soorten'):
            expect(page.get_by_role('button', name=label, exact=True)).to_have_count(0)
        boot(page, base + '?3dtest=1')
        view = display_bird(page, name, species)
        expect(view.locator('.m3d-vplabel')).to_have_text('Mannetje · AI-model')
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
        page.keyboard.press('Escape')
        expect(page.get_by_role('button', name='3D bekijken', exact=True)).to_be_focused()
        view = open_pair(page)
        assert view.locator('[data-vp]').all_text_contents() == [name for name, _ in BIRDS]
        assert view.locator('.m3d-stage-stacked').count() == int(page.viewport_size['width'] < 560)
        view.get_by_role('button', name='Kruin', exact=True).click()
        camera = view.evaluate('el => el.m3d.camera()')
        male_pair = pixels(view)
        view.get_by_role('button', name='Vrouwtjes', exact=True).click()
        expect(view).to_have_attribute('data-m3d-variant', 'female')
        expect(view.get_by_role('button', name='Vrouwtjes', exact=True)).to_have_attribute('aria-pressed', 'true')
        assert visible_change(male_pair, pixels(view)) > .002
        assert view.evaluate('el => el.m3d.camera()') == camera
        assert page.evaluate('document.documentElement.scrollWidth') <= page.viewport_size['width']
        page.keyboard.press('Escape')
        expect(page.get_by_role('button', name='Vergelijk de soorten', exact=True)).to_be_focused()


def check_pair_offline(browser, base):
    context = browser.new_context(viewport={'width': 390, 'height': 850})
    page = context.new_page()
    boot(page, base + '?3dtest=1')
    open_species(page, *BIRDS[0])
    view = open_pair(page)
    view.get_by_role('button', name='Bewaar offline', exact=True).click()
    expect(view.get_by_role('button', name='Wis offline 3D', exact=True)).to_be_enabled(timeout=40_000)
    page.wait_for_function('navigator.serviceWorker.controller !== null', timeout=55_000)
    context.set_offline(True)
    page.keyboard.press('Escape')
    boot(page, base)
    open_species(page, *BIRDS[1])
    view = open_pair(page)
    view.get_by_role('button', name='Vrouwtjes', exact=True).click()
    expect(view).to_have_attribute('data-m3d-variant', 'female')
    context.close()


def check_pair_fallback(browser, base):
    entries = json.loads((ROOT / 'assets/models3d/manifest.json').read_text())['models']
    model = next(entry for entry in entries if entry['id'] == 'vuurgoudhaan')
    page = browser.new_page(viewport={'width': 390, 'height': 850}, service_workers='block')
    page.route('**/' + model['variants'][0]['file'], lambda route: route.abort())
    boot(page, base + '?3dtest=1')
    open_species(page, *BIRDS[0])
    page.get_by_role('button', name='Vergelijk de soorten', exact=True).click()
    view = page.get_by_role('dialog', name=PAIR_TITLE, exact=True)
    expect(view).to_have_attribute('data-m3d-state', 'fallback')
    view.locator('img').evaluate('image => image.decode()')
    page.close()


if __name__ == '__main__':
    with Server(('127.0.0.1', 0), Quiet) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_address[1]}/'
        browser = pw.chromium.launch(args=WEBGL_ARGS, executable_path=os.getenv('AVIANDRA_CHROMIUM'))
        for width in (320, 390, 1280):
            page = browser.new_page(viewport={'width': width, 'height': 850}, service_workers='block',
                                    reduced_motion='reduce')
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            check_cards(page, base)
            assert not errors, errors
            print(f'GOUDHANEN {width}px PASS · species routes, crown, sex, linked comparison and focus', flush=True)
            page.close()
        check_pair_offline(browser, base)
        check_pair_fallback(browser, base)
        print('GOUDHANEN PASS · shared offline assets and fallback image', flush=True)
        browser.close()
