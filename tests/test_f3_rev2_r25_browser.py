"""R25 (Kuifeend, Zilvermeeuw, Kleine Mantelmeeuw): echte soortkaarten op 320/360/390 px.
Fotoparen en tekstvergelijkingen in beide richtingen, technische audio-afspeelbaarheid
en de zichtbare melding dat de meeuwen geen opname hebben.
Chromium only; afspelen is geen onafhankelijke auditieve soortbepaling.
"""
import threading
from playwright.sync_api import expect, sync_playwright
from test_pilot_offline_new_sighting import Quiet, Server, boot
from test_plumage_compare_layout import open_species
from test_lookalike_r20_browser import text_only
import test_lookalike_r22_browser as prior
from test_lookalike_r22_browser import paired, close

SHOTS = prior.SHOTS.parent / 'f3_rev2_r25'
prior.SHOTS = SHOTS


def main():
    errors = []
    with Server(('127.0.0.1', 0), Quiet) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_address[1]}/'
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            try:
                for width in (320, 360, 390, 430):
                    ctx = browser.new_context(viewport={'width': width, 'height': 844}, reduced_motion='reduce', service_workers='block')
                    p = ctx.new_page(); p.on('pageerror', lambda e: errors.append(str(e))); boot(p, url)
                    for args in [('Kuifeend', 'sp092', 'sp132', 3), ('Tafeleend', 'sp132', 'sp092', 3),
                                 ('Zilvermeeuw', 'sp094', 'sp095', 2), ('Kleine Mantelmeeuw', 'sp095', 'sp094', 2)]:
                        paired(p, width, *args)
                    for name, sid, other, needles in [('Kuifeend', 'sp092', 'sp133', ['topper', 'niet doorslaggevend']), ('Topper', 'sp133', 'sp092', ['kuifeend', 'niet doorslaggevend']),
                                                      ('Kuifeend', 'sp092', 'sp136', ['brilduiker', 'halsband', 'zegt dus niets']), ('Brilduiker', 'sp136', 'sp092', ['kuifeend', 'halsband', 'zegt dus niets'])]:
                        text_only(p, name, sid, needles, [other] if other == 'sp133' or sid == 'sp133' else [])
                    for name, sid, needles in [('Zilvermeeuw', 'sp094', ['tertials', 'geelpootmeeuw']), ('Kleine Mantelmeeuw', 'sp095', ['tertials', 'ondervleugel', 'doorslaggevend'])]:
                        text_only(p, name, sid, needles, [])
                        open_species(p, name, sid)
                        assert p.locator('#sdPanel-herkenning .sd-cmp-tab', has_text='Eerste winter').count() == 0, sid + ': onvolledig eerste-winterpaar blijft verborgen'
                        close(p)
                    open_species(p, 'Kuifeend', 'sp092'); panel = p.locator('#sdPanel-herkenning')
                    assert p.locator('.signature-species-detail-sheet img[src*="sp092-hero-male"]').count() >= 1
                    srcs = p.evaluate("[...document.querySelectorAll('.signature-species-detail-sheet img')].map(i=>new URL(i.getAttribute('src')||i.getAttribute('data-src')||'x',location.href).pathname)")
                    assert srcs.count('/assets/species/plumage/sp092-hero-male.webp') <= 2, ('Lours alleen als hoofdfoto (kop + kopiebeeld, zoals bij elke soort)', srcs)
                    assert '/assets/species/sp092.webp' in srcs, ('Kasambe blijft als mannetjeskleed', srcs)
                    expect(panel.locator('.sd-audio-status')).to_contain_text('nog niet onafhankelijk bevestigd')
                    playback = panel.evaluate('''async el=>{const out=[];
                      for(const a of el.querySelectorAll('.sd-audio audio')){a.muted=true;a.load();
                        if(a.readyState<1) await new Promise((ok,no)=>{a.onloadedmetadata=ok;a.onerror=()=>no(Error('audio'));setTimeout(()=>no(Error('timeout')),8000);});
                        await a.play();await new Promise(ok=>setTimeout(ok,180));out.push({d:a.duration,adv:a.currentTime>0});a.pause();}
                      return out;}''')
                    assert len(playback) == 1 and playback[0]['d'] > 0 and playback[0]['adv'], playback
                    if width == 390:
                        SHOTS.mkdir(parents=True, exist_ok=True); p.screenshot(path=str(SHOTS / 'sp092_kaart.png'))
                    close(p)
                    for name, sid in [('Zilvermeeuw', 'sp094'), ('Kleine Mantelmeeuw', 'sp095')]:
                        open_species(p, name, sid); panel = p.locator('#sdPanel-herkenning')
                        assert panel.locator('.sd-audio audio').count() == 0, sid + ': geen opname geregistreerd'
                        if width == 390:
                            p.screenshot(path=str(SHOTS / f'{sid}_kaart.png'))
                        close(p)
                    assert not p.evaluate('document.documentElement.scrollWidth>innerWidth+2')
                    assert not errors, errors
                    ctx.close()
                    print(f'R25-BROWSER {width}px PASS: vier fotorichtingen (10 panelen), zes tekstrichtingen (Topper, Brilduiker, eerste winter), Lours/Kasambe, één afspeelbeurt, meeuwen zonder opname.', flush=True)
            finally:
                browser.close()
        server.shutdown()
    print('R25-BROWSER PASS · fysiek toestel en onafhankelijke luistercontrole NOT TESTED.', flush=True)


if __name__ == '__main__':
    main()
