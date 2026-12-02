"""F3-REV2-R14b (Aviandra 1.27.80): Zwarte Roodstaart en Roodborsttapuit na eigenaarbesluit.

  B1  Seizoen: Zwarte Roodstaart verschijnt in de winterselectie; met 'Zonder jaarrondvogels' verdwijnt hij (nu jan-dec).
  B2  Status: Roodborsttapuit niet onder Standvogel; wel onder Zomergast en onder Wintergast met badge 'Ook wintergast';
      Zwarte Roodstaart onder Wintergast met badge 'Ook wintergast'.
  B3  Soortkaart (320/360/390 px): statustegel 'Zomergast · ook wintergast' en 'Jaarrond in Nederland' voor beide;
      Zwarte Roodstaart toont dat overwintering schaars is en vooral in zachte winters voorkomt.
  B4  Zwarte Roodstaart: foto met voer onder Overige herkenningsfoto's, niet meer onder Juveniel.
Lokale Chromium; geen Samsung- of previewclaim.
"""
import threading

from playwright.sync_api import expect, sync_playwright
from guide_filter_controls import click_guide_filter

from test_pilot_offline_new_sighting import Quiet, Server, boot
from test_plumage_compare_layout import open_species

JUV = '/assets/species/plumage/sp051-juv.webp'


def rows(p):
    if p.locator('#speciesShowAll').count():
        p.locator('#speciesShowAll').click()
    return set(p.eval_on_selector_all('#speciesList .species-row', 'els => els.map(e => e.dataset.id)'))


def badge(p, sid):
    return p.locator(f'#speciesList .species-row[data-id="{sid}"] .species-row__rarity').inner_text().strip()


def set_status(p, cat):
    click_guide_filter(p.locator('#speciesFiltersToggle'))
    p.locator(f'#speciesFilters .filter-chip[data-cat="{cat}"]').click()
    if p.locator('#speciesFilters').is_visible():
        click_guide_filter(p.locator('#speciesFiltersToggle'))


def list_checks(p):
    p.locator('.nav-item[data-route="species"]').click()
    search = p.locator('#speciesSearch')
    # B1 seizoen
    search.fill('roodstaart')
    p.locator('#speciesList .species-row[data-id="sp051"]').wait_for()
    click_guide_filter(p.locator('#seizoenFiltersToggle'))
    p.locator('.filter-chip--seizoen[data-season="winter"]').click()
    click_guide_filter(p.locator('#seizoenFiltersToggle'))
    p.wait_for_function("() => document.querySelector('#seasonHint').textContent.startsWith('Winter')", timeout=8000)
    assert 'sp051' in rows(p), 'B1 Zwarte Roodstaart ontbreekt in de winterselectie'
    click_guide_filter(p.locator('#seizoenFiltersToggle'))
    p.locator('#seasonHideYearRound').click()
    click_guide_filter(p.locator('#seizoenFiltersToggle'))
    p.wait_for_function("() => document.querySelector('#seasonHint').textContent.includes('zonder jaarrondvogels')", timeout=8000)
    assert 'sp051' not in rows(p), 'B1 Zwarte Roodstaart zichtbaar ondanks Zonder jaarrondvogels'
    search.fill('roodborsttapuit')
    p.wait_for_timeout(300)
    assert 'sp053' not in rows(p), 'B1 Roodborsttapuit (jan-dec) zichtbaar ondanks Zonder jaarrondvogels'
    click_guide_filter(p.locator('#seizoenFiltersToggle'))
    p.locator('#seasonHideYearRound').click()
    p.locator('.filter-chip--seizoen[data-season="winter"]').click()
    click_guide_filter(p.locator('#seizoenFiltersToggle'))
    print('B1 OK — winter: Zwarte Roodstaart zichtbaar; Zonder jaarrondvogels: Zwarte Roodstaart en Roodborsttapuit verborgen', flush=True)
    # B2 status en badges
    search.fill('roodborsttapuit')
    set_status(p, 'standvogel')
    p.wait_for_timeout(300)
    assert 'sp053' not in rows(p), 'B2 Roodborsttapuit nog onder Standvogel'
    set_status(p, 'zomergast')
    p.locator('#speciesList .species-row[data-id="sp053"]').wait_for()
    b_zomer = badge(p, 'sp053')
    assert b_zomer and 'Standvogel' not in b_zomer and 'Ook' not in b_zomer, b_zomer
    set_status(p, 'wintergast')
    p.locator('#speciesList .species-row[data-id="sp053"]').wait_for()
    assert badge(p, 'sp053') == 'Ook wintergast', 'B2 badge Roodborsttapuit onder Wintergast'
    search.fill('zwarte roodstaart')
    p.locator('#speciesList .species-row[data-id="sp051"]').wait_for()
    assert badge(p, 'sp051') == 'Ook wintergast', 'B2 badge Zwarte Roodstaart onder Wintergast'
    set_status(p, 'alle')
    b_all = badge(p, 'sp051')
    assert b_all and 'Standvogel' not in b_all, b_all
    set_status(p, 'alle')
    search.fill('')
    print(f'B2 OK — Roodborsttapuit niet onder Standvogel, wel onder Zomergast (badge {b_zomer!r}) en Wintergast (Ook wintergast); Zwarte Roodstaart onder Wintergast (Ook wintergast)', flush=True)


def card_checks(p, width):
    for name, sid in (('Roodborsttapuit', 'sp053'), ('Zwarte Roodstaart', 'sp051')):
        open_species(p, name, sid)
        p.locator('#sdTab-status').click()
        panel = p.locator('#sdPanel-status')
        expect(panel).to_be_visible()
        text = panel.inner_text()
        status_tile = panel.locator('.sd-tile', has=p.locator('.sd-tile__label', has_text='Status'))
        expect(status_tile.locator('.sd-tile__value')).to_have_text('Zomergast')
        expect(status_tile.locator('small')).to_have_text('ook wintergast')
        assert 'Jaarrond in Nederland' in text, f'B3 {width}px {name}: maandbalk'
        if sid == 'sp051':
            zin = panel.get_by_text('Overwintering in Nederland is schaars en komt vooral in zachte winters voor', exact=False).first
            for d in zin.locator('xpath=ancestor::details[not(@open)]').all():
                d.locator('xpath=./summary').click()
            zin.scroll_into_view_if_needed()
            expect(zin).to_be_visible()
            p.locator('#sdTab-herkenning').click()
            herk = p.locator('#sdPanel-herkenning')
            juv = herk.locator('[data-plumage="juv"]')
            expect(juv).to_have_count(1)
            assert juv.locator(f'img[src$="{JUV}"]').count() == 0, f'B4 {width}px: foto nog onder Juveniel'
            poses = herk.locator('section.sd-poses')
            card = poses.locator('.sd-compare-card', has=p.locator(f'img[src$="{JUV}"]'))
            expect(card).to_have_count(1)
            card.scroll_into_view_if_needed()
            expect(card.locator('strong')).to_have_text('Zwarte Roodstaart met voer')
            assert card.locator('img').evaluate('async i => { i.loading = "eager"; try { await i.decode(); } catch (e) {} return i.complete && i.naturalWidth > 0; }'), f'B4 {width}px: foto niet geladen'
            assert not p.evaluate('document.documentElement.scrollWidth > innerWidth + 2'), f'{width}px pagina-overloop'
        p.locator('.signature-species-detail-close').click()
        p.locator('.signature-species-detail-overlay').wait_for(state='detached', timeout=12000)
    print(f'B3/B4 OK {width}px — statustegels, jaarrond, overwinteringszin; foto met voer onder Overige, niet onder Juveniel', flush=True)


def main():
    errors = []
    with Server(('127.0.0.1', 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_address[1]}/'
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            try:
                for width in (320, 360, 390):
                    ctx = browser.new_context(viewport={'width': width, 'height': 844}, reduced_motion='reduce', service_workers='block')
                    p = ctx.new_page()
                    p.on('pageerror', lambda err: errors.append(f'{width}px {err}'))
                    boot(p, url)
                    if width == 390:
                        list_checks(p)
                    card_checks(p, width)
                    assert not errors, errors
                    ctx.close()
                print('F3-REV2-R14b-BROWSER PASS', flush=True)
            finally:
                browser.close()
        server.shutdown()


if __name__ == '__main__':
    main()
