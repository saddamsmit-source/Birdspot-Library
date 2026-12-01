#!/usr/bin/env python3
"""Vaste renders, referentievergelijkingen en metingen voor de 3D-bouwproef.

Gebruik (vanuit de repo-root, met Playwright + Chrome):
  python3 tools/models3d/render_views.py ijsvogel   # checkpoint 1
  python3 tools/models3d/render_views.py paar       # checkpoint 2
Schrijft naar docs/3d/renders/ en docs/3d/metingen-<doel>.json.

Renders komen uit de echte viewer (testmodus, software-WebGL). Metingen zijn een proxy: lokale server,
SwiftShader (CPU-rendering) met CDP-throttling; geen Samsung-meting.
"""
import gzip
import json
import sys
import threading
import time
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tests'))
from test_pilot_offline_new_sighting import Quiet, Server, boot  # noqa: E402
from test_plumage_compare_layout import open_species  # noqa: E402

OUT = ROOT / 'docs' / '3d' / 'renders'
M = "document.querySelector('.m3d-overlay')"
ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'


def wait_ready(p, timeout=60):
    t0 = time.time()
    while time.time() - t0 < timeout:
        st = p.evaluate(f"{M}?.dataset.m3dState || null")
        if st in ('ready', 'fallback'):
            return st, time.time() - t0
        time.sleep(0.05)
    raise RuntimeError('timeout')


def shot(p, name, view=None, focus_chip=None):
    if view:
        p.evaluate(f"{M}.m3d.setView({json.dumps(view)})")
    if focus_chip:
        p.locator(f'[data-chip="{focus_chip}"]').click()
        if p.locator('[data-chip-view]').is_visible():
            p.locator('[data-chip-view]').click()
    p.evaluate(f"{M}.m3d.render()")
    time.sleep(0.25)
    path = OUT / f'{name}.png'
    p.locator('.m3d-stage').screenshot(path=str(path))
    if focus_chip:
        p.locator(f'[data-chip="{focus_chip}"]').click()  # chip weer uit
    return path


def sheet(left, right, captions, out, height=520):
    font = ImageFont.truetype(FONT, 15)
    imgs = []
    for src in (left, right):
        im = Image.open(src).convert('RGB')
        im = im.resize((int(im.width * height / im.height), height))
        imgs.append(im)
    w = sum(i.width for i in imgs) + 30
    canvas = Image.new('RGB', (w, height + 70), (250, 248, 242))
    x = 10
    d = ImageDraw.Draw(canvas)
    for im, cap in zip(imgs, captions):
        canvas.paste(im, (x, 10))
        lines = cap.replace(' (', '\n(').split('\n')
        for k, line in enumerate(lines):
            d.text((x, height + 16 + 18 * k), line, fill=(23, 40, 32), font=font)
        x += im.width + 10
    canvas.save(out, optimize=True)


def measure_load(browser, base, open_fn, button, throttle):
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, service_workers='block')
    p = ctx.new_page()
    boot(p, base + '?3dtest=1')
    open_fn(p)
    cdp = ctx.new_cdp_session(p)
    if throttle:
        cdp.send('Network.enable')
        cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 150, 'downloadThroughput': 1.6e6 / 8 * 1.0, 'uploadThroughput': 750e3 / 8})
        cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    cdp.send('Network.setCacheDisabled', {'cacheDisabled': True})
    p.locator(button).first.scroll_into_view_if_needed()
    p.locator(button).first.click()
    st, dt = wait_ready(p, 120)
    frames = p.evaluate(f"(() => {{ const t0 = performance.now(); for (let i = 0; i < 20; i++) {M}.m3d.render(); return (performance.now() - t0) / 20; }})()")
    ctx.close()
    return {'state': st, 'openToReady_s': round(dt, 2), 'msPerFrame_proxy': round(frames, 1)}


def sizes(files):
    out = {}
    for f in files:
        data = (ROOT / f.lstrip('/')).read_bytes()
        out[f] = {'bytes': len(data), 'gzipBytes': len(gzip.compress(data, 9))}
    return out


def main(target):
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((ROOT / 'assets/models3d/manifest.json').read_text(encoding='utf-8'))
    with Server(('127.0.0.1', 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_address[1]}/'
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel='chrome', args=ARGS)
            ctx = browser.new_context(viewport={'width': 760, 'height': 980}, device_scale_factor=1, service_workers='block')
            p = ctx.new_page()
            boot(p, base + '?3dtest=1')
            if target == 'ijsvogel':
                open_species(p, 'IJsvogel', 'sp075')
                p.locator('[data-model3d="single"]').click()
                wait_ready(p)
                views = {'zij': {'azimuth': 0, 'elevation': 4, 'distanceFactor': 1.0},
                         'driekwart-voor': {'azimuth': 40, 'elevation': 8, 'distanceFactor': 1.0},
                         'voor': {'azimuth': 90, 'elevation': 2, 'distanceFactor': 1.0},
                         'rug': {'azimuth': -120, 'elevation': 40, 'distanceFactor': 1.0}}
                for sex in ('male', 'female'):
                    p.locator(f'[data-variant="{sex}"]').click()
                    p.wait_for_function(f"{M}.dataset.m3dVariant === '{sex}'")
                    for name, view in views.items():
                        shot(p, f'sp075-{sex}-{name}', view)
                    shot(p, f'sp075-{sex}-snavelbasis', {'azimuth': 0, 'elevation': 0, 'distanceFactor': 1.0}, focus_chip='snavelbasis')
                # Sleutelreferentie snavelbasis is Andreas Trepte (CC BY-SA 2.5, assets/showcase/sp075.webp): alleen gelinkt in het
                # dossier, niet in een samengesteld beeld verwerkt. Hier de CC BY-referentie van de vrouw (Riedel) en de rug (Lours).
                sheet(ROOT / 'assets/species/plumage/sp075-female-review.webp', OUT / 'sp075-female-zij.png',
                      ['Referentie: volwassen vrouw (Roland Riedel, CC BY 4.0)', 'Render: sp075-adult-female, zijaanzicht (TEST_ONLY)'],
                      OUT / 'vergelijk-sp075-vrouw-snavelbasis.png')
                sheet(ROOT / 'assets/showcase/sp075-home.webp', OUT / 'sp075-female-rug.png',
                      ['Referentie: rug en stuit (Alexis Lours, CC BY 4.0)', 'Render: sp075-adult-female, rug (TEST_ONLY)'],
                      OUT / 'vergelijk-sp075-rug.png')
                sheet(ROOT / 'assets/species/plumage/sp075-male-review.webp', OUT / 'sp075-male-driekwart-voor.png',
                      ['Referentie: volwassen man (Andy Morffew, CC BY 2.0)', 'Render: sp075-adult-male, driekwart voor (TEST_ONLY)'],
                      OUT / 'vergelijk-sp075-man.png')
                files = [v['file'] for m in manifest['models'] if m['mode'] == 'single' for v in m['variants']]
                load = {'normaal': measure_load(browser, base, lambda q: open_species(q, 'IJsvogel', 'sp075'), '[data-model3d="single"]', False),
                        'gesmoord_cpu4x_1_6Mbps_150ms': measure_load(browser, base, lambda q: open_species(q, 'IJsvogel', 'sp075'), '[data-model3d="single"]', True)}
            elif target == 'artlist':
                # Bestaande (procedurele) en nieuwe (Artlist) uitvoering van hetzelfde paar: zelfde viewer, belichting,
                # camera en uitsnede (één frame voor alle varianten).
                aout = ROOT / 'docs' / '3d' / 'artlist' / 'renders'
                aout.mkdir(parents=True, exist_ok=True)
                open_species(p, 'Buizerd', 'sp005')
                p.locator('[data-model3d="pair"]').first.click()
                wait_ready(p)
                views = (('onder', 'under'), ('boven', 'top'), ('zij', 'side'), ('voor', 'front'))
                for pair in ('adult', 'artlist', 'light', 'artlist-light'):
                    p.locator(f'[data-variant="{pair}"]').click()
                    p.wait_for_function(f"{M}.dataset.m3dVariant === '{pair}'")
                    if p.locator('[data-tail="fanned"]').is_visible():
                        p.locator('[data-tail="fanned"]').click()
                    for vname, btn in views:
                        p.locator(f'[data-view="{btn}"]').click()
                        p.evaluate(f"{M}.m3d.render()")
                        time.sleep(0.3)
                        p.locator('.m3d-stage').screenshot(path=str(aout / f'{pair}-{vname}.png'))
                font = ImageFont.truetype(FONT, 16)
                for left, right, name in (('adult', 'artlist', 'volwassen'), ('light', 'artlist-light', 'licht')):
                    for vname, _ in views:
                        a, b = Image.open(aout / f'{left}-{vname}.png'), Image.open(aout / f'{right}-{vname}.png')
                        c = Image.new('RGB', (a.width, a.height + b.height + 60), (250, 248, 242))
                        d = ImageDraw.Draw(c)
                        d.text((10, 6), f'Bestaand (procedureel, #428) · {vname}', fill=(23, 40, 32), font=font)
                        c.paste(a, (0, 30))
                        d.text((10, a.height + 34), f'Nieuw (Artlist + handmatig) · {vname}', fill=(23, 40, 32), font=font)
                        c.paste(b, (0, a.height + 60))
                        c.save(aout / f'vergelijk-{name}-{vname}.png', optimize=True)
                files = [v['file'] for m in manifest['models'] if m['mode'] == 'pair' for side in ('a', 'b') for v in m[side]['variants'] if v.get('source') == 'artlist']
                def open_artlist(q):
                    open_species(q, 'Buizerd', 'sp005')
                load = {}
                for label, thr in (('normaal', False), ('gesmoord_cpu4x_1_6Mbps_150ms', True)):
                    ctx2 = browser.new_context(viewport={'width': 390, 'height': 844}, service_workers='block')
                    q = ctx2.new_page()
                    boot(q, base + '?3dtest=1')
                    open_species(q, 'Buizerd', 'sp005')
                    q.locator('[data-model3d="pair"]').first.click()
                    wait_ready(q)
                    cdp = ctx2.new_cdp_session(q)
                    cdp.send('Network.setCacheDisabled', {'cacheDisabled': True})
                    if thr:
                        cdp.send('Network.enable')
                        cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 150, 'downloadThroughput': 1.6e6 / 8, 'uploadThroughput': 750e3 / 8})
                        cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
                    t0 = time.time()
                    q.locator('[data-variant="artlist"]').click()
                    q.wait_for_function(f"{M}.dataset.m3dVariant === 'artlist'", timeout=180000)
                    dt = time.time() - t0
                    frames = q.evaluate(f"(() => {{ const t0 = performance.now(); for (let i = 0; i < 20; i++) {M}.m3d.render(); return (performance.now() - t0) / 20; }})()")
                    load[label] = {'wisselNaarArtlist_s': round(dt, 2), 'msPerFrame_proxy': round(frames, 1)}
                    ctx2.close()
            elif target == 'ronde2':
                # Oud (Artlist ronde 1, ece720c) ↔ nieuw (ronde 2): zelfde viewer, schaal, camera, belichting en houding.
                # Hele vogel op 390 px breed; close-ups van staart, pols en buik met dezelfde camera voor oud en nieuw.
                ctx.close()
                ctx = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, service_workers='block')
                p = ctx.new_page()
                boot(p, base + '?3dtest=1')
                rout = ROOT / 'docs' / '3d' / 'artlist' / 'renders' / 'ronde2'
                rout.mkdir(parents=True, exist_ok=True)
                open_species(p, 'Buizerd', 'sp005')
                p.locator('[data-model3d="pair"]').first.click()
                wait_ready(p)
                p.locator('[data-variant="artlist2"]').click()
                p.wait_for_function(f"{M}.dataset.m3dVariant === 'artlist2'")
                man = manifest['models'][1]
                new_a = next(v for v in man['a']['variants'] if v['key'] == 'artlist2-adult')['anchors']
                shots = {'hele-vogel-onder': ({'azimuth': 0, 'elevation': -89, 'distanceFactor': 1.0}, None),
                         'hele-vogel-boven': ({'azimuth': 0, 'elevation': 89, 'distanceFactor': 1.0}, None),
                         'hele-vogel-zij': ({'azimuth': 0, 'elevation': 0, 'distanceFactor': 1.0}, None),
                         'closeup-staart': ({'azimuth': 0, 'elevation': -89, 'distanceFactor': 0.3, 'exact': True}, new_a['staart']['position']),
                         'closeup-pols': ({'azimuth': 0, 'elevation': -89, 'distanceFactor': 0.3, 'exact': True}, new_a['polsvlek']['position']),
                         'closeup-buik': ({'azimuth': 0, 'elevation': -89, 'distanceFactor': 0.3, 'exact': True}, new_a['buik']['position'])}
                for pair in ('artlist', 'artlist2', 'artlist-light', 'artlist2-light'):
                    p.locator(f'[data-variant="{pair}"]').click()
                    p.wait_for_function(f"{M}.dataset.m3dVariant === '{pair}'")
                    if p.locator('[data-tail="fanned"]').is_visible():
                        p.locator('[data-tail="fanned"]').click()
                    p.evaluate("document.querySelector('.m3d-sheet').scrollTop = 0")
                    for name, (view, focus) in shots.items():
                        # close-ups zonder viewportlabels (die bedekken het kenmerk); bijschrift staat op het vergelijkingsbeeld
                        p.evaluate(f"document.querySelectorAll('.m3d-vplabel').forEach(e => e.style.visibility = '{'hidden' if focus else 'visible'}')")
                        p.evaluate(f"{M}.m3d.setView({json.dumps(view)}, {json.dumps(dict(zip('xyz', focus)) if focus else None)})")
                        p.evaluate(f"{M}.m3d.render()")
                        time.sleep(0.35)
                        p.locator('.m3d-stage').screenshot(path=str(rout / f'{pair}-{name}.png'))
                font = ImageFont.truetype(FONT, 22)
                for old, new, tag in (('artlist', 'artlist2', 'volwassen'), ('artlist-light', 'artlist2-light', 'licht')):
                    for name in shots:
                        a, b = Image.open(rout / f'{old}-{name}.png'), Image.open(rout / f'{new}-{name}.png')
                        c = Image.new('RGB', (a.width * 2 + 30, a.height + 50), (250, 248, 242))
                        d = ImageDraw.Draw(c)
                        d.text((10, 10), f'Oud · ronde 1 (ece720c) · {name}', fill=(23, 40, 32), font=font)
                        d.text((a.width + 30, 10), f'Nieuw · ronde 2 · {name}', fill=(23, 40, 32), font=font)
                        c.paste(a, (0, 50)); c.paste(b, (a.width + 30, 50))
                        c.save(rout / f'vergelijk-{tag}-{name}.png', optimize=True)
                files = [v['file'] for side in ('a', 'b') for v in man[side]['variants'] if v.get('round') == 2]
                load = {}
                for label, thr in (('normaal', False), ('gesmoord_cpu4x_1_6Mbps_150ms', True)):
                    ctx2 = browser.new_context(viewport={'width': 390, 'height': 844}, service_workers='block')
                    q = ctx2.new_page()
                    boot(q, base + '?3dtest=1')
                    open_species(q, 'Buizerd', 'sp005')
                    q.locator('[data-model3d="pair"]').first.click()
                    wait_ready(q)
                    cdp = ctx2.new_cdp_session(q)
                    cdp.send('Network.setCacheDisabled', {'cacheDisabled': True})
                    if thr:
                        cdp.send('Network.enable')
                        cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 150, 'downloadThroughput': 1.6e6 / 8, 'uploadThroughput': 750e3 / 8})
                        cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
                    t0 = time.time()
                    q.locator('[data-variant="artlist2"]').click()
                    q.wait_for_function(f"{M}.dataset.m3dVariant === 'artlist2'", timeout=180000)
                    dt = time.time() - t0
                    frames = q.evaluate(f"(() => {{ const t0 = performance.now(); for (let i = 0; i < 20; i++) {M}.m3d.render(); return (performance.now() - t0) / 20; }})()")
                    load[label] = {'wisselNaarRonde2_s': round(dt, 2), 'msPerFrame_proxy': round(frames, 1)}
                    ctx2.close()
            else:
                open_species(p, 'Buizerd', 'sp005')
                p.locator('[data-model3d="pair"]').first.click()
                wait_ready(p)
                for pair in ('adult', 'light'):
                    p.locator(f'[data-variant="{pair}"]').click()
                    p.wait_for_function(f"{M}.dataset.m3dVariant === '{pair}'")
                    for tail in ('fanned', 'closed'):
                        p.locator(f'[data-tail="{tail}"]').click()
                        for vname, btn in (('onder', 'under'), ('boven', 'top'), ('voor', 'front')):
                            if tail == 'closed' and vname != 'onder':
                                continue
                            p.locator(f'[data-view="{btn}"]').click()
                            shot(p, f'paar-{pair}-{vname}-staart-{"gespreid" if tail == "fanned" else "gesloten"}')
                    p.locator('[data-tail="fanned"]').click()
                    p.locator('[data-view="under"]').click()
                sheet(ROOT / 'assets/species/plumage/sp005-adult_m.webp', OUT / 'paar-adult-onder-staart-gespreid.png',
                      ['Referentie: Buizerd van onderen (Roy Lowry, CC BY 4.0)', 'Render: paar volwassen, onderaanzicht (TEST_ONLY)'], OUT / 'vergelijk-buizerd-volwassen.png')
                sheet(ROOT / 'assets/species/sp253.webp', OUT / 'paar-adult-onder-staart-gespreid.png',
                      ['Referentie: Ruigpootbuizerd vrouwtje (dfaulder, CC BY 2.0; N-Amerika)', 'Render: paar volwassen, onderaanzicht (TEST_ONLY)'], OUT / 'vergelijk-ruigpoot-volwassen.png')
                sheet(ROOT / 'assets/species/plumage/sp005-juv.webp', OUT / 'paar-light-onder-staart-gespreid.png',
                      ['Referentie: lichte juveniele Buizerd (rober025, CC BY 4.0)', 'Render: lichte Buizerd ↔ juveniele Ruigpoot (TEST_ONLY)'], OUT / 'vergelijk-lichte-buizerd.png')
                sheet(ROOT / 'assets/species/plumage/sp253-juv.webp', OUT / 'paar-light-onder-staart-gespreid.png',
                      ['Referentie: juveniele Ruigpootbuizerd (Radek Ošlejšek, CC BY 4.0)', 'Render: lichte Buizerd ↔ juveniele Ruigpoot (TEST_ONLY)'], OUT / 'vergelijk-ruigpoot-juveniel.png')
                files = [v['file'] for m in manifest['models'] if m['mode'] == 'pair' for side in ('a', 'b') for v in m[side]['variants']]
                load = {'normaal': measure_load(browser, base, lambda q: open_species(q, 'Buizerd', 'sp005'), '[data-model3d="pair"]', False),
                        'gesmoord_cpu4x_1_6Mbps_150ms': measure_load(browser, base, lambda q: open_species(q, 'Buizerd', 'sp005'), '[data-model3d="pair"]', True)}
            ctx.close()
            browser.close()
        server.shutdown()
    result = {'doel': target, 'meetlaag': 'lokale Chromium, SwiftShader (CPU), CDP-throttling; proxy, geen Samsung-meting',
              'bestanden': sizes(files + ['/vendor/three/aviandra-three.min.js']), 'laden': load}
    (ROOT / 'docs' / '3d' / ('artlist/' if target in ('artlist', 'ronde2') else '') / f'metingen-{target}.json').write_text(json.dumps(result, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(json.dumps(result, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'ijsvogel')
