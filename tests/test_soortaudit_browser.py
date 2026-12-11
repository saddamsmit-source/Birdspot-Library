"""
Birdspot Library — soortaudit in de browser (eigenaarseis 10-11-2026)

Voor iedere soort in docs/fotokwaliteit/soortaudit/M*.json, op 390 px (Chromium):
  SAB-01  Elke eigen foto op de kaart laadt echt (img.complete en naturalWidth > 0).
  SAB-02  De set getoonde eigen foto's is exact de set visueel beoordeelde foto's (niets extra, niets kwijt).
  SAB-03  Geen eigen foto twee keer op de kaart.
  SAB-04  Volgorde: hoofdfoto, fotostrook, daarna tekstvolle kleden en vlucht.
  SAB-05  In "In vlucht" staan alleen foto's met een goedgekeurde/voorwaardelijke vluchtbeoordeling;
          uit-rol-foto's staan er niet in. Vluchtillustraties volgen de goedgekeurde galerij met AI-credit en bronhash.
          Holenduif sp003 heeft één gevalideerde vluchtfoto. Tjiftjaf sp056 heeft géén "In vlucht".
  SAB-06  Kaartlabels tonen geen geslacht bij soorten waarvan de audit zegt dat geslacht niet op kleed te zien is.
  SAB-07  Zoomviewer opent en sluit op de hoofdfoto.
  SAB-08  Volledige kaart als screenshot; uitslag per soort in docs/fotokwaliteit/soortaudit/browser.json.
  SAB-09  FQA-03: precies één vergelijkingssectie "Lijkt op" (geen losse kop "Vluchtvergelijking"); één kaart per
          gelijkende soort met kleed- en vluchtvergelijking als tabbladen; geen dubbele foto's; navigatieknoppen werken.
          Screenshots van de sectie op 390 px (Holenduif, Sperwer, Buizerd, Zilvermeeuw) en 1280 px (Sperwer).
Offline-beschikbaarheid van alle getoonde foto's wordt gedekt door tests/test_guide_photos.py (precache + offline decode).

Starten (vanuit repo-root):  python tests/test_soortaudit_browser.py
"""
import http.server
import json
import re
import subprocess
import threading
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from guide_filter_controls import click_guide_filter
from guide_recognition_controls import mount_review_sections, open_live_comparison

ROOT = Path(__file__).resolve().parent.parent
AUDIT_DIR = ROOT / "docs" / "fotokwaliteit" / "soortaudit"
SHOTS = ROOT / "tests" / "screenshots" / "soortaudit"
SHOTS.mkdir(parents=True, exist_ok=True)
(SHOTS / ".gitignore").write_text("*\n", encoding="utf-8")
FLIGHT = json.loads((ROOT / "docs" / "fotokwaliteit" / "vluchtcontrole.json").read_text(encoding="utf-8"))["assets"]
RELEASED_ILLUSTRATIONS = {
    sid: entry
    for sid, entry in json.loads((ROOT / 'assets' / 'species' / 'field-guide-media.json').read_text(encoding='utf-8'))
    .get('illustrations', {}).items()
    if entry['released'] and entry['photos']
}
ORDER = ["Hoofdfoto", "Fotostrook", "Verenkleed en vlucht"]
SEX_WORDS = ("Mannetje", "Vrouwtje")


def batches():
    out = {}
    for f in sorted(AUDIT_DIR.glob("M*.json")):
        b = json.loads(f.read_text(encoding="utf-8"))
        for sid, s in b["species"].items():
            out[sid] = s
    return out


def names():
    res = subprocess.run(["node", "--input-type=module", "-e",
                          "import { SPECIES } from './src/data/species.js'; console.log(JSON.stringify(Object.fromEntries(SPECIES.map(s => [s.id, s.nameNL]))))"],
                         cwd=ROOT, capture_output=True, text=True, check=True)
    return json.loads(res.stdout)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)

    def log_message(self, *a):
        pass


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True


COLLECT = """() => {
  const sheet = document.querySelector('.signature-species-detail-sheet');
  const heroButton = sheet.querySelector('.sd-guide-stock .sd-hero-photo');
  const hero = heroButton?.querySelector('img');
  const strip = sheet.querySelector('.guide-gallery-strip');
  const thumbs = [...sheet.querySelectorAll('.guide-gallery-thumb[data-gallery-image]')];
  const photos = thumbs.map(button => {
    const img = button.querySelector('img');
    return {src:new URL(button.dataset.galleryImage).pathname, ok:img.complete && img.naturalWidth > 0,
      label:button.querySelector('.guide-gallery-role').textContent, flight:button.dataset.recognitionRoles.split(' ').includes('flight')};
  });
  const parts = [hero,strip.hidden ? null : strip,sheet.querySelector('#guidePlumageHeading')];
  return {photos, hero:hero && new URL(heroButton.dataset.guideImage).pathname,
    heroPreview:hero && new URL(hero.src).pathname,
    hasStrip:!strip.hidden,
    shown:hero && hero.complete && hero.naturalWidth > 0,
    tops:parts.map(el => el && el.getBoundingClientRect().top)};
}"""


def main():
    audit = batches()
    nm = names()
    results = {}
    with Server(("127.0.0.1", 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{server.server_address[1]}/"
        with sync_playwright() as pw:
            browser = pw.chromium.launch(headless=True)
            ctx = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce", service_workers="block")
            p = ctx.new_page()
            errors = []
            p.on("pageerror", lambda e: errors.append(str(e)))
            p.goto(base, wait_until="domcontentloaded")
            p.locator("#screen-home").wait_for(timeout=15000)
            p.locator("#birdspotSplash").wait_for(state="detached", timeout=15000)
            for sid, entry in audit.items():
                name = nm[sid]
                p.locator('.nav-item[data-route="species"]').click()
                if p.locator('#speciesFiltersToggle').count():
                    click_guide_filter(p.locator('#speciesFiltersToggle'))
                p.locator('#speciesFilters .filter-chip[data-cat="alle"]').click()
                p.locator('#speciesSearch').fill(name)
                p.locator(f'.species-row[data-id="{sid}"] .species-row__body').click()
                p.locator('.sd-tabs').wait_for(timeout=8000)
                # Meet de hoofdfoto en alle zichtbare miniaturen, ook als het pakket nog ophaalt.
                p.wait_for_function("""() => [...document.querySelectorAll('.guide-gallery-strip:not([hidden]) img')]
                    .every(img => img.hasAttribute('src'))""")
                p.evaluate("""async () => { for (const img of document.querySelectorAll('.signature-species-detail-sheet img')) { img.loading = 'eager'; try { await img.decode(); } catch (e) {} } }""")
                layout = p.evaluate(COLLECT)
                own = layout['photos']
                srcs = [x['src'] for x in own]
                release = RELEASED_ILLUSTRATIONS.get(sid, {})
                illustrations = release.get('photos', [])
                approved = [photo['image'] for photo in illustrations]
                judged = set(entry['assets']).union(approved)
                # SAB-01..03. The active image also has its control in the gallery.
                assert layout['hasStrip'] == (len(own) > 1), f"SAB-01 {sid}: onjuiste aanwezigheid van de fotostrook"
                assert layout['shown'] and (not layout['hasStrip'] or all(x['ok'] for x in own)), f"SAB-01 {sid}: gidsfoto laadt niet"
                assert srcs and srcs[0] == layout['hero'], f"SAB-02 {sid}: hoofdfoto niet vooraan"
                if illustrations:
                    gallery_order = release.get('galleryOrder', [])
                    expected_prefix = gallery_order + [path for path in approved if path not in gallery_order]
                    assert srcs[:len(expected_prefix)] == expected_prefix, f"SAB-02 {sid}: onjuiste volgorde in fotostrook"
                    assert layout['heroPreview'] == illustrations[0]['preview'], f"SAB-02 {sid}: onjuiste voorvertoning"
                else:
                    assert layout['heroPreview'] == layout['hero'], f"SAB-02 {sid}: onjuiste fotobron"
                assert set(srcs) == judged, f"SAB-02 {sid}: getoond {sorted(set(srcs))} != beoordeeld {sorted(judged)}"
                assert len(srcs) == len(set(srcs)), f"SAB-03 {sid}: dubbele foto in fotostrook"
                expect(p.locator('.guide-recognition-rows img')).to_have_count(0)
                # SAB-04
                firsts = [top for top in layout['tops'] if top is not None]
                order = [label for label, top in zip(ORDER,layout['tops']) if top is not None]
                assert firsts == sorted(firsts), f"SAB-04 {sid}: {list(zip(order,firsts))}"
                # SAB-05
                fl = [x["src"] for x in own if x["flight"]]
                illustrated_flight = {
                    photo['image']: photo for photo in illustrations
                    if 'flight' in photo.get('illustrationRoles', [])
                }
                assert set(fl).intersection(approved) == illustrated_flight.keys(), (
                    f"SAB-05 {sid}: vluchtillustraties wijken af van de goedgekeurde galerij"
                )
                for s in fl:
                    if s in illustrated_flight:
                        photo = illustrated_flight[s]
                        assert photo.get('aiGenerated') is True and photo.get('visibleCredit') == 'AI · Artlist', (
                            f"SAB-05 {sid}: {s} mist de AI-herkomst"
                        )
                        assert re.fullmatch(r'[0-9a-f]{64}', photo.get('sourceSha256', '')), (
                            f"SAB-05 {sid}: {s} mist de hash van het akkoordbeeld"
                        )
                        continue
                    assert FLIGHT.get(s, {}).get("decision") in ("goedgekeurd", "voorwaardelijk"), f"SAB-05 {sid}: {s} in In vlucht zonder goedkeuring"
                    assert entry["assets"][s]["verdict"] != "uit-rol", f"SAB-05 {sid}: uit-rol-foto in In vlucht"
                if sid == "sp003":
                    assert fl == ["/assets/species/plumage/sp003-flight-open-sky.webp"]
                    assert "/assets/species/plumage/sp003-flight.webp" not in srcs
                if sid == "sp056":
                    assert not fl, f"SAB-05 {sid}: mag geen In vlucht-foto meer hebben"
                # SAB-06
                if "niet op kleed" in entry.get("sexPolicy", "") or "gelijk" in entry.get("sexPolicy", ""):
                    bad = [x for x in own if any(w in x["label"] for w in SEX_WORDS)]
                    assert not bad, f"SAB-06 {sid}: geslachtslabel bij soort zonder zichtbaar geslachtsverschil: {bad}"
                # SAB-07
                hero = p.locator(".sd-hero-photo").first
                if hero.count():
                    hero.click()
                    zoom = p.get_by_role("dialog", name="Vogelfoto bekijken")
                    expect(zoom).to_have_count(1)
                    p.keyboard.press("Escape")
                    expect(zoom).to_have_count(0)
                # SAB-08
                p.evaluate("""() => { for (const sel of ['.signature-species-detail-overlay', '.signature-species-detail-sheet']) {
                  const el = document.querySelector(sel); if (!el) continue;
                  Object.assign(el.style, {position: 'static', height: 'auto', maxHeight: 'none', overflow: 'visible', inset: 'auto'}); } }""")
                p.screenshot(path=str(SHOTS / f"{sid}_390_kaart.png"), full_page=True)
                results[sid] = {"ok": True, "viewport": "390x844 Chromium (Playwright)", "photos": len(own),
                                "sections": order, "flight": fl, "checks": "SAB-01..07"}
                print(f"{sid} {name}: {len(own)} foto's geladen, secties {order}, vlucht {len(fl)}")
                p.goto(base, wait_until="domcontentloaded")
                p.locator("#birdspotSplash").wait_for(state="detached", timeout=15000)
            # SAB-09 — één vergelijkingssectie (FQA-03)
            def similar_section(page, name, sid, tag):
                open_card(page, name, sid)
                mount_review_sections(page)
                sec = page.locator('#sdPanel-herkenning section.sd-similar')
                expect(sec).to_have_count(1)
                assert page.locator('#sdPanel-herkenning .sd-h', has_text=re.compile(r'^Vluchtvergelijking$')).count() == 0, f"SAB-09 {sid}: losse kop Vluchtvergelijking"
                # Eén kaart per gelijkende soort: geen partnernaam op twee kaarten (kleed + vlucht zijn tabbladen).
                partners = sec.locator('.sd-cmp-card').evaluate_all(
                    "cards => cards.map(c => [...c.querySelectorAll('.sd-cmp-who strong')].map(s => s.textContent).filter((n, i, a) => a.indexOf(n) === i))")
                names = [n for names_ in partners for n in names_[1:]]
                assert len(names) == len(set(names)), f"SAB-09 {sid}: soort op meer dan één kaart: {names}"
                # Vluchttabblad tonen waar het bestaat, zodat ook die vergelijking in het screenshot staat.
                flight_tab = sec.locator('.sd-cmp-tab', has_text=re.compile(r'^In vlucht')).first
                if flight_tab.count():
                    flight_tab.evaluate("el => { const d = el.closest('details'); if (d) d.open = true; }")
                    flight_tab.click()
                    if sid == "sp038":
                        # F2-16 adds a Putter/Sijs juvenile and adult comparison; those have
                        # their own tabs. The older Groenling comparison may be inside
                        # the expandable "other species" group. Keep testing both partners.
                        expect(sec.locator('[data-cmp-flight]:visible').first).to_be_visible()
                        putter_card = sec.locator('.sd-cmp-card').filter(
                            has=page.locator('.sd-cmp-who strong', has_text="Putter")).first
                        expect(putter_card).to_have_count(1)
                        # Added comparable species may place Putter in the accessible "Nog soorten" group.
                        putter_card.evaluate("el => { const detail = el.closest('details.sd-cmp-more'); if (detail) detail.open = true; }")
                        expect(putter_card).to_be_visible()
                        young_tab = putter_card.get_by_role("button", name="Juveniel", exact=True)
                        young_tab.click()
                        expect(young_tab).to_have_attribute("aria-selected", "true")
                        expect(putter_card.locator('.sd-cmp-panel:visible img[src*="sp037-juv.webp"]')).to_be_visible()
                        expect(putter_card.locator('.sd-cmp-panel:visible img[src*="sp038-juv.webp"]')).to_be_visible()

                        green_card = sec.locator('.sd-cmp-card').filter(
                            has=page.locator('.sd-cmp-who strong', has_text="Groenling")).first
                        expect(green_card).to_have_count(1)
                        green_card.evaluate("el => { const d = el.closest('details.sd-cmp-more'); if (d) d.open = true; }")
                        green_flight = green_card.locator('.sd-cmp-tab', has_text=re.compile(r'^In vlucht')).first
                        green_flight.click()
                        expect(green_card.locator('[data-cmp-flight]:visible')).to_be_visible()
                        female_tab = green_card.get_by_role("button", name="Vrouwtje", exact=True)
                        female_tab.click()
                        expect(female_tab).to_have_attribute("aria-selected", "true")
                        expect(green_card.locator('.sd-cmp-panel:visible img[src*="sp036-adult_f.webp"]')).to_be_visible()
                if sid in ("sp031", "sp032"):
                    juvenile_tab = sec.get_by_role("button", name="Juveniel", exact=True)
                    juvenile_tab.click()
                    expect(juvenile_tab).to_have_attribute("aria-selected", "true")
                    juveniles = sec.locator('.sd-cmp-panel:visible').filter(
                        has=page.locator('img[src$="sp031-juv.webp"]'))
                    expect(juveniles.locator('img')).to_have_count(2)
                    expect(juveniles.locator('img[src$="sp032-juv.webp"]')).to_be_visible()
                if sid == "sp065":
                    trunk_comparison = sec.locator('.sd-cmp-panel:visible').filter(
                        has=page.locator('img[src$="sp065-head-down.webp"]'))
                    expect(trunk_comparison.locator('img')).to_have_count(2)
                    expect(trunk_comparison.locator('img[src$="sp066.webp"]')).to_be_visible()
                    trunk_comparison.get_by_role("button", name=re.compile(r"Vergroot foto: Boomklever")).click()
                    viewer = page.get_by_role("dialog", name="Vogelfoto bekijken")
                    expect(viewer.locator('img')).to_have_attribute("src", re.compile(r"sp065-head-down\.webp$"))
                    page.keyboard.press("Escape")
                    expect(viewer).to_have_count(0)
                for d in sec.locator('details.sd-cmp-more').all():
                    d.evaluate("el => el.open = true")
                if sid in ("sp066", "sp067"):
                    wing_pair = sec.locator('.sd-cmp-panel:visible').filter(
                        has=page.locator('img[src$="sp066-wing.webp"]'))
                    expect(wing_pair.locator('img')).to_have_count(2)
                    expect(wing_pair.locator('img[src$="sp067-wing.webp"]')).to_be_visible()
                    expect(wing_pair.locator('.sd-cmp-row b')).to_have_text(["Vleugelband", "Flank", "Geluid"])
                loaded = sec.locator('img').evaluate_all("""async els => { const out = []; for (const e of els) { e.loading = 'eager';
                  try { await e.decode(); } catch (x) {} out.push([e.getAttribute('src'), e.naturalWidth > 0]); } return out; }""")
                assert all(ok for _, ok in loaded), f"SAB-09 {sid}: vergelijkingsfoto laadt niet: {[s for s, ok in loaded if not ok]}"
                for panel in sec.locator('[data-cmp-panel]').all():
                    photos = panel.locator('img').evaluate_all("images => images.map(img => img.getAttribute('src'))")
                    assert len(photos) <= 2 and len(photos) == len(set(photos)), f"SAB-09 {sid}: dubbele foto binnen één paar"
                # Vaste hoogte van de sheet tijdelijk opheffen (zoals SAB-08), anders knipt de scrollcontainer de sectie af.
                page.evaluate("""() => { for (const sel of ['.signature-species-detail-overlay', '.signature-species-detail-sheet']) {
                  const el = document.querySelector(sel); if (!el) continue;
                  Object.assign(el.style, {position: 'static', height: 'auto', maxHeight: 'none', overflow: 'visible', inset: 'auto'}); } }""")
                page.screenshot(path=str(SHOTS / f"{sid}_{tag}_lijkt-op.png"), full_page=True,
                                clip=sec.bounding_box() and {**sec.bounding_box(), "x": 0, "width": page.viewport_size["width"]})
                return sec

            def open_card(page, name, sid):
                page.goto(base, wait_until="domcontentloaded")
                page.locator("#birdspotSplash").wait_for(state="detached", timeout=15000)
                page.locator('.nav-item[data-route="species"]').click()
                if page.locator('#speciesFiltersToggle').count():
                    click_guide_filter(page.locator('#speciesFiltersToggle'))
                page.locator('#speciesFilters .filter-chip[data-cat="alle"]').click()
                page.locator('#speciesSearch').fill(name)
                page.locator(f'.species-row[data-id="{sid}"] .species-row__body').click()
                page.locator('.sd-tabs').wait_for(timeout=8000)

            for name, sid in [("Holenduif", "sp003"), ("Sperwer", "sp006"), ("Buizerd", "sp005"), ("Zilvermeeuw", "sp094"),
                              ("Havik", "sp007"), ("Wespendief", "sp248"), ("Boomkruiper", "sp066"),
                              ("Taigaboomkruiper", "sp067"), ("Ruigpootbuizerd", "sp253"),
                              ("Gele Kwikstaart", "sp069"), ("IJsvogel", "sp075"), ("Patrijs", "sp106"),
                              ("Boerenzwaluw", "sp114"), ("Huiszwaluw", "sp115"), ("Geelgors", "sp117"),
                              ("Rietgors", "sp118"), ("Knobbelzwaan", "sp126"), ("Kluut", "sp143"),
                              ("Kuifmees", "sp033"), ("Ringmus", "sp044"), ("Grote Lijster", "sp049"),
                              ("Zwarte Mees", "sp174"), ("Staartmees", "sp034"), ("Glanskop", "sp032"),
                              ("Matkop", "sp031"), ("Boomklever", "sp065"), ("Grauwe Vliegenvanger", "sp176"), ("Gekraagde Roodstaart", "sp178"),
                              ("Sijs", "sp038"), ("Goudvink", "sp040"), ("Appelvink", "sp041"),
                              ("Zwarte Roodstaart", "sp051"), ("Roodborsttapuit", "sp053"), ("Bonte Vliegenvanger", "sp177"),
                              ("Kleine Zilverreiger", "sp082"), ("Grote Zilverreiger", "sp083"), ("Purperreiger", "sp084"),
                              ("Slobeend", "sp090"), ("Kuifeend", "sp092"), ("Tafeleend", "sp132"),
                              ("Krakeend", "sp129"), ("Smient", "sp130"), ("Zomertaling", "sp188"),
                              ("Blauwe Kiekendief", "sp249"), ("Grauwe Kiekendief", "sp251"), ("Steppekiekendief", "sp250")]:
                similar_section(p, name, sid, "390")
                open_card(p, name, sid)
                mount_review_sections(p)
                sec = p.locator('#sdPanel-herkenning section.sd-similar')
                target = sec.locator('[data-compare-species]').first.get_attribute('data-compare-species')
                compared = open_live_comparison(p,target)
                compared.get_by_role('button',name='Open soortkaart').click()
                expect(p.locator('.signature-species-detail-overlay')).to_have_count(1)
                expect(p.locator('.signature-species-detail-sheet h2').first).to_have_text(nm[target])
                results.setdefault(sid, {})["lijktOp"] = "SAB-09 OK (390 px)"
                print(f"SAB-09 {sid} {name}: één sectie Lijkt op, geen dubbele foto's, knop naar {target} werkt")
            dctx = browser.new_context(viewport={"width": 1280, "height": 900}, reduced_motion="reduce", service_workers="block")
            dp = dctx.new_page()
            dp.on("pageerror", lambda e: errors.append(str(e)))
            for name, sid in [("Sperwer", "sp006"), ("Wespendief", "sp248")]:
                similar_section(dp, name, sid, "1280")
                results.setdefault(sid, {})["lijktOpDesktop"] = "SAB-09 OK (1280 px)"
            dctx.close()
            print("SAB-09 OK — Sperwer en Wespendief ook op 1280 px")

            assert not errors, f"paginafouten: {errors}"
            browser.close()
    head = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    dirty = bool(subprocess.run(["git", "status", "--porcelain", "--", "src", "assets", "styles", "sw.js", "index.html"],
                                cwd=ROOT, capture_output=True, text=True).stdout.strip())
    (AUDIT_DIR / "browser.json").write_text(json.dumps({"testedOn": head + (" + lokale wijzigingen" if dirty else ""), "date": "2026-11-10",
                                                        "species": results}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"Soortaudit browser: {len(results)} soorten geslaagd (SAB-01..SAB-09)")


if __name__ == "__main__":
    main()
