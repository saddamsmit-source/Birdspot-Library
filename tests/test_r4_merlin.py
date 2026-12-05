"""Chromium-regressie voor live herkenning, late modelstart en oudere geluidsconcepten."""
import http.server
import sys
import threading
from datetime import datetime, timezone
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parent))
from test_feature_reconciliation import boot  # noqa: E402
import test_r3_audio as r3  # noqa: E402
import test_r3_zip_herstel as rz  # noqa: E402

DATE = datetime(2026, 11, 15, 13, 42, tzinfo=timezone.utc)
GPS = {'latitude': 51.9244, 'longitude': 4.4777, 'accuracy': 8}
CLASSIFIER_STUB = """(() => {
  const RealWorker = window.Worker;
  class Classifier extends EventTarget {
    constructor() { super(); window.testClassifier = this; }
    ready() { this.dispatchEvent(new MessageEvent('message', {data:{type:'ready'}})); }
    postMessage({samples, second}) {
      if (samples.length !== 96000) throw new Error('Verkeerde modelinvoer');
      setTimeout(() => this.dispatchEvent(new MessageEvent('message', {
        data:{type:'results', second, results:[{id:'sp045',score:0.92}]}
      })), 0);
    }
    terminate() {}
  }
  window.Worker = function(url, options) {
    return String(url).includes('soundRecognitionWorker') ? new Classifier() : new RealWorker(url, options);
  };
})();"""

SEED_DRAFT = """async ({ wav, candidates, merlin }) => {
  const db = await new Promise((res, rej) => { const r = indexedDB.open('birdspot-sound-drafts', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('sessions'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  await new Promise((res, rej) => { const t = db.transaction('sessions', 'readwrite');
    t.objectStore('sessions').put({ id: crypto.randomUUID(), clip: new Blob([new Uint8Array(wav)], { type: 'audio/wav' }), seconds: 3,
      levels: [0.2, 0.5, 0.3], candidates, coordinates: { lat: 51.9244, lon: 4.4777, pinAccuracyM: 8, accuracyExactM: 8 },
      merlin, positionOrigin: 'GPS', placeChoice: null, date: '2026-11-15', time: '14:42', name: '', notes: '' }, 'current');
    t.oncomplete = res; t.onerror = () => rej(t.error); });
  db.close();
}"""
DRAFT_EXISTS = """() => new Promise(res => { const r = indexedDB.open('birdspot-sound-drafts', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('sessions');
  r.onsuccess = () => { const g = r.result.transaction('sessions').objectStore('sessions').get('current');
    g.onsuccess = () => { res(!!g.result); r.result.close(); }; }; })"""
def context(browser, url, offline=False, gps=True):
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
                              timezone_id='Europe/Amsterdam', reduced_motion='reduce', service_workers='block',
                              accept_downloads=True, geolocation=GPS if gps else None,
                              permissions=['microphone', 'geolocation'] if gps else ['microphone'])
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.clock.set_fixed_time(DATE)
    boot(page, url)
    if offline:
        ctx.set_offline(True)
    return ctx, page, errors


def open_sound(page):
    page.locator('#fab').click()
    choices = page.locator('#quickAddOptions [data-quick-action]').all_inner_texts()
    page.locator('[data-quick-action="sound"]').click()
    if page.locator('#birdIdLegacy').is_visible():
        page.locator('#birdIdLegacy').click()
    page.locator('#soundRecord').wait_for(state='attached', timeout=10000)
    page.wait_for_function("() => !document.querySelector('#quickAddOptions').inert", timeout=10000)
    return choices


def record(page):
    page.locator('#soundRecord').click()
    page.wait_for_function("() => document.querySelector('#soundElapsed').textContent >= '00:02'", timeout=15000)
    page.locator('#soundRecord').click()
    page.locator('#soundPlayback').wait_for(state='visible', timeout=15000)
    page.locator('#soundSaveDraft').wait_for(state='visible', timeout=10000)
    assert not page.evaluate(DRAFT_EXISTS), 'Stoppen mag zonder keuze geen duurzaam concept bewaren'


def add_species(page, name):
    page.locator('#soundSpeciesSearch').fill(name)
    page.get_by_role('button', name=name, exact=True).click()


def tick(page, label):
    page.get_by_role('checkbox', name=label, exact=True).check()


def pin(page):
    page.locator('#soundSave').click()
    page.locator('#quickAddSheet').wait_for(state='detached', timeout=15000)
    # Opslaan navigeert naar de kaart en opent het plekkaartje; sluit dat, anders vangt het volgende klikken af.
    page.locator('#mapSheetName').wait_for(timeout=15000)
    page.locator('#mapSheetClose').click()
    page.locator('#mapOverlay.visible').wait_for(state='detached', timeout=10000)


def rows(page):
    return page.evaluate(r3.SIGHTINGS)


def detail_text(page, sid):
    r3.open_detail(page, sid)
    text = page.locator('#detailSightingSheet').inner_text()
    r3.close_detail(page)
    return text



def check_detection(browser, url, delay_model):
    ctx, page, errors = context(browser, url)
    page.add_init_script(CLASSIFIER_STUB)
    page.reload(wait_until='domcontentloaded')
    boot(page, url)
    open_sound(page)
    expect(page.locator('#soundMerlin, #soundMerlinShare')).to_have_count(0)
    expect(page.locator('#soundRecognitionState')).to_contain_text('Herkenning laden')
    if not delay_model:
        page.evaluate('window.testClassifier.ready()')
        expect(page.locator('#soundRecognitionState')).to_contain_text('Live herkenning actief')
    page.locator('#soundRecord').click()
    if delay_model:
        expect(page.locator('#soundElapsed')).to_have_text('00:01', timeout=10000)
        page.locator('#soundRecord').click()
        expect(page.locator('#soundPlayback')).to_be_visible()
        expect(page.locator('#soundLatestMatch')).to_be_empty()
        page.evaluate('window.testClassifier.ready()')
    expect(page.locator('#soundLatestMatch')).to_have_text('Mogelijk gehoord: Merel', timeout=20000)
    if not delay_model:
        expect(page.locator('#soundRecord')).to_have_text('Stop opname')
        page.locator('#soundRecord').click()
        expect(page.locator('#soundPlayback')).to_be_visible()
    assert not page.evaluate(DRAFT_EXISTS)
    page.get_by_role('checkbox', name='Merel BirdNET-suggestie · 00:00', exact=True).check()
    pin(page)
    saved = rows(page)
    assert len(saved) == 1 and saved[0]['identificationSource'] == 'birdnet'
    assert saved[0]['birdnetVerification'] == 'suggested' and saved[0]['certainty'] == 'possible'
    assert not errors, errors
    ctx.close()
    print('PASS automatische herkenning ' + ('na late modelstart' if delay_model else 'tijdens opname'))


def check_legacy_draft(browser, url):
    ctx, page, errors = context(browser, url)
    page.evaluate(SEED_DRAFT, {
        'wav': list(r3.make_wav(seconds=2, freq=2000)),
        'candidates': [['sp045', {'checked': True, 'merlin': True, 'verified': True}]],
        'merlin': {'used': True, 'attach': True},
    })
    open_sound(page)
    expect(page.locator('#soundPlayback')).to_be_visible()
    expect(page.locator('#soundAttach')).to_be_checked()
    expect(page.locator('#soundMerlin, #soundMerlinShare')).to_have_count(0)
    pin(page)
    saved = rows(page)
    assert len(saved) == 1 and saved[0]['identificationSource'] == 'merlin'
    assert saved[0]['merlinVerification'] == 'checked' and len(saved[0]['audioIds']) == 1
    assert not errors, errors
    ctx.close()
    print('PASS bestaand concept behoudt de eerder vastgelegde herkomst en opname')


def main():
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), rz.Handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_address[1]}/"
        with sync_playwright() as pw:
            browser = pw.chromium.launch(headless=True, args=['--use-fake-device-for-media-stream',
                                                              '--use-fake-ui-for-media-stream'])
            check_detection(browser, url, delay_model=False)
            check_detection(browser, url, delay_model=True)
            check_legacy_draft(browser, url)
            browser.close()


if __name__ == '__main__':
    main()
