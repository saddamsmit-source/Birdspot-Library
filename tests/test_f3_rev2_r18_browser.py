"""F3-REV2-R18 (Vuurgoudhaan, Boomklever, Boomkruiper): vier fotoparen in beide richtingen (8 paneelweergaven:
LK-038, LK-041, LK-040, LK-029) op 320/360/390 px, plus offline heropening op 390 px.
LK-039 (juvenielen) bewust zonder fotopaneel. Alle drie: zang en roep met status "nog niet onafhankelijk bevestigd".

Structureel UI-/browserbewijs in lokale Chromium. Geen bronrechten-, ornithologische of Samsung-claim.
"""
import threading

from playwright.sync_api import expect, sync_playwright

from test_pilot_offline_new_sighting import Quiet, Server, boot
from test_plumage_compare_layout import open_review_species as open_species

# (naam, id, partner, verwachte panelen met deze partner)
CASES = [
    ('Vuurgoudhaan', 'sp064', 'sp063', 1),
    ('Boomklever', 'sp065', 'sp066', 1),
    ('Boomkruiper', 'sp066', 'sp065', 1),
    ('Goudhaantje', 'sp063', 'sp064', 1),
    ('Boomkruiper', 'sp066', 'sp067', 1),
    ('Taigaboomkruiper', 'sp067', 'sp066', 1),
    ('Boomkruiper', 'sp066', 'sp055', 1),
    ('Winterkoning', 'sp055', 'sp066', 1),
]
PHOTOS = """async el => {
  const imgs = [...el.querySelectorAll('.sd-cmp-who .sd-field-photo img')];
  for (const img of imgs) { img.loading = 'eager'; try { await img.decode(); } catch (e) {} }
  const photos = imgs.map(img => { const r = img.getBoundingClientRect();
    return {x: r.x, y: r.y, right: r.right, width: r.width, src: img.getAttribute('src'), ok: img.complete && img.naturalWidth > 0}; });
  return {photos, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth};
}"""


def panels(p, partner):
    for details in p.locator('details.sd-cmp-more').all():
        if details.locator(f'[data-compare-species="{partner}"]').count() and not details.get_attribute('open'):
            details.locator('xpath=./summary').click()
    return p.locator(f'#sdPanel-herkenning .sd-cmp-panel:has([data-compare-species="{partner}"])')


def show(p, target):
    if target.get_attribute('hidden') is not None:
        card = target.locator('xpath=ancestor::div[contains(@class,"sd-cmp-card")]').first
        index = target.evaluate("el => [...el.parentElement.children].filter(x => x.classList.contains('sd-cmp-panel')).indexOf(el)")
        card.locator('.sd-cmp-tab').nth(index).click()
    expect(target).to_be_visible()


def check_case(p, width, name, sid, partner, expected, zoom=True):
    open_species(p, name, sid)
    found = panels(p, partner)
    assert found.count() == expected, f'{width}px {name}→{partner}: {found.count()} panelen, verwacht {expected}'
    for i in range(expected):
        target = found.nth(i)
        show(p, target)
        m = target.evaluate(PHOTOS)
        assert len(m['photos']) == 2, (name, partner, i, m)
        a, b = m['photos']
        assert all(x['ok'] and ('/assets/species/' in x['src'] or '/assets/showcase/' in x['src']) for x in (a, b)), m
        assert abs(a['y'] - b['y']) <= 7 and b['x'] >= a['right'] - 1 and abs(a['width'] - b['width']) < 7, m
        assert m['scrollWidth'] <= m['clientWidth'] + 2, m
        assert target.locator('.sd-cmp-row').count() >= 1, f'{name}→{partner} paneel {i}: geen kenmerkregels'
    assert not p.evaluate('document.documentElement.scrollWidth > innerWidth + 2'), f'{width}px pagina-overloop'
    if zoom:
        first = found.nth(0)
        show(p, first)
        first.locator('.sd-cmp-who .sd-field-photo').first.click()
        viewer = p.get_by_role('dialog', name='Vogelfoto bekijken')
        expect(viewer).to_be_visible()
        p.keyboard.press('Escape')
        expect(viewer).to_have_count(0)
    p.locator('.signature-species-detail-close').click()
    p.locator('.signature-species-detail-overlay').wait_for(state='detached', timeout=12000)


def card_text(p, name, sid, needles, absent_panels=(), audio_status=None):
    open_species(p, name, sid)
    panel = p.locator('#sdPanel-herkenning')
    for summary in panel.locator('.guide-recognition-row > summary').all():
        summary.click()
    text = panel.inner_text().lower()
    for needle in needles:
        assert needle in text, f'{name}: tekst mist "{needle}"'
    for other in absent_panels:
        assert panel.locator(f'.sd-cmp-panel:has([data-compare-species="{other}"])').count() == 0, f'{name}: onvolledig paar {other} zichtbaar'
    players = panel.locator('.sd-audio audio').count()
    if audio_status is None:
        assert players == 0, f'{name}: onverwachte gidsopname'
    else:
        assert players >= 1, f'{name}: opnamen ontbreken'
        warning = p.locator('#guideAudioWarning')
        expect(warning).to_be_visible()
        expect(warning).to_contain_text(audio_status)
        panel.locator('.guide-recognition-voice > summary').click()
        expect(panel.locator('.sd-audio-status')).to_contain_text(audio_status)
        expect(panel.locator('.sd-audio-status')).to_be_visible()
    p.locator('.signature-species-detail-close').click()
    p.locator('.signature-species-detail-overlay').wait_for(state='detached', timeout=12000)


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
                    for case in CASES:
                        check_case(p, width, *case)
                    card_text(p, 'Vuurgoudhaan', 'sp064', ['wenkbrauw', 'oogstreep', 'goudhaantje'], audio_status='nog niet onafhankelijk bevestigd')
                    card_text(p, 'Boomklever', 'sp065', ['oogstreep', 'kop omlaag'], audio_status='nog niet onafhankelijk bevestigd')
                    card_text(p, 'Boomkruiper', 'sp066', ['taigaboomkruiper', 'snavel'], audio_status='nog niet onafhankelijk bevestigd')
                    assert not errors, errors
                    print(f'R18-BROWSER {width}px PASS: 8 paneelweergaven (4 paren, beide richtingen) gedecodeerd naast elkaar, zoom/terug, tekst, audiostatus', flush=True)
                    ctx.close()
                # Offline heropening op 390 px: eerst online openen (service worker + mediacache), dan offline herladen.
                ctx = browser.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
                p = ctx.new_page()
                p.on('pageerror', lambda err: errors.append(f'offline {err}'))
                boot(p, url)
                p.evaluate("navigator.serviceWorker.ready.then(() => true)")
                p.reload(wait_until='domcontentloaded')
                p.locator('#fab').wait_for(state='visible', timeout=30000)
                assert p.evaluate('!!navigator.serviceWorker.controller'), 'service worker beheert de pagina niet'
                for name, sid, partner, n in CASES[:3]:
                    check_case(p, 390, name, sid, partner, n, zoom=False)
                ctx.set_offline(True)
                p.reload(wait_until='domcontentloaded')
                p.locator('#fab').wait_for(state='visible', timeout=30000)
                for name, sid, partner, n in CASES[:3]:
                    check_case(p, 390, name, sid, partner, n, zoom=False)
                assert not errors, errors
                print('R18-BROWSER 390px OFFLINE PASS: Vuurgoudhaan, Boomklever en Boomkruiper heropend zonder netwerk, panelen gedecodeerd', flush=True)
                ctx.close()
                print('F3-REV2-R18-BROWSER PASS', flush=True)
            finally:
                browser.close()
        server.shutdown()


if __name__ == '__main__':
    main()
