"""R23 (Purperreiger, Kwak, Grauwe Gans): echte soortkaarten op 320/360/390 px.
Fotoparen, tekstvergelijkingen in beide richtingen en technische audio-afspeelbaarheid.
Chromium only; afspelen is geen onafhankelijke auditieve soortbepaling.
"""
import threading
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright
from guide_recognition_controls import open_live_comparison
from test_pilot_offline_new_sighting import Quiet, Server, boot
from test_plumage_compare_layout import open_species
from test_lookalike_r20_browser import text_only
import test_lookalike_r22_browser as prior
from test_lookalike_r22_browser import paired, close

SHOTS = prior.SHOTS.parent / 'f3_rev2_r23'
prior.SHOTS = SHOTS


def main():
    errors = []
    counts = {}
    with Server(('127.0.0.1', 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_address[1]}/'
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            try:
                for width in (320, 360, 390):
                    ctx = browser.new_context(viewport={'width': width, 'height': 844}, reduced_motion='reduce', service_workers='block')
                    p = ctx.new_page(); p.on('pageerror', lambda e: errors.append(str(e))); boot(p, url)
                    for args in [('Kwak', 'sp085', 'sp084', 1), ('Purperreiger', 'sp084', 'sp085', 1)]:
                        paired(p, width, *args)
                    for name, sid, other, othername, needles in [
                        ('Purperreiger', 'sp084', 'sp243', 'Roerdomp', ['roerdomp']),
                        ('Roerdomp', 'sp243', 'sp084', 'Purperreiger', ['purperreiger']),
                        ('Grauwe Gans', 'sp086', 'sp121', 'Kolgans', ['kolgans']),
                        ('Kolgans', 'sp121', 'sp086', 'Grauwe Gans', ['grauwe gans']),
                        ('Kwak', 'sp085', 'sp243', 'Roerdomp', ['roerdomp']),
                        ('Roerdomp', 'sp243', 'sp085', 'Kwak', ['kwak']),
                        ('Grauwe Gans', 'sp086', 'sp123', 'Kleine Rietgans', ['kleine rietgans']),
                        ('Kleine Rietgans', 'sp123', 'sp086', 'Grauwe Gans', ['grauwe gans']),
                    ]:
                        text_only(p, name, sid, needles, [other])
                        open_species(p, name, sid)
                        compare = open_live_comparison(p,other)
                        expect(compare.locator('.guide-compare-cards h3').nth(1)).to_have_text(othername)
                        compare.get_by_role('button',name='Open soortkaart').click()
                        expect(p.locator('.signature-species-detail-sheet h2')).to_have_text(othername)
                        close(p)
                    for name, sid in [('Purperreiger', 'sp084'), ('Kwak', 'sp085'), ('Grauwe Gans', 'sp086')]:
                        open_species(p, name, sid); panel = p.locator('#sdPanel-herkenning')
                        if sid == 'sp084':
                            image = p.locator('#detailThumb-sp084 img').first
                            expect(image).to_be_visible()
                            assert urlparse(image.get_attribute('src')).path == '/assets/showcase/sp084-portrait-crop.webp'
                            assert image.evaluate('async img => { await img.decode(); return img.naturalWidth; }') == 1000
                        panel.locator('.guide-recognition-voice > summary').click()
                        expect(panel.locator('.sd-audio-status')).to_contain_text('nog niet onafhankelijk bevestigd')
                        playback = panel.evaluate('''async el=>{
                          const out=[];
                          for(const a of el.querySelectorAll('.sd-audio audio')){
                            a.muted=true;a.load();
                            if(a.readyState<1) await new Promise((ok,no)=>{a.onloadedmetadata=ok;a.onerror=()=>no(Error('audio metadata'));setTimeout(()=>no(Error('audio timeout')),8000);});
                            await a.play();await new Promise(ok=>setTimeout(ok,180));
                            out.push({duration:a.duration,advanced:a.currentTime>0,src:a.getAttribute('src')});a.pause();
                          }return out;
                        }''')
                        assert len(playback) == 2 and all(x['duration'] > 0 and x['advanced'] for x in playback), playback
                        counts[sid] = [x['src'] for x in playback]
                        if width == 390:
                            SHOTS.mkdir(parents=True, exist_ok=True)
                            p.screenshot(path=str(SHOTS / f'{sid}_kaart.png'))
                            panel.locator('.sd-audio-status').scroll_into_view_if_needed()
                            p.screenshot(path=str(SHOTS / f'{sid}_audio.png'))
                        close(p)
                    assert not p.evaluate('document.documentElement.scrollWidth>innerWidth+2')
                    assert not errors, errors
                    ctx.close()
                    print(f'R23-BROWSER {width}px PASS: nieuwe hoofdfoto, Kwak/Purperreiger fotopaar, acht tekstrichtingen, zes technische afspeelbeurten.', flush=True)
            finally:
                browser.close()
        server.shutdown()
    print('R23-BROWSER PASS', counts, '· fysiek toestel en onafhankelijke luistercontrole NOT TESTED.', flush=True)


if __name__ == '__main__':
    main()
