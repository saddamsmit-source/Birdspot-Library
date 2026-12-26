"""B38 schermbewijs (met tegelposities) per soort: Overzicht (feitentegels), Herkenning, Leefwijze (accordeons open, Broeden), Waar (Leefgebied en Leefgebied in detail open) + bestaande vergelijkingen in beide richtingen, 320/390.
Gebruik: python3 -I capture.py <root> <voor|na> <outdir> <SID>"""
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



SPECIES = {"sp067": ("Taigaboomkruiper", ["sp066"]), "sp068": ("Witte Kwikstaart", ["sp290","sp069"]), "sp069": ("Gele Kwikstaart", ["sp288","sp068","sp180","sp289"]), "sp070": ("Veldleeuwerik", ["sp071","sp072","sp267","sp291"]), "sp071": ("Boomleeuwerik", ["sp070"]), "sp072": ("Graspieper", ["sp073","sp070","sp074","sp294"])}
SID = sys.argv[4]
NAME, PARTNERS = SPECIES[SID]


def panel_capture(ctx, base, width, tab, fname):
    """tab None = Overzicht (standaardweergave). Alle kaarten in het paneel worden opengeklikt."""
    p = ctx.new_page(); errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    boot(p, base)
    rows = open_species(p, NAME, SID)
    sel = '.guide-detail.open[data-species-id]' if tab is None else f'#sdPanel-{tab}'
    if tab is not None:
        p.locator(f'[data-sd-tab="{tab}"]').click()
    panel = p.locator(sel).first
    panel.wait_for(state="visible", timeout=5000)
    cards = {}
    if tab == "herkenning":
        for d in p.locator('#sdPanel-herkenning details.guide-recognition-row').all():
            d.evaluate("el => { el.open = true }")
            cards[d.get_attribute("data-recognition-row")] = " ".join(d.inner_text().split())
        for d in p.locator('#sdPanel-herkenning details').all():
            summ = d.locator('summary').first
            label = " ".join(summ.inner_text().split()) if summ.count() else ""
            if label.startswith("Meer kenmerken"):
                d.evaluate("el => { el.open = true }")
                for sub in d.locator('details').all():
                    sub.evaluate("el => { el.open = true }")
                cards["meer_kenmerken"] = " ".join(d.inner_text().split())
        voice = p.locator('#sdPanel-herkenning details.guide-recognition-voice')
        if voice.count():
            voice.first.evaluate("el => { el.open = true }")
            cards["zang_en_roep"] = " ".join(voice.first.inner_text().split())
    if tab == "status":
        for d in p.locator('#sdPanel-status section.kb-more details').all():
            d.evaluate("el => { el.open = true }")
            summ = d.locator('summary').first
            label = " ".join(summ.inner_text().split()) if summ.count() else ""
            cards[label or "kennisprofiel"] = " ".join(d.inner_text().split())
    if tab == "waar":
        hab = p.locator('#sdPanel-waar details.guide-habitat')
        if hab.count():
            hab.first.evaluate("el => { el.open = true }")
            cards["leefgebied"] = " ".join(hab.first.inner_text().split())
        for d in p.locator('#sdPanel-waar section.kb-more details').all():
            d.evaluate("el => { el.open = true }")
            summ = d.locator('summary').first
            label = " ".join(summ.inner_text().split()) if summ.count() else ""
            cards[label or "leefgebied_in_detail"] = " ".join(d.inner_text().split())
    if tab is None:
        p.wait_for_timeout(600)
        tiles = p.locator('.guide-detail.open[data-species-id] .guide-bird-facts')
        cards["feitentegels"] = " ".join(tiles.inner_text().split()) if tiles.count() else ""
        cards["tegelposities"] = p.evaluate("""() => {
          const box = document.querySelector('.guide-detail.open[data-species-id] .guide-bird-facts'); const b = box.getBoundingClientRect();
          return {vak: {breedte: Math.round(b.width), hoogte: Math.round(b.height)}, tegels: [...box.children].filter(c => c.getBoundingClientRect().width > 0).map(c => {
            const r = c.getBoundingClientRect(); return {tekst: c.innerText.replace(/\\s+/g, ' ').trim(), x: Math.round(r.left - b.left), y: Math.round(r.top - b.top), breedte: Math.round(r.width), hoogte: Math.round(r.height), overloop: c.scrollWidth > c.clientWidth + 1};})};
        }""")
        br = p.locator('.guide-detail.open[data-species-id] .guide-breeding')
        cards["broedperiode_tegel"] = (" ".join(br.inner_text().split()) + (" [verborgen]" if br.is_hidden() else "")) if br.count() else ""
    if tab == "status":
        bp = p.locator('#sdPanel-status .sd-breeding-period')
        cards["broeden_periode"] = " ".join(bp.inner_text().split()) if bp.count() else ""
        bl = p.locator('#sdPanel-status .sd-breed')
        cards["broeden_tegels"] = " ".join(bl.inner_text().split()) if bl.count() else ""
    p.wait_for_timeout(300)
    if tab is not None:
        panel.evaluate("el => el.scrollIntoView({block:'start'})")
    p.wait_for_timeout(200)
    p.screenshot(path=str(OUT / fname))
    text = " ".join(panel.inner_text().split())
    ov = overflow(p, sel)
    full_sheet(p, OUT / fname.replace(".png", "-volledig.png"))
    p.close()
    return {"route": f"Soorten → zoeken \"{NAME}\" → lijstrij {SID} → soortkaart" + (f" → tab {tab} → alle kaarten open" if tab else " (Overzicht)"),
            "lijstrij": rows, "kaarten": cards, "panel_text": text, "overflow": ov, "errors": errors}


def compare_capture(ctx, base, width, focal, partner, fname):
    names = {"sp066":"Boomkruiper","sp067":"Taigaboomkruiper","sp068":"Witte Kwikstaart","sp069":"Gele Kwikstaart","sp070":"Veldleeuwerik","sp071":"Boomleeuwerik","sp072":"Graspieper","sp073":"Boompieper","sp074":"Waterpieper","sp180":"Noordse Kwikstaart","sp267":"Kuifleeuwerik","sp288":"Grote Gele Kwikstaart","sp289":"Engelse Kwikstaart","sp290":"Rouwkwikstaart","sp291":"Grote Pieper","sp294":"Oeverpieper"}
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
    if roles:  # tekstvergelijkingen (Paapje) hebben geen rolknoppen
        first = p.locator('[data-compare-role]').first
        first.click()
        p.wait_for_function("() => { const b = document.querySelector('[data-compare-role]'); return b && b.getAttribute('aria-pressed') === 'true'; }")
    p.wait_for_timeout(800)
    active = p.eval_on_selector_all('[data-compare-role][aria-pressed="true"]', 'els => els.map(e => e.dataset.compareRole)')
    names_shown = p.eval_on_selector_all('.guide-compare-name', 'els => els.map(e => e.textContent.trim())')
    ov = overflow(p, '.guide-compare-panel')
    paneel = " ".join(dialog.inner_text().split())
    p.screenshot(path=str(OUT / fname), full_page=True)
    p.close()
    return {"route": route, "eerste_suggestie_id": suggestion, "eerste_suggestie": entry_text,
            "kiezer_top8": picker_top, "getoonde_soorten": names_shown, "rollen": roles,
            "actieve_rol_bij_opname": active, "paneel_tekst": paneel, "overflow": ov, "errors": errors}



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
                for tab, key in ((None, "overzicht"), ("herkenning", "herkenning"), ("status", "leefwijze"), ("waar", "waar")):
                    velden[f"{key}-{w}"] = panel_capture(ctx, base, w, tab, f"{SID}-{key}-{STATE}-{w}.png")
                for a, b in [x for p in PARTNERS for x in ((SID, p), (p, SID))]:
                    vergelijking[f"{a}>{b}-{w}"] = compare_capture(ctx, base, w, a, b, f"{a}-{b}-{STATE}-{w}.png")
                ctx.close()
            browser.close()
    (OUT / f"{SID}-veldbewijs-{STATE}.json").write_text(json.dumps(velden, ensure_ascii=False, indent=1), encoding="utf-8")
    (OUT / f"{SID}-vergelijking-{STATE}.json").write_text(json.dumps(vergelijking, ensure_ascii=False, indent=1), encoding="utf-8")
    errs = sum(len(v["errors"]) for v in list(velden.values()) + list(vergelijking.values()))
    print(STATE, "paginafouten:", errs)


main()
