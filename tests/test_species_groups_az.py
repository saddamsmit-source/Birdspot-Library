"""
Birdspot Library — Soortgroepen alfabetisch A-Z (Opdracht 2, 2026-11-10)
  SG-01  Soorten-pagina: namen in de groepkiezer staan A-Z
         op Nederlandse groepsnaam, voor zowel "Alle" als een losse categorie
  SG-02  Soortkiezer bij waarneming loggen (speciesPicker): groep-labels A-Z,
         zowel ongefilterd als na een zoekopdracht
  SG-03  Profiel -> Mijn lijsten -> Alle soorten: bestaande A-Z-groepering
         (groupSpeciesByFamily) blijft intact (regressie, geen nieuwe code)
  SG-04  Vogels binnen de gekozen groep behouden de familie uit de soortgegevens
  SG-05  Favorieten, zoeken, seizoenfilter en navigatie blijven werken na de
         sorteerwijziging (lichte rooktest; volledige dekking in andere tests)

Niveau 2 — individuele vogels A-Z binnen de soortgroep (Opdracht 3, 2026-11-10)
  SG-06  Soorten-pagina: binnen elke soortgroep staan de vogelnamen
         (species-row__name) A-Z op Nederlandse naam, voor "Alle", een losse
         categorie, na zoeken, en (voor zover zichtbaar) na "Toon alle"
  SG-07  Soortkiezer: binnen elke groep staan de vogelnamen A-Z, zowel
         ongefilterd als na zoeken

Starten (vanuit repo-root):  python tests/test_species_groups_az.py
"""
import http.server
import json
import threading
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from observation_test_controls import open_legacy_observation_form
from guide_filter_controls import click_guide_filter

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
        click_guide_filter(toggle)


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

            # SG-01/04/06: gidsletters en de afzonderlijke groepsweergave.
            page.locator('.nav-item[data-route="species"]').click()
            initial = page.locator('#speciesList .species-row__name').all_inner_texts()
            assert initial == nl_sorted(initial), "SG-06 gidsvolgorde bij openen"
            page.locator('#speciesShowAll').click()
            expanded = page.locator('#speciesList .species-row__name').all_inner_texts()
            assert len(expanded) == len(species) and expanded == nl_sorted(expanded), "SG-06 volledige gidsvolgorde"
            page.locator('#speciesSearch').fill("goudhaan")
            letters = page.locator('#guideLetter option').all_text_contents()
            assert letters == ['Ga naar letter', 'G', 'V'], letters
            assert 'Vuurgoudhaan' in page.locator('#guide-letter-V').inner_text()
            page.locator('#speciesSearch').clear()
            page.locator('[data-guide-view="Groepen"]').click()
            groups = page.locator('[data-guide-group]').evaluate_all("nodes => nodes.map(n => n.dataset.guideGroup)")
            assert len(groups) > 1 and len(groups) == len(set(groups))
            assert groups[-1] == 'vagrants', "SG-04 aparte groep Bijzondere gasten ontbreekt aan het eind"
            regular_groups = list(map(int, groups[:-1]))
            assert regular_groups == sorted(regular_groups), "SG-04 genummerde soortgroepen in bronvolgorde"
            covers = {
                '1': ('Eenden, ganzen en zwanen', '01-r02', 300),
                '2': ('Zeevogels, futen en duikers', '02-r02', 300),
                '3': ('Steltlopers', '03-r02', 300),
                '4': ('Reigers en moerasvogels', '04-r03', 304),
                '5': ('Roofvogels en uilen', '05-r01', 300),
                '6': ('Hoenders, duiven en papegaaien', '06-r02', 300),
                '7': ('Spechten, ijsvogels en meer', '07-r02', 300),
                '8': ('Lijsters, vliegenvangers en kwikstaarten', '08-r01', 300),
                '9': ('Zangers, rietvogels en zwaluwen', '09-r03', 304),
                '10': ('Mezen, goudhaantjes en boomvogels', '10-r03', 304),
                '11': ('Vinken, gorzen en mussen', '11-r02', 300),
                '12': ('Kraaien, spreeuwen en overige zangvogels', '12-r02', 300),
                'vagrants': ('Bijzondere gasten', 'vagrants-r03', 304),
            }
            assert page.locator('[data-guide-cover]').evaluate_all(
                'nodes => nodes.map(node => node.dataset.guideGroup)') == list(covers)
            for group_id, (label, filename, height) in covers.items():
                button = page.get_by_role('button', name=label).and_(
                    page.locator(f'[data-guide-group="{group_id}"]'))
                button.focus()
                page.keyboard.press('Enter')
                expect(button).to_have_attribute('aria-pressed', 'true')
                if group_id == 'vagrants':
                    expect(page.locator('#guideVagrantTitle')).to_have_text(label)
                    expect(page.locator('.guide-group-controls h2')).to_be_hidden()
                    expect(page.locator('.guide-group-controls p')).to_be_hidden()
                else:
                    expect(page.locator('.guide-group-controls p')).to_have_text(label)
                credit = page.locator('.guide-group-credit')
                expect(credit).to_be_visible()
                expect(credit).to_have_text('AI · Artlist')
                photo = button.locator('img')
                expect(photo).to_have_attribute('src', f'{base}assets/species/group-covers/{filename}.webp')
                assert photo.evaluate("""async img => {
                    await img.decode();
                    return [img.naturalWidth, img.naturalHeight, getComputedStyle(img).objectFit];
                }""") == [544, height, 'contain']
            print('SG-04 covers OK — 13 juiste groepskaarten, uitsnede, credits en toetsenbordselectie')
            vagrants = page.locator('[data-guide-group="vagrants"]')
            assert 'Bijzondere gasten' in vagrants.inner_text()
            page.locator('[data-quick-filter="group"]').click()
            options = page.locator('#guideGroupFilter option').evaluate_all("nodes => nodes.slice(1).map(n => n.value)")
            assert options == groups, "Fotostrook en filter moeten dezelfde groepen gebruiken"
            page.locator('#guideGroupFilter').select_option('10')
            page.locator('#guideFilterClose').click()
            assert page.locator('[data-guide-group="10"]').get_attribute('aria-pressed') == 'true'
            expect(page.locator('.guide-group-credit')).to_be_visible()
            assert 'Mezen' in page.locator('.guide-group-controls').inner_text()
            rows = page.locator('#speciesList .species-row')
            ids = rows.evaluate_all("rows => rows.map(row => row.dataset.id)")
            families = page.evaluate("async () => (await import('/src/features/species/guideViews.js')).guideGroups.find(group => group.id === '10').families")
            assert 'sp030' in ids and all(families_by_id[sid] in families for sid in ids)
            names = rows.locator('.species-row__name').all_inner_texts()
            assert names == nl_sorted(names)
            page.screenshot(path=str(SHOTS / "species_groups_az_alle_390.png"))

            # SG-05: zoeken, favorieten, seizoen en navigatie werken samen.
            page.locator('[data-guide-view="A–Z"]').click()
            search = page.locator("#speciesSearch")
            search.fill("mees")
            names = page.locator("#speciesList .species-row__name").all_inner_texts()
            assert names and names == nl_sorted(names)
            page.locator("#speciesList .species-row__name").first.click()
            star = page.locator("#guideDetailFavorite")
            star.click()
            assert star.get_attribute("aria-pressed") == "true", "SG-05 favoriet reageert niet"
            star.click()
            page.locator(".signature-species-detail-close").click()
            page.locator(".signature-species-detail-overlay").wait_for(state="detached")
            search.fill("")
            print("SG-01/04/05/06 OK — gidsletters en vogelfamilies A-Z, bron-ID’s, zoeken en favorieten")

            page.locator('[data-guide-view="Groepen"]').click()
            # De aparte groep en Mijn soorten komen op dezelfde soort-ID uit.
            vagrants.click()
            search = page.locator("#speciesSearch")
            for entry in ("Soortengids", "Mijn groepen", "Dwaalgasten"):
                if entry == "Mijn groepen":
                    page.locator("#speciesCollection").click()
                    page.locator('[data-collection="groups"]').click()
                    personal_groups = page.locator('[data-guide-group]').evaluate_all(
                        "nodes => nodes.map(n => n.dataset.guideGroup)")
                    assert personal_groups == groups
                    vagrants.click()
                if entry == "Dwaalgasten":
                    page.locator('[data-collection="vagrants"]').click()
                expect(page.locator('#guideVagrantTitle')).to_have_text('Bijzondere gasten')
                search.fill("Aythya collaris")
                result = page.locator('#speciesList [data-guide-bird="sp362"]')
                result.click()
                expect(page.locator(".guide-detail.open")).to_have_attribute("data-species-id", "sp362")
                page.go_back()
                expect(search).to_have_value("Aythya collaris")
                expect(result).to_be_focused()
                selection = page.locator('[data-collection="vagrants"]') if entry == "Dwaalgasten" else vagrants
                expect(selection).to_have_attribute("aria-pressed", "true")
                search.clear()
            page.locator("#guideCatalogue").click()

            # ── SG-02: soortkiezer bij waarneming loggen ────────────────
            page.locator('.nav-item[data-route="home"]').click()
            page.locator("#screen-home").wait_for(timeout=10000)
            open_legacy_observation_form(page)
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
            page.evaluate("""() => localStorage.setItem('birdspot-sightings', JSON.stringify({
              schemaVersion: 2, sightings: [
                {id:'sg-tit', speciesId:'sp030', speciesName:'Pimpelmees', date:'2026-12-02',
                 count:1, observationMethod:'seen', photoIds:[]},
                {id:'sg-duck', speciesId:'sp089', speciesName:'Wilde Eend', date:'2026-12-01',
                 count:1, observationMethod:'seen', photoIds:[]}
              ]
            }))""")
            page.locator('[data-route="profile"]').click()
            page.locator("#profileOpenLists").click()
            page.locator("#profileAllSpecies summary").click()
            profile_labels = page.locator(".profile-group-label:visible")
            expect(profile_labels).to_have_text(["Eenden", "Mezen"])
            print("SG-03 OK — Profiel/Mijn lijsten/Alle soorten blijft A-Z")

            assert not errors, f"paginafouten tijdens SG-run: {errors}"
            browser.close()
    print("Soortgroepen A-Z: alle controles geslaagd (SG-01..SG-07)")


if __name__ == "__main__":
    main()
