#!/usr/bin/env python3
"""Bird ID browser evidence. Real MediaRecorder and WAV playback, controlled model results."""
import argparse
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import struct
import tempfile
import threading
import zipfile
import zlib

from playwright.sync_api import TimeoutError as PlaywrightTimeoutError, expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
SIZES = [(320, 568), (360, 780), (390, 844), (430, 932)]
FIXTURE = """
(() => {
  const nativeWorker = Worker;
  const nativeWrite = Storage.prototype.setItem;
  const getUserMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  window.__birdFixture = { mode: 'matches', failWrite: false, denyMic: false, streams: [] };
  navigator.mediaDevices.getUserMedia = async options => {
    if (__birdFixture.denyMic) throw new DOMException('Refused', 'NotAllowedError');
    const stream = await getUserMedia(options);
    __birdFixture.streams.push(stream);
    return stream;
  };
  window.Worker = class extends nativeWorker {
    constructor(url, options) {
      if (!String(url).endsWith('/soundRecognitionWorker.js')) {
        super(url, options);
        return;
      }
      const mode = __birdFixture.mode;
      const evidence = mode === 'unknown' || mode === 'possible' ? mode : 'quiet';
      const script = mode === 'unavailable' ? "postMessage({type:'unavailable'})" :
        "postMessage({type:'ready'}); onmessage=({data})=>{" +
        "const merel={id:'sp045',score:.86}, rood={id:'sp050',score:.91}, winter={id:'sp055',score:.84};" +
        "const results=" + (['zero','unknown','possible'].includes(mode) ? "[]" : mode === 'single' ? "[merel]"
          : mode === 'three' ? "data.second<3?[rood,merel,winter]:[rood,merel]" : "data.second<3?[merel]:[merel,rood]") +
        ";postMessage({type:'results',results,second:data.second,evidence:" + JSON.stringify(evidence) + "})}";
      const fixtureUrl = URL.createObjectURL(new Blob([script], {type:'text/javascript'}));
      super(fixtureUrl, options);
      setTimeout(() => URL.revokeObjectURL(fixtureUrl), 1000);
    }
  };
  Storage.prototype.setItem = function(key,value) {
    if (key === 'birdspot-sightings' && __birdFixture.failWrite) throw new DOMException('Disk full','QuotaExceededError');
    return nativeWrite.call(this,key,value);
  };
})();
"""
INVENTORY = """async () => {
  const {listBirdIdRecordings} = await import('/src/data/birdId.js');
  const {getSightings} = await import('/src/data/sightings.js');
  const sightings = await getSightings();
  return {recordings:await listBirdIdRecordings(),sightings};
}"""
NO_PIN = "rows => rows.every(row => row.lat == null && row.lon == null && row.placeId == null)"


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


@contextmanager
def serve(root):
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=root)) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            yield f'http://127.0.0.1:{server.server_port}/'
        finally:
            server.shutdown()


def screenshot(page, output, name):
    if output:
        page.evaluate("Promise.race([Promise.allSettled([...document.images].filter(img=>img.getClientRects().length).map(img=>img.decode())),new Promise(r=>setTimeout(r,1500))])")
        page.screenshot(path=output / f'{name}.png', animations='disabled')


def start_page(context, url):
    page = context.new_page()
    page.goto(url, wait_until='domcontentloaded')
    splash = page.locator('#birdspotSplash')
    if splash.is_visible():
        try:
            page.locator('#birdspotSplashSkip').click(timeout=1500)
        except PlaywrightTimeoutError:
            expect(splash).to_have_count(0, timeout=16000)
    expect(page.locator('#app')).not_to_have_attribute('data-starting', '', timeout=20000)
    return page


def open_capture(page):
    page.locator('#fab').click()
    expect(page.get_by_role('dialog', name='Toevoegen')).to_be_visible()
    page.locator('[data-quick-action="sound"]').click()
    expect(page.get_by_role('dialog', name='Bird ID')).to_be_visible()


def start_capture(page):
    open_capture(page)
    page.locator('#birdIdRecord').click()
    expect(page.locator('#birdIdRecord')).to_have_text('Stop opname')


def stop_and_open(page):
    # Fire two events in the same task and prove the same ID commits only once.
    page.locator('#birdIdRecord').evaluate('(button) => { button.click(); button.click(); }')
    expect(page.locator('#birdIdView')).to_be_visible(timeout=25000)
    page.locator('#birdIdView').click()
    expect(page.locator('.bird-id-summary')).to_be_visible()


def png(color):
    def chunk(name, data):
        return struct.pack('!I', len(data)) + name + data + struct.pack('!I', zlib.crc32(name + data))
    pixels = b''.join(b'\x00' + bytes(color) * 64 for _ in range(64))
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('!2I5B', 64, 64, 8, 2, 0, 0, 0)) + \
        chunk(b'tEXt', b'Test\x00private-metadata') + chunk(b'IDAT', zlib.compress(pixels)) + chunk(b'IEND', b'')


def file_payload(color, name='testfoto.png'):
    return {'name': name, 'mimeType': 'image/png', 'buffer': png(color)}


def make_context(browser, *, width=390, height=844, theme='dark', gps=True, workers='allow'):
    context = browser.new_context(viewport={'width': width, 'height': height}, color_scheme=theme,
        device_scale_factor=1, is_mobile=True, has_touch=True, reduced_motion='reduce',
        geolocation={'latitude': 51.9200, 'longitude': 4.4700, 'accuracy': 12} if gps else None,
        permissions=['microphone', 'geolocation'] if gps else ['microphone'],
        service_workers=workers, accept_downloads=True)
    context.add_init_script(FIXTURE)
    return context


def profile_photo(page, output):
    page.locator('#appAccountButton').click()
    expect(page.get_by_role('heading', name='Accountinstellingen')).to_be_visible()
    expect(page.locator('#profileUpdate')).to_be_visible()
    screenshot(page, output, 'na-07-account-standaard')
    page.locator('#profileAvatarFile').set_input_files(file_payload((190, 130, 45)))
    expect(page.locator('#profileAvatarStatus')).to_have_text('Profielfoto opgeslagen.')
    old = page.locator('.profile-photo__preview img').get_attribute('src')
    page.locator('#profileAvatarFile').set_input_files([])
    assert page.locator('.profile-photo__preview img').get_attribute('src') == old
    page.locator('#profileAvatarFile').set_input_files({'name': 'ongeldig.png', 'mimeType': 'image/png', 'buffer': b'invalid'})
    expect(page.locator('#profileAvatarStatus')).to_contain_text('huidige profielfoto blijft bewaard')
    assert page.locator('.profile-photo__preview img').get_attribute('src') == old
    page.locator('#profileAvatarFile').set_input_files(file_payload((25, 117, 149)))
    expect(page.locator('#profileAvatarStatus')).to_have_text('Profielfoto opgeslagen.')
    assert page.locator('.profile-photo__preview img').get_attribute('src') != old
    screenshot(page, output, 'na-08-account-afbeelding')
    page.locator('#appBack').click()
    expect(page.locator('#appAccountButton img')).to_be_visible()
    screenshot(page, output, 'na-09-persoonsknop-afbeelding')
    page.reload(wait_until='domcontentloaded')
    expect(page.locator('#appAccountButton img')).to_be_visible()
    return old


def main_flow(browser, url, output, download):
    context = make_context(browser)
    page = start_page(context, url)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    screenshot(page, output, 'na-01-home')
    page.locator('#fab').click()
    screenshot(page, output, 'na-02-toevoegen')
    page.locator('[data-quick-action="seen"]').click()
    expect(page.get_by_role('dialog', name='Nieuwe waarneming')).to_be_visible()
    page.locator('#addSheetCancel').click()
    expect(page.locator('#addSightingSheet')).to_have_count(0)
    start_capture(page)
    expect(page.locator('[data-species="sp045"]')).to_have_count(1, timeout=16000)
    page.wait_for_function("document.querySelectorAll('.bird-id-detections .is-heard').length === 2", timeout=14000)
    assert page.locator('.bird-id-detections li').evaluate_all('(rows) => rows.map(row => row.dataset.species)') == ['sp045', 'sp050']
    spectrum = page.locator('#birdIdSpectrogram')
    expect(spectrum).to_have_attribute('data-has-sound', 'true')
    expect(spectrum).to_have_attribute('data-source', 'live')
    assert spectrum.evaluate("""c => {
        const pixels = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
        return pixels.some((channel, index) => index % 4 === 0 && channel < 195);
    }""")
    expect(page.locator('#birdIdSignal')).to_have_text('Soort herkend')
    assert page.locator('#birdIdMarkers span').evaluate_all("m => m.map(e => Number(e.dataset.second))") == [1.5, 4.5]
    screenshot(page, output, 'na-03-live')
    page.locator('#birdIdRecord').evaluate('(button) => { button.click(); button.click(); }')
    expect(page.locator('#birdIdStatus')).to_contain_text('Detecties opgeslagen', timeout=25000)
    assert page.evaluate('__birdFixture.streams.every(s=>s.getTracks().every(t=>t.readyState==="ended"))')
    screenshot(page, output, 'na-04-opgeslagen')
    page.locator('#birdIdView').click()
    expect(page.locator('.bird-id-summary')).to_contain_text('2 soorten via Sound ID')
    one = page.evaluate(INVENTORY)
    assert len(one['recordings']) == 1 and len(one['sightings']) == 2 and page.evaluate(NO_PIN, one['sightings'])
    merel = next(s for s in one['sightings'] if s['speciesId'] == 'sp045')
    assert len(merel['birdId']['moments']) >= 2 and merel['count'] is None
    assert merel['birdnetVerification'] == 'suggested'
    print('BI-01 PASS · monochroom microfoonspectrum, herkenningsmarkeringen, gelijktijdige soorten en één opslag', flush=True)

    for offset in (.00070, .00195):
        context.set_geolocation({'latitude': 51.9200 + offset, 'longitude': 4.4700, 'accuracy': 12})
        start_capture(page)
        expect(page.locator('[data-species="sp045"]')).to_have_count(1, timeout=16000)
        stop_and_open(page)
    page.locator('#birdIdArea').select_option('')
    expect(page.locator('.bird-id-group')).to_have_count(2)
    expect(page.locator('.bird-id-group').first.locator('header')).to_contain_text('2 opnamen')
    assert page.evaluate(NO_PIN, page.evaluate(INVENTORY)['sightings'])
    screenshot(page, output, 'na-05-per-gebied')
    page.locator('[data-bird-id-species="sp045"]').first.click()
    expect(page.get_by_role('heading', name='Merel')).to_be_visible()
    expect(page.locator('.bird-id-detail figcaption')).to_contain_text('Gehoord · via Bird ID')
    screenshot(page, output, 'na-06-soort-en-opname')
    detail = page.locator('.bird-id-recording[open]')
    detail.locator('[data-play-full]').click()
    player = detail.locator('audio')
    expect(player).to_be_visible()
    page.wait_for_function("document.querySelector('.bird-id-recording[open] audio').currentTime > .1")
    detail.locator('[data-fragment-start]').first.click()
    page.wait_for_function("document.querySelector('.bird-id-recording[open] audio').currentTime > .1")
    page.locator('[data-add-sound-photo]:visible').click()
    page.locator('#birdIdPhotoPicker').set_input_files(file_payload((52, 103, 76)))
    expect(detail.locator('[data-photo-count]')).to_have_text('1 eigen foto')
    expect(detail.locator('[data-confirmed]')).to_have_text('Onbevestigd')
    pin = detail.locator('[data-add-sound-pin]')
    pin.click()
    page.locator('#pinCancel').click()
    assert page.evaluate(NO_PIN, page.evaluate(INVENTORY)['sightings'])
    pin.click()
    page.locator('#pinLat').fill('51.920640')
    page.locator('#pinLon').fill('4.470070')
    page.locator('#pinConfirm').click()
    expect(pin).to_contain_text('Pin wijzigen')
    pinned = [row for row in page.evaluate(INVENTORY)['sightings'] if row['lat'] is not None]
    assert len(pinned) == 1 and pinned[0]['photoIds'] and pinned[0]['birdnetVerification'] == 'suggested'
    detail.locator('[data-confirm-sound]').click()
    expect(detail.locator('[data-confirmed]')).to_have_text('Zelf bevestigd')
    page.locator('#appBack').click()
    expect(page.locator('#observationTab-sound')).to_have_attribute('aria-selected', 'true')
    expect(page.locator('#birdIdArea')).to_have_value('')
    expect(page.locator('.bird-id-summary')).to_contain_text('1 zelf bevestigd')
    page.locator('#app-nav [data-route="map"]').click()
    expect(page.locator('#mapStatusSelect option[value="all"]')).to_have_text('Alle waarnemingen (1)')
    expect(page.locator('.bird-pin')).to_have_count(1)
    print('BI-02 PASS · groepen 2+1, audio en fragment, één gekozen foto en pin, annuleren, bevestiging en terug', flush=True)

    page.locator('#app-nav [data-route="home"]').click()
    profile_photo(page, output)
    page.locator('#appAccountButton').click()
    with page.expect_download() as downloaded:
        page.locator('#btnExport').click()
    downloaded.value.save_as(download)
    with zipfile.ZipFile(download) as archive:
        assert archive.testzip() is None
        data = json.loads(archive.read('gegevens.json'))
        assert data['backupVersion'] == 4 and len(data['sightings']) == 6 and data['profileAvatar'].startswith('data:image/jpeg;base64,')
        media = [entry for entry in data['mediaMeta'] if entry.get('birdId')]
        assert len(media) == 3 and all(not entry.get('sightingId') for entry in media)
        assert all(archive.read(f"photos/{entry['id']}.wav").startswith(b'RIFF') for entry in media)
        for filename in archive.namelist():
            if filename.endswith('.jpg'):
                assert b'private-metadata' not in archive.read(filename)
    page.locator('#profileAvatarRemove').click()
    expect(page.locator('#profileAvatarStatus')).to_have_text('Profielfoto verwijderd.')
    page.locator('#appBack').click()
    expect(page.locator('#appAccountButton img')).to_have_count(0)
    page.wait_for_function('navigator.serviceWorker.controller', timeout=45000)
    context.set_offline(True)
    page.reload(wait_until='domcontentloaded')
    page.locator('#app-nav [data-route="sightings"]').click()
    page.locator('#observationTab-sound').click()
    expect(page.locator('.bird-id-summary')).to_contain_text('3 opnamen')
    page.locator('[data-bird-id-species="sp045"]').first.click()
    page.locator('.bird-id-recording[open] [data-play-full]').click()
    page.wait_for_function("document.querySelector('.bird-id-recording[open] audio').currentTime > .1")
    assert not errors, errors
    context.close()
    print('BI-03 PASS · avatar kiezen/vervangen/annuleren/ongeldig/verwijderen, ZIP en offline afspelen', flush=True)


def restore_flow(browser, url, download):
    context = make_context(browser)
    page = start_page(context, url)
    page.locator('#appAccountButton').click()
    page.locator('#importFile').set_input_files(download)
    page.locator('#confirmOk').click()
    expect(page.locator('.toast[data-tone="success"]')).to_contain_text('Hersteld:', timeout=15000)
    expect(page.locator('.profile-photo__preview img')).to_be_visible()
    recovered = page.evaluate(INVENTORY)
    assert len(recovered['recordings']) == 3 and len(recovered['sightings']) == 6
    assert sum(bool(row['photoIds']) for row in recovered['sightings']) == 1
    assert sum(row['lat'] is not None for row in recovered['sightings']) == 1
    assert sum(row['birdnetVerification'] == 'checked' for row in recovered['sightings']) == 1
    page.locator('#btnRestore').click()
    page.locator('#confirmOk').click()
    expect(page.locator('.toast[data-tone="success"]')).to_contain_text('Teruggezet')
    assert page.evaluate(INVENTORY) == {'recordings': [], 'sightings': []}
    context.close()
    print('BI-04 PASS · ZIP-herstel en terugzetten in een schoon profiel', flush=True)


def failure_flow(browser, url):
    context = make_context(browser, gps=False)
    page = start_page(context, url)
    page.evaluate('__birdFixture.denyMic=true')
    open_capture(page)
    page.locator('#birdIdRecord').click()
    expect(page.locator('#birdIdStatus')).to_contain_text('Microfoontoegang geweigerd')
    assert page.evaluate(INVENTORY) == {'recordings': [], 'sightings': []}
    page.locator('#addSheetCancel').click()
    page.evaluate("Object.assign(__birdFixture,{denyMic:false,mode:'zero',failWrite:true})")
    start_capture(page)
    expect(page.locator('#birdIdElapsed')).to_have_text('00:01', timeout=6000)
    page.locator('#birdIdRecord').click()
    expect(page.locator('#birdIdStatus')).to_contain_text('Onvoldoende opslagruimte', timeout=20000)
    expect(page.locator('#birdIdView')).not_to_be_visible()
    page.evaluate('window.__birdFixture.failWrite=false')
    assert page.evaluate(INVENTORY) == {'recordings': [], 'sightings': []}
    page.locator('#birdIdRecord').click()
    expect(page.locator('#birdIdStatus')).to_contain_text('Geen soorten gedetecteerd')
    page.locator('#birdIdView').click()
    expect(page.locator('.bird-id-summary')).to_contain_text('0 detecties · 1 opname')
    data = page.evaluate(INVENTORY)
    assert len(data['recordings']) == 1 and not data['sightings']
    assert data['recordings'][0]['birdId']['location']['status'] in ['denied', 'unknown']
    context.set_geolocation({'latitude': 51.9200, 'longitude': 4.4700, 'accuracy': 860})
    context.grant_permissions(['geolocation', 'microphone'])
    page.evaluate("__birdFixture.mode='unavailable'")
    page.wait_for_function('navigator.serviceWorker.controller', timeout=45000)
    context.set_offline(True)
    start_capture(page)
    expect(page.locator('#birdIdModel')).to_contain_text('offline niet beschikbaar')
    expect(page.locator('#birdIdElapsed')).to_have_text('00:01', timeout=6000)
    page.evaluate("dispatchEvent(new PageTransitionEvent('pagehide'))")
    expect(page.locator('#birdIdStatus')).to_contain_text('Onderbroken opname bewaard', timeout=20000)
    data = page.evaluate(INVENTORY)
    assert any(r['birdId']['location']['status'] == 'imprecise' for r in data['recordings'])
    assert any(r['birdId']['analysis'] == 'unavailable' for r in data['recordings'])
    context.close()
    print('BI-05 PASS · geweigerde microfoon, nul detecties, opslagfout en retry, GPS-grens en offline onderbreking', flush=True)


def signal_flow(browser, url):
    context = make_context(browser, workers='block')
    page = start_page(context, url)
    projected = page.evaluate("""async () => {
        const {soundLabelIndex, soundPredictions} = await import('/src/features/sightings/soundLabelIndex.js');
        const ekster = soundLabelIndex.find(([, id]) => id === 'sp021')[0];
        const merel = soundLabelIndex.find(([, id]) => id === 'sp045')[0];
        const scores = new Float32Array(10064);
        const check = overrides => {
            scores.fill(0);
            for (const [index, score] of overrides) scores[index] = score;
            const {evidence, results} = soundPredictions(scores);
            return [evidence, results.map(row => row.id)];
        };
        return [
            check([]),
            check([[ekster, .65]]),
            check([[0, .85]]),
            check([[ekster, .65], [10053, .9]]),
            check([[10053, .9]]),
            check([[ekster, .91], [merel, .83]]),
        ];
    }""")
    assert projected == [
        ['quiet', []], ['possible', []], ['unknown', []],
        ['quiet', []], ['quiet', []], ['recognized', ['sp021', 'sp045']],
    ]
    for mode, label, markers in [
        ('zero', 'Luistert naar vogels…', 0),
        ('possible', 'Mogelijk vogelgeluid', 0),
        ('unknown', 'Vogelgeluid · soort onbekend', 1),
    ]:
        page.evaluate("mode => { __birdFixture.mode = mode; }", mode)
        start_capture(page)
        expect(page.locator('#birdIdElapsed')).to_have_text('00:04', timeout=9000)
        expect(page.locator('#birdIdSpectrogram')).to_have_attribute('data-has-sound', 'true')
        expect(page.locator('#birdIdSignal')).to_have_text(label)
        expect(page.locator('#birdIdMarkers span')).to_have_count(markers)
        expect(page.locator('.bird-id-detections li')).to_have_count(0)
        page.locator('#birdIdRecord').click()
        expect(page.locator('#birdIdStatus')).to_contain_text('Geen soorten gedetecteerd', timeout=20000)
        page.locator('#addSheetCancel').click()
    context.close()
    print('BI-07 PASS · duidelijk spectrum zonder vogelmatch, mogelijke roep en onbekende vogelklasse', flush=True)


def viewport_flow(browser, url, output):
    contrast = r"""elements => elements.map(element => {
      const rgb = color => color.match(/[\d.]+/g).slice(0,3).map(v => {
        const x=Number(v)/255; return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
      });
      const l = color => rgb(color).reduce((sum,v,index)=>sum+v*[.2126,.7152,.0722][index],0);
      let surface=element;
      while (surface && getComputedStyle(surface).backgroundColor==='rgba(0, 0, 0, 0)') surface=surface.parentElement;
      const pair=[l(getComputedStyle(element).color),l(getComputedStyle(surface).backgroundColor)].sort((a,b)=>a-b);
      return (pair[1]+.05)/(pair[0]+.05);
    })"""
    for width, height in SIZES:
        for theme in ['light', 'dark']:
            context = make_context(browser, width=width, height=height, theme=theme, workers='block')
            page = start_page(context, url)
            expect(page.locator('#app-nav')).to_be_visible()
            page.evaluate('document.fonts.ready')
            labels = page.locator('#app-nav button').evaluate_all("buttons => buttons.map(button => button.getAttribute('aria-label'))")
            assert labels == ['Home', 'Soorten', 'Waarnemen', 'Mijn waarnemingen', 'Kaarten'], labels
            fit = page.locator('.nav-item--observations span').evaluate("""span => {
              const parent=span.parentElement.getBoundingClientRect();
              const lineBoxes=[...span.childNodes].filter(node=>node.nodeType===Node.TEXT_NODE).map(node=>{
                const range=document.createRange(); range.selectNode(node); return range.getBoundingClientRect();
              });
              return { lines: lineBoxes.length, verticalGap: lineBoxes[1].top-lineBoxes[0].top,
                left: Math.min(...lineBoxes.map(line=>line.left))-parent.left,
                right: parent.right-Math.max(...lineBoxes.map(line=>line.right)) };
            }""")
            assert fit['lines'] == 2 and fit['verticalGap'] > 1 and fit['left'] >= -0.5 and fit['right'] >= -0.5, fit
            assert page.locator('#app-nav button').evaluate_all('(buttons) => buttons.every(b=> b.offsetWidth>=44 && b.offsetHeight>=44)')
            assert min(page.locator('#app-nav span').evaluate_all(contrast)) >= 4.5
            screenshot(page, output, f'nav-{width}-{theme}')
            start_capture(page)
            box = page.locator('#birdIdRecord').bounding_box()
            assert box['height'] >= 44 and box['y'] >= 0 and box['y'] + box['height'] <= height
            assert page.locator('#birdIdRecord').evaluate('(button) => { const r=button.getBoundingClientRect(); return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest("button") === button; }')
            assert min(page.locator('#birdIdRecord, .bird-id-meter p').evaluate_all(contrast)) >= 4.5
            page.locator('#birdIdRecord').click()
            context.close()
            print(f'BI-06 PASS · {width}×{height}, {theme}, tikdoelen, contrast en Stop opname', flush=True)


def before_flow(browser, url, output):
    context = make_context(browser, workers='block')
    page = start_page(context, url)
    screenshot(page, output, 'voor-01-home')
    page.locator('#fab').click()
    screenshot(page, output, 'voor-02-toevoegen')
    page.locator('[data-quick-action="sound"]').click()
    page.locator('#soundRecord').click()
    expect(page.locator('#soundElapsed')).to_have_text('00:06', timeout=15000)
    screenshot(page, output, 'voor-03-live')
    page.locator('#soundRecord').click()
    expect(page.locator('#soundPlayback')).to_be_visible(timeout=15000)
    screenshot(page, output, 'voor-04-opname-afgerond')
    page.locator('[data-quick-action="back"]').click()
    page.locator('[data-sound-exit="discard"]').click()
    page.locator('#addSheetCancel').click()
    page.locator('.home-core-actions [data-signature-route="sightings"]').click()
    expect(page.locator('#sightingsSearch')).to_be_visible()
    screenshot(page, output, 'voor-05-mijn-waarnemingen')
    page.locator('[data-route="profile"]').click()
    expect(page.locator('#profileUpdate')).to_be_visible()
    screenshot(page, output, 'voor-07-profiel')
    context.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--evidence', type=Path)
    parser.add_argument('--before', type=Path)
    options = parser.parse_args()
    if options.evidence:
        options.evidence.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as temporary, sync_playwright() as playwright, serve(ROOT) as url:
        browser = playwright.chromium.launch(executable_path=os.environ.get('AVIANDRA_CHROMIUM'),
            args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
        download = Path(temporary) / 'aviandra-test.zip'
        main_flow(browser, url, options.evidence, download)
        restore_flow(browser, url, download)
        failure_flow(browser, url)
        signal_flow(browser, url)
        viewport_flow(browser, url, options.evidence)
        if options.before and options.evidence:
            with serve(options.before) as before_url:
                before_flow(browser, before_url, options.evidence)
        browser.close()


if __name__ == '__main__':
    main()
