"""Mobile diagnostic visibility, same-angle switching, and offline woodpecker regression."""
from base64 import b64decode
from io import BytesIO
from pathlib import Path
import threading

from PIL import Image
from playwright.sync_api import expect, sync_playwright
from test_raptor_models import WEBGL_ARGS, Quiet, Server, boot, display_bird, pixels

BIRDS = (
    ('Grote Bonte Specht', 'sp016', 'Achterhoofd', 'blauwzwart', 'Onderstaart'),
    ('Groene Specht', 'sp019', 'Baardstreep', 'baardstreep van het vrouwtje is zwart', 'Kruin'),
)
QA_DIR = Path('qa-artifacts/woodpeckers')


def frame(data):
    return Image.open(BytesIO(b64decode(data.split(',', 1)[1]))).convert('RGB')


def red(pixel):
    r, g, b = pixel
    return r >= 65 and r - max(g, b) >= 20


def capture(view, name):
    img = frame(pixels(view))
    QA_DIR.mkdir(parents=True, exist_ok=True)
    img.save(QA_DIR / (name + '.png'))
    return img


def diagnostic_change(male, female):
    assert male.size == female.size
    removed = added = 0
    for a, b in zip(male.getdata(), female.getdata()):
        if red(a) and not red(b) and a[0] - max(a[1:]) - (b[0] - max(b[1:])) >= 12:
            removed += 1
        if red(b) and not red(a):
            added += 1
    # A change in one or two pixels, or merely different labels, is not enough.
    # This is a conservative diagnostic screen-area floor, not a biological PASS.
    minimum = max(24, int(male.width * male.height * .001))
    print(f'diagnostic red removed={removed}, added={added}, minimum={minimum}', flush=True)
    assert removed >= minimum and removed > added, (removed, added, minimum)


def retained_red(male, female):
    assert male.size == female.size
    count = retained = 0
    for a, b in zip(male.getdata(), female.getdata()):
        if red(a):
            count += 1
            retained += int(red(b))
    print(f'common red retained={retained}/{count}', flush=True)
    assert count >= 24 and retained >= max(24, int(count * .5)), (count, retained)


def check_birds(page, url, tag):
    for name, species, chip, marking, shared in BIRDS:
        boot(page, url)
        view = display_bird(page, name, species)
        diagnostic = view.get_by_role('button', name='Bekijk geslachtsverschil', exact=True)
        full = view.get_by_role('button', name='Hele vogel', exact=True)
        expect(diagnostic).to_be_in_viewport()
        expect(view.get_by_role('button', name=chip, exact=True)).to_have_attribute('aria-pressed', 'true')
        expect(view.locator('[data-m3d-sex-summary]')).to_be_visible()
        camera = view.evaluate('el => el.m3d.camera()')
        male = capture(view, f'{tag}-{species}-male-detail')
        view.get_by_role('button', name='Vrouwtje', exact=True).click()
        expect(view).to_have_attribute('data-m3d-sex', 'female')
        expect(view.locator('[data-m3d-sex-summary]')).to_contain_text(marking)
        expect(view.locator('[data-chip-panel]')).to_contain_text(marking)
        assert view.evaluate('el => el.m3d.camera()') == camera
        female = capture(view, f'{tag}-{species}-female-detail')
        diagnostic_change(male, female)
        view.get_by_role('button', name='Mannetje', exact=True).click()
        expect(view).to_have_attribute('data-m3d-sex', 'male')
        assert view.evaluate('el => el.m3d.camera()') == camera
        full.click()
        assert view.evaluate('el => el.m3d.camera().distance') > camera['distance']
        expect(view.locator('[data-chip-panel]')).to_be_hidden()
        diagnostic.click()
        assert view.evaluate('el => el.m3d.camera()') == camera
        view.get_by_role('button', name=shared, exact=True).click()
        male_shared = capture(view, f'{tag}-{species}-male-shared')
        shared_camera = view.evaluate('el => el.m3d.camera()')
        view.get_by_role('button', name='Vrouwtje', exact=True).click()
        expect(view).to_have_attribute('data-m3d-sex', 'female')
        assert view.evaluate('el => el.m3d.camera()') == shared_camera
        female_shared = capture(view, f'{tag}-{species}-female-shared')
        retained_red(male_shared, female_shared)
        page.keyboard.press('Escape')
        expect(page.get_by_role('button', name='3D bekijken', exact=True)).to_be_focused()


def check_offline(browser, url):
    with browser.new_context(viewport={'width': 390, 'height': 850}) as context:
        page = context.new_page()
        for name, species, *_ in BIRDS:
            boot(page, url)
            view = display_bird(page, name, species)
            view.get_by_role('button', name='Bewaar offline', exact=True).click()
            expect(view.get_by_role('button', name='Wis offline 3D', exact=True)).to_be_enabled(timeout=40000)
            page.keyboard.press('Escape')
        page.wait_for_function('navigator.serviceWorker.controller !== null', timeout=55000)
        context.set_offline(True)
        check_birds(page, url, 'offline-390')


def main():
    with Server(('127.0.0.1', 0), Quiet) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_address[1]}/'
        browser = pw.chromium.launch(args=WEBGL_ARGS)
        for width in (320, 390):
            page = browser.new_page(viewport={'width': width, 'height': 850}, service_workers='block', reduced_motion='reduce')
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            check_birds(page, url, str(width))
            assert not errors, errors
            page.close()
            print(f'Spechten {width}px PASS · geslachtsdetail, dezelfde kijkhoek, gemeenschappelijk rood', flush=True)
        check_offline(browser, url)
        print('Spechten offline PASS · beide soorten en hun geslachtskenmerken na heropening', flush=True)
        browser.close()


if __name__ == '__main__':
    main()
