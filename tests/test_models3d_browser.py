"""3D-bouwproef (TEST_ONLY): browserbewijs voor "Bekijk in 3D" (IJsvogel) en, als het paar in het manifest staat,
"Vergelijk in 3D" (Buizerd ↔ Ruigpootbuizerd). Lokale Chromium met software-WebGL (SwiftShader).

Controleert per breedte 320/360/390:
  - gewone gids (geen testmodus): geen 3D-knop; three.js en modellen worden niet opgevraagd;
  - testmodus (?3dtest=1): knop direct na Verenkleed; viewer laadt pas na de tik; één canvas;
  - man ↔ vrouw houdt hoek en zoom; chip Snavelbasis wijst het kenmerk aan of biedt het juiste aanzicht;
  - Escape sluit en zet de focus terug; geen horizontale overloop;
  - terugval zonder WebGL en bij laadfout (foto's + kenmerken);
  - paar: synchrone camera, onder/boven/voor, staart gespreid/gesloten, variantlabels met leeftijd en kleed.
Daarna met service worker: zonder "Bewaar offline" offline terugval; met "Bewaar offline" offline laden uit
aviandra-models-v1; gidsmedia- en app-caches bevatten nooit modellen of three.js.

Geen ornithologische, Samsung- of previewclaim.
"""
import json
import threading
import time

from playwright.sync_api import sync_playwright

from test_pilot_offline_new_sighting import Quiet, Server, boot
from test_plumage_compare_layout import open_species

ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
M = "document.querySelector('.m3d-overlay')"


def wait_state(p, states=('ready', 'fallback'), timeout=25):
    t0 = time.time()
    while time.time() - t0 < timeout:
        st = p.evaluate(f"{M}?.dataset.m3dState || null")
        if st in states:
            return st, time.time() - t0
        time.sleep(0.1)
    raise AssertionError(f'3D-status bleef {st}')


def cam(p):
    return p.evaluate(f"{M}.m3d.camera()")


def close_overlay(p, btn):
    p.keyboard.press('Escape')
    p.wait_for_function("!document.querySelector('.m3d-overlay')", timeout=5000)
    assert p.evaluate("document.activeElement?.matches('[data-model3d]')"), 'focus terug op de 3D-knop'


def no_overflow(p, where):
    assert not p.evaluate('document.documentElement.scrollWidth > innerWidth + 2'), f'{where}: pagina-overloop'
    assert p.evaluate("(() => { const s = document.querySelector('.m3d-sheet'); return !s || s.scrollWidth <= s.clientWidth + 2; })()"), f'{where}: overloop in viewer'


def check_single(p, width, requests):
    open_species(p, 'IJsvogel', 'sp075')
    btn = p.locator('[data-model3d="single"]')
    assert btn.count() == 1, f'{width}px: één 3D-knop'
    order = p.evaluate("""() => {
      const panel = document.querySelector('#sdPanel-herkenning');
      const heads = [...panel.querySelectorAll('h3.sd-h, .sd-3d')].map(e => e.classList.contains('sd-3d') ? '3D' : e.textContent.trim());
      return heads; }""")
    i3d = order.index('3D')
    assert i3d > 0 and order[i3d - 1] == 'Verenkleed', f'{width}px: knop niet direct na Verenkleed: {order}'
    assert not any('aviandra-three' in r or '/models3d/' in r for r in requests), 'viewer of model geladen vóór de tik'
    btn.scroll_into_view_if_needed()
    btn.click()
    st, dt = wait_state(p)
    assert st == 'ready', f'{width}px: viewer niet klaar ({st})'
    assert p.locator('.m3d-overlay canvas').count() == 1
    assert p.locator('[data-m3d-badge]').inner_text().startswith('Testmodel')
    no_overflow(p, f'{width}px viewer')
    # Hoek en zoom blijven bij wisselen man ↔ vrouw.
    p.evaluate(f"{M}.m3d.setView({{azimuth:-35, elevation:12, distanceFactor:0.8}})")
    before = cam(p)
    p.locator('[data-variant="female"]').click()
    p.wait_for_function(f"{M}.dataset.m3dVariant === 'female'")
    after = cam(p)
    assert all(abs(before[k] - after[k]) < 1e-6 for k in before), f'camera veranderde bij wisselen: {before} → {after}'
    # Chip: aanwijzer zichtbaar vanaf de zijkant; van boven/voren niet → knop "Toon het juiste aanzicht".
    p.locator('[data-chip="snavelbasis"]').click()
    assert 'oranjerode basis' in p.locator('[data-chip-panel]').inner_text()
    p.evaluate(f"{M}.m3d.setView({{azimuth:0, elevation:85, distanceFactor:1}}); {M}.m3d.render()")
    time.sleep(0.2)
    assert not p.evaluate(f"{M}.m3d.pointers()[0].visible"), 'aanwijzer zichtbaar terwijl het kenmerk wegdraait'
    goto = p.locator('[data-chip-view]')
    p.wait_for_function("!document.querySelector('[data-chip-view]').hidden", timeout=3000)
    goto.click()
    time.sleep(0.2)
    assert p.evaluate(f"{M}.m3d.pointers()[0].visible"), 'na "Toon het juiste aanzicht" is het kenmerk niet aangewezen'
    p.locator('[data-variant="male"]').click()
    p.wait_for_function(f"{M}.dataset.m3dVariant === 'male'")
    assert 'geheel donker' in p.locator('[data-chip-panel]').inner_text()
    # Toetsenbord: canvas focusbaar, pijl draait.
    p.locator('.m3d-canvas').focus()
    a0 = cam(p)['azimuth']
    p.keyboard.press('ArrowRight')
    assert abs(cam(p)['azimuth'] - a0) > 5, 'pijltoets draait niet'
    close_overlay(p, btn)
    return dt


def check_fallback(p, width, reason):
    open_species(p, 'IJsvogel', 'sp075')
    p.locator('[data-model3d="single"]').click()
    st, _ = wait_state(p)
    assert st == 'fallback', f'{width}px {reason}: geen terugval ({st})'
    fb = p.locator('[data-m3d-fallback]')
    assert fb.locator('img').count() >= 1, f'{reason}: geen gidsfoto in terugval'
    assert 'ondersnavel' in fb.inner_text().lower(), f'{reason}: kenmerktekst ontbreekt'
    no_overflow(p, f'{width}px terugval {reason}')
    p.keyboard.press('Escape')
    p.wait_for_function("!document.querySelector('.m3d-overlay')", timeout=5000)


def check_pair(p, width):
    open_species(p, 'Buizerd', 'sp005')
    btn = p.locator('[data-model3d="pair"][data-partner="sp253"]')
    assert btn.count() == 1, f'{width}px: knop Vergelijk in 3D in Lijkt op'
    assert btn.evaluate("b => !!b.closest('.sd-similar')"), 'paarknop staat in Lijkt op'
    btn.scroll_into_view_if_needed()
    btn.click()
    st, dt = wait_state(p)
    assert st == 'ready', f'{width}px paar: {st}'
    assert p.locator('.m3d-overlay canvas').count() == 1, 'één renderer voor twee vogels'
    labels = p.locator('.m3d-vplabel').all_inner_texts()
    assert labels == ['Buizerd · volwassen, middelkleed', 'Ruigpootbuizerd · volwassen vrouwtje'], labels
    p.locator('[data-view="under"]').click()
    c = cam(p)
    assert c['elevation'] < -85, f'onderaanzicht: {c}'
    p.locator('[data-view="top"]').click()
    assert cam(p)['elevation'] > 85
    p.locator('[data-view="front"]').click()
    p.locator('[data-variant="light"]').click()
    p.wait_for_function(f"{M}.dataset.m3dVariant === 'light'")
    labels = p.locator('.m3d-vplabel').all_inner_texts()
    assert labels == ['Buizerd · licht kleed, juveniel', 'Ruigpootbuizerd · juveniel'], labels
    p.locator('[data-tail="closed"]').click()
    assert p.evaluate(f"{M}.m3d.tail()") == 'closed'
    p.locator('[data-chip="staart"]').click()
    text = p.locator('[data-chip-panel]').inner_text()
    assert 'Beoordeel samen' in text and 'Onzeker is terecht' in text, text
    p.locator('[data-view="under"]').click()
    time.sleep(0.2)
    no_overflow(p, f'{width}px paar')
    p.locator('[data-chip="staart"]').click()  # chip uit
    check_artlist_pair(p, width)
    close_overlay(p, btn)
    return dt


def check_artlist_pair(p, width):
    """Artlist-paar: wisselen met behoud van camera, één staartstand, eigen ankers, geen aanwijzer voor kenmerken die
    Artlist niet natuurgetrouw maakte, draaien met slepen en zoomen met het wiel."""
    if not p.locator('[data-variant="artlist"]').count():
        return
    p.evaluate(f"{M}.m3d.setView({{azimuth:20, elevation:-70, distanceFactor:0.9}})")
    before = cam(p)
    p.locator('[data-variant="artlist"]').click()
    p.wait_for_function(f"{M}.dataset.m3dVariant === 'artlist'", timeout=30000)
    after = cam(p)
    assert all(abs(before[k] - after[k]) < 1e-6 for k in before), 'camera veranderde bij wisselen naar Artlist'
    labels = p.locator('.m3d-vplabel').all_inner_texts()
    assert labels == ['Buizerd · volwassen, middelkleed (Artlist) · AI-model', 'Ruigpootbuizerd · volwassen vrouwtje (Artlist) · AI-model'], labels
    assert p.locator('[data-tail-group]').is_hidden(), 'staartknoppen zichtbaar bij Artlist (één staartstand)'
    p.locator('[data-view="under"]').click()
    p.locator('[data-chip="polsvlek"]').click()
    time.sleep(0.2)
    p.evaluate(f"{M}.m3d.render()")
    ptr = {x['key']: x['visible'] for x in p.evaluate(f"{M}.m3d.pointers()")}
    assert ptr['a'] and not ptr['b'], f'polsvlek: Buizerd aangewezen, Artlist-Ruigpoot niet ({ptr})'
    assert p.locator('[data-unreliable]').count() == 1, 'melding dat het Artlist-model hier niet betrouwbaar is'
    p.locator('[data-chip="polsvlek"]').click()
    # draaien (slepen) en zoomen (wiel) op het canvas
    p.evaluate(f"{M}.m3d.setView({{azimuth:10, elevation:-60, distanceFactor:1}})")
    p.locator('.m3d-canvas').scroll_into_view_if_needed()
    box = p.locator('.m3d-canvas').bounding_box()
    c0 = cam(p)
    p.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
    p.mouse.down(); p.mouse.move(box['x'] + box['width'] / 2 + 80, box['y'] + box['height'] / 2 + 10, steps=6); p.mouse.up()
    c1 = cam(p)
    assert abs(c1['azimuth'] - c0['azimuth']) > 5, f'slepen draait niet ({c0} → {c1})'
    p.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
    p.mouse.wheel(0, -400)
    time.sleep(0.2)
    c2 = cam(p)
    assert c2['distance'] < c1['distance'] * 0.98, f'wiel zoomt niet ({c1} → {c2})'
    p.locator('[data-variant="artlist-light"]').click()
    p.wait_for_function(f"{M}.dataset.m3dVariant === 'artlist-light'", timeout=30000)
    assert p.locator('.m3d-vplabel').first.inner_text() == 'Buizerd · licht kleed, volwassen (Artlist, textuurvariant) · AI-model'
    no_overflow(p, f'{width}px Artlist-paar')
    # Ronde 2: twee staartstanden, kenmerken in het model, aanwijzer bij beide vogels (zichtbaar én gecontroleerd).
    p.locator('[data-variant="artlist2"]').click()
    p.wait_for_function(f"{M}.dataset.m3dVariant === 'artlist2'", timeout=30000)
    labels = p.locator('.m3d-vplabel').all_inner_texts()
    assert labels == ['Buizerd · volwassen, middelkleed (Artlist, ronde 2) · AI-model', 'Ruigpootbuizerd · volwassen vrouwtje (Artlist, ronde 2) · AI-model'], labels
    assert p.locator('[data-tail-group]').is_visible(), 'ronde 2: staartknoppen zichtbaar'
    p.locator('[data-tail="closed"]').click(); assert p.evaluate(f"{M}.m3d.tail()") == 'closed'
    p.locator('[data-tail="fanned"]').click()
    p.locator('[data-view="under"]').click()
    for chip in ('polsvlek', 'buik', 'staart'):
        p.locator(f'[data-chip="{chip}"]').click()
        p.evaluate(f"{M}.m3d.render()")
        ptr = {x['key']: x['visible'] for x in p.evaluate(f"{M}.m3d.pointers()")}
        assert ptr['a'] and ptr['b'], f'ronde 2 {chip}: aanwijzer bij beide vogels van onderen ({ptr})'
        assert p.locator('[data-unreliable]').count() == 0, f'ronde 2 {chip}: geen melding "niet betrouwbaar"'
        p.locator('[data-view="top"]').click(); p.evaluate(f"{M}.m3d.render()")
        ptr = {x['key']: x['visible'] for x in p.evaluate(f"{M}.m3d.pointers()")}
        assert not ptr['a'] and not ptr['b'], f'ronde 2 {chip}: geen aanwijzer als het kenmerk van boven niet zichtbaar is ({ptr})'
        p.locator('[data-view="under"]').click()
        p.locator(f'[data-chip="{chip}"]').click()
    if width == 390:
        occlusion_matrix(p, 'artlist2')
    p.locator('[data-variant="artlist2-light"]').click()
    p.wait_for_function(f"{M}.dataset.m3dVariant === 'artlist2-light'", timeout=30000)
    if width == 390:
        occlusion_matrix(p, 'artlist2-light')
    no_overflow(p, f'{width}px Artlist ronde 2')
    p.locator('[data-variant="adult"]').click()
    p.wait_for_function(f"{M}.dataset.m3dVariant === 'adult'")
    assert p.locator('[data-tail-group]').is_visible(), 'staartknoppen terug bij het procedurele paar'
    if width == 390:
        occlusion_matrix(p, 'adult', tail_behind_body=False)


ROUND_PAIRS = {'B': ['artlist', 'artlist-light'], 'C': ['artlist2', 'artlist2-light']}
OCC_VIEWS = {'onder': (0, -89), 'schuin': (35, -30), 'boven': (0, 89)}


def occlusion_matrix(p, variant, tail_behind_body=True):
    """Aanwijzer alleen als het kenmerk niet achter modelgeometrie ligt (raycast in de viewer). Per staartstand ×
    aanzicht (onder, schuin onder-voor, boven) × kenmerk: zichtbaar ⇒ niet bedekt; van boven nooit; van onderen altijd
    (bij beide vogels). Schuin van voren-onder ligt de staart van de Ruigpootbuizerd achter de romp: verborgen én bedekt."""
    chips = p.evaluate(f"[...{M}.querySelectorAll('[data-chip]')].map(b => b.dataset.chip)")
    seen = {}
    for tail in ('fanned', 'closed'):
        p.locator(f'[data-tail="{tail}"]').click()
        assert p.evaluate(f"{M}.m3d.tail()") == tail
        for view, (az, el) in OCC_VIEWS.items():
            for chip in chips:
                p.locator(f'[data-chip="{chip}"]').click()
                p.evaluate(f"{M}.m3d.setView({{azimuth:{az}, elevation:{el}, distanceFactor:1, exact:true}}); {M}.m3d.render()")
                for x in p.evaluate(f"{M}.m3d.pointers()"):
                    seen[(tail, view, chip, x['key'])] = x
                    where = f'{variant} {tail} {view} {chip} {x["key"]}'
                    assert not (x['visible'] and x['occluded']), f'{where}: aanwijzer zichtbaar terwijl het kenmerk bedekt is'
                    assert p.locator(f'[data-pointer="{x["key"]}"]').is_hidden() == (not x['visible']), f'{where}: DOM ≠ status'
                    if view == 'boven':
                        assert not x['visible'], f'{where}: aanwijzer van boven'
                    if view == 'onder':
                        assert x['visible'] and not x['occluded'], f'{where}: kenmerk van onderen niet aangewezen'
                p.locator(f'[data-chip="{chip}"]').click()
        if tail_behind_body:
            assert seen[(tail, 'schuin', 'staart', 'b')]['occluded'] and not seen[(tail, 'schuin', 'staart', 'b')]['visible'], \
                f'{variant} {tail}: staart Ruigpootbuizerd achter de romp (schuin) moet verborgen en bedekt zijn'
        assert seen[(tail, 'schuin', 'buik', 'a')]['visible'] and seen[(tail, 'schuin', 'buik', 'b')]['visible'], \
            f'{variant} {tail}: buik schuin van onderen zichtbaar bij beide vogels'
    assert p.evaluate(f"{M}.m3d.occludedAt('a', [0, 0, 0]) && {M}.m3d.occludedAt('b', [0, 0, 0])"), 'punt in de romp telt als bedekt'
    p.evaluate(f"{M}.m3d.setView({{azimuth:0, elevation:-89, distanceFactor:1, exact:true}}); {M}.m3d.render()")
    assert not p.evaluate(f"{M}.m3d.occludedAt('a', [0, -0.5, 0])"), 'punt tussen camera en model telt niet als bedekt'
    p.locator('[data-tail="fanned"]').click()
    return seen


def check_instrument(browser, base):
    """Meetinstrument: technisch doorlopen met vaste antwoorden. Geen meetresultaat; dat levert alleen een echte tester."""
    ctx = browser.new_context(viewport={'width': 360, 'height': 800}, reduced_motion='reduce', service_workers='block', accept_downloads=True)
    p = ctx.new_page()
    errs = []
    p.on('pageerror', lambda e: errs.append(str(e)))
    p.goto(base + 'assets/models3d/meetinstrument.html', wait_until='load')
    assert 'testmodus' in p.locator('#app').inner_text(), 'meetinstrument zonder testmodus zichtbaar'
    p.evaluate("localStorage.setItem('aviandra-3d-test', '1')")
    p.reload(wait_until='load')
    p.locator('#tester').fill('ci')
    p.locator('#go').click()
    n = 0
    opened_arms = set()
    while p.locator('.card[data-item]').count():
        card = p.locator('.card[data-item]')
        arm = card.get_attribute('data-arm')
        if arm in ('B', 'C') and arm not in opened_arms and card.get_attribute('data-item').startswith('bz-'):
            card.locator('#open3d').click()
            st, _ = wait_state(p)
            assert st == 'ready', f'3D in meetinstrument: {st}'
            want = 'artlist2' if arm == 'C' else 'artlist'
            assert p.evaluate(f"{M}.dataset.m3dVariant") == want, f'arm {arm} opent {want}'
            offered = p.evaluate(f"[...{M}.querySelectorAll('[data-variant]')].map(b => b.dataset.variant)")
            assert offered == ROUND_PAIRS[arm], f'arm {arm}: alleen {ROUND_PAIRS[arm]} aangeboden, niet {offered}'
            p.locator(f'[data-variant="{ROUND_PAIRS[arm][1]}"]').click()
            p.wait_for_function(f"{M}.dataset.m3dVariant === '{ROUND_PAIRS[arm][1]}'", timeout=30000)
            p.keyboard.press('Escape')
            p.wait_for_function("!document.querySelector('.m3d-overlay')", timeout=5000)
            opened_arms.add(arm)
        assert card.locator('img').evaluate('async i => { try { await i.decode(); } catch (e) {} return i.naturalWidth > 0; }'), 'opgavefoto laadt niet: ' + card.locator('img').get_attribute('src')
        card.locator('[data-a="Onzeker"]').click()
        card.locator('[data-c="3"]').click()
        card.locator('#next').click()
        n += 1
        assert n < 40
    with p.expect_download() as dl:
        p.locator('#exp').click()
    data = json.load(open(dl.value.path(), encoding='utf-8'))
    assert len(data['results']) == n and {r['arm'] for r in data['results']} == {'A', 'B', 'C'}
    assert {r['arm'] for r in data['results'] if r['task'] == 'ijsvogel'} <= {'A', 'B'}
    assert sum(r['used3D'] for r in data['results']) == 2
    assert all(not r['falseCertainty'] for r in data['results']), 'onzeker is nooit valse zekerheid'
    assert data['version'] == 4
    assert sum(row['n'] for row in data['summary']) == n
    # Roofvogels gescheiden van IJsvogel: eigen rijen per taak × arm, aantallen kloppen per taak.
    rows = {(r['task'], r['armCode']): r for r in data['summary']}
    assert set(rows) == {('ijsvogel', 'A'), ('ijsvogel', 'B'), ('buizerd', 'A'), ('buizerd', 'B'), ('buizerd', 'C')}, set(rows)
    for task in ('ijsvogel', 'buizerd'):
        assert sum(r['n'] for (t, _), r in rows.items() if t == task) == sum(1 for x in data['results'] if x['task'] == task), task
    assert p.locator('table[data-summary="ijsvogel"] tr[data-arm]').count() == 2 and p.locator('table[data-summary="buizerd"] tr[data-arm]').count() == 3
    # Bekeken model per opgave geregistreerd, en alleen uit de eigen ronde.
    for r in data['results']:
        assert r['viewedRecorded'] is True and isinstance(r['viewed'], list)
        if r['used3D'] and r['task'] == 'buizerd':
            pairs_seen = [v['pair'] for v in r['viewed']]
            assert pairs_seen == ROUND_PAIRS[r['arm']], f"{r['id']} arm {r['arm']}: bekeken {pairs_seen}"
            assert all(m['sha256'] and m['aiGenerated'] for v in r['viewed'] for m in v['models']), 'model-sha en AI-vermelding geregistreerd'
        if not r['used3D']:
            assert r['viewed'] == []
    assert rows[('buizerd', 'B')]['bekekenModellen'] == ROUND_PAIRS['B'] and rows[('buizerd', 'C')]['bekekenModellen'] == ROUND_PAIRS['C']
    # Nieuwe meting: de afgeronde gaat naar het archief, niets stil gewist.
    p.once('dialog', lambda d: d.accept())
    p.locator('#reset').click()
    p.wait_for_selector('#go')
    assert p.locator('[data-archive] [data-arch-exp]').count() == 1
    arch = json.loads(p.evaluate("localStorage.getItem('aviandra-3d-meting-archief')"))
    assert arch[0]['reason'] == 'afgerond' and json.loads(arch[0]['raw'])['tester'] == 'ci'
    assert not errs, errs
    ctx.close()
    return {'opgaven': n}


def check_instrument_old_sessions(browser, base):
    """Oude opgeslagen metingen: versie 3 wordt hervat; oudere of onleesbare metingen blijven staan, zijn exporteerbaar
    en gaan alleen op verzoek naar het archief (nooit stil gewist)."""
    url = base + 'assets/models3d/meetinstrument.html'
    for raw, reason in (('{"version":2,"tester":"oud","results":[{"id":"bz-b1","arm":"B","answer":"Buizerd"}]}', 'versie 2'),
                        ('{kapot', 'onleesbaar')):
        ctx = browser.new_context(viewport={'width': 360, 'height': 800}, service_workers='block', accept_downloads=True)
        p = ctx.new_page()
        p.goto(url, wait_until='load')
        p.evaluate("([k, v]) => { localStorage.setItem('aviandra-3d-test', '1'); localStorage.setItem('aviandra-3d-meting', v); }", ['x', raw])
        p.reload(wait_until='load')
        card = p.locator('[data-old-session]')
        assert card.is_visible() and reason in card.inner_text(), f'oude meting ({reason}) niet gemeld'
        assert p.evaluate("localStorage.getItem('aviandra-3d-meting')") == raw, 'oude meting stil gewijzigd'
        with p.expect_download() as dl:
            p.locator('#oldexp').click()
        assert open(dl.value.path(), encoding='utf-8').read() == raw, 'export ≠ opgeslagen meting'
        p.locator('#oldarch').click()
        p.wait_for_selector('#go')
        arch = json.loads(p.evaluate("localStorage.getItem('aviandra-3d-meting-archief')"))
        assert arch[-1]['raw'] == raw and arch[-1]['reason'] == reason
        assert p.evaluate("localStorage.getItem('aviandra-3d-meting')") is None
        with p.expect_download() as dl:
            p.locator('[data-arch-exp="0"]').click()
        assert open(dl.value.path(), encoding='utf-8').read() == raw, 'archiefexport ≠ origineel'
        ctx.close()
    # Versie 3: zelfde armen → hervatten bij de volgende opgave, eerdere antwoorden behouden.
    ctx = browser.new_context(viewport={'width': 360, 'height': 800}, service_workers='block')
    p = ctx.new_page()
    p.goto(url, wait_until='load')
    v3 = {'version': 3, 'tester': 'v3', 'device': 'x', 'started': '2026-11-30T10:00:00Z', 'order': ['bz-b1', 'ij-m1'], 'arms': {'bz-b1': 'B', 'ij-m1': 'A'},
          'results': [{'id': 'bz-b1', 'task': 'buizerd', 'arm': 'B', 'truth': 'Buizerd', 'answer': 'Buizerd', 'correct': True, 'confidence': 4, 'used3D': True, 'timeMs': 4000}]}
    p.evaluate("v => { localStorage.setItem('aviandra-3d-test', '1'); localStorage.setItem('aviandra-3d-meting', v); }", json.dumps(v3))
    p.reload(wait_until='load')
    card = p.locator('.card[data-item]')
    assert card.get_attribute('data-item') == 'ij-m1' and 'Opgave 2 van 2' in card.inner_text(), 'versie-3-meting niet hervat'
    card.locator('[data-a="Man"]').click(); card.locator('[data-c="4"]').click(); card.locator('#next').click()
    saved = json.loads(p.evaluate("localStorage.getItem('aviandra-3d-meting')"))
    assert saved['version'] == 4 and saved['migratedFrom'] == 3 and len(saved['results']) == 2
    assert saved['results'][0]['viewedRecorded'] is False and saved['results'][1]['viewedRecorded'] is True
    assert 'Hervat uit instrumentversie 3' in p.locator('#app').inner_text()
    # Resultaat zonder modelregistratie apart, niet in de vergelijking ronde 1 ↔ ronde 2.
    assert p.locator('table[data-summary="zonder-registratie"]').is_visible()
    assert p.locator('table[data-summary="buizerd"] tr[data-arm="B"] td').nth(1).inner_text() == '0', 'v3-resultaat telt niet mee in arm B'
    ctx.close()
    # Mediaan: 1 s en 9 s → 5 s (gemiddelde van de twee middelste).
    ctx = browser.new_context(viewport={'width': 360, 'height': 800}, service_workers='block')
    p = ctx.new_page()
    p.goto(url, wait_until='load')
    v4 = {'version': 4, 'tester': 'mediaan', 'device': 'x', 'started': '2026-12-01T10:00:00Z', 'order': ['bz-b1', 'bz-b3'], 'arms': {'bz-b1': 'A', 'bz-b3': 'A'},
          'results': [dict(id=i, task='buizerd', arm='A', truth='Buizerd', answer='Buizerd', correct=True, confidence=3, used3D=False, viewed=[], viewedRecorded=True, timeMs=t)
                      for i, t in (('bz-b1', 1000), ('bz-b3', 9000))]}
    p.evaluate("v => { localStorage.setItem('aviandra-3d-test', '1'); localStorage.setItem('aviandra-3d-meting', v); }", json.dumps(v4))
    p.reload(wait_until='load')
    cell = p.locator('table[data-summary="buizerd"] tr[data-arm="A"] td').nth(3)
    assert cell.inner_text() == '5', f'mediaan van 1 en 9 s moet 5 zijn, niet {cell.inner_text()}'
    ctx.close()
    # 3D-gebruik pas na een model in beeld: laadfout → geopend, maar niet gebruikt en geen model geregistreerd.
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, service_workers='block')
    p = ctx.new_page()
    p.route('**/*.glb', lambda route: route.abort())
    p.goto(url, wait_until='load')
    v4 = {'version': 4, 'tester': 'laadfout', 'device': 'x', 'started': '2026-12-01T10:00:00Z', 'order': ['bz-b1'], 'arms': {'bz-b1': 'C'}, 'results': []}
    p.evaluate("v => { localStorage.setItem('aviandra-3d-test', '1'); localStorage.setItem('aviandra-3d-meting', v); }", json.dumps(v4))
    p.reload(wait_until='load')
    card = p.locator('.card[data-item]')
    card.locator('#open3d').click()
    p.wait_for_function(f"{M} && ['fallback', 'error'].includes({M}.dataset.m3dState)", timeout=30000)
    p.keyboard.press('Escape')
    card.locator('[data-a="Buizerd"]').click(); card.locator('[data-c="3"]').click(); card.locator('#next').click()
    saved = json.loads(p.evaluate("localStorage.getItem('aviandra-3d-meting')"))['results'][0]
    assert saved['opened3D'] is True and saved['used3D'] is False and saved['viewed'] == [], saved
    ctx.close()
    return {'oude_sessies': ['versie 2', 'onleesbaar', 'versie 3 hervat']}


def main():
    errors = []
    results = {}
    with Server(('127.0.0.1', 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_address[1]}/'
        manifest = json.load(open('assets/models3d/manifest.json', encoding='utf-8'))
        has_pair = any(m['mode'] == 'pair' for m in manifest['models'])
        with sync_playwright() as pw:
            browser = pw.chromium.launch(args=ARGS)
            try:
                for width in (320, 360, 390):
                    ctx = browser.new_context(viewport={'width': width, 'height': 844}, reduced_motion='reduce', service_workers='block')
                    p = ctx.new_page()
                    requests = []
                    p.on('request', lambda r: requests.append(r.url))
                    p.on('pageerror', lambda err: errors.append(f'{width}px {err}'))
                    boot(p, base + '?3dtest=0')
                    open_species(p, 'IJsvogel', 'sp075')
                    assert p.locator('[data-model3d]').count() == 0, f'{width}px: 3D-knop zichtbaar zonder testmodus'
                    p.locator('.signature-species-detail-close').click()
                    if has_pair:
                        open_species(p, 'Buizerd', 'sp005')
                        assert p.locator('[data-model3d]').count() == 0, f'{width}px: paarknop zichtbaar zonder testmodus'
                        p.locator('.signature-species-detail-close').click()
                    assert not any('aviandra-three' in r or '/models3d/' in r for r in requests), 'gewone gids vroeg 3D-bestanden op'
                    boot(p, base + '?3dtest=1')
                    requests.clear()
                    results[f'{width}px_ijsvogel_load_s'] = round(check_single(p, width, requests), 2)
                    p.locator('.signature-species-detail-close').click()
                    if has_pair:
                        results[f'{width}px_paar_load_s'] = round(check_pair(p, width), 2)
                        p.locator('.signature-species-detail-close').click()
                    assert not errors, errors
                    print(f'MODELS3D-BROWSER {width}px PASS: verborgen zonder testmodus, IJsvogel man/vrouw met vaste camera, chip/aanzicht, toetsenbord, Artlist-paar wisselen/slepen/zoomen, ronde 2 staart en aanwijzers, aanwijzer-occlusie onder/schuin/boven × beide staartstanden'
                          + (', paar onder/boven/voor, staart, varianten' if has_pair else ''), flush=True)
                    ctx.close()
                # Terugval: geen WebGL.
                ctx = browser.new_context(viewport={'width': 360, 'height': 844}, reduced_motion='reduce', service_workers='block')
                ctx.add_init_script("""(() => { const g = HTMLCanvasElement.prototype.getContext;
                  HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; })()""")
                p = ctx.new_page()
                p.on('pageerror', lambda err: errors.append(f'nowebgl {err}'))
                boot(p, base + '?3dtest=1')
                check_fallback(p, 360, 'geen WebGL')
                ctx.close()
                # Terugval: laadfout van het model.
                ctx = browser.new_context(viewport={'width': 360, 'height': 844}, reduced_motion='reduce', service_workers='block')
                ctx.route('**/assets/models3d/*.glb', lambda route: route.fulfill(status=500, body='x'))
                p = ctx.new_page()
                boot(p, base + '?3dtest=1')
                check_fallback(p, 360, 'laadfout')
                ctx.close()
                if has_pair:
                    # Terugval bij laadfout van het Artlist-model tijdens wisselen.
                    ctx = browser.new_context(viewport={'width': 360, 'height': 780}, reduced_motion='reduce', service_workers='block', has_touch=True, is_mobile=True)
                    ctx.route('**/assets/models3d/*artlist*.glb', lambda route: route.fulfill(status=500, body='x'))
                    p = ctx.new_page()
                    boot(p, base + '?3dtest=1')
                    open_species(p, 'Buizerd', 'sp005')
                    p.locator('[data-model3d="pair"]').click()
                    assert wait_state(p)[0] == 'ready'
                    p.locator('[data-variant="artlist"]').click()
                    st, _ = wait_state(p, ('fallback',))
                    fb = p.locator('[data-m3d-fallback]')
                    assert fb.locator('img').count() >= 1 and 'kon niet laden' in fb.inner_text(), 'terugval op gidsfoto\'s bij Artlist-laadfout'
                    no_overflow(p, '360px Artlist-terugval')
                    p.keyboard.press('Escape')
                    ctx.close()
                    print('MODELS3D-BROWSER ARTLIST-TERUGVAL PASS: laadfout bij wisselen → gidsfoto\'s en kenmerken', flush=True)
                # Offline: zonder opt-in terugval; met "Bewaar offline" werkt het offline uit aviandra-models-v1.
                ctx = browser.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
                p = ctx.new_page()
                p.on('pageerror', lambda err: errors.append(f'offline {err}'))
                boot(p, base + '?3dtest=1')
                p.evaluate("navigator.serviceWorker.ready.then(() => true)")
                p.reload(wait_until='domcontentloaded')
                p.locator('#fab').wait_for(state='visible', timeout=30000)
                assert p.evaluate('!!navigator.serviceWorker.controller')
                open_species(p, 'IJsvogel', 'sp075')
                p.locator('[data-model3d="single"]').click()
                assert wait_state(p)[0] == 'ready'
                p.keyboard.press('Escape')
                caches = p.evaluate("""async () => { const out = {}; for (const n of await caches.keys()) out[n] = (await (await caches.open(n)).keys()).map(r => new URL(r.url).pathname); return out; }""")
                assert 'aviandra-models-v1' not in caches, 'opt-in cache bestaat zonder "Bewaar offline"'
                leaked = [u for n, urls in caches.items() for u in urls if '/models3d/' in u or 'vendor/three' in u]
                assert not leaked, f'3D-bestanden automatisch gecachet: {leaked}'
                p.locator('.signature-species-detail-close').click()
                ctx.set_offline(True)
                open_species(p, 'IJsvogel', 'sp075')
                p.locator('[data-model3d="single"]').click()
                assert wait_state(p)[0] == 'fallback', 'offline zonder opt-in: terugval verwacht'
                assert 'zonder netwerk' in p.locator('[data-m3d-fallback]').inner_text()
                p.keyboard.press('Escape')
                p.locator('.signature-species-detail-close').click()
                ctx.set_offline(False)
                open_species(p, 'IJsvogel', 'sp075')
                p.locator('[data-model3d="single"]').click()
                assert wait_state(p)[0] == 'ready'
                save = p.locator('[data-m3d-offline]')
                assert save.inner_text() == 'Bewaar offline'
                save.click()
                p.wait_for_function("document.querySelector('[data-m3d-offline]')?.dataset.state === 'saved'", timeout=20000)
                assert save.inner_text() == 'Wis offline 3D'
                p.keyboard.press('Escape')
                p.locator('.signature-species-detail-close').click()
                ctx.set_offline(True)
                p.reload(wait_until='domcontentloaded')
                p.locator('#fab').wait_for(state='visible', timeout=30000)
                open_species(p, 'IJsvogel', 'sp075')
                p.locator('[data-model3d="single"]').click()
                assert wait_state(p)[0] == 'ready', 'offline na "Bewaar offline": viewer laadt niet'
                p.locator('[data-variant="female"]').click()
                p.wait_for_function(f"{M}.dataset.m3dVariant === 'female'")
                caches = p.evaluate("""async () => { const out = {}; for (const n of await caches.keys()) out[n] = (await (await caches.open(n)).keys()).map(r => new URL(r.url).pathname); return out; }""")
                leaked = [u for n, urls in caches.items() if n != 'aviandra-models-v1' for u in urls if '/models3d/' in u or 'vendor/three' in u]
                assert not leaked, f'3D-bestanden in gids- of app-cache: {leaked}'
                assert any(u.endswith('sp075-adult-female.glb') for u in caches['aviandra-models-v1'])
                # Wissen verwijdert de modellen weer.
                p.locator('[data-m3d-offline]').click()
                p.wait_for_function("document.querySelector('[data-m3d-offline]')?.dataset.state === 'none'", timeout=10000)
                left = p.evaluate("caches.keys()")
                assert 'aviandra-models-v1' not in left, f'opt-in cache niet gewist: {left}'
                assert not errors, errors
                print('MODELS3D-BROWSER OFFLINE PASS: geen automatische cache, offline terugval zonder opt-in, offline laden na "Bewaar offline", wissen werkt', flush=True)
                ctx.close()
                if has_pair:
                    results['meetinstrument'] = check_instrument(browser, base)
                    print('MODELS3D-BROWSER MEETINSTRUMENT PASS: alleen in testmodus, alle opgaven, arm B alleen ronde 1 en arm C alleen ronde 2, bekeken model per opgave, samenvatting per taak × arm, archief bij nieuwe meting', flush=True)
                    results['meetinstrument_oud'] = check_instrument_old_sessions(browser, base)
                    print('MODELS3D-BROWSER MEETINSTRUMENT-OUD PASS: versie 2 en onleesbaar gemeld, exporteerbaar en archiveerbaar (niets stil gewist); versie 3 hervat en apart van de vergelijking; mediaan 1+9 s = 5 s; 3D-gebruik pas na model in beeld', flush=True)
                print('MODELS3D-BROWSER PASS ' + json.dumps(results), flush=True)
            finally:
                browser.close()
        server.shutdown()


if __name__ == '__main__':
    main()
