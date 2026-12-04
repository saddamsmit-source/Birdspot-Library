"""F3-REV2-R16b (Aviandra 1.27.81): Zwartkop jaarrond, Tjiftjaf-foto gearchiveerd, Fitis-roep verborgen.

  C1  Seizoen: Zwartkop verschijnt in de winterselectie; met 'Zonder jaarrondvogels' verdwijnt hij (nu jan-dec).
      Onder Wintergast badge 'Ook wintergast'; niet onder Standvogel.
  C2  Soortkaart Zwartkop (320/360/390 px): statustegel 'Zomergast · ook wintergast', 'Jaarrond in Nederland'
      en de zin dat overwintering schaars is.
  C3  Tjiftjaf (320/360/390 px): Flight design.jpg (sp056-flight) nergens op de kaart; geen Overige-sectie meer.
  C4  Fitis: alleen de zang als speler, geen roep; de zang laadt online en offline (service worker + mediacache);
      de verborgen roep staat niet in de offline cache.
Lokale Chromium; geen Samsung- of previewclaim.
"""
import threading

from playwright.sync_api import expect, sync_playwright
from guide_recognition_controls import gallery, row
from guide_filter_controls import click_guide_filter

from test_pilot_offline_new_sighting import Quiet, Server, boot
from test_plumage_compare_layout import open_species

TJF = '/assets/species/plumage/sp056-flight.webp'
SONG = '/assets/species/audio/sp057-song.mp3'
CALL = '/assets/species/audio/sp057-call.mp3'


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
    search.fill('zwartkop')
    p.locator('#speciesList .species-row[data-id="sp059"]').wait_for()
    click_guide_filter(p.locator('#seizoenFiltersToggle'))
    p.locator('.filter-chip--seizoen[data-season="winter"]').click()
    click_guide_filter(p.locator('#seizoenFiltersToggle'))
    p.wait_for_function("() => document.querySelector('#seasonHint').textContent.startsWith('Winter')", timeout=8000)
    assert 'sp059' in rows(p), 'C1 Zwartkop ontbreekt in de winterselectie'
    click_guide_filter(p.locator('#seizoenFiltersToggle'))
    p.locator('#seasonHideYearRound').click()
    click_guide_filter(p.locator('#seizoenFiltersToggle'))
    p.wait_for_function("() => document.querySelector('#seasonHint').textContent.includes('zonder jaarrondvogels')", timeout=8000)
    assert 'sp059' not in rows(p), 'C1 Zwartkop zichtbaar ondanks Zonder jaarrondvogels'
    click_guide_filter(p.locator('#seizoenFiltersToggle'))
    p.locator('#seasonHideYearRound').click()
    p.locator('.filter-chip--seizoen[data-season="winter"]').click()
    click_guide_filter(p.locator('#seizoenFiltersToggle'))
    set_status(p, 'standvogel')
    p.wait_for_timeout(300)
    assert 'sp059' not in rows(p), 'C1 Zwartkop onder Standvogel'
    set_status(p, 'wintergast')
    p.locator('#speciesList .species-row[data-id="sp059"]').wait_for()
    assert badge(p, 'sp059') == 'Ook wintergast', 'C1 badge Zwartkop onder Wintergast'
    set_status(p, 'alle')
    search.fill('')
    print('C1 OK — winter: Zwartkop zichtbaar; Zonder jaarrondvogels: verborgen; Wintergast-badge "Ook wintergast"; niet onder Standvogel', flush=True)


def open_section(panel, text):
    el = panel.get_by_text(text, exact=False).first
    for d in el.locator('xpath=ancestor::details[not(@open)]').all():
        d.locator('xpath=./summary').click()
    el.scroll_into_view_if_needed()
    expect(el).to_be_visible()


def card_checks(p, width):
    open_species(p, 'Zwartkop', 'sp059')
    p.locator('#sdTab-status').click()
    panel = p.locator('#sdPanel-status')
    tile = panel.locator('.sd-tile', has=p.locator('.sd-tile__label', has_text='Status'))
    expect(tile.locator('.sd-tile__value')).to_have_text('Zomergast')
    expect(tile.locator('small')).to_have_text('ook wintergast')
    assert 'Jaarrond in Nederland' in panel.inner_text(), f'C2 {width}px maandbalk'
    open_section(panel, 'Overwintering in Nederland is schaars en vooral te zien bij voederplaatsen in tuinen')
    close(p)
    open_species(p, 'Tjiftjaf', 'sp056')
    herk = p.locator('#sdPanel-herkenning')
    assert gallery(p,path=TJF).count() == 0 and TJF not in (herk.inner_html() or ''), f'C3 {width}px foto nog op kaart'
    assert row(p,"other").count() == 0, f'C3 {width}px Overige-sectie nog aanwezig'
    assert 'Fladderend tussen rietstengels' not in (herk.text_content() or ''), f'C3 {width}px bijschrift nog aanwezig'
    assert not p.evaluate('document.documentElement.scrollWidth > innerWidth + 2'), f'{width}px pagina-overloop'
    close(p)
    fitis_audio(p, f'{width}px online')
    print(f'C2/C3/C4 OK {width}px — Zwartkop statustegel en overwinteringszin; Tjiftjaf zonder Flight design; Fitis alleen zang, laadt', flush=True)


def close(p):
    p.locator('.signature-species-detail-close').click()
    p.locator('.signature-species-detail-overlay').wait_for(state='detached', timeout=12000)


def fitis_audio(p, label):
    open_species(p, 'Fitis', 'sp057')
    herk = p.locator('#sdPanel-herkenning')
    players = herk.locator('.sd-audio audio')
    expect(players).to_have_count(1)
    src = players.first.evaluate('a => a.currentSrc || a.src || (a.querySelector("source") || {}).src || ""')
    assert src.endswith(SONG), f'C4 {label}: speler is {src}'
    assert CALL not in (herk.inner_html() or ''), f'C4 {label}: roep nog op de kaart'
    assert 'Roep' not in herk.locator('.sd-audio').inner_text(), f'C4 {label}: roeplabel zichtbaar'
    size = p.evaluate("u => fetch(u).then(r => r.ok ? r.arrayBuffer().then(b => b.byteLength) : -r.status)", SONG)
    assert size > 1000, f'C4 {label}: zang niet geladen ({size})'
    dur = players.first.evaluate("""a => new Promise(res => { const t = setTimeout(() => res(-1), 8000);
        a.addEventListener('loadedmetadata', () => { clearTimeout(t); res(a.duration); }, { once: true });
        a.preload = 'metadata'; a.load(); })""")
    assert dur and dur > 0, f'C4 {label}: zang niet afspeelbaar (duur {dur})'
    close(p)
    return size, dur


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
                # C4 offline: service worker actief, mediacache gevuld, dan zonder netwerk herladen.
                ctx = browser.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
                p = ctx.new_page()
                p.on('pageerror', lambda err: errors.append(f'offline {err}'))
                boot(p, url)
                p.evaluate("navigator.serviceWorker.ready.then(() => true)")
                p.reload(wait_until='domcontentloaded')
                p.locator('#fab').wait_for(state='visible', timeout=30000)
                assert p.evaluate('!!navigator.serviceWorker.controller'), 'service worker beheert de pagina niet'
                p.wait_for_function(f"() => caches.keys().then(ks => Promise.all(ks.map(k => caches.open(k).then(c => c.match('{SONG}'))))).then(r => r.some(Boolean))", timeout=60000)
                in_cache = p.evaluate(f"() => caches.keys().then(ks => Promise.all(ks.map(k => caches.open(k).then(c => c.match('{CALL}'))))).then(r => r.some(Boolean))")
                assert not in_cache, 'C4 verborgen roep staat in de offline cache'
                ctx.set_offline(True)
                p.reload(wait_until='domcontentloaded')
                p.locator('#fab').wait_for(state='visible', timeout=30000)
                size, dur = fitis_audio(p, '390px offline')
                assert not errors, errors
                print(f'C4 OFFLINE OK 390px — Fitis-zang uit de cache ({size} bytes, {dur:.1f} s), roep niet in de cache', flush=True)
                ctx.close()
                print('F3-REV2-R16b-BROWSER PASS', flush=True)
            finally:
                browser.close()
        server.shutdown()


if __name__ == '__main__':
    main()
