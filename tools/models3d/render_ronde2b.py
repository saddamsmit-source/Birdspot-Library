#!/usr/bin/env python3
"""Voor ↔ na voor ronde 2b: dezelfde camera, schaal en belichting (glb_inspect.html, vaste box per opname).

Voor = de ronde-2-GLB's uit commit 4f584c0 (git show); na = de huidige werkkopie.
Uitvoer: docs/3d/artlist/renders/ronde2b/{voor,na}-<model>-<opname>.png en vergelijk-<model>-<opname>.png
"""
import json
import subprocess
import sys
import threading
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tests'))
from test_pilot_offline_new_sighting import Quiet, Server  # noqa: E402

BEFORE = '4f584c07261fa2e5e73a5720958d3ae2b7c27434'
MODELS = ['sp005-artlist2-adult', 'sp005-artlist2-light-adult', 'sp253-artlist2-adult-f']
OUT = ROOT / 'docs' / '3d' / 'artlist' / 'renders' / 'ronde2b'
TMP = ROOT / '.tmp3d'
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'


def main():
    OUT.mkdir(parents=True, exist_ok=True); TMP.mkdir(exist_ok=True)
    for m in MODELS:
        data = subprocess.run(['git', 'show', f'{BEFORE}:assets/models3d/{m}.glb'], cwd=ROOT, capture_output=True, check=True).stdout
        (TMP / f'voor-{m}.glb').write_bytes(data)
    manifest = json.loads((ROOT / 'assets/models3d/manifest.json').read_text(encoding='utf-8'))
    pair = next(x for x in manifest['models'] if x['mode'] == 'pair')
    anchors = {v['file'].split('/')[-1][:-4]: v['anchors'] for side in ('a', 'b') for v in pair[side]['variants'] if v.get('round') == 2}
    font = ImageFont.truetype(FONT, 18)
    with Server(('127.0.0.1', 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_address[1]}/'
        with sync_playwright() as pw:
            b = pw.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
            p = b.new_page(viewport={'width': 780, 'height': 600})
            p.goto(base + 'tools/models3d/glb_inspect.html?w=780&h=600')
            p.wait_for_function('window.ready')
            for m in MODELS:
                a = anchors[m]
                box_full = p.evaluate(f"load(['{base}assets/models3d/{m}.glb'])")   # vaste box: die van het na-model
                full = [box_full['min'], box_full['max']]
                def around(pt, r):
                    return [[pt[0] - r, pt[1] - r, pt[2] - r], [pt[0] + r, pt[1] + r, pt[2] + r]]
                tailbase = [a['staart']['position'][0] + 0.09, a['staart']['position'][1], 0.0]
                shots = {'onder': (0, -89, 1.0, full, [1, 0, 0]),
                         'zij': (0, 0, 0.45, full, None),
                         'schuin': (35, -30, 0.55, full, None),
                         'staartaanzet-onder': (0, -89, 1.0, around(tailbase, 0.09), [1, 0, 0]),
                         'staartaanzet-zij': (0, -10, 1.0, around(tailbase, 0.11), None),
                         'polsvlek': (0, -89, 1.0, around(a['polsvlek']['position'], 0.08), [1, 0, 0])}
                for who, file in (('voor', f'.tmp3d/voor-{m}.glb'), ('na', f'assets/models3d/{m}.glb')):
                    p.evaluate(f"load(['{base}{file}'])")
                    for name, (az, el, df, box, up) in shots.items():
                        p.evaluate(f"view({az},{el},{df},{json.dumps(box)},{json.dumps(up)})")
                        p.locator('canvas').screenshot(path=str(OUT / f'{who}-{m}-{name}.png'))
                for name in shots:
                    v, n = Image.open(OUT / f'voor-{m}-{name}.png'), Image.open(OUT / f'na-{m}-{name}.png')
                    c = Image.new('RGB', (v.width * 2 + 20, v.height + 40), (250, 248, 242))
                    d = ImageDraw.Draw(c)
                    d.text((10, 10), f'Voor · ronde 2 (4f584c0) · {name}', fill=(23, 40, 32), font=font)
                    d.text((v.width + 30, 10), f'Na · ronde 2b · {name}', fill=(23, 40, 32), font=font)
                    c.paste(v, (0, 40)); c.paste(n, (v.width + 20, 40))
                    c.save(OUT / f'vergelijk-{m}-{name}.png', optimize=True)
                    (OUT / f'voor-{m}-{name}.png').unlink(); (OUT / f'na-{m}-{name}.png').unlink()
            b.close()
        server.shutdown()
    print('klaar', OUT)


if __name__ == '__main__':
    import shutil
    try:
        main()
    finally:
        shutil.rmtree(TMP, ignore_errors=True)   # tijdelijke voor-modellen nooit in de repo of de deployset
