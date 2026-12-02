"""
Birdspot Library — Fase I1: soortdata en status
  I1-01  geen enkel soort-ID van main verdwijnt (waarnemingen verwijzen ernaar)
  I1-02  unieke ID's en unieke wetenschappelijke namen
  I1-03  gecorrigeerde naamkoppelingen (Glanskop, Matkop, Krooneend) en Curruca
  I1-04  statusvelden per soort geldig en gelijk aan de bron docs/data/vogellijst-nederland.json
  I1-05  soortenlijst toont alleen categorieën met soorten; elke tab rendert zijn soorten
  I1-06  geen paginafouten; screenshots 390 px
  I2-01  alle algemene en vrij algemene regelmatige soorten uit de bron staan in de app
  I3-01  alle schaarse regelmatige soorten en schaarse gasten uit de bron staan in de app
  I4-01  alle exoten en ontsnapte vogels uit de bron staan in de app
  I5-01  alle dwaalgasten en historische soorten uit de bron staan in de app (compact)
  I5-02  onbevestigde soorten staan niet in de app
  I5-04  lange lijsten tonen eerst een deel en de rest na 'Toon alle'
  I5-03  compacte records alleen voor dwaalgasten/historisch, met kerntekst
  I2-02  elke (niet-compacte) soort heeft herkenning, maten, verenkleed, verspreiding en familie

Starten (vanuit repo-root):  python tests/test_species_data.py
"""
import http.server
import json
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright
from guide_filter_controls import click_guide_filter

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / "tests" / "screenshots"
SHOTS.mkdir(parents=True, exist_ok=True)
FIXTURE = json.loads((ROOT / "tests" / "fixtures" / "species_ids_main_a54e21e.json").read_text())["ids"]
SOURCE = json.loads((ROOT / "docs" / "data" / "vogellijst-nederland.json").read_text(encoding="utf-8"))["species"]

CATEGORY = {"Standvogel": "standvogel", "Zomergast": "zomergast", "Wintergast": "wintergast",
            "Doortrekker": "trekvogel", "Schaarse gast": "schaarsegast", "Dwaalgast": "dwaalgast",
            "Exoot": "exoot", "Ontsnapt": "ontsnapt", "Historisch": "historisch"}
FREQ = {"Algemeen": "algemeen", "Vrij algemeen": "vrij-algemeen", "Schaars": "schaars",
        "Zeldzaam": "zeldzaam", "Zeer zeldzaam": "zeer-zeldzaam"}
BREEDING = {"Ja": "ja", "Incidenteel": "incidenteel", "Verdwenen": "verdwenen", "Nee": "nee"}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)

    def log_message(self, *a):
        pass


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True


def check_data(species, labels, active):
    ids = [s["id"] for s in species]
    missing = [i for i in FIXTURE if i not in ids]
    assert not missing, f"I1-01 verdwenen ID's: {missing}"
    assert len(ids) == len(set(ids)), "I1-02 dubbele ID's"
    scis = [s["nameSci"] for s in species]
    assert len(scis) == len(set(scis)), "I1-02 dubbele wetenschappelijke namen"

    by_nl = {s["nameNL"]: s for s in species}
    expected = {"Glanskop": ("Poecile palustris", "Marsh Tit"),
                "Matkop": ("Poecile montanus", "Willow Tit"),
                "Krooneend": ("Netta rufina", "Red-crested Pochard"),
                "Grasmus": ("Curruca communis", None),
                "Braamsluiper": ("Curruca curruca", None)}
    for nl, (sci, en) in expected.items():
        assert by_nl[nl]["nameSci"] == sci, f"I1-03 {nl}: {by_nl[nl]['nameSci']} != {sci}"
        if en:
            assert by_nl[nl]["nameEN"] == en, f"I1-03 {nl}: {by_nl[nl]['nameEN']} != {en}"

    src = {r["sci"]: r for r in SOURCE}
    for s in species:
        r = src.get(s["nameSci"])
        assert r, f"I1-04 {s['nameNL']} ({s['nameSci']}) ontbreekt in de bron"
        assert s["nameNL"] in (r["nl"], "Canadese Gans", "Goudhaantje"), f"I1-04 naam {s['nameNL']} vs bron {r['nl']}"
        assert s["category"] == CATEGORY[r["status"]], f"I1-04 {s['nameNL']}: {s['category']} vs {r['status']}"
        assert s["category"] in labels, f"I1-04 {s['nameNL']}: categorie zonder label"
        assert s["statusExtra"] == CATEGORY.get(r["extra"]), f"I1-04 {s['nameNL']} statusExtra"
        assert s["months"] == r["maanden"], f"I1-04 {s['nameNL']} months"
        assert s["frequency"] == FREQ.get(r["frequentie"]), f"I1-04 {s['nameNL']} frequency"
        assert s["breeding"] == BREEDING[r["broedvogel"]], f"I1-04 {s['nameNL']} breeding"
        assert s["redList"] == (r["rode_lijst"] or None), f"I1-04 {s['nameNL']} redList"
        assert s["status"].startswith(r.get("status_tekst") or r["status"]), f"I1-04 {s['nameNL']} status-tekst"

    # I2-01: elke algemene/vrij algemene regelmatige soort uit de bron staat in de app
    regular = {"Standvogel", "Zomergast", "Wintergast", "Doortrekker"}
    common = [r for r in SOURCE if r["status"] in regular and r["frequentie"] in ("Algemeen", "Vrij algemeen")]
    have = {s["nameSci"] for s in species}
    absent = [r["nl"] for r in common if r["sci"] not in have]
    assert not absent, f"I2-01 ontbrekende algemene soorten: {absent}"
    # I3-01: elke schaarse regelmatige soort en elke schaarse gast uit de bron staat in de app
    scarce = [r for r in SOURCE if (r["status"] in regular and r["frequentie"] not in ("Algemeen", "Vrij algemeen"))
              or r["status"] == "Schaarse gast"]
    absent = [r["nl"] for r in scarce if r["sci"] not in have]
    assert not absent, f"I3-01 ontbrekende schaarse soorten: {absent}"
    # I4-01: elke exoot en elke ontsnapte/verwilderde vogel uit de bron staat in de app
    absent = [r["nl"] for r in SOURCE if r["status"] in ("Exoot", "Ontsnapt") and r["sci"] not in have]
    assert not absent, f"I4-01 ontbrekende exoten/ontsnapte vogels: {absent}"
    # I5-01: elke dwaalgast en historische soort staat in de app (compact record)
    absent = [r["nl"] for r in SOURCE if r["status"] in ("Dwaalgast", "Historisch") and r["sci"] not in have]
    assert not absent, f"I5-01 ontbrekende dwaalgasten/historische soorten: {absent}"
    # I5-02: onbevestigde soorten (niet op de CSNA-lijst) staan NIET in de app
    wrong = [r["nl"] for r in SOURCE if r["status"] == "Onbevestigd" and r["sci"] in have]
    assert not wrong, f"I5-02 onbevestigde soorten in de app: {wrong}"
    # I2-02: elke soort heeft een volledige basisbeschrijving
    for s in species:
        if s.get("compact"):
            assert s["category"] in ("dwaalgast", "historisch"), f"I5-03 compact record buiten dwaalgasten: {s['nameNL']}"
            assert s.get("fieldmarks") and s.get("distribution") and s.get("family"), f"I5-03 {s['nameNL']} onvolledig"
            continue
        for key in ("fieldmarks", "distribution", "family"):
            assert s.get(key), f"I2-02 {s['nameNL']} mist {key}"
        assert all(s["size"].get(k) for k in ("length", "wingspan", "weight")), f"I2-02 {s['nameNL']} maten"
        assert s["plumage"].get("adult_m"), f"I2-02 {s['nameNL']} verenkleed"

    counts = {}
    for s in species:
        for status in {s["category"], s["statusExtra"]} - {None}:
            counts[status] = counts.get(status, 0) + 1
    assert active == [k for k in labels if counts.get(k)], f"I1-05 actieve categorieën {active}"
    return counts


def main():
    with Server(("127.0.0.1", 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{server.server_address[1]}/"
        with sync_playwright() as pw:
            browser = pw.chromium.launch(headless=True)
            ctx = browser.new_context(viewport={"width": 390, "height": 844},
                                      reduced_motion="reduce", service_workers="block")
            p = ctx.new_page()
            errors = []
            p.on("pageerror", lambda e: errors.append(str(e)))
            p.goto(base, wait_until="domcontentloaded")
            p.locator("#screen-home").wait_for(timeout=15000)
            p.locator("#birdspotSplash").wait_for(state="detached", timeout=15000)

            data = p.evaluate("""async () => {
              const m = await import('/src/data/species.js');
              return { species: m.SPECIES, labels: Object.keys(m.CATEGORY_LABELS), active: m.activeCategories() };
            }""")
            counts = check_data(data["species"], data["labels"], data["active"])
            print("I1-01..04, I2-01..02, I3-01, I4-01, I5-01..03 OK —", len(data["species"]), "soorten", counts)

            p.locator('.nav-item[data-route="species"]').click()
            status_toggle = p.locator("#speciesFiltersToggle")
            status_toggle.wait_for(state="attached", timeout=10000)
            tabs = p.eval_on_selector_all("#speciesFilters .filter-chip[data-cat]", "els => els.map(e => e.dataset.cat)")
            assert tabs == ["alle"] + data["active"], f"I1-05 tabs {tabs} != alle + {data['active']}"
            for cat in data["active"]:
                click_guide_filter(status_toggle)
                p.locator(f'#speciesFilters .filter-chip[data-cat="{cat}"]').click()
                ids = [s["id"] for s in data["species"]
                       if cat in (s["category"], s["statusExtra"]) or cat in (s.get("statusAlso") or [])]
                p.wait_for_function(
                    """(ids) => { const rows=[...document.querySelectorAll('#speciesList .species-row')];
                       return rows.length > 0 && rows.every(r => ids.includes(r.dataset.id)); }""",
                    arg=ids, timeout=8000)
                rows = p.eval_on_selector_all("#speciesList .species-row", "els => els.map(e => e.dataset.id)")
                assert rows and set(rows) <= set(ids), f"I1-05 tab {cat} toont verkeerde soorten"
                if cat in ("standvogel", "zomergast", "exoot", "ontsnapt", "dwaalgast"):
                    p.screenshot(path=str(SHOTS / f"species_i1_{cat}_390.png"))
            print("I1-05 OK — tabs:", tabs)

            # R20-B: een verdere rol uit extra_ook (statusAlso) is ook vindbaar en gelabeld.
            status_toggle.click()
            p.locator('#speciesFilters [data-cat="trekvogel"]').click()
            p.locator("#speciesSearch").fill("Veldleeuwerik")
            badge = p.locator('.species-row[data-id="sp070"] .species-row__rarity').inner_text()
            assert badge.startswith("Ook "), badge
            p.locator("#speciesSearch").fill("")
            print("I1-06b OK — Veldleeuwerik onder", badge)

            for name, species_id in (("Fuut", "sp077"), ("Meerkoet", "sp078"), ("Waterhoen", "sp079"),
                                     ("Blauwe Reiger", "sp081"), ("Kleine Zilverreiger", "sp082"), ("Grote Zilverreiger", "sp083"),
                                     ("Grauwe Gans", "sp086"), ("Wilde Eend", "sp089"), ("Slobeend", "sp090"), ("Wintertaling", "sp091")):
                p.locator("#speciesSearch").fill(name)
                assert p.locator(f'.species-row[data-id="{species_id}"] .species-row__rarity').inner_text() == "Ook doortrekker"
            p.locator("#speciesSearch").fill("")

            # A documented secondary status is discoverable and labelled as such.
            click_guide_filter(status_toggle)
            p.locator('#speciesFilters [data-cat="wintergast"]').click()
            for name, species_id in (("Merel", "sp045"), ("Fuut", "sp077"), ("Meerkoet", "sp078"), ("Waterhoen", "sp079"),
                                     ("Blauwe Reiger", "sp081"), ("Kleine Zilverreiger", "sp082"), ("Grote Zilverreiger", "sp083"),
                                     ("Kwak", "sp085"), ("Wilde Eend", "sp089"), ("Slobeend", "sp090")):
                p.locator("#speciesSearch").fill(name)
                assert p.locator(f'.species-row[data-id="{species_id}"] .species-row__rarity').inner_text() == "Ook wintergast"
            p.locator("#speciesSearch").fill("")
            print("F3-REV2-R21/R22/R23/R24 OK — aanvullende labels in Doortrekker en Wintergast")

            click_guide_filter(status_toggle)
            p.locator('#speciesFilters [data-cat="alle"]').click()
            for name, scientific_name, species_id in (
                ("Dwerggans", "Anser erythropus", "sp182"),
                ("Groene Reiger", "Butorides virescens", "sp459"),
            ):
                for query in (name, scientific_name):
                    p.locator("#speciesSearch").fill(query)
                    rows = p.locator("#speciesList .species-row")
                    assert rows.count() == 1
                    assert rows.first.get_attribute("data-id") == species_id
                rows.first.locator(".species-row__body").click()
                p.get_by_role("dialog", name=name, exact=True).wait_for()
                p.locator(".signature-species-detail-close").click()
                p.locator(".signature-species-detail-overlay").wait_for(state="detached")
            p.locator("#speciesSearch").fill("")
            print("F2-29 OK — Dwerggans en Groene Reiger vindbaar op Nederlandse en wetenschappelijke naam")

            # Habitat tags describe the site itself, so a polder alone does not imply water.
            area_toggle = p.locator("#gebiedFiltersToggle")
            for area, include, exclude in (("heide", "sp253", "sp034"), ("duinen", "sp110", "sp050"),
                                           ("water", "sp097", "sp005"), ("wadden", "sp098", "sp171"),
                                           ("kust", "sp171", "sp065")):
                click_guide_filter(area_toggle)
                p.locator(f'#gebiedFilters [data-region="{area}"]').click()
                p.keyboard.press("Escape")
                if p.locator("#speciesShowAll").count():
                    p.locator("#speciesShowAll").click()
                assert p.locator(f'.species-row[data-id="{include}"]').count() == 1
                assert p.locator(f'.species-row[data-id="{exclude}"]').count() == 0
                click_guide_filter(area_toggle)
                p.locator('#speciesClearRegions').click()
                p.keyboard.press("Escape")

            click_guide_filter(area_toggle)
            p.locator('#gebiedFilters [data-region="wadden"]').click()
            p.locator('#gebiedFilters [data-region="bos"]').click()
            assert p.locator('#gebiedFilters [aria-pressed="true"]').count() == 2
            assert '2 gebieden' in area_toggle.inner_text()
            p.keyboard.press("Escape")
            if p.locator('#speciesShowAll').count():
                p.locator('#speciesShowAll').click()
            for species_id in ('sp098', 'sp065'):
                assert p.locator(f'.species-row[data-id="{species_id}"]').count() == 1
            assert p.locator('.species-row[data-id="sp171"]').count() == 0
            click_guide_filter(area_toggle)
            p.locator('#gebiedFilters [data-region="bos"]').click()
            assert 'Wadden' in area_toggle.inner_text()
            p.locator('#speciesClearRegions').click()
            assert 'Alle gebieden' in area_toggle.inner_text()
            p.keyboard.press("Escape")

            # I5-04: lange lijst bouwt eerst een deel op, de rest na "Toon alle"
            big = max(counts, key=counts.get)
            click_guide_filter(status_toggle)
            p.locator(f'#speciesFilters .filter-chip[data-cat="{big}"]').click()
            p.locator("#speciesShowAll").wait_for(timeout=8000)
            first = p.eval_on_selector_all("#speciesList .species-row", "els => els.length")
            assert first < counts[big], f"I5-04 {big}: alle {first} rijen direct opgebouwd"
            assert str(counts[big]) in p.locator("#speciesShowAll").inner_text()
            p.locator("#speciesShowAll").click()
            p.wait_for_function("(n) => document.querySelectorAll('#speciesList .species-row').length === n",
                                arg=counts[big], timeout=8000)
            assert p.locator("#speciesShowAll").count() == 0
            print(f"I5-04 OK — {big}: {first} rijen eerst, {counts[big]} na 'Toon alle'")

            assert not errors, f"I1-06 paginafouten: {errors}"
            print("I1-06 OK — geen paginafouten")
            browser.close()
    print("Fase I1–I5: alle controles geslaagd")


if __name__ == "__main__":
    main()
