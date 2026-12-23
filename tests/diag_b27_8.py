"""TIJDELIJK: diagnose B27-8 in CI. Wordt voor de eind-SHA verwijderd."""
"""Mobile personal guide flow, ZIP restore and owner inbox.
The browser substitutes a test receiver. test_photo_feedback.mjs exercises the handler.
"""
import json
import re
import threading
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from test_species_detail import Quiet, Server, ROOT, SHOTS, LEAFLET_STUB

PHOTO = {
    "name": "voorbeeld.webp",
    "mimeType": "image/webp",
    "buffer": (ROOT / "assets/species/plumage/sp092-hero-male.webp").read_bytes(),
}
OTHER = {
    "name": "andere.webp",
    "mimeType": "image/webp",
    "buffer": (ROOT / "assets/species/plumage/sp092-flight.webp").read_bytes(),
}


def open_card(page, name, sid):
    page.locator('.nav-item[data-route="species"]').click()
    page.locator('#speciesSearch').fill(name)
    page.locator(f'.species-row[data-id="{sid}"] .species-row__body').click()
    return page.get_by_role("dialog", name=name, exact=True)


def choose(panel, slot):
    control = panel.locator(f'[data-guide-slot="{slot}"] .sd-guide-action')
    for summary in control.locator('xpath=ancestor::details[not(@open)]/summary').all():
        summary.click()
    control.click()
    editor = panel.page.locator(".sd-guide-editor")
    expect(editor).to_be_visible()
    return editor


def own_photo(panel, slot):
    return panel.locator(f'[data-guide-slot="{slot}"] .sd-guide-own img')

def assert_centered(editor):
    offset = editor.evaluate("""el => {
        const box = el.getBoundingClientRect();
        return [Math.abs(box.left + box.width / 2 - innerWidth / 2),
                Math.abs(box.top + box.height / 2 - innerHeight / 2)];
    }""")
    assert max(offset) <= 2, f"Fotovenster staat niet in het midden: {offset}"


def put(editor, photo, screenshot=None):
    with editor.page.expect_file_chooser() as picker:
        editor.get_by_role('button', name='Foto toevoegen').click()
    picker.value.set_files(photo)
    expect(editor.get_by_role('button', name='Andere foto kiezen')).to_be_visible()
    expect(editor.get_by_text(photo['name'], exact=True)).to_be_visible()
    expect(editor.locator('.sd-guide-preview img')).to_be_visible()
    editor.locator('.sd-guide-preview img').evaluate("img => img.decode()")
    if screenshot:
        editor.screenshot(path=str(SHOTS / screenshot))
    editor.get_by_role('button', name='Gebruik in mijn gids').click()
    expect(editor).to_be_hidden()


def main():
    with Server(("127.0.0.1", 0), Quiet) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{server.server_address[1]}/"
        chromium = pw.chromium.launch()
        settings = dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True,
                        color_scheme="dark", reduced_motion="reduce", service_workers=__import__('os').environ.get('SW','block'))
        context = chromium.new_context(**settings)
        context.add_init_script(LEAFLET_STUB)
        page = context.new_page()
        sent = []
        online = False

        def receive(route):
            if route.request.method == 'POST':
                entry = route.request.post_data_json
                sent.append(entry)
                route.fulfill(json={"id": entry["id"]} if online else {"error": "offline"},
                              status=201 if online else 503)
            elif route.request.headers.get('authorization') != 'Bearer test-owner':
                route.fulfill(json={"error": "Alleen de beheerder heeft toegang."}, status=401)
            elif '?id=' in route.request.url:
                route.fulfill(json=sent[-1])
            else:
                route.fulfill(json={"items": [{"id": sent[-1]["id"], "receivedAt": "2026-11-15T12:00:00Z"}]})

        if not __import__('os').environ.get('NOROUTE'): page.route("**/api/photo-feedback*", receive)
        import time
        t0 = time.time(); net = []
        rec = lambda kind: (lambda r: net.append((kind, round(time.time() - t0, 1), r.failure if kind == 'FAILED' else r.response().status)) if r.url.endswith('/assets/species/sp092.webp') else None)
        page.on('requestfailed', lambda r: net.append(('ANDER', round(time.time() - t0, 1), r.url.split('/')[-1][:40], r.failure)) if not r.url.endswith('/sp092.webp') and '127.0.0.1' in r.url else None)
        page.on('requestfailed', rec('FAILED')); page.on('requestfinished', rec('ok'))
        import os
        cdp0 = context.new_cdp_session(page)
        if os.environ.get('CPU'): cdp0.send('Emulation.setCPUThrottlingRate', {'rate': int(os.environ['CPU'])})
        page.add_init_script('''window.__e=[]; const T=i=>i.closest?.('.species-row[data-id="sp092"]')?'lijst':(i.isConnected?'elders':'los');
          const O=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src'); let n=0;
          Object.defineProperty(HTMLImageElement.prototype,'src',{get:O.get,set(v){ if(/sp092\\.webp|^blob:/.test(v)&&this.loading==='lazy'){const k=++n,t0=performance.now(); __e.push(['zet',k,v.slice(-14),navigator.onLine]); for(const t of ['load','error']) this.addEventListener(t,()=>__e.push([t,k,this.isConnected,Math.round(performance.now()-t0)]),{once:true});} O.set.call(this,v);}});''')
        page.goto(base, wait_until="domcontentloaded")
        page.locator("#birdspotSplash").wait_for(state="detached", timeout=15000)
        if __import__('os').environ.get('SW') == 'allow':
            page.evaluate("navigator.serviceWorker.ready.then(() => true)")
            page.reload(wait_until='domcontentloaded'); page.locator("#birdspotSplash").wait_for(state="detached", timeout=15000)
            print('controller', page.evaluate("!!navigator.serviceWorker.controller"), round(time.time()-t0,1), 's', flush=True)
        kuifeend = open_card(page, "Kuifeend", "sp092")
        stock = kuifeend.locator('[data-guide-slot="hero"] .sd-guide-stock')
        expect(stock).to_be_visible()
        editor = choose(kuifeend, 'hero')
        assert_centered(editor)
        expect(editor.get_by_role('button', name='Gebruik in mijn gids')).to_be_disabled()
        expect(editor.locator('input[type="file"]')).to_be_hidden()
        editor.screenshot(path=str(SHOTS / 'species_i_personal_photo_picker_390.png'))
        editor.locator('input[type="file"]').set_input_files({
            "name": "fout.jpg", "mimeType": "image/jpeg", "buffer": b"not an image",
        })
        editor.get_by_role('button', name='Gebruik in mijn gids').click()
        expect(editor.get_by_role('status')).to_contain_text('niet worden geopend')
        page.keyboard.press('Escape')
        expect(editor).to_be_hidden()
        expect(kuifeend).to_be_visible()
        editor = choose(kuifeend, 'hero')
        expect(editor.get_by_role('button', name='Foto toevoegen')).to_be_visible()
        expect(editor.locator('.sd-guide-preview img')).to_have_count(0)
        expect(editor.get_by_role('button', name='Gebruik in mijn gids')).to_be_disabled()
        page.go_back()
        expect(editor).to_be_hidden()
        expect(kuifeend).to_be_visible()
        state0 = page.locator('.species-row[data-id="sp092"] .species-row__thumb').evaluate("el => { const i = el.querySelector('img'); return i ? [i.getAttribute('src'), i.complete, i.naturalWidth] : el.textContent.trim(); }")
        off_at = round(time.time() - t0, 1)
        context.set_offline(True)
        put(choose(kuifeend, 'hero'), PHOTO, 'species_i_personal_photo_picker_selected_390.png')
        expect(stock).to_be_visible()
        cover = kuifeend.get_by_role('group', name='Als eerste tonen')
        guide_first = cover.get_by_role('button', name='Gidsfoto')
        own_first = cover.get_by_role('button', name='Mijn foto')
        expect(guide_first).to_have_attribute('aria-pressed', 'true')
        expect(own_first.locator('img')).to_be_visible()
        stock.locator('.sd-hero-photo').click()
        viewer = page.locator('.sd-photo-viewer')
        guide_count = kuifeend.locator('.guide-gallery-thumb[data-gallery-image]').count()
        for _ in range(guide_count - 1):
            viewer.locator('[data-step="1"]').click()
        viewer.get_by_role('button', name='Volgende foto: Mijn foto').click()
        expect(viewer.locator('.sd-photo-caption strong')).to_have_text('Mijn foto')
        viewer.get_by_role('button', name='Sluit foto').click()
        own_first.click()
        expect(own_first).to_have_attribute('aria-pressed', 'true')
        kuifeend.locator('.guide-gallery-thumb[data-gallery-index="0"]').click()
        expect(stock).to_be_visible()
        expect(own_first).to_have_attribute('aria-pressed','true')
        kuifeend.locator('.guide-gallery-thumb[data-gallery-index="-1"]').click()
        expect(own_photo(kuifeend,'hero')).to_be_visible()
        expect(stock).to_be_hidden()
        own_photo(kuifeend, 'hero').evaluate("img => img.decode()")
        thumb = page.locator('.species-row[data-id="sp092"] .species-row__thumb img')
        expect(thumb).to_have_attribute('src', re.compile(r'^blob:'))
        import os
        if os.environ.get('GC') == '1':
            cdp = context.new_cdp_session(page); cdp.send('HeapProfiler.enable'); cdp.send('HeapProfiler.collectGarbage')
        if os.environ.get('PRES') == '1':
            bs = chromium.new_browser_cdp_session(); bs.send('Memory.simulatePressureNotification', {'level': 'critical'}); page.evaluate('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))')
        guide_first.click()
        expect(stock).to_be_visible()
        try:
            expect(thumb).to_have_attribute('src', re.compile(r'/assets/species/')); r = 'PASS'
        except AssertionError:
            r = 'FAIL'
        box = page.locator('.species-row[data-id="sp092"] .species-row__thumb')
        print('GIDS', r, '| offline', off_at, '| bij offline:', state0, '| eind:', box.inner_html()[:160].replace('\n',' '), '| img:', page.evaluate('__e'), '| net:', net, flush=True)
        chromium.close(); return
        own_first.click()
        expect(own_first).to_have_attribute('aria-pressed', 'true')
        context.set_offline(False)
        assert not sent, "local save unexpectedly shared"
        kuifeend.get_by_role('button', name='Sluit soortdetail').click()
        page.reload(wait_until='domcontentloaded')
        page.locator("#birdspotSplash").wait_for(state="detached", timeout=15000)
        kuifeend = open_card(page, "Kuifeend", "sp092")
        expect(own_photo(kuifeend, 'hero')).to_be_visible()
        put(choose(kuifeend, 'hero'), OTHER)
        expect(own_photo(kuifeend, 'hero')).to_be_visible()
        expect(own_first).to_have_attribute('aria-pressed', 'true')
        kuifeend.get_by_role('button', name='Sluit soortdetail').click()

        heron = open_card(page, "Groene Reiger", "sp459")
        put(choose(heron, 'flight-neutral'), PHOTO)
        expect(own_photo(heron, 'flight-neutral')).to_be_visible()
        editor = choose(heron, 'flight-neutral')
        editor.locator('summary').click()
        page.set_viewport_size({"width": 320, "height": 620})
        assert_centered(editor)
        editor.screenshot(path=str(SHOTS / 'species_i_personal_photo_picker_feedback_320.png'))
        page.set_viewport_size({"width": 390, "height": 844})
        editor.get_by_role('button', name='Stuur foto ter beoordeling').click()
        expect(editor.get_by_role('status')).to_contain_text('Bevestig')
        assert not sent
        editor.get_by_role('checkbox').check()
        editor.locator('textarea').fill('Mijn voorstel voor de vluchtfoto.')
        editor.get_by_role('button', name='Stuur foto ter beoordeling').click()
        expect(editor.get_by_role('status')).to_contain_text('Ontvangst is niet bevestigd')
        expect(editor.get_by_role('button', name='Download fotovoorstel')).to_be_visible()
        with page.expect_download() as suggestion:
            editor.get_by_role('button', name='Download fotovoorstel').click()
        draft = json.loads(Path(suggestion.value.path()).read_text())
        assert draft['speciesId'] == 'sp459' and draft['slot'] == 'flight-neutral'
        assert draft['consent'] and draft['photo'].startswith('data:image/jpeg;base64,')
        online = True
        editor.get_by_role('button', name='Stuur foto ter beoordeling').click()
        expect(editor.get_by_role('status')).to_have_text('Foto ontvangen voor beoordeling.')
        assert len(sent) == 2 and sent[0]['id'] == sent[1]['id']
        editor.screenshot(path=str(SHOTS / 'personal_photo_feedback_390.png'))
        editor.get_by_role('button', name='Sluit fotovenster').click()
        heron.get_by_role('button', name='Sluit soortdetail').click()

        with page.expect_download() as backup:
            page.evaluate("async () => (await import('/src/storage/backup.js')).exportBackup()")
        filepath = Path(backup.value.path())
        restore_context = chromium.new_context(**settings)
        restore_context.add_init_script(LEAFLET_STUB)
        second = restore_context.new_page()
        second.goto(base, wait_until='domcontentloaded')
        second.locator("#birdspotSplash").wait_for(state="detached", timeout=15000)
        second.evaluate("""async bytes => {
          const {importBackup} = await import('/src/storage/backup.js');
          await importBackup(new File([new Uint8Array(bytes)], 'birdspot.zip'));
        }""", list(filepath.read_bytes()))
        restored = open_card(second, "Groene Reiger", "sp459")
        restored.locator('.guide-recognition-personal > summary').click()
        expect(own_photo(restored, 'flight-neutral')).to_be_visible()
        own_photo(restored, 'flight-neutral').evaluate("img => img.decode()")
        restored.get_by_role('button', name='Sluit soortdetail').click()
        restored = open_card(second, "Kuifeend", "sp092")
        expect(own_photo(restored, 'hero')).to_be_visible()
        expect(restored.get_by_role('group',name='Als eerste tonen').get_by_role('button', name='Mijn foto', exact=True)).to_have_attribute('aria-pressed', 'true')
        choose(restored, 'hero').get_by_role('button', name='Verwijder mijn foto').click()
        expect(restored.locator('[data-guide-slot="hero"] .sd-guide-stock')).to_be_visible()
        expect(own_photo(restored, 'hero')).to_have_count(0)
        expect(restored.get_by_role('group', name='Als eerste tonen')).to_be_hidden()
        restore_context.close()

        page.goto(base + 'feedback-inbox.html')
        page.get_by_label('Beheerderssleutel').fill('onjuist')
        page.get_by_role('button', name='Open inbox').click()
        expect(page.locator('#inboxStatus')).to_have_text('Alleen de beheerder heeft toegang.')
        expect(page.locator('#inboxItems article')).to_have_count(0)
        page.get_by_label('Beheerderssleutel').fill('test-owner')
        page.get_by_role('button', name='Open inbox').click()
        page.get_by_role('button', name='Bekijk voorstel', exact=False).click()
        expect(page.get_by_role('heading', name='Groene Reiger')).to_be_visible()
        expect(page.get_by_text('Mijn voorstel voor de vluchtfoto.', exact=True)).to_be_visible()
        page.locator('#inboxItems img').evaluate("img => img.decode()")
        page.screenshot(path=str(SHOTS / 'photo_inbox_390.png'))
        chromium.close()
        print('Persoonlijke gids (offline opslaan, vervangen, reset, ZIP), feedback en mobiele inbox geslaagd.')


if __name__ == '__main__':
    main()
