"""B17-R2 schermbewijs: sp023 Herkenning en Waar + Bonte <-> Zwarte Kraai, 320/390 px.

Gebruik: python3 -I capture.py <repo-root> <voor|na> <uitvoermap>
Route gelijk aan B17-R1: Soorten -> zoeken -> lijstrij -> soortkaart -> tab.
"""
import http.server, json, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(sys.argv[1]).resolve()
STATE = sys.argv[2]
OUT = Path(sys.argv[3]).resolve(); OUT.mkdir(parents=True, exist_ok=True)
sys.path.insert(0, str(ROOT / "tests"))
from guide_filter_controls import click_guide_filter  # noqa: E402


class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)
    def log_message(self, *a):
        pass


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True


def boot(p, base):
    p.goto(base, wait_until="domcontentloaded")
    p.locator("#screen-home").wait_for(timeout=20000)
    p.locator("#birdspotSplash").wait_for(state="detached", timeout=20000)


def open_species(p, name, sid):
    p.locator('.nav-item[data-route="species"]').click()
    toggle = p.locator('#speciesFiltersToggle')
    if toggle.count():
        click_guide_filter(toggle)
    p.locator('#speciesFilters .filter-chip[data-cat="alle"]').click()
    p.locator('#speciesSearch').fill(name)
    rows = p.locator(f'.species-row[data-id="{sid}"]').count()
    p.locator(f'.species-row[data-id="{sid}"] .species-row__body').click()
    p.locator('.sd-tabs').wait_for(timeout=8000)
    return rows


def full_sheet(p, path):
    p.evaluate("""() => {
      for (const sel of ['.signature-species-detail-overlay', '.signature-species-detail-sheet']) {
        const el = document.querySelector(sel); if (!el) continue;
        Object.assign(el.style, {position:'static', height:'auto', maxHeight:'none', overflow:'visible', inset:'auto'});
      }
    }""")
    p.screenshot(path=str(path), full_page=True)


def overflow(p, sel):
    return p.evaluate("""sel => {
      const el = document.querySelector(sel);
      const doc = document.documentElement.scrollWidth > window.innerWidth + 1;
      if (!el) return {doc, panel:null, children:[]};
      const r = el.getBoundingClientRect();
      const kids = [...el.querySelectorAll('*')].filter(k => {
        const b = k.getBoundingClientRect();
        return b.width > 0 && (b.right > r.right + 1 || b.left < r.left - 1 || k.scrollWidth > k.clientWidth + 1 && getComputedStyle(k).overflowX === 'visible');
      }).map(k => k.className || k.tagName).slice(0, 5);
      return {doc, panel: el.scrollWidth > el.clientWidth + 1, children: kids};
    }""", sel)


def tab_capture(ctx, base, width, tab, fname):
    p = ctx.new_page(); errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    boot(p, base)
    rows = open_species(p, "Bonte Kraai", "sp023")
    p.locator(f'[data-sd-tab="{tab}"]').click()
    panel = p.locator(f'#sdPanel-{tab}')
    panel.wait_for(state="visible", timeout=5000)
    card_sel = {"herkenning": '#sdPanel-herkenning details#guidePlumage-adult',
                "waar": '#sdPanel-waar details.guide-habitat'}[tab]
    card = p.locator(card_sel)
    card.locator("summary").first.click()
    is_open = card.evaluate("el => el.open")
    card_text = " ".join(card.inner_text().split())
    card.evaluate("el => el.scrollIntoView({block:'start'})")
    p.wait_for_timeout(300)
    nav_top = p.evaluate("() => { const n = document.getElementById('app-nav'); return n ? n.getBoundingClientRect().top : null }")
    box = card.bounding_box()
    p.screenshot(path=str(OUT / fname))
    text = " ".join(panel.inner_text().split())
    ov = overflow(p, f'#sdPanel-{tab}')
    ov_card = overflow(p, card_sel + "[open]")
    selected = p.locator(f'[data-sd-tab="{tab}"]').get_attribute("aria-selected")
    full_sheet(p, OUT / fname.replace(".png", "-volledig.png"))
    p.close()
    label = "Volwassen" if tab == "herkenning" else "Leefgebied"
    return {"route": f"Soorten → zoeken \"Bonte Kraai\" → lijstrij sp023 → soortkaart → tab {tab} → kaart {label} openklikken",
            "lijstrij": rows, "tab_selected": selected, "kaart_open": is_open, "kaart_tekst": card_text,
            "kaart_box": box, "nav_top": nav_top, "panel_text": text, "overflow_panel": ov, "overflow_kaart": ov_card,
            "errors": errors}


def compare_capture(ctx, base, width, focal, partner, fname):
    names = {"sp023": "Bonte Kraai", "sp022": "Zwarte Kraai"}
    p = ctx.new_page(); errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    boot(p, base)
    open_species(p, names[focal], focal)
    entry = p.locator('.guide-detail.open[data-species-id] .guide-compare-entry')
    suggestion = entry.get_attribute('data-open-comparison')
    entry_text = " ".join(entry.inner_text().split())
    entry.click()
    dialog = p.get_by_role('dialog', name='Vergelijk soorten', exact=True)
    route = f"soortkaart {names[focal]}: knop \"{entry_text}\""
    picker_top = None
    if suggestion != partner:
        if suggestion:
            dialog.get_by_role('button', name='Wijzig soort').click()
            route += " → vergelijking met eerste suggestie; \"Wijzig soort\""
        else:
            route += " → soortkiezer (geen eerste suggestie)"
        p.locator('#speciesPickerOverlay.open').wait_for(timeout=5000)
        picker_top = p.eval_on_selector_all('#speciesPickerOverlay.open [data-id]',
                                            'els => els.slice(0, 8).map(e => e.dataset.id)')
        p.locator(f'#speciesPickerOverlay.open [data-id="{partner}"]').click()
        route += f" → kiezer: {names[partner]}"
    dialog.wait_for(state="visible", timeout=5000)
    roles = []
    for btn in p.locator('[data-compare-role]').all():
        btn.click()
        diff = p.locator('.guide-compare-differences')
        roles.append({"rol": " ".join(btn.inner_text().split()),
                      "pressed": btn.get_attribute("aria-pressed"),
                      "snel_verschil": " ".join(diff.inner_text().replace("Snel verschil", "", 1).split()),
                      "rijen": diff.locator('tr, li, [data-compare-row]').count()})
    first = p.locator('[data-compare-role]').first
    first.click()
    p.wait_for_function("() => { const b = document.querySelector('[data-compare-role]'); return b && b.getAttribute('aria-pressed') === 'true'; }")
    p.wait_for_timeout(800)
    active = p.eval_on_selector_all('[data-compare-role][aria-pressed="true"]', 'els => els.map(e => e.dataset.compareRole)')
    names_shown = p.eval_on_selector_all('.guide-compare-name', 'els => els.map(e => e.textContent.trim())')
    ov = overflow(p, '.guide-compare-panel')
    p.screenshot(path=str(OUT / fname), full_page=True)
    p.close()
    return {"route": route, "eerste_suggestie_id": suggestion, "eerste_suggestie": entry_text,
            "kiezer_top8": picker_top, "getoonde_soorten": names_shown, "rollen": roles,
            "actieve_rol_bij_opname": active, "overflow": ov, "errors": errors}


def main():
    velden, vergelijking = {}, {}
    with Server(("127.0.0.1", 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{server.server_address[1]}/"
        with sync_playwright() as pw:
            browser = pw.chromium.launch(headless=True)
            for w in (320, 390):
                ctx = browser.new_context(viewport={"width": w, "height": 844}, reduced_motion="reduce",
                                          service_workers="block", device_scale_factor=1)
                for tab, key in (("herkenning", "herkenning"), ("waar", "waar")):
                    velden[f"{key}-{w}"] = tab_capture(ctx, base, w, tab, f"sp023-{key}-{STATE}-{w}.png")
                vergelijking[f"sp023>sp022-{w}"] = compare_capture(ctx, base, w, "sp023", "sp022",
                                                                    f"sp023-sp022-{STATE}-{w}.png")
                vergelijking[f"sp022>sp023-{w}"] = compare_capture(ctx, base, w, "sp022", "sp023",
                                                                    f"sp022-sp023-{STATE}-{w}.png")
                ctx.close()
            browser.close()
    (OUT / f"veldbewijs-{STATE}.json").write_text(json.dumps(velden, ensure_ascii=False, indent=1), encoding="utf-8")
    (OUT / f"vergelijking-{STATE}.json").write_text(json.dumps(vergelijking, ensure_ascii=False, indent=1), encoding="utf-8")
    errs = sum(len(v["errors"]) for v in list(velden.values()) + list(vergelijking.values()))
    print(STATE, "pagefouten:", errs)


main()
