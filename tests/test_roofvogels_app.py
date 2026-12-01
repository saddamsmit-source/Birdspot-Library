"""Roofvogels in de echte soortkaart (TEST_ONLY): Buizerd (gewoon/licht, volwassen) naast Ruigpootbuizerd (volwassen vrouwtje).

Controleert op 320, 360 en 390 px:
- zonder testmodus geen 3D-knop; met ?3dtest=1 '3D bekijken' boven de hoofdfoto op beide soortkaarten;
- gedeelde camera (slepen, zoomen, kleed wisselen zonder camerasprong), vaste aanzichten onder/boven/zij/driekwart;
- close-ups per kenmerk (polsvlek, buik, staartbasis, eindband, achterrand, handpennen) met aanwijzer;
- aanwijzer verborgen als het kenmerk achter geometrie ligt (onder/driekwart/boven × beide staartstanden);
- AI-vermelding en 'volwassen vrouwtje'; laden op aanvraag, offline bewaren op verzoek, terugval bij laadfout;
- de goedgekeurde IJsvogel opent nog.
"""
import json
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parent))
from test_pilot_offline_new_sighting import Quiet, Server, boot  # noqa: E402
from test_plumage_compare_layout import open_species  # noqa: E402

ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
M = "document.querySelector('.m3d-overlay')"
CHIPS = ['polsvlek', 'buik', 'staartbasis', 'eindband', 'achterrand', 'handpennen']
VIEWS = {'under': -89, 'top': 89, 'side': 0, 'quarter': -30}
OCC = {'onder': (0, -89), 'driekwart': (35, -30), 'boven': (0, 89)}


def ready(p):
    p.wait_for_function(f"{M} && ['ready', 'fallback'].includes({M}.dataset.m3dState)", timeout=60000)
    return p.evaluate(f"{M}.dataset.m3dState")


def cam(p):
    return p.evaluate(f"{M}.m3d.camera()")


def open_card(p, name, sid):
    open_species(p, name, sid)
    return p.locator('.signature-species-detail-overlay').last


def check_width(browser, base, width):
    ctx = browser.new_context(viewport={'width': width, 'height': 844}, reduced_motion='reduce', service_workers='block')
    p = ctx.new_page()
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    requested = []
    p.on('request', lambda r: requested.append(r.url) if r.url.endswith('.glb') else None)

    boot(p, base)
    sheet = open_card(p, 'Buizerd', 'sp005')
    assert sheet.locator('[data-open-species-model]').count() == 0, 'zonder testmodus geen 3D bij de Buizerd'
    p.keyboard.press('Escape')

    boot(p, base + '?3dtest=1')
    for name, sid in (('Ruigpootbuizerd', 'sp253'), ('Buizerd', 'sp005')):
        sheet = open_card(p, name, sid)
        btn = sheet.locator('[data-open-species-model]')
        assert btn.is_visible() and btn.inner_text().strip() == '3D bekijken', f'{sid}: knop ontbreekt'
        hero = sheet.locator('.signature-species-detail-hero')
        assert btn.bounding_box()['y'] + btn.bounding_box()['height'] <= hero.bounding_box()['y'] + 1, f'{sid}: knop niet boven de hoofdfoto'
        assert btn.bounding_box()['height'] >= 44, f'{sid}: knop kleiner dan 44 px'
        if sid == 'sp253':
            p.keyboard.press('Escape')
    assert not requested, f'GLB geladen vóór openen: {requested}'

    btn.click()
    assert ready(p) == 'ready'
    assert p.evaluate(f"{M}.dataset.m3dVariant") == 'gewoon'
    labels = p.evaluate(f"[...{M}.querySelectorAll('.m3d-vplabel')].map(x => x.textContent)")
    assert all('AI-model' in x for x in labels), labels
    assert 'volwassen vrouwtje' in labels[1], labels
    sw = p.evaluate(f"{M}.querySelector('.m3d-stage').getBoundingClientRect().width")
    assert sw <= width, 'stage breder dan scherm'
    assert p.evaluate("document.documentElement.scrollWidth") <= width, 'horizontale scroll'

    # Vaste aanzichten
    for view, el in VIEWS.items():
        p.locator(f'[data-view="{view}"]').click()
        c = cam(p)
        assert abs(c['elevation'] - el) < 2, f'{view}: elevatie {c["elevation"]}'
    # Slepen en zoomen; kleed wisselen houdt de camera
    canvas = p.locator('.m3d-canvas')
    box = canvas.bounding_box()
    before = cam(p)
    p.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
    p.mouse.down(); p.mouse.move(box['x'] + box['width'] / 2 + 60, box['y'] + box['height'] / 2 + 10, steps=6); p.mouse.up()
    after = cam(p)
    assert abs(after['azimuth'] - before['azimuth']) > 5, 'slepen draait niet'
    canvas.focus(); p.keyboard.press('+')
    assert cam(p)['distance'] < after['distance'], 'zoomen werkt niet'
    held = cam(p)
    p.locator('[data-variant="licht"]').click()
    p.wait_for_function(f"{M}.dataset.m3dVariant === 'licht'", timeout=30000)
    c = cam(p)
    assert abs(c['azimuth'] - held['azimuth']) < .5 and abs(c['distance'] - held['distance']) < 1e-6, 'camera sprong bij kleedwissel'
    assert p.locator('[data-tail-group]').is_visible(), 'staartstanden beschikbaar'

    # Close-ups per kenmerk
    p.locator('[data-m3d-reset]').click()
    base_dist = cam(p)['distance']
    for chip in CHIPS:
        p.locator(f'[data-chip="{chip}"]').click()
        p.evaluate(f"{M}.m3d.render()")
        assert cam(p)['distance'] < base_dist * 0.7, f'{chip}: geen close-up'
        ptr = p.evaluate(f"{M}.m3d.pointers()")
        assert all(x['visible'] for x in ptr), f'{chip}: aanwijzer niet zichtbaar in close-up: {ptr}'
        assert p.locator('[data-chip-panel]').is_visible()
        p.locator(f'[data-chip="{chip}"]').click()

    # Occlusie
    seen = {}
    for tail in ('fanned', 'closed'):
        p.locator(f'[data-tail="{tail}"]').click()
        for vn, (az, el) in OCC.items():
            for chip in CHIPS:
                p.locator(f'[data-chip="{chip}"]').click()
                p.evaluate(f"{M}.m3d.setView({{azimuth:{az}, elevation:{el}, distanceFactor:1}}); {M}.m3d.render()")
                for x in p.evaluate(f"{M}.m3d.pointers()"):
                    seen[(tail, vn, chip, x['key'])] = x
                    assert not (x['visible'] and x['occluded']), f'{tail} {vn} {chip} {x}'
                    if vn == 'boven':
                        assert not x['visible'], f'{tail} boven {chip} {x["key"]}: aanwijzer van boven'
                    if vn == 'onder':
                        assert x['visible'], f'{tail} onder {chip} {x["key"]}: kenmerk van onderen niet aangewezen'
                p.locator(f'[data-chip="{chip}"]').click()
    assert p.evaluate(f"{M}.m3d.occludedAt('a', [0, 0, 0])"), 'punt in de romp telt als bedekt'
    p.locator('[data-tail="fanned"]').click()
    p.keyboard.press('Escape')
    p.wait_for_function(f"!{M}")
    assert not errors, errors
    ctx.close()
    return {f'{width}px': 'ok', 'occlusie_bedekt': sorted({f'{k[0]}/{k[1]}/{k[2]}/{k[3]}' for k, v in seen.items() if v['occluded']})[:12]}


def check_offline_and_fallback(browser, base):
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    p = ctx.new_page()
    boot(p, base + '?3dtest=1')
    sheet = open_card(p, 'Buizerd', 'sp005')
    sheet.locator('[data-open-species-model]').click()
    assert ready(p) == 'ready'
    assert not p.evaluate("caches.has('aviandra-models-v1')"), 'automatisch gecachet'
    off = p.locator('[data-m3d-offline]')
    assert off.inner_text() == 'Bewaar offline'
    off.click()
    p.wait_for_function("document.querySelector('[data-m3d-offline]').dataset.state === 'saved'", timeout=60000)
    cached = p.evaluate("caches.open('aviandra-models-v1').then(c => c.keys()).then(k => k.map(r => new URL(r.url).pathname).filter(u => u.endsWith('.glb')))")
    assert sorted(x.split('/')[-1] for x in cached) == ['sp005-buizerd-gewoon.glb', 'sp005-buizerd-licht.glb', 'sp253-ruigpoot-vrouw.glb'], cached
    off.click()
    p.wait_for_function("document.querySelector('[data-m3d-offline]').dataset.state === 'none'", timeout=30000)
    p.keyboard.press('Escape')
    ctx.close()

    ctx = browser.new_context(viewport={'width': 360, 'height': 800}, reduced_motion='reduce', service_workers='block')
    p = ctx.new_page()
    p.route('**/sp253-ruigpoot-vrouw.glb', lambda r: r.abort())
    boot(p, base + '?3dtest=1')
    sheet = open_card(p, 'Ruigpootbuizerd', 'sp253')
    sheet.locator('[data-open-species-model]').click()
    assert ready(p) == 'fallback'
    fb = p.locator('[data-m3d-fallback]')
    assert 'volwassen vrouwtje' in fb.inner_text() and fb.locator('img').count() == 1
    assert p.evaluate("document.querySelector('[data-m3d-fallback] img').complete && document.querySelector('[data-m3d-fallback] img').naturalWidth > 0"), 'terugvalbeeld laadt niet'
    p.keyboard.press('Escape')
    # Goedgekeurde IJsvogel opent nog
    p.unroute('**/sp253-ruigpoot-vrouw.glb')
    boot(p, base)
    sheet = open_card(p, 'IJsvogel', 'sp075')
    sheet.locator('[data-open-species-model]').click()
    assert ready(p) == 'ready' and p.locator('[data-m3d-variants]').count() == 1
    ctx.close()


def main():
    root = Path(__file__).resolve().parent.parent
    with Server(('127.0.0.1', 0), Quiet) as srv, sync_playwright() as pw:
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{srv.server_address[1]}/'
        browser = pw.chromium.launch(args=ARGS)
        out = {}
        for width in (320, 360, 390):
            out.update(check_width(browser, base, width))
            print(f'ROOFVOGELS-APP {width}px PASS: TEST_ONLY-knop boven hoofdfoto op Buizerd en Ruigpootbuizerd, '
                  'aanzichten onder/boven/zij/driekwart, slepen/zoomen, kleedwissel zonder camerasprong, '
                  'close-ups 6 kenmerken, occlusie × beide staartstanden, AI-vermelding', flush=True)
        check_offline_and_fallback(browser, base)
        print('ROOFVOGELS-APP OFFLINE/TERUGVAL PASS: niet automatisch gecachet, bewaren en wissen op verzoek, terugval bij laadfout, IJsvogel opent', flush=True)
        browser.close()
        print('ROOFVOGELS-APP PASS', json.dumps(out, ensure_ascii=False), flush=True)
    assert root


if __name__ == '__main__':
    main()
