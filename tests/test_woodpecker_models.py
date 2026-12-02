"""Verify both woodpeckers from ordinary species cards and after offline reopening."""
import threading

from playwright.sync_api import expect, sync_playwright

from test_mezen_models import visible_change
from test_raptor_models import WEBGL_ARGS, Quiet, Server, boot, display_bird, pixels


BIRDS = (
    ('Grote Bonte Specht', 'sp016', 'Achterhoofd', 'blauwzwart'),
    ('Groene Specht', 'sp019', 'Baardstreep', 'baardstreep van het vrouwtje is zwart'),
)


def check_birds(page, url):
    for name, species, chip, marking in BIRDS:
        boot(page, url)
        view = display_bird(page, name, species)
        view.get_by_role('button', name=chip, exact=True).click()
        male = pixels(view)
        camera = view.evaluate('el => el.m3d.camera()')
        view.get_by_role('button', name='Vrouwtje', exact=True).click()
        expect(view).to_have_attribute('data-m3d-sex', 'female')
        expect(view.locator('[data-chip-panel]')).to_contain_text(marking)
        assert view.evaluate('el => el.m3d.camera()') == camera
        assert visible_change(male, pixels(view)) > .0001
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
        check_birds(page, url)


def main():
    with Server(('127.0.0.1', 0), Quiet) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_address[1]}/'
        browser = pw.chromium.launch(args=WEBGL_ARGS)
        for width in (320, 390):
            page = browser.new_page(viewport={'width': width, 'height': 850}, service_workers='block')
            check_birds(page, url)
            page.close()
            print(f'Spechten {width}px PASS · gewone soortkaarten, geslachtswisseling en vast aanzicht')
        check_offline(browser, url)
        print('Spechten offline PASS · beide soorten en hun geslachtskenmerken na heropening')
        browser.close()


if __name__ == '__main__':
    main()
