"""B34-R1 statusbewijs sp046 Zanglijster op 320/390: lijstrij + badge (filter Alle), filterchips (Standvogel,
Doortrekker, Wintergast, Zomergast) met aanwezigheid en badge, soortkaart-kopchips, Leefwijze-statustegel.
Gebruik: python3 -I status_capture.py <root> <voor|na> <outdir>"""
import http.server, json, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(sys.argv[1]).resolve(); STATE = sys.argv[2]
OUT = Path(sys.argv[3]).resolve(); OUT.mkdir(parents=True, exist_ok=True)
sys.path.insert(0, str(ROOT / "tests"))
from guide_filter_controls import click_guide_filter  # noqa: E402
SID, NAME = "sp046", "Zanglijster"
CHIPS = ["alle", "standvogel", "trekvogel", "wintergast", "zomergast"]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw): super().__init__(*a, directory=str(ROOT), **kw)
    def log_message(self, *a): pass


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True


def boot(p, base):
    p.goto(base, wait_until="domcontentloaded")
    p.locator("#screen-home").wait_for(timeout=20000)
    p.locator("#birdspotSplash").wait_for(state="detached", timeout=20000)


def run(ctx, base, w):
    p = ctx.new_page(); errors = []; res = {"filters": {}}
    p.on("pageerror", lambda e: errors.append(str(e)))
    boot(p, base)
    p.locator('.nav-item[data-route="species"]').click()
    def show_filters():
        t = p.locator('#speciesFiltersToggle')
        if t.count() and not p.locator('#speciesFilters .filter-chip[data-cat="alle"]').is_visible():
            click_guide_filter(t)
    for chip in CHIPS:
        show_filters()
        c = p.locator(f'#speciesFilters .filter-chip[data-cat="{chip}"]')
        if not c.count():
            res["filters"][chip] = {"chip": False}; continue
        c.click(); p.wait_for_timeout(150)
        p.locator('#speciesSearch').fill(NAME); p.wait_for_timeout(300)
        row = p.locator(f'.species-row[data-id="{SID}"]')
        res["filters"][chip] = {"chip": True, "zanglijster_zichtbaar": row.count() > 0,
                                "rij": " ".join(row.first.inner_text().split()) if row.count() else None,
                                "resultaten": p.locator('.species-row').count()}
        if chip == "alle" and row.count():
            row.first.scroll_into_view_if_needed(); row.first.screenshot(path=str(OUT / f"{SID}-lijstrij-{STATE}-{w}.png"))
    show_filters(); p.locator('#speciesFilters .filter-chip[data-cat="alle"]').click()
    p.locator('#speciesSearch').fill(NAME); p.wait_for_timeout(300)
    p.locator(f'.species-row[data-id="{SID}"] .species-row__body').click()
    p.locator('.sd-tabs').wait_for(timeout=8000); p.wait_for_timeout(400)
    det = p.locator('.guide-detail.open[data-species-id]').first
    res["kopchips"] = det.evaluate("""el => [...el.querySelectorAll('[class*="badge"], [class*="chip"]')]
        .filter(x => x.offsetParent && x.textContent.trim() && x.children.length < 4).map(x => x.textContent.trim().replace(/\\s+/g,' ')).slice(0, 8)""")
    p.screenshot(path=str(OUT / f"{SID}-kop-{STATE}-{w}.png"))
    p.locator('[data-sd-tab="status"]').click()
    panel = p.locator('#sdPanel-status'); panel.wait_for(state="visible", timeout=5000)
    tile = panel.locator('.sd-tile', has=p.locator('.sd-tile__label', has_text="Status")).first
    tile.scroll_into_view_if_needed(); p.wait_for_timeout(200)
    res["statustegel"] = " ".join(tile.inner_text().split())
    grid = tile.locator('xpath=..')
    grid.screenshot(path=str(OUT / f"{SID}-statustegel-{STATE}-{w}.png"))
    res["overflow_doc"] = p.evaluate("() => document.documentElement.scrollWidth > window.innerWidth + 1")
    res["errors"] = errors; p.close(); return res


def main():
    out = {}
    with Server(("127.0.0.1", 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{server.server_address[1]}/"
        with sync_playwright() as pw:
            b = pw.chromium.launch(headless=True)
            for w in (320, 390):
                ctx = b.new_context(viewport={"width": w, "height": 844}, reduced_motion="reduce", service_workers="block", device_scale_factor=1)
                out[str(w)] = run(ctx, base, w); ctx.close()
            b.close()
    (OUT / f"{SID}-statusbewijs-{STATE}.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(json.dumps(out, ensure_ascii=False, indent=1))


main()
