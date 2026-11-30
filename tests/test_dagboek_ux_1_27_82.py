"""Aviandra 1.27.82 · Dagboek-UX (punten 1-4), lokale Chromium.

  U1  Dagboek: waarnemingswijzen aantikbaar (aanraking en toetsenbord), zichtbaar actief filter met
      wisknop, opnieuw tikken wist, 'Wis extra filters' wist; tellingen blijven per wijze zichtbaar.
  U3a Overzichtstegels: Soorten → soortenlijst, Waarnemingen → resultaten, Locaties → Kaart,
      Met beeld of geluid → gefilterd Dagboek (wisbaar); terugnavigatie.
  U3b Compacte camera-/microfooniconen naast de methodebadge bij gekoppelde eigen foto/geluid.
  U2  Inzichten: elk kleurvlak van de maandgrafiek opent Dagboek met maand, jaar en wijze; de
      maandroute blijft; een maand-en-wijzekeuze (≥ 44 px) biedt dezelfde keuze met toetsenbord, ook voor kleine vlakken.
  U4  Soortkaart > Mijn waarnemingen: telling per wijze; elke telling > 0 opent Dagboek met soort én wijze.
  Leeg: geen waarnemingen → geen wijzepaneel, geen methodetegels, Inzichten-leegstaat.
  Offline: na service-workerinstallatie werkt het filteren zonder netwerk.
Breedtes 320/360/390 px zonder horizontale overloop. Geen Samsung- of previewclaim.
"""
import threading

from playwright.sync_api import expect, sync_playwright

from test_pilot_offline_new_sighting import Quiet, Server, boot

SEED = """async () => {
  const {getDB}=await import(new URL('src/data/db.js', document.baseURI).href);
  const db=await getDB();
  const blob=new Blob(['<svg xmlns="http://www.w3.org/2000/svg" width="10" height="8"/>'],{type:'image/svg+xml'});
  await new Promise((resolve,reject)=>{
    const tx=db.transaction('photos','readwrite');
    tx.objectStore('photos').put({id:'ux-photo-1',blob,type:'image/svg+xml',sightingId:'ux-a',speciesId:'sp001',filename:'ux.svg'});
    tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
  });
  localStorage.setItem('birdspot-sightings',JSON.stringify({schemaVersion:2,sightings:[
    {id:'ux-a',speciesId:'sp001',speciesName:'Stadsduif',date:'2026-01-15',time:'08:30',locationName:'Duinpad',habitat:'bos',count:2,
     photoIds:['ux-photo-1'],notes:'',observationMethod:'seen',identificationSource:'self',lat:52.1,lon:4.5},
    {id:'ux-b',speciesId:'sp002',speciesName:'Houtduif',date:'2026-01-16',time:'09:30',locationName:'Zuidplas',habitat:'water',count:1,
     photoIds:[],audioIds:['ux-audio-1'],notes:'',observationMethod:'heard',identificationSource:'self'},
    {id:'ux-c',speciesId:'sp001',speciesName:'Stadsduif',date:'2026-03-01',time:'10:30',locationName:'Duinpad',habitat:'bos',count:3,
     photoIds:[],notes:'',observationMethod:'both',identificationSource:'self'},
    {id:'ux-d',speciesId:'sp001',speciesName:'Stadsduif',date:'2026-03-02',time:'10:30',locationName:'Akker',habitat:'wei',count:1,
     photoIds:['ux-photo-1'],audioIds:['ux-audio-1'],notes:'',observationMethod:'seen',identificationSource:'self'},
  ]}));
  return true;
}"""


def contrast(page, text, surface):
    return page.evaluate(r'''([text, surface]) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', {willReadFrequently:true});
      const rgb = c => { cx.clearRect(0,0,1,1); cx.fillStyle = '#fff'; cx.fillRect(0,0,1,1); cx.fillStyle = c; cx.fillRect(0,0,1,1); return [...cx.getImageData(0,0,1,1).data].slice(0,3).map(x => x/255); };
      let bgNode = document.querySelector(surface), bg = getComputedStyle(bgNode).backgroundColor;
      while (bgNode && /rgba\(0, 0, 0, 0\)|transparent/.test(bg)) { bgNode = bgNode.parentElement; bg = getComputedStyle(bgNode).backgroundColor; }
      const L = v => v.map(x => x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);
      const a = L(rgb(getComputedStyle(document.querySelector(text)).color)), b = L(rgb(bg));
      return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    }''', [text, surface])

def no_overflow(p, label):
    assert not p.evaluate('document.documentElement.scrollWidth > innerWidth + 2'), f'{label}: horizontale overloop'


def entries(p):
    return p.locator('#journalTimeline [data-journal-id]').evaluate_all('els => els.map(e => e.dataset.journalId)')


def journal_checks(p, width):
    label = f'{width}px'
    # U3b iconen
    a = p.locator('#journalTimeline [data-journal-id="ux-a"]')
    d = p.locator('#journalTimeline [data-journal-id="ux-d"]')
    c = p.locator('#journalTimeline [data-journal-id="ux-c"]')
    b = p.locator('#journalTimeline [data-journal-id="ux-b"]')
    assert a.locator('[data-own-media="photo"] [data-icon="camera"]').count() == 1 and a.locator('[data-own-media="audio"]').count() == 0
    assert b.locator('[data-own-media="audio"] [data-icon="mic"]').count() == 1 and b.locator('[data-own-media="photo"]').count() == 0
    assert d.locator('[data-own-media]').count() == 2 and c.locator('[data-own-media]').count() == 0
    assert 'Met eigen foto' in a.inner_text() and 'Met eigen geluidsopname' in b.inner_text()
    badge_box = a.locator('.phase3-method-badge').bounding_box(); icon_box = a.locator('.phase3-media-icon').bounding_box()
    assert abs(badge_box['y'] - icon_box['y']) < 14 or icon_box['y'] > badge_box['y'], 'icoon naast de badge'
    # U1 wijzen aantikbaar (aanraking)
    seen = p.locator('[data-journal-method="seen"]')
    expect(seen).to_have_attribute('aria-pressed', 'false')
    assert seen.inner_text().split()[-1] == '2'
    seen.tap()  # aanraking
    expect(seen).to_have_attribute('aria-pressed', 'true')
    assert sorted(entries(p)) == ['ux-a', 'ux-d'], entries(p)
    chip = p.locator('#journalClearMethod')
    expect(chip).to_be_visible()
    expect(chip).to_have_attribute('aria-label', 'Filter Alleen gezien wissen')
    assert 'Alleen gezien' in p.locator('#journalSelectionLabel').inner_text()
    # tellingen per wijze blijven zichtbaar ondanks filter
    assert p.locator('[data-journal-method="heard"]').inner_text().split()[-1] == '1'
    no_overflow(p, label + ' wijzefilter')
    chip.click()
    expect(chip).to_be_hidden()
    assert len(entries(p)) == 4
    # toetsenbord: Enter op 'Gezien en gehoord', Space wist
    both = p.locator('[data-journal-method="both"]')
    both.focus(); p.keyboard.press('Enter')
    expect(both).to_have_attribute('aria-pressed', 'true')
    assert entries(p) == ['ux-c']
    expect(p.locator('[data-journal-method="both"]')).to_be_focused()
    p.keyboard.press('Space')
    expect(p.locator('[data-journal-method="both"]')).to_have_attribute('aria-pressed', 'false')
    # opnieuw kiezen + 'Wis extra filters'
    p.locator('[data-journal-method="heard"]').click()
    assert entries(p) == ['ux-b']
    p.locator('#journalClearSelection').click()
    assert len(entries(p)) == 4 and p.locator('#journalSelection').is_hidden()
    print(f'U1 OK {width}px — wijzen aantikbaar (klik, Enter, Space), actief filter zichtbaar en wisbaar, tellingen blijven', flush=True)
    print(f'U3b OK {width}px — camera bij eigen foto, microfoon bij eigen geluid, beide bij beide, geen bij geen', flush=True)
    # U3a tegels
    media = p.locator('[data-journal-tile="media"]')
    expect(media).to_have_attribute('aria-pressed', 'false')
    media.click()
    expect(p.locator('[data-journal-tile="media"]')).to_have_attribute('aria-pressed', 'true')
    assert sorted(entries(p)) == ['ux-a', 'ux-b', 'ux-d']
    assert 'Met beeld of geluid' in p.locator('#journalSelectionLabel').inner_text()
    expect(p.locator('#journalResultsTitle')).to_be_focused()
    p.locator('#journalClearSelection').click()
    assert len(entries(p)) == 4
    p.locator('[data-journal-tile="results"]').click()
    expect(p.locator('#journalResultsTitle')).to_be_focused()
    p.locator('[data-journal-tile="map"]').click()
    p.locator('#screen-map').wait_for(timeout=15000)
    p.go_back()
    p.locator('#screen-journal [data-journal-tile="map"]').wait_for(timeout=15000)
    p.locator('[data-journal-tile="species"]').click()
    expect(p.locator('#speciesYearScope')).to_contain_text('Mijn soortenlijst')
    p.go_back()
    p.locator('#screen-journal [data-journal-tile="species"]').wait_for(timeout=15000)
    no_overflow(p, label + ' tegels')
    print(f'U3a OK {width}px — tegels: Soorten → soortenlijst, Waarnemingen → resultaten, Locaties → Kaart, beeld/geluid → gefilterd Dagboek; terug werkt', flush=True)


def insights_checks(p, url, width):
    p.evaluate("import(new URL('src/app.js', document.baseURI).href).then(m => m.navigate('insights', {target:{year:2026}}))")
    p.locator('.phase3-chart-svg').wait_for(timeout=15000)
    seg = p.locator('.phase3-chart-segment[data-insights-action="segment-3-both"]')
    assert seg.count() == 1
    seg.click(force=True)
    p.locator('#screen-journal').wait_for(timeout=15000)
    p.locator('#journalTimeline [data-journal-id]').first.wait_for(timeout=15000)
    label = p.locator('#journalSelectionLabel').inner_text()
    assert '2026' in label and 'maart' in label and 'Gezien en gehoord' in label, label
    assert entries(p) == ['ux-c']
    expect(p.locator('[data-journal-method="both"]')).to_have_attribute('aria-pressed', 'true')
    p.go_back()
    p.locator('.phase3-chart-svg').wait_for(timeout=15000)
    # keuzelijst naast de grafiek: maand kiezen, wijze met toetsenbord openen (≥ 44 px)
    picker = p.locator('#insightsSegmentMonth')
    expect(picker).to_be_visible()
    assert picker.evaluate('s => [...s.options].map(o => o.value)') == ['1', '3'], 'alleen maanden met waarnemingen'
    picker.select_option('1')
    cell = p.locator('#insightsSegmentMethods [data-insights-action="segment-1-seen"]')
    expect(cell).to_be_visible()
    box = cell.bounding_box(); assert box['height'] >= 44 and box['width'] >= 44, box
    expect(cell).to_have_attribute('aria-label', 'jan · Alleen gezien: 1, open in Dagboek')
    assert p.locator('#insightsSegmentMethods [data-insights-action]').count() == 2, 'alleen wijzen met waarnemingen'
    small = [b for b in p.locator('.phase3-month-panel button, .phase3-month-panel select').evaluate_all(
        "els => els.filter(e => e.offsetParent).map(e => { const r = e.getBoundingClientRect(); return [r.width, r.height, e.textContent.trim().slice(0, 20)]; })")
        if b[0] < 44 or b[1] < 44]
    assert not small, f'{width}px tikdoelen < 44 px: {small}'
    cell.focus(); p.keyboard.press('Enter')
    p.locator('#journalTimeline [data-journal-id]').first.wait_for(timeout=15000)
    assert entries(p) == ['ux-a'] and 'januari' in p.locator('#journalSelectionLabel').inner_text()
    p.go_back()
    p.locator('.phase3-chart-svg').wait_for(timeout=15000)
    # hele-maandroute in de tabel blijft
    if not p.locator('.phase3-month-detail').evaluate('d => d.open'):
        p.locator('.phase3-month-detail summary').click()
    p.locator('[data-insights-action="month-3"]').click()
    p.locator('#journalTimeline [data-journal-id]').first.wait_for(timeout=15000)
    assert sorted(entries(p)) == ['ux-c', 'ux-d'] and p.locator('#journalClearMethod').is_hidden(), 'hele maand zonder wijze'
    p.go_back()
    p.locator('.phase3-chart-svg').wait_for(timeout=15000)
    no_overflow(p, f'{width}px inzichten')
    print(f'U2 OK {width}px — kleurvlak maart/Gezien en gehoord → Dagboek (maand, jaar, wijze); maand-en-wijzekeuze met Enter (≥ 44 px); maandroute behouden; terug', flush=True)


def species_checks(p, width):
    p.evaluate("import(new URL('src/app.js', document.baseURI).href).then(m => m.navigate('species', {target:{speciesId:'sp001', linkedDetail:true, detailTab:'mijn'}}))")
    p.locator('#sdMineStats .sd-tiles--methods').wait_for(timeout=15000)
    tiles = p.locator('#sdMineStats .sd-tiles--methods > *')
    texts = tiles.evaluate_all('els => els.map(e => [e.tagName, e.dataset.observationMethod, e.innerText.replace(/\\s+/g," ").trim()])')
    assert texts == [['BUTTON', 'seen', 'Alleen gezien 2'], ['DIV', 'heard', 'Alleen gehoord 0'], ['BUTTON', 'both', 'Gezien en gehoord 1']], texts
    icons = tiles.evaluate_all('els => els.map(e => e.querySelector("[data-icon]").dataset.icon)')
    assert icons == ['eye', 'heard', 'both'], icons
    colors = tiles.evaluate_all("els => els.map(e => getComputedStyle(e).getPropertyValue('--observation-color').trim().toLowerCase())")
    expected = p.evaluate("""() => ['seen','heard','both'].map(k => getComputedStyle(document.documentElement).getPropertyValue('--method-'+k).trim().toLowerCase())""")
    assert colors == expected, (colors, expected)
    no_overflow(p, f'{width}px soortkaart')
    btn = p.locator('#sdMineStats [data-mine-method="both"]')
    btn.focus(); p.keyboard.press('Enter')
    p.locator('#screen-journal #journalTimeline [data-journal-id]').first.wait_for(timeout=15000)
    assert entries(p) == ['ux-c']
    label = p.locator('#journalSelectionLabel').inner_text()
    assert 'Stadsduif' in label and 'Gezien en gehoord' in label, label
    p.go_back()
    p.locator('#sdMineStats .sd-tiles--methods').wait_for(timeout=15000)
    p.locator('#sdMineStats [data-mine-method="seen"]').click()
    p.locator('#screen-journal #journalTimeline [data-journal-id]').first.wait_for(timeout=15000)
    assert sorted(entries(p)) == ['ux-a', 'ux-d']
    print(f'U4 OK {width}px — soortkaart: blauw oog 2, geel oor 0 (geen link), oranje oog+oor 1; Enter en klik openen Dagboek met soort én wijze; terug', flush=True)


def contrast_checks(browser, url):
    for theme in ('light', 'dark'):
        ctx = browser.new_context(viewport={'width': 390, 'height': 844}, service_workers='block', color_scheme=theme)
        p = ctx.new_page(); boot(p, url); p.evaluate(SEED)
        nav = lambda r, t: p.evaluate(f"import(new URL('src/app.js', document.baseURI).href).then(m => m.navigate('{r}', {{target:{t}}}))")
        nav('insights', '{year:2026}'); p.locator('.phase3-chart-svg').wait_for()
        values = []
        for m, k in (('1', 'seen'), ('1', 'heard'), ('3', 'both')):
            p.locator('#insightsSegmentMonth').select_option(m)
            sel = f'#insightsSegmentMethods [data-insights-action="segment-{m}-{k}"]'
            values.append(contrast(p, sel + ' span:nth-child(2)', sel))
        nav('journal', '{}'); p.locator('#journalTimeline [data-journal-id]').first.wait_for(); p.locator('[data-journal-method="seen"]').click()
        values += [contrast(p, '[data-journal-method="seen"] span:nth-child(2)', '[data-journal-method="seen"]'),
                   contrast(p, '#journalClearMethod span:nth-child(2)', '.phase3-journal-selection'),
                   contrast(p, '.phase3-media-icon .ui-icon', '.phase3-journal-entry')]
        nav('species', "{speciesId:'sp001',linkedDetail:true,detailTab:'mijn'}"); p.locator('#sdMineStats .sd-tiles--methods').wait_for()
        values += [contrast(p, f'#sdMineStats [data-observation-method="{k}"] .sd-tile__label', f'#sdMineStats [data-observation-method="{k}"]') for k in ('seen', 'heard', 'both')]
        assert min(values) >= 4.5, (theme, [round(v, 2) for v in values])
        print(f'CONTRAST OK {theme} — maand-en-wijzeknoppen, wijzeknop, filterchip, media-icoon, soortkaarttegels ≥ 4,5 (min {min(values):.2f})', flush=True)
        ctx.close()


def main():
    errors = []
    with Server(('127.0.0.1', 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_address[1]}/'
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            try:
                # Lege data
                ctx = browser.new_context(viewport={'width': 320, 'height': 844}, reduced_motion='reduce', service_workers='block', has_touch=True)
                p = ctx.new_page(); p.on('pageerror', lambda e: errors.append(f'leeg {e}'))
                boot(p, url)
                p.evaluate("import(new URL('src/app.js', document.baseURI).href).then(m => m.navigate('journal', {target:{}}))")
                p.locator('#journalTimeline .signature-empty h3').wait_for(timeout=15000)
                assert p.locator('#journalMethods').is_hidden() and p.locator('#journalClearMethod').is_hidden()
                assert p.locator('[data-journal-tile]').count() == 4
                p.locator('[data-journal-tile="media"]').click()
                assert 'Geen waarnemingen gevonden' in p.locator('#journalTimeline').inner_text()
                p.locator('#journalClearSelection').click()
                p.evaluate("import(new URL('src/app.js', document.baseURI).href).then(m => m.navigate('insights', {target:{}}))")
                p.locator('.phase3-insights-empty').wait_for(timeout=15000)
                assert p.locator('.phase3-chart-segment').count() == 0
                p.evaluate("import(new URL('src/app.js', document.baseURI).href).then(m => m.navigate('species', {target:{speciesId:'sp001', linkedDetail:true, detailTab:'mijn'}}))")
                p.locator('#speciesDetailSightings .signature-species-empty-photo').wait_for(timeout=15000)
                assert p.locator('#sdMineStats [data-mine-method]').count() == 0
                no_overflow(p, 'leeg 320px')
                assert not errors, errors
                print('LEEG OK 320px — geen wijzepaneel, tegels veilig, Inzichten-leegstaat zonder vlakken, soortkaart zonder methodetegels', flush=True)
                ctx.close()

                for width in (320, 360, 390):
                    ctx = browser.new_context(viewport={'width': width, 'height': 844}, reduced_motion='reduce', service_workers='block', has_touch=True)
                    p = ctx.new_page(); p.on('pageerror', lambda e: errors.append(f'{width}px {e}'))
                    boot(p, url)
                    p.evaluate(SEED)
                    p.evaluate("import(new URL('src/app.js', document.baseURI).href).then(m => m.navigate('journal', {target:{}}))")
                    p.locator('#journalTimeline [data-journal-id]').first.wait_for(timeout=15000)
                    journal_checks(p, width)
                    insights_checks(p, url, width)
                    species_checks(p, width)
                    assert not errors, errors
                    ctx.close()

                # Offline
                ctx = browser.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
                p = ctx.new_page(); p.on('pageerror', lambda e: errors.append(f'offline {e}'))
                boot(p, url)
                p.evaluate('navigator.serviceWorker.ready.then(() => true)')
                p.reload(wait_until='domcontentloaded'); p.locator('#fab').wait_for(state='visible', timeout=30000)
                assert p.evaluate('!!navigator.serviceWorker.controller')
                p.evaluate(SEED)
                ctx.set_offline(True)
                p.reload(wait_until='domcontentloaded'); p.locator('#fab').wait_for(state='visible', timeout=30000)
                p.evaluate("import(new URL('src/app.js', document.baseURI).href).then(m => m.navigate('journal', {target:{}}))")
                p.locator('#journalTimeline [data-journal-id]').first.wait_for(timeout=15000)
                p.locator('[data-journal-method="seen"]').click()
                assert sorted(entries(p)) == ['ux-a', 'ux-d']
                p.locator('#journalClearMethod').click()
                p.evaluate("import(new URL('src/app.js', document.baseURI).href).then(m => m.navigate('insights', {target:{year:2026}}))")
                p.locator('.phase3-chart-segment[data-insights-action="segment-1-heard"]').click(force=True)
                p.locator('#journalTimeline [data-journal-id]').first.wait_for(timeout=15000)
                assert entries(p) == ['ux-b']
                assert not errors, errors
                print('OFFLINE OK 390px — wijzefilter en grafiekvlak werken zonder netwerk', flush=True)
                ctx.close()
                contrast_checks(browser, url)
                print('DAGBOEK-UX-1.27.82 PASS', flush=True)
            finally:
                browser.close()
        server.shutdown()


if __name__ == '__main__':
    main()
