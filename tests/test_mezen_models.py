#!/usr/bin/env python3
"""Verify the two species cards and their cached 3D models in Chromium."""

from base64 import b64decode
from io import BytesIO
import json
from pathlib import Path
import re
import threading

from PIL import Image, ImageChops
from playwright.sync_api import expect, sync_playwright

from test_lookalike_r32_browser import check_credit
from test_lookalike_r46_browser import close_zoom
from test_raptor_models import WEBGL_ARGS, Quiet, Server, boot, display_bird, pixels
from test_plumage_compare_layout import open_species

ROOT = Path(__file__).resolve().parent.parent
MODELS = (
    ('Koolmees', 'sp029', ('Borststreep', 'Wangen', 'Vleugelstreep', 'Staartpennen')),
    ('Pimpelmees', 'sp030', ('Kruin', 'Oogstreep', 'Vleugelstreep')),
)


def model_files():
    catalog = json.loads((ROOT / 'assets/models3d/manifest.json').read_text())
    return {m['species']: (
        m['variants'][0]['file'],
        next(x['albedo'] for x in m['sexes'] if x['key'] == 'female'),
        m['fallbackImage'],
    ) for m in catalog['models'] if m.get('species') in {'sp029', 'sp030'}}


def visible_change(before, after):
    def frame(data):
        return Image.open(BytesIO(b64decode(data.split(',', 1)[1]))).convert('RGB')

    red, green, blue = ImageChops.difference(frame(before), frame(after)).split()
    difference = ImageChops.lighter(ImageChops.lighter(red, green), blue)
    return sum(difference.histogram()[18:]) / (difference.width * difference.height)


def check_hero(page):
    hero = page.locator('#detailThumb-sp029')
    image = hero.locator('.sd-hero-photo img')
    path, width, height = image.evaluate("""async img => {
        await img.decode();
        return [new URL(img.src).pathname, img.naturalWidth, img.naturalHeight];
    }""")
    assert path.endswith('/assets/species/plumage/sp029-hero-sharp.webp')
    assert (width, height) == (1440, 1800)
    check_credit(hero, 'Charles J. Sharp', 'CC BY-SA 4.0')
    close_zoom(page, hero.get_by_role('button', name='Vergroot hoofdfoto'))
    male = page.locator('[data-recognition-row="adult_m"]')
    male.locator('summary').click()
    link = male.locator('[data-guide-gallery-return="0"]')
    expect(link).to_be_visible()
    expect(link).to_have_accessible_name('Naar foto 1 · Mannetje')
    expect(male.locator('img')).to_have_count(0)
    link.click()
    expect(image).to_have_attribute('src', re.compile(r'sp029-hero-sharp\.webp$'))


def check_view(page, base, bird, files):
    name, species, features = bird
    requested = []

    def observe(request):
        if '/assets/models3d/' in request.url:
            requested.append(request.url.split('?', 1)[0].split('/assets/', 1)[-1])

    page.on('request', observe)
    try:
        boot(page, base)
        assert not requested
        if species == 'sp029':
            open_species(page, name, species)
            check_hero(page)
            page.locator('.signature-species-detail-close').click()
            expect(page.locator('.signature-species-detail-overlay')).to_have_count(0)
        view = display_bird(page, name, species)
        expect(view.locator('.m3d-vplabel')).to_have_text('Mannetje · AI-model')
        expect(view.locator('[data-m3d-variants]')).to_be_hidden()
        assert requested.count(files[species][0].removeprefix('assets/')) == 1, requested
        expect(view.locator('[data-view]')).to_have_count(3)
        before = pixels(view)
        camera = view.evaluate('el => el.m3d.camera()')
        view.get_by_role('button', name='Vrouwtje', exact=True).click()
        expect(view).to_have_attribute('data-m3d-sex', 'female')
        expect(view.locator('.m3d-vplabel')).to_have_text('Vrouwtje · AI-model')
        change = visible_change(before, pixels(view))
        assert change >= .0015, (species, page.viewport_size, change)
        assert view.evaluate('el => el.m3d.camera()') == camera
        assert requested.count(files[species][0].removeprefix('assets/')) == 1, requested
        assert requested.count(files[species][1].removeprefix('assets/')) == 1, requested
        view.get_by_role('button', name='Vooraanzicht', exact=True).click()
        camera = view.evaluate('el => el.m3d.camera()')
        for feature in features:
            view.get_by_role('button', name=feature, exact=True).click()
            expect(view.locator('[data-chip-panel]')).to_be_visible()
            expect(view.locator('[data-pointer="a"]')).to_be_visible(timeout=5000)
            assert view.evaluate('el => el.m3d.camera().distance') < camera['distance']
        view.get_by_role('button', name='Driekwart', exact=True).click()
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
        page.keyboard.press('Escape')
        expect(view).to_have_count(0)
        expect(page.get_by_role('button', name='3D bekijken', exact=True)).to_be_focused()
    finally:
        page.remove_listener('request', observe)


def check_offline(browser, base, files):
    context = browser.new_context(viewport={'width': 390, 'height': 850}, reduced_motion='reduce')
    page = context.new_page()
    for name, species, _ in MODELS:
        boot(page, base)
        view = display_bird(page, name, species)
        view.get_by_role('button', name='Bewaar offline', exact=True).click()
        expect(view.get_by_role('button', name='Wis offline 3D', exact=True)).to_be_enabled(timeout=40000)
        page.keyboard.press('Escape')
    page.wait_for_function('navigator.serviceWorker.controller !== null', timeout=55000)
    cached = """async names => {
      const store = await caches.open('aviandra-models-v1');
      return (await Promise.all(names.map(name => store.match('/' + name)))).map(Boolean);
    }"""
    paths = [asset for bird in files.values() for asset in bird]
    assert all(page.evaluate(cached, paths))
    context.set_offline(True)
    for name, species, _ in MODELS:
        boot(page, base)
        view = display_bird(page, name, species)
        view.get_by_role('button', name='Vrouwtje', exact=True).click()
        expect(view).to_have_attribute('data-m3d-sex', 'female')
        page.keyboard.press('Escape')
        if species == 'sp029':
            check_hero(page)
    context.set_offline(False)
    boot(page, base)
    view = display_bird(page, 'Koolmees', 'sp029')
    view.get_by_role('button', name='Wis offline 3D', exact=True).click()
    expect(view.get_by_role('button', name='Bewaar offline', exact=True)).to_be_enabled()
    assert page.evaluate(cached, paths) == [False]*3 + [True]*3
    context.close()


def check_fallback(browser, base, files):
    page = browser.new_page(viewport={'width': 390, 'height': 850}, service_workers='block')
    for name, species, _ in MODELS:
        page.route('**/' + files[species][0], lambda route: route.abort())
        boot(page, base)
        open_species(page, name, species)
        page.get_by_role('button', name='3D bekijken', exact=True).click()
        view = page.get_by_role('dialog', name=f'{name} · 3D', exact=True)
        expect(view).to_have_attribute('data-m3d-state', 'fallback')
        image = view.locator('img')
        assert image.get_attribute('src').endswith(files[species][2])
        image.evaluate('img => img.decode()')
        page.keyboard.press('Escape')
        page.unroute('**/' + files[species][0])
    page.close()


if __name__ == '__main__':
    files = model_files()
    assert list(files) == ['sp029', 'sp030']
    with Server(('127.0.0.1', 0), Quiet) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_address[1]}/'
        browser = pw.chromium.launch(args=WEBGL_ARGS)
        for width in (320, 390):
            page = browser.new_page(viewport={'width':width,'height':850}, service_workers='block',
                                    reduced_motion='reduce')
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            for bird in MODELS:
                check_view(page, base, bird, files)
            assert not errors, errors
            print(f'Mezen 3D {width}px PASS · Koolmeesfoto, geslachtsvergelijking, close-ups en gewone soortkaarten', flush=True)
            page.close()
        check_fallback(browser, base, files)
        check_offline(browser, base, files)
        print('Mezen 3D PASS · terugvalbeeld, hoofdfoto en beide geslachten offline, gescheiden cache', flush=True)
        browser.close()
