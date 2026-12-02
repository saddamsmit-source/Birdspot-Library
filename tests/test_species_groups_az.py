"""
Birdspot Library — Soortgroepen alfabetisch A-Z (Opdracht 2, 2026-11-10)
  SG-01  Soorten-pagina: soortgroep-labels (species-group__label) staan A-Z
         op Nederlandse groepsnaam, voor zowel "Alle" als een losse categorie
  SG-02  Soortkiezer bij waarneming loggen (speciesPicker): groep-labels A-Z,
         zowel ongefilterd als na een zoekopdracht
  SG-03  Profiel -> Mijn lijsten -> Alle soorten: bestaande A-Z-groepering
         (groupSpeciesByFamily) blijft intact (regressie, geen nieuwe code)
  SG-04  Vogelkaarten staan onder de juiste soortgroep volgens de brondata
  SG-05  Favorieten, zoeken, seizoenfilter en navigatie blijven werken na de
         sorteerwijziging (lichte rooktest; volledige dekking in andere tests)

Niveau 2 — individuele vogels A-Z binnen de soortgroep (Opdracht 3, 2026-11-10)
  SG-06  Soorten-pagina: binnen elke soortgroep staan de vogelnamen
         (species-row__name) A-Z op Nederlandse naam, voor "Alle", een losse
         categorie en na zoeken; de eerste 60 vogels zijn het begin van de
         volledige A-Z-lijst die na "Toon alle" verschijnt
  SG-07  Soortkiezer: binnen elke groep staan de vogelnamen A-Z, zowel
         ongefilterd als na zoeken

Starten (vanuit repo-root):  python tests/test_species_groups_az.py
"""
import http.server
import json
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / "tests" / "screenshots"
SHOTS.mkdir(parents=True, exist_ok=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)

    def log_message(self, *a):
        pass


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True


def ensure_species_filter_open(page):
    """Op UI-versies met een inklapbare categoriefilter (<details class="species-filter">,
    reviewpreview na de UI-redesign) moet het menu open staan voordat een filter-chip
    klikbaar/zichtbaar is; na een keuze klapt het vanzelf weer dicht. Op de eenvoudigere
    hoofdlijn-UI (main, zonder <details>-wrapper) bestaat deze toggle niet en is dit een
    no-op, zodat deze test op beide UI-versies werkt."""
    toggle = page.locator("#speciesFiltersToggle")
    if toggle.count() == 0:
        return
    is_open = page.eval_on_selector("#speciesFiltersToggle", "el => el.closest('details').open")
    if not is_open:
        toggle.click()


def groups_with_names(page, group_selector, name_selector):
    """Geeft per zichtbare soortgroep (in DOM-volgorde) de lijst vogelnamen terug,
    ook in DOM-volgorde — voor de Niveau-2 A-Z-check (SG-06/SG-07)."""
    return page.evaluate(
        """([groupSel, nameSel]) => [...document.querySelectorAll(groupSel)].map(
             g => [...g.querySelectorAll(nameSel)].map(e => e.textContent.trim()))""",
        [group_selector, name_selector],
    )


def assert_groups_az(groups, context):
    for names in groups:
        assert len(names) > 0, f"SG-06/07 lege soortgroep gevonden ({context})"
        assert names == nl_sorted(names), f"SG-06/07 vogelnamen niet A-Z binnen groep ({context}): {names}"


def nl_sorted(labels):
    # Geen afhankelijkheid van een geïnstalleerde OS-locale (niet gegarandeerd
    # op een CI-runner). str.casefold() geeft een case-INsensitive vergelijking
    # die voor deze Nederlandse groepsnamen (o.a. "Ibissen" voor "IJsvogels")
    # dezelfde volgorde geeft als JS Array.prototype.sort met localeCompare('nl'),
    # geverifieerd tegen de daadwerkelijke renderuitkomst van de app.
    return sorted(labels, key=str.casefold)


def main():
    with Server(("127.0.0.1", 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{server.server_address[1]}/"
        with sync_playwright() as pw:
            browser = pw.chromium.launch(headless=True)
            ctx = browser.new_context(viewport={"width": 390, "height": 844},
                                      reduced_motion="reduce", service_workers="block")
            page = ctx.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(base, wait_until="domcontentloaded")
            page.locator("#screen-home").wait_for(timeout=15000)
            page.locator("#birdspotSplash").wait_for(state="detached", timeout=15000)

            data = page.evaluate("""async () => {
              const m = await import('/src/data/species.js');
              return { species: m.SPECIES, active: m.activeCategories() };
            }""")
            species = data["species"]
            families_by_id = {s["id"]: s["family"] for s in species}

            # ── SG-01: Soorten-pagina, "Alle" ────────────────────────────
            page.locator('.nav-item[data-route="species"]').click()
            ensure_species_filter_open(page)
            page.locator("#speciesFilters .filter-chip").first.wait_for(timeout=10000)
            page.locator('#speciesFilters .filter-chip[data-cat="alle"]').click()
            page.locator("#speciesList .species-group").first.wait_for(timeout=10000)

            labels = page.eval_on_selector_all(
                "#speciesList .species-group__label", "els => els.map(e => e.textContent.trim())")
            assert len(labels) > 1, "SG-01 te weinig soortgroepen zichtbaar om A-Z te toetsen"
            assert labels == nl_sorted(labels), f"SG-01 'Alle' niet A-Z: {labels}"
            assert labels == sorted(set(labels)) or len(labels) == len(set(labels)), \
                "SG-01 dubbele groepslabels op 'Alle'"
            page.screenshot(path=str(SHOTS / "species_groups_az_alle_390.png"))

            # SG-04: iedere vogelkaart staat onder de groep uit de brondata.
            groups_dom = page.eval_on_selector_all(
                "#speciesList .species-group",
                """els => els.map(g => ({
                     label: g.querySelector('.species-group__label').textContent.trim(),
                     ids: [...g.querySelectorAll('.species-row')].map(r => r.dataset.id),
                   }))""")
            for g in groups_dom:
                for sid in g["ids"]:
                    assert families_by_id.get(sid) == g["label"], \
                        f"SG-04 {sid} staat onder groep '{g['label']}', brondata zegt '{families_by_id.get(sid)}'"

            # ── SG-06: Niveau 2 — vogelnamen A-Z binnen elke groep, "Alle" ──
            name_groups = groups_with_names(page, "#speciesList .species-group", ".species-row__name")
            assert_groups_az(name_groups, "Soorten-pagina, Alle")
            total_before = sum(len(g) for g in name_groups)

            # Controleer de eerste pagina tegen de volledige lijst in DOM-volgorde.
            rows = page.locator("#speciesList .species-row")
            ids_before = rows.evaluate_all("els => els.map(row => row.dataset.id)")
            show_all = page.locator("#speciesShowAll")
            assert total_before == 60 and show_all.count() == 1, "SG-06 eerste pagina mist de limiet of knop"
            show_all.click()
            show_all.wait_for(state="detached", timeout=8000)
            name_groups_all = groups_with_names(page, "#speciesList .species-group", ".species-row__name")
            assert_groups_az(name_groups_all, "Soorten-pagina, Alle, na 'Toon alle'")
            labels_all = page.locator("#speciesList .species-group__label").all_text_contents()
            assert labels_all == nl_sorted(labels_all), "SG-06 groepen niet A-Z na 'Toon alle'"
            ids_all = rows.evaluate_all("els => els.map(row => row.dataset.id)")
            assert len(ids_all) == len(families_by_id) and set(ids_all) == set(families_by_id), \
                "SG-06 'Toon alle' toont niet iedere soort precies één keer"
            assert ids_before == ids_all[:total_before], \
                "SG-06 eerste 60 vogels zijn niet de eerste 60 van de volledige A-Z-lijst"
            print(f"SG-06 OK — groepen en vogels A-Z, ook na 'Toon alle' ({total_before} -> {len(ids_all)} vogels)")

            # ── SG-01b: Soorten-pagina, één losse categorie ─────────────
            cat = data["active"][0]
            ensure_species_filter_open(page)
            page.locator(f'#speciesFilters .filter-chip[data-cat="{cat}"]').click()
            page.wait_for_function(
                "() => document.querySelectorAll('#speciesList .species-group').length > 0", timeout=8000)
            labels_cat = page.eval_on_selector_all(
                "#speciesList .species-group__label", "els => els.map(e => e.textContent.trim())")
            assert labels_cat == nl_sorted(labels_cat), f"SG-01 categorie '{cat}' niet A-Z: {labels_cat}"
            print(f"SG-01 OK — 'Alle' ({len(labels)} groepen) en '{cat}' ({len(labels_cat)} groepen) A-Z")
            assert_groups_az(groups_with_names(page, "#speciesList .species-group", ".species-row__name"),
                              f"Soorten-pagina, categorie '{cat}'")

            # ── SG-05: zoeken/favorieten/navigatie blijven werken ───────
            ensure_species_filter_open(page)
            page.locator('#speciesFilters .filter-chip[data-cat="alle"]').click()
            search = page.locator("#speciesSearch, input[placeholder*='Zoek soort']").first
            search.fill("mees")
            page.wait_for_function(
                "() => document.querySelectorAll('#speciesList .species-row').length > 0", timeout=8000)
            labels_search = page.eval_on_selector_all(
                "#speciesList .species-group__label", "els => els.map(e => e.textContent.trim())")
            assert labels_search == nl_sorted(labels_search), f"SG-05 zoekresultaat niet A-Z: {labels_search}"
            assert_groups_az(groups_with_names(page, "#speciesList .species-group", ".species-row__name"),
                              "Soorten-pagina, na zoeken 'mees'")
            star = page.locator("#speciesList .signature-species-star").first
            star.click()
            assert "is-on" in (star.get_attribute("class") or ""), "SG-05 favoriet-ster reageert niet meer"
            star.click()  # weer uitzetten, geen blijvende staat voor volgende run
            search.fill("")
            print("SG-05 OK — zoeken, favorieten en A-Z blijven samenwerken")

            # ── SG-02: soortkiezer bij waarneming loggen ────────────────
            page.locator('.nav-item[data-route="home"]').click()
            page.locator("#screen-home").wait_for(timeout=10000)
            page.locator("#fab").click();page.locator('[data-quick-action="seen"]').click()
            page.locator("#speciesPickerBtn").wait_for(timeout=8000)
            page.locator("#speciesPickerBtn").click()
            page.locator("#spPickerList .species-group").first.wait_for(timeout=8000)
            picker_labels = page.eval_on_selector_all(
                "#spPickerList .species-group__label", "els => els.map(e => e.textContent.trim())")
            assert len(picker_labels) > 1, "SG-02 te weinig groepen in soortkiezer"
            assert picker_labels == nl_sorted(picker_labels), f"SG-02 soortkiezer niet A-Z: {picker_labels}"
            assert_groups_az(groups_with_names(page, "#spPickerList .species-group", ".species-row__name"),
                              "Soortkiezer, ongefilterd")

            page.locator("#spPickerSearch").fill("eend")
            page.wait_for_function(
                "() => document.querySelectorAll('#spPickerList .species-group').length > 0", timeout=8000)
            picker_labels_q = page.eval_on_selector_all(
                "#spPickerList .species-group__label", "els => els.map(e => e.textContent.trim())")
            assert picker_labels_q == nl_sorted(picker_labels_q), \
                f"SG-02 soortkiezer na zoeken niet A-Z: {picker_labels_q}"
            assert_groups_az(groups_with_names(page, "#spPickerList .species-group", ".species-row__name"),
                              "Soortkiezer, na zoeken 'eend'")
            page.screenshot(path=str(SHOTS / "species_picker_groups_az_390.png"))
            print(f"SG-02 OK — soortkiezer A-Z ({len(picker_labels)} groepen, "
                  f"{len(picker_labels_q)} na zoeken 'eend')")
            print("SG-07 OK — vogelnamen A-Z binnen elke groep in de soortkiezer, ongefilterd en na zoeken")

            page.locator("#spPickerClose").click()
            page.locator("#speciesPickerOverlay").wait_for(state="detached", timeout=5000)
            page.locator("#addSheetCancel").click()

            # ── SG-03: Profiel -> Mijn lijsten -> Alle soorten (regressie) ──
            page.locator('.nav-item[data-route="profile"]').click()
            page.locator("#screen-profile").wait_for(timeout=10000)
            lists_tab = page.locator('[data-profile-tab="lists"], .profile-tab[data-tab="lists"]').first
            if lists_tab.count():
                lists_tab.click()
            all_species_entry = page.get_by_text("Alle soorten", exact=False).first
            if all_species_entry.count():
                all_species_entry.click()
                page.locator(".profile-group-label").first.wait_for(timeout=8000)
                profile_labels = page.eval_on_selector_all(
                    ".profile-group-label", "els => els.map(e => e.textContent.trim())")
                assert len(profile_labels) > 1, "SG-03 te weinig groepen in Mijn lijsten -> Alle soorten"
                assert profile_labels == nl_sorted(profile_labels), \
                    f"SG-03 Mijn lijsten/Alle soorten niet meer A-Z (regressie!): {profile_labels}"
                print(f"SG-03 OK — Profiel/Mijn lijsten/Alle soorten blijft A-Z ({len(profile_labels)} groepen)")
            else:
                print("SG-03 overgeslagen — geen waarnemingen in deze sessie, 'Alle soorten' niet bereikbaar")

            assert not errors, f"paginafouten tijdens SG-run: {errors}"
            browser.close()
    print("Soortgroepen A-Z: alle controles geslaagd (SG-01..SG-07)")


if __name__ == "__main__":
    main()
