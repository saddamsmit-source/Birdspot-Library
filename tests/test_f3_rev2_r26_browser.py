"""R26 (Stormmeeuw, Kokmeeuw, Scholekster): echte soortkaarten op 320/360/390/430 px.
Fotoparen in beide richtingen, tekstverwijzingen, geen audiospeler bij soorten zonder opname.
Chromium only; dit is geen onafhankelijke soort- of luistercontrole.
"""
import threading
from playwright.sync_api import sync_playwright
from test_pilot_offline_new_sighting import Quiet, Server, boot
from test_plumage_compare_layout import open_species
from test_lookalike_r20_browser import text_only
import test_lookalike_r22_browser as prior
from test_lookalike_r22_browser import paired, close

SHOTS = prior.SHOTS.parent / 'f3_rev2_r26'
prior.SHOTS = SHOTS
PAIRS = [('Stormmeeuw', 'sp096', 'sp094', 'Zilvermeeuw'), ('Zilvermeeuw', 'sp094', 'sp096', 'Stormmeeuw'),
         ('Kokmeeuw', 'sp097', 'sp225', 'Zwartkopmeeuw'), ('Zwartkopmeeuw', 'sp225', 'sp097', 'Kokmeeuw'),
         ('Scholekster', 'sp098', 'sp143', 'Kluut'), ('Kluut', 'sp143', 'sp098', 'Scholekster')]


def panel_count(p, name, sid, othername):
    open_species(p, name, sid)
    card = p.locator('#sdPanel-herkenning section.sd-similar .sd-cmp-card').filter(has=p.locator('.sd-cmp-who strong', has_text=othername))
    n = max(1, card.locator('.sd-cmp-tab').count()) if card.count() else 0
    close(p)
    return n


def main():
    errors, found = [], {}
    with Server(('127.0.0.1', 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_address[1]}/'
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            try:
                for width in (320, 360, 390, 430):
                    ctx = browser.new_context(viewport={'width': width, 'height': 844}, reduced_motion='reduce', service_workers='block')
                    p = ctx.new_page(); p.on('pageerror', lambda e: errors.append(str(e))); boot(p, url)
                    for name, sid, other, othername in PAIRS:
                        n = found.setdefault((sid, other), panel_count(p, name, sid, othername))
                        assert n >= 1, f'{sid} → {other}: geen fotopaneel'
                        paired(p, width, name, sid, other, n)
                    text_only(p, 'Stormmeeuw', 'sp096', ['donker oog', 'kokmeeuw'], [])
                    # Bevinding R26: het winterverschil Kokmeeuw/Stormmeeuw staat niet op de Kokmeeuw-kaart.
                    open_species(p, 'Kokmeeuw', 'sp097')
                    assert 'stormmeeuw' not in p.locator('#sdPanel-herkenning').inner_text().lower(), 'R26-bevinding gewijzigd: werk dossier bij'
                    close(p)
                    for name, sid in [('Stormmeeuw', 'sp096'), ('Kokmeeuw', 'sp097'), ('Scholekster', 'sp098')]:
                        open_species(p, name, sid)
                        assert p.locator('#sdPanel-herkenning .sd-audio audio').count() == 0, sid + ': geen geregistreerde opname'
                        if width == 390:
                            SHOTS.mkdir(parents=True, exist_ok=True); p.screenshot(path=str(SHOTS / f'{sid}_kaart.png'))
                        close(p)
                    assert not p.evaluate('document.documentElement.scrollWidth>innerWidth+2')
                    assert not errors, errors
                    ctx.close()
                    print(f'R26-BROWSER {width}px PASS: fotoparen {dict((f"{a}->{b}", n) for (a, b), n in found.items())}, Stormmeeuw-tekst, Kokmeeuw zonder Stormmeeuw-tekst (bevinding), geen audiospeler.', flush=True)
            finally:
                browser.close()
        server.shutdown()
    print('R26-BROWSER PASS · fysiek toestel en luistercontrole NOT TESTED.', flush=True)


if __name__ == '__main__':
    main()
