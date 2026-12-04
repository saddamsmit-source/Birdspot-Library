"""F3-REV2-R01b browser checks: Houtduif–Holenduif rest pair, hidden unequal flight pair, max. 3 quick cues."""

import threading

from playwright.sync_api import expect, sync_playwright
from guide_recognition_controls import gallery, select_photo

from test_lookalike_r20_browser import open_pair
from test_lookalike_r32_browser import check_credit, close_sheet
from test_pilot_offline_new_sighting import Quiet, Server, boot
from test_plumage_compare_layout import open_review_species as open_species

NAMES = {"sp002": "Houtduif", "sp003": "Holenduif", "sp004": "Turkse Tortel",
         "sp005": "Buizerd", "sp006": "Sperwer", "sp007": "Havik",
         "sp008": "Torenvalk", "sp009": "Slechtvalk", "sp016": "Grote Bonte Specht",
         "sp017": "Kleine Bonte Specht", "sp018": "Zwarte Specht", "sp019": "Groene Specht"}
HEROES = {
    "sp002": ("/assets/species/sp002.webp", "Stephan Sprinz", "CC BY 4.0"),
    "sp003": ("/assets/species/sp003.webp", "Chris Cant from Cumbria, UK", "CC BY 2.0"),
}
PRIMARY = {
    "sp002": ["Witte halsvlek, alleen bij volwassen vogels.", "Lichte iris bij volwassen vogels."],
    "sp003": ["Groen glanzende halsvlek.", "Donker oog."],
    "sp004": ["Donkerrode iris bij volwassenen, bruin bij juvenielen.", "Driedelig koeren, makkelijk na te fluiten."],
    # F3-REV2-R02 (eigenaarbesluit C 23-11-2026 16:56)
    "sp005": ["Brede kop die weinig uitsteekt; brede vleugels; vrij korte staart.", "Zweeft met de vleugels in een ondiepe V."],
    "sp006": ["Staart met recht afgesneden hoeken; bij de Havik is de staartpunt afgerond.", "Korte, rechthoekige vleugels en een kleine kop die weinig uitsteekt."],
    "sp007": ["Kop steekt in vlucht ver uit; zware borst.", "Afgeronde staartpunt."],
    # F3-REV2-R03 (eigenaarbesluit 23-11-2026 22:10): alleen Torenvalk, Slechtvalk, Grote Bonte Specht
    "sp008": ["Bidt veel: hangt stil in de lucht boven open terrein.", "Lange staart; in zit steekt die ver voorbij de vleugelpunten."],
    "sp009": ["Zware borst, spitse vleugels met brede basis, vrij korte staart.", "Volwassen licht van onderen en blauwgrijs van boven; jong bruin en gestreept."],
    "sp016": ["Grote witte schoudervlekken, in vlucht opvallend.", "Rode onderkant."],
    # F3-REV2-R04 (eigenaarbesluit 24-11-2026 12:16): alleen Kleine Bonte Specht, Zwarte Specht, Groene Specht
    "sp017": ["Geen rode onderstaartdekkers; een Grote Bonte Specht toont daar wel een duidelijke rode vlek.", "Volwassen mannetje met rode kruin; volwassen vrouwtje met lichte of zwarte kruin zonder rood."],
    "sp018": ["Vrijwel geheel zwart en duidelijk groter dan andere Europese spechten.", "Mannetje met rood over de kruin, vrouwtje alleen rood op de achterkruin; let op kijkhoek en zichtbaarheid."],
    "sp019": ["Olijfgroene rug en rode kruin.", "Bij volwassen vogels een zwart oogmasker. In de zwarte baardstreep van het mannetje zit rood."],
}
MORE = {"sp002": 2, "sp003": 2, "sp004": 2, "sp005": 3, "sp006": 3, "sp007": 2, "sp008": 2, "sp009": 1, "sp016": 1, "sp017": 2, "sp018": 2, "sp019": 2}


def check_quick(page, species_id):
    quick = page.locator(f'#sdPanel-herkenning .kb-quick[data-kb="{species_id}"]')
    expect(quick.locator("[data-kb-critical]")).to_have_count(1)
    primary = quick.locator(":scope > ul.kb-marks > li.kb-mark")
    expect(primary).to_have_count(2)  # kritisch kenmerk + 2 = max. 3 primaire punten
    for index, text in enumerate(PRIMARY[species_id]):
        expect(primary.nth(index)).to_contain_text(text)
    more = quick.locator("details[data-kb-more-marks]")
    expect(more).to_have_count(1)
    assert more.get_attribute("open") is None, "extra kenmerken staan standaard ingeklapt"
    summary = more.locator("summary")
    assert summary.bounding_box()["height"] >= 44
    summary.focus()
    page.keyboard.press("Enter")
    expect(more.locator("li.kb-mark")).to_have_count(MORE[species_id])
    expect(more.locator("li.kb-mark").first).to_be_visible()
    page.keyboard.press("Enter")


def check_geometry(panel, expected_paths, rows):
    pictures = panel.locator(".sd-cmp-who .sd-field-photo img")
    expect(pictures).to_have_count(2)
    measured = pictures.evaluate_all("""async imgs => {
      for (const img of imgs) { img.loading = 'eager'; await img.decode(); }
      return imgs.map(img => { const r = img.getBoundingClientRect();
        return {path: new URL(img.src).pathname, x: r.left, right: r.right, y: r.top, width: r.width, decoded: img.naturalWidth > 0}; });
    }""")
    assert [item["path"] for item in measured] == expected_paths, measured
    left, right = measured
    assert left["decoded"] and right["decoded"]
    assert right["x"] >= left["right"] - 1 and abs(left["y"] - right["y"]) <= 7, measured
    assert abs(left["width"] - right["width"]) < 7, measured
    assert panel.evaluate("el => el.scrollWidth <= el.clientWidth + 2")
    expect(panel.locator(".sd-cmp-row")).to_have_count(rows)


def check_rest_pair(page, own, other):
    pair = open_pair(page, other)
    assert pair.get_attribute("data-cmp-flight") is None
    check_geometry(pair, [HEROES[own][0], HEROES[other][0]], 3)  # hals, oog, gevouwen vleugel
    for index, side in enumerate((own, other)):
        check_credit(pair.locator(".photo-info-frame").nth(index), *HEROES[side][1:])
    expect(pair).to_contain_text("Gevouwen vleugel")
    card = pair.locator('xpath=ancestor::div[contains(@class,"sd-cmp-card")]').first
    expect(card.locator(".sd-cmp-panel[data-cmp-flight]")).to_have_count(0)
    expect(page.locator("#sdPanel-herkenning section.sd-similar")).not_to_contain_text("Nog geen")


def check_havik_r02c(page):
    """F3-REV2-R02c: algemene Havik-vluchtfoto uit de gids; mannetje blijft; terug en heropenen."""
    for attempt in range(2):  # openen en opnieuw openen
        open_species(page, NAMES["sp007"], "sp007")
        panel = page.locator("#sdPanel-herkenning")
        expect(gallery(panel,path="sp007-flight.webp")).to_have_count(0)
        expect(panel.locator('[data-guide-image$="/sp007-flight.webp"]')).to_have_count(0)
        own = gallery(panel,"flight",path="sp007-male-flight.webp").locator("img")
        expect(own).to_have_count(1)
        expect(gallery(panel,"flight","adult_f",path="sp007-adult_f.webp")).to_have_count(1)
        flights = panel.locator(".sd-cmp-panel[data-cmp-flight] img").evaluate_all(
            "imgs => imgs.map(i => new URL(i.src).pathname)")
        assert "/assets/species/plumage/sp007-male-flight.webp" in flights, flights
        assert "/assets/species/plumage/sp006-flight.webp" in flights and "/assets/species/plumage/sp008-flight.webp" in flights, flights
        credited = select_photo(gallery(panel,"flight",path="sp007-male-flight.webp")).locator("..")
        check_credit(credited, "Вячеслав Юсупов", "CC BY 4.0")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
        if attempt == 0:
            page.go_back()  # terugnavigatie sluit eerst het soortblad
            expect(page.locator(".signature-species-detail-overlay")).to_have_count(0)
        else:
            close_sheet(page)


def cmp_card(panel, partner):
    for d in range(panel.locator("details.sd-cmp-more").count()):
        panel.locator("details.sd-cmp-more").nth(d).evaluate("el => el.open = true")
    return panel.locator(".sd-cmp-card").filter(has=page_panel_partner(partner)).first


def page_panel_partner(partner):
    return _PAGE[0].locator(f'.sd-cmp-panel [data-compare-species="{partner}"], .sd-cmp-panel[data-compare-species="{partner}"]')


_PAGE = [None]


def walk_tabs_keyboard(card, expect_imgs):
    """F3-REV2-R03b: elk vergelijkingstabblad is met het toetsenbord te kiezen; elk paneel heeft 3 gelabelde rijen."""
    tabs = card.locator(".sd-cmp-tab")
    n = max(tabs.count(), 1)
    seen = []
    for i in range(n):
        if tabs.count():
            tabs.nth(i).focus()
            tabs.nth(i).press("Enter")
            expect(tabs.nth(i)).to_have_attribute("aria-selected", "true")
        visible = card.locator(".sd-cmp-panel:visible")
        expect(visible).to_have_count(1)
        expect(visible.locator(".sd-cmp-row b")).to_have_count(3)
        seen += visible.locator("img").evaluate_all(
            "imgs => imgs.map(i => new URL(i.currentSrc || i.src).pathname.split('/').pop().replace(/-\\d+w(?=\\.webp$)/, ''))")
    for img in expect_imgs:
        assert any(img.split('.')[0] in x for x in seen), (img, seen)


def check_r03b(page):
    """F3-REV2-R03b: nieuwe en uitgebreide vergelijkingen Grote Bonte Specht en Slechtvalk; terug en opnieuw openen."""
    _PAGE[0] = page
    for attempt in range(2):
        open_species(page, NAMES["sp016"], "sp016")
        panel = page.locator("#sdPanel-herkenning")
        walk_tabs_keyboard(cmp_card(panel, "sp020"), ["sp016-juv", "sp016-male", "sp020-male", "sp016-flight", "sp020-flight"])
        walk_tabs_keyboard(cmp_card(panel, "sp017"), ["sp016-hero-male", "sp017", "sp016", "sp017-female"])
        assert "Grote of middelste bonte specht?" not in panel.locator(".sd-cmp-who").all_inner_texts().__str__()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
        if attempt == 0:
            page.go_back()
            expect(page.locator(".signature-species-detail-overlay")).to_have_count(0)
        else:
            close_sheet(page)
    open_species(page, NAMES["sp009"], "sp009")
    panel = page.locator("#sdPanel-herkenning")
    walk_tabs_keyboard(cmp_card(panel, "sp007"), ["sp009-juv", "sp007-juv", "sp009", "sp007-male-flight"])
    walk_tabs_keyboard(cmp_card(panel, "sp008"), ["sp009-juv", "sp008-juv", "sp009-male-flight", "sp008-male-flight"])
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
    close_sheet(page)


def check_r04b(page):
    _PAGE[0] = page
    for own, other in (("sp017", "sp020"), ("sp020", "sp017"), ("sp018", "sp019"), ("sp019", "sp018")):
        name = "Middelste Bonte Specht" if own == "sp020" else NAMES[own]
        open_species(page, name, own)
        panel = page.locator("#sdPanel-herkenning")
        card = cmp_card(panel, other)

        def rows(expected):
            visible = card.locator(".sd-cmp-panel:visible")
            expect(visible).to_have_count(1)
            expect(visible.locator(".sd-cmp-row b")).to_have_text(expected)
            photos = visible.locator("img")
            expect(photos).to_have_count(2)
            assert photos.evaluate_all("""async images => {
                for (const image of images) {
                    image.loading = 'eager';
                    await image.decode();
                }
                return images.every(image => image.naturalWidth > 0);
            }""")
            assert visible.evaluate("el => el.scrollWidth <= el.clientWidth + 2")
            assert visible.evaluate("""panel => {
                const headings = [...panel.querySelectorAll('.sd-cmp-who')];
                return headings.length === 2 && [...panel.querySelectorAll('.sd-cmp-row')].every(row => {
                    const marks = [...row.querySelectorAll('.sd-cmp-mark')];
                    return marks.length === 2 && marks.every((mark, i) => {
                        const expected = headings[i].getBoundingClientRect();
                        const actual = mark.getBoundingClientRect();
                        const birdName = headings[i].querySelector('strong').textContent;
                        return Math.abs(expected.left - actual.left) < 1 && Math.abs(expected.right - actual.right) < 1
                            && mark.querySelector('.sr-only')?.textContent.trim() === birdName + ':';
                    });
                });
            }""")
            return visible

        if {own, other} == {"sp017", "sp020"}:
            visible = rows(["Rug en schouder", "Veren onder de staart", "Rood op de kop"])
            expected_roles = ["Mannetje", "Volwassen"] if own == "sp017" else ["Volwassen", "Mannetje"]
            expect(visible.locator(".sd-cmp-who small")).to_have_text(expected_roles)
        else:
            visible = rows(["Verenkleed", "Koptekening", "Roep"])
            text_columns = visible.locator(".sd-cmp-row").first.locator(".sd-cmp-mark")
            expected_colors = ["Zwarte Specht: Vrijwel geheel zwart", "Groene Specht: Olijfgroene bovenzijde en lichtere onderzijde"]
            expect(text_columns).to_have_text(expected_colors if own == "sp018" else expected_colors[::-1])
            flight = card.locator(".sd-cmp-tab").nth(1)
            flight.focus()
            page.keyboard.press("Enter")
            expect(flight).to_have_attribute("aria-selected", "true")
            expect(rows(["Rug en stuit", "Vluchtwijze"])).to_have_attribute("data-cmp-flight", "")
            if own == "sp019":
                expect(panel.locator("#guideFieldNotes .kb-caution")).to_contain_text("Jonge Groene Spechten zijn sterk gevlekt")
                expect(panel.locator(".sd-cmp-panel [data-compare-species=sp482]")).to_have_count(0)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
        close_sheet(page)


def smoke(page):
    for own, other in (("sp002", "sp003"), ("sp003", "sp002")):
        open_species(page, NAMES[own], own)
        check_quick(page, own)
        check_rest_pair(page, own, other)
        flights = page.locator("#sdPanel-herkenning .sd-cmp-panel[data-cmp-flight] img")
        paths = flights.evaluate_all("imgs => imgs.map(i => new URL(i.src).pathname)")
        assert not ("/assets/species/plumage/sp002-flight-wingband.webp" in paths and
                    "/assets/species/plumage/sp003-flight-open-sky.webp" in paths), paths
        assert "/assets/species/plumage/sp004-flight.webp" in paths, paths
        if own == "sp003":
            own_flight = gallery(page,"flight",additional=True).locator("img")
            expect(own_flight).to_have_count(1)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
        close_sheet(page)
    check_havik_r02c(page)
    check_r03b(page)
    check_r04b(page)
    for species_id in ("sp004", "sp005", "sp006", "sp007", "sp008", "sp009", "sp016", "sp017", "sp018", "sp019"):
        open_species(page, NAMES[species_id], species_id)
        check_quick(page, species_id)
        # De uitgebreide herkenning en kritische verschillen blijven beschikbaar (niets verwijderd).
        expect(page.locator("#sdPanel-herkenning section.sd-similar")).to_have_count(1)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
        close_sheet(page)


def wait_for_media(page):
    paths = [HEROES["sp002"][0], HEROES["sp003"][0], "/assets/species/plumage/sp004-flight.webp"]
    page.wait_for_function("() => !!navigator.serviceWorker.controller", timeout=90000)
    missing = page.evaluate("""async paths => {
        const cache = await caches.open('birdspot-media');
        const responses = await Promise.all(paths.map(path => cache.match(path)));
        return paths.filter((_, index) => !responses[index]?.ok);
    }""", paths)
    assert not missing, missing


def main():
    errors = []
    with Server(("127.0.0.1", 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_address[1]}/"
        with sync_playwright() as runner, runner.chromium.launch() as browser:
            for width in (320, 360, 390):
                with browser.new_context(viewport={"width": width, "height": 844},
                                         service_workers="block", reduced_motion="reduce") as context:
                    page = context.new_page()
                    page.on("pageerror", lambda error: errors.append(str(error)))
                    boot(page, url)
                    smoke(page)
                    print(f"F3-REV2 Chromium {width}px: R01b rest pair both directions, no unequal flight pair; max. 3 quick cues on 12 species; R02c Havik flight photo retired (open, back, reopen); R03b GBS/Slechtvalk by keyboard; R04b woodpecker pairs reciprocal")
            with browser.new_context(viewport={"width": 390, "height": 844},
                                     is_mobile=True, has_touch=True, reduced_motion="reduce") as context:
                page = context.new_page()
                boot(page, url)
                wait_for_media(page)
                page.close()
                page = context.new_page()
                context.set_offline(True)
                page.on("pageerror", lambda error: errors.append(str(error)))
                boot(page, url)
                assert page.evaluate("""async () => !!navigator.serviceWorker.controller &&
                    await fetch('/api/qa-offline-probe', {cache: 'no-store'}).then(() => false, () => true)
                """)
                smoke(page)
                print("F3-REV2 Chromium 390px offline: cached heroes and R04b comparison images; earlier guide regressions")
        server.shutdown()
    assert not errors, errors


if __name__ == "__main__":
    main()
