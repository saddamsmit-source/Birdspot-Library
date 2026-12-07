#!/usr/bin/env python3
"""Bird ID browser evidence. Real MediaRecorder and WAV playback, controlled model results."""
import argparse
import base64
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import io
import json
import os
from pathlib import Path
import struct
import tempfile
import threading
import wave
import zipfile
import zlib

from observation_test_controls import close_observation_detail, registration_card
from playwright.sync_api import TimeoutError as PlaywrightTimeoutError, expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
SIZES = [(320, 568), (360, 780), (390, 844), (430, 932)]
REVIEW_BIRDS = ['Ekster', 'Merel', 'Pimpelmees', 'Koolmees', 'Roodborst', 'Houtduif', 'Vink', 'Winterkoning', 'Spreeuw', 'Huismus']
FIXTURE = """
(() => {
  const nativeWorker = Worker;
  const nativeWrite = Storage.prototype.setItem;
  const getUserMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  window.__birdFixture = { mode: 'matches', failWrite: false, failedWrites: 0, denyMic: false, streams: [] };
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
    if (key === 'birdspot-sightings' && __birdFixture.failWrite) {
      __birdFixture.failedWrites++;
      throw new DOMException('Disk full','QuotaExceededError');
    }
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


def hold_write_lock(page):
    page.evaluate("""async () => {
      const { DATA_LOCK } = await import('/src/data/dataLock.js');
      await new Promise(ready => {
        navigator.locks.request(DATA_LOCK, () => new Promise(release => { window.releaseBirdFixtureLock = release; ready(); }));
      });
    }""")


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
    expect(page.get_by_role('heading', name='Profiel & instellingen')).to_be_visible()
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
    page.locator('.profile-back').click()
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
    hold_write_lock(page)
    page.locator('#birdIdRecord').evaluate('(button) => { button.click(); button.click(); }')
    expect(page.locator('#birdIdStatus')).to_have_text('Opname wordt opgeslagen…', timeout=25000)
    expect(page.locator('#birdIdReviewTitle')).to_have_count(0)
    page.evaluate('releaseBirdFixtureLock()')
    # 1.27.183 (akkoordbeeld 06): het afrondscherm toont de onbevestigde soorten met Bevestig soort en Ook gezien.
    expect(page.locator('#birdIdReviewSaved')).to_have_text('2 soorten opgeslagen', timeout=25000)
    expect(page.locator('#birdIdReviewSummary')).to_have_text('0 gehoord · 0 gezien en gehoord · 2 onbevestigd')
    expect(page.get_by_role('checkbox', name='Merel bevestigen', exact=True)).not_to_be_checked()
    expect(page.locator('#birdIdView')).to_contain_text('Bekijk opname en suggesties')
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
    detail.locator('[data-review-recording]').click()
    # 1.27.183: de opname met Merel en Roodborst toont beide soorten; Merel is bevestigd, Roodborst nog niet.
    expect(page.locator('#birdIdReviewSaved')).to_contain_text('2 soorten opgeslagen')
    expect(page.get_by_role('checkbox', name='Merel ook gezien')).to_be_visible()
    expect(page.get_by_role('checkbox', name='Merel bevestigen')).to_be_checked()
    expect(page.get_by_role('checkbox', name='Merel bevestigen')).to_be_disabled()
    expect(page.get_by_role('checkbox', name='Roodborst bevestigen')).not_to_be_checked()
    expect(page.locator('#birdIdReviewSummary')).to_have_text('1 gehoord · 0 gezien en gehoord · 1 onbevestigd')
    expect(page.locator('input[data-bird-id-review]')).to_have_count(2)
    page.get_by_role('button', name='Klaar', exact=True).click()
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
    page.locator('.profile-back').click()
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



def finish_flow(browser, url, output):
    """BI-11 (1.27.183, akkoordbeeld 06): Bevestig soort en Ook gezien in één rij, één opslagactie,
    opname en registratie-ID's ongewijzigd; terug met openstaande keuze vraagt om opslaan."""
    context = make_context(browser)
    page = start_page(context, url)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    start_capture(page)
    expect(page.locator('[data-species="sp045"]')).to_have_count(1, timeout=16000)
    page.wait_for_function("document.querySelectorAll('.bird-id-detections .is-heard').length === 2", timeout=14000)
    page.locator('#birdIdRecord').click()
    expect(page.locator('#birdIdReviewSaved')).to_have_text('2 soorten opgeslagen', timeout=25000)
    before = page.evaluate(INVENTORY)
    assert len(before['recordings']) == 1 and len(before['sightings']) == 2
    assert {row['birdnetVerification'] for row in before['sightings']} == {'suggested'}
    expect(page.locator('.bird-id-review-label')).to_have_text('Bevestig soortOok gezien')
    rows = page.locator('.bird-id-review-row')
    expect(rows).to_have_count(2)
    for name in ('Merel', 'Roodborst'):
        row = rows.filter(has_text=name)
        expect(row.get_by_role('checkbox', name=f'{name} bevestigen', exact=True)).to_have_count(1)
        expect(row.get_by_role('checkbox', name=f'{name} ook gezien', exact=True)).to_have_count(1)
        expect(row.locator('small')).to_have_text('Onbevestigd')
        same_row = row.evaluate("""row => { const boxes = [...row.querySelectorAll('.bird-id-review-choice')].map(b => b.getBoundingClientRect());
          return boxes.length === 2 && Math.abs(boxes[0].top - boxes[1].top) < 2 && boxes[0].right <= boxes[1].left; }""")
        assert same_row, name
    merel_seen = page.get_by_role('checkbox', name='Merel ook gezien', exact=True)
    merel_confirm = page.get_by_role('checkbox', name='Merel bevestigen', exact=True)
    robin_confirm = page.get_by_role('checkbox', name='Roodborst bevestigen', exact=True)
    save = page.locator('#birdIdReviewSave')
    expect(save).to_have_text('Klaar')
    merel_seen.check()
    expect(merel_confirm).to_be_checked()
    expect(rows.filter(has_text='Merel').locator('small')).to_have_text('Gezien en gehoord')
    merel_confirm.uncheck()
    expect(merel_seen).not_to_be_checked()
    merel_seen.check()
    robin_confirm.check()
    expect(page.locator('#birdIdReviewSummary')).to_have_text('1 gehoord · 1 gezien en gehoord')
    expect(save).to_have_text('Wijzigingen opslaan')
    expect(page.locator('#birdIdView')).to_be_hidden()
    assert page.evaluate(INVENTORY) == before
    for width, height in SIZES:
        page.set_viewport_size(dict(width=width, height=height))
        assert page.locator('.bird-id-review-choice').evaluate_all(
            'boxes => boxes.every(b => b.getBoundingClientRect().height >= 44 && b.getBoundingClientRect().width >= 44)')
        assert page.locator('.bird-id-review-scroll').evaluate('el => el.scrollWidth <= el.clientWidth')
        assert save.evaluate("""button => { const box = button.getBoundingClientRect();
          return box.height >= 44 && box.bottom <= innerHeight && document.elementFromPoint(box.x + box.width/2, box.y + box.height/2) === button; }""")
    page.set_viewport_size(dict(width=390, height=844))
    screenshot(page, output, 'afronden-bevestig-en-ook-gezien-390')
    page.locator('#addSheetCancel').click()
    page.get_by_role('button', name='Verder bewerken').click()
    expect(robin_confirm).to_be_checked()
    hold_write_lock(page)
    save.evaluate('button => { button.click(); button.click(); }')
    expect(save).to_be_disabled()
    assert page.evaluate(INVENTORY) == before
    page.evaluate('releaseBirdFixtureLock()')
    expect(page.locator('#birdIdReviewMessage')).to_have_text('2 waarnemingen bijgewerkt.')
    expect(merel_confirm).to_be_disabled()
    expect(merel_seen).to_be_disabled()
    expect(save).to_have_text('Klaar')
    expect(page.locator('#birdIdView')).to_contain_text('Bekijk opname en waarnemingen')
    after = page.evaluate(INVENTORY)
    assert after['recordings'] == before['recordings']
    assert [row['id'] for row in after['sightings']] == [row['id'] for row in before['sightings']]
    for old, new in zip(before['sightings'], after['sightings'], strict=True):
        assert new['birdId'] == old['birdId'] and new['soundSessionId'] == old['soundSessionId']
        method = 'both' if old['speciesId'] == 'sp045' else 'heard'
        assert new == {**old, 'certainty': 'certain', 'birdnetVerification': 'checked',
                       'observationMethod': method, 'updatedAt': new['updatedAt']}, new
    save.click()
    expect(page.locator('#quickAddSheet')).to_have_count(0)
    assert not errors, errors
    context.close()
    print('BI-11 PASS · afrondscherm: Bevestig soort en Ook gezien in één rij, één opslag, ID\u2019s en opname behouden, vier breedtes', flush=True)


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


def seed_review(page, extra=0):
    audio = io.BytesIO()
    with wave.open(audio, 'wb') as wav:
        wav.setparams((1, 2, 44100, 0, 'NONE', 'not compressed'))
        wav.writeframes(struct.pack('<200h', *([700] * 100 + [-700] * 100)) * 1323)
    return page.evaluate("""async ({ names, extra, wav, photo }) => {
      const { SPECIES } = await import('/src/data/species.js');
      const { saveBirdIdRecording } = await import('/src/data/birdId.js');
      const { getSightings, updateSighting, attachSightingMedia } = await import('/src/data/sightings.js');
      const { addPlace } = await import('/src/data/places.js');
      const bytes = value => Uint8Array.from(atob(value), char => char.charCodeAt(0));
      const blob = new Blob([bytes(wav)], { type:'audio/wav' });
      const birds = names.map(name => SPECIES.find(bird => bird.nameNL === name));
      birds.push(...SPECIES.filter(bird => !names.includes(bird.nameNL) && bird.nameNL.length >= 18).slice(0, extra));
      const detections = birds.map((bird, index) => ({ speciesId:bird.id, speciesName:bird.nameNL,
        moments: index === 0 ? [{start:0,end:2,score:.93},{start:3,end:6,score:.92}] : [{start:0,end:3,score:.91}] }));
      const location = { status:'gps', lat:51.92, lon:4.47, accuracyM:12 };
      const older = await saveBirdIdRecording({ sessionId:'older-bird-review', blob, startedAt:'2026-12-05T07:35:12Z',
        duration:6, location, analysis:'complete', detections:detections.slice(0, 1) });
      const current = await saveBirdIdRecording({ sessionId:'bird-review-ten', blob, startedAt:'2026-12-06T07:35:12Z',
        duration:6, location, analysis:'complete', detections });
      // The separate, existing self-check is already stored for this acceptance fixture.
      for (const row of await getSightings()) await updateSighting(row.id, {certainty:'certain', birdnetVerification:'checked'});
      const place = await addPlace({ name:'Testplek Bird ID', lat:51.9204, lon:4.4704 });
      const first = 'bird-review-ten-' + birds[0].id;
      await updateSighting(first, { notes:'Behoud deze notitie', placeId:place.id, lat:place.lat,
        lon:place.lon, pinAccuracyM:18, locationName:place.name, futureField:{ keep:true } });
      await attachSightingMedia(first, { blob:new Blob([bytes(photo)], {type:'image/png'}), filename:'test-bird-id.png' });
      return { current, older, species:birds.map(bird => bird.id) };
    }""", dict(names=REVIEW_BIRDS, extra=extra, wav=base64.b64encode(audio.getvalue()).decode(),
                 photo=base64.b64encode(png((67, 87, 74))).decode()))


def review_inventory(page):
    data = page.evaluate(INVENTORY)
    data['bytes'] = page.evaluate("""async ids => {
      const { getPhoto } = await import('/src/data/db.js');
      return Object.fromEntries(await Promise.all(ids.map(async id => {
        const { blob } = await getPhoto(id);
        const bytes = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
        return [id, Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2,'0')).join('')];
      })));
    }""", [record['id'] for record in data['recordings']] + [photo for row in data['sightings'] for photo in row['photoIds']])
    return data


def open_review(page, recording):
    page.evaluate("""async recordingId => {
      const { navigate } = await import('/src/app.js');
      navigate('sightings', {target:{viewTab:'sound', recordingId}});
    }""", recording)
    expect(page.locator('#birdIdRecent > [data-recording]')).to_have_attribute('data-recording', recording)
    page.locator('#birdIdRecent [data-review-recording]').click()
    expect(page.locator('#birdIdReviewTitle')).to_have_text('Welke heb je ook gezien?')


def assert_review_sizes(page, expected_rows):
    rows = page.locator('.bird-id-review-row')
    save = page.locator('#birdIdReviewSave')
    expect(rows).to_have_count(expected_rows)
    for width, height in SIZES:
        page.set_viewport_size(dict(width=width, height=height))
        assert page.locator('input[data-bird-id-review]').evaluate_all('boxes => boxes.every(b => b.offsetHeight >= 44 && b.offsetWidth >= 44)')
        assert rows.evaluate_all('rows => rows.every(b => b.offsetHeight >= 44 && b.offsetWidth >= 44 && b.scrollWidth <= b.clientWidth + 1)')
        rows.last.scroll_into_view_if_needed()
        assert rows.last.evaluate("""row => {
          const box = row.getBoundingClientRect();
          const save = document.querySelector('#birdIdReviewSave').getBoundingClientRect();
          const scroll = document.querySelector('.bird-id-review-scroll');
          return box.bottom <= save.top && box.top >= 0 && scroll.scrollWidth <= scroll.clientWidth &&
            document.elementFromPoint(box.x + box.width/2, box.y + box.height/2).closest('label') === row;
        }""")
        assert save.evaluate("""button => {
          const box = button.getBoundingClientRect();
          return box.height >= 44 && box.bottom <= innerHeight && document.elementFromPoint(box.x + box.width/2, box.y + box.height/2) === button;
        }""")
    page.set_viewport_size(dict(width=390, height=844))


def review_flow(browser, url, output, download):
    context = make_context(browser)
    page = start_page(context, url)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    setup = seed_review(page)
    before = review_inventory(page)
    assert len(before['sightings']) == 11 and {row['observationMethod'] for row in before['sightings']} == {'heard'}
    open_review(page, setup['current'])
    rows = page.locator('.bird-id-review-row')
    first = page.get_by_role('checkbox', name='Ekster ook gezien', exact=True)
    second = page.get_by_role('checkbox', name='Merel ook gezien', exact=True)
    save = page.locator('#birdIdReviewSave')
    expect(page.locator('#birdIdReviewSaved')).to_have_text('10 soorten opgeslagen')
    expect(rows).to_have_count(10)
    expect(page.locator('#birdIdReviewSummary')).to_have_text('10 gehoord · 0 gezien en gehoord')
    rows.first.locator('strong').click()
    expect(first).to_be_checked()
    first.press('Space')
    expect(first).not_to_be_checked()
    expect(save).to_have_text('Klaar')
    save.click()
    expect(page.locator('#quickAddSheet')).to_have_count(0)
    assert review_inventory(page) == before

    page.locator('#birdIdRecent [data-review-recording]').click()
    first.click()
    page.locator('#addSheetCancel').click()
    page.get_by_role('button', name='Verder bewerken').click()
    expect(first).to_be_checked()
    page.go_back()
    page.get_by_role('button', name='Wijzigingen verwerpen').click()
    expect(page.locator('#quickAddSheet')).to_have_count(0)
    assert review_inventory(page) == before

    page.locator('#birdIdRecent [data-review-recording]').click()
    first.click()
    second.click()
    expect(page.locator('#birdIdReviewSummary')).to_have_text('8 gehoord · 2 gezien en gehoord')
    assert review_inventory(page) == before
    screenshot(page, output, 'ook-gezien-390')
    assert_review_sizes(page, 10)
    page.evaluate('__birdFixture.failWrite = true')
    save.click()
    expect(page.locator('#birdIdReviewMessage')).to_contain_text('Nog niet bewaard voor Ekster, Merel')
    assert page.evaluate('__birdFixture.failedWrites') >= 1
    expect(first).to_be_checked()
    expect(second).to_be_checked()
    assert review_inventory(page) == before
    page.evaluate('__birdFixture.failWrite = false')
    hold_write_lock(page)
    # Native clicks in the same task while the write lock is held.
    save.evaluate('button => { button.click(); button.click(); }')
    expect(save).to_be_disabled()
    expect(page.locator('#birdIdReviewMessage')).to_have_text('Wijzigingen worden opgeslagen…')
    assert review_inventory(page) == before
    page.evaluate('releaseBirdFixtureLock()')
    expect(page.locator('#birdIdReviewMessage')).to_have_text('2 waarnemingen bijgewerkt.')
    after = review_inventory(page)
    changed = [new for old, new in zip(before['sightings'], after['sightings'], strict=True) if old != new]
    assert len(changed) == 2 and [row['speciesName'] for row in changed] == REVIEW_BIRDS[:2]
    for old, new in zip(before['sightings'], after['sightings'], strict=True):
        if new in changed:
            assert new == {**old, 'observationMethod': 'both', 'updatedAt': new['updatedAt']}
        else:
            assert old == new
    assert before['recordings'] == after['recordings'] and before['bytes'] == after['bytes']
    current = [row for row in after['sightings'] if row['birdId']['recordingId'] == setup['current']]
    assert len(current) == 10 and sum(row['observationMethod'] == 'both' for row in current) == 2
    assert sum(row['observationMethod'] == 'heard' for row in current) == 8 and len(current[0]['birdId']['moments']) == 2
    if output:
        (output / 'ook-gezien-opslag.json').write_text(json.dumps({
            'recording': setup['current'], 'audioSha256': after['bytes'][setup['current']],
            'before': [[row['id'], row['observationMethod']] for row in before['sightings']],
            'after': [[row['id'], row['observationMethod']] for row in after['sightings']],
            'keptRecordingAndMedia': before['recordings'] == after['recordings'] and before['bytes'] == after['bytes'],
        }, ensure_ascii=False, indent=2), encoding='utf-8')
    page.locator('#birdIdView').click()
    expect(page.locator('#birdIdRecent > [data-recording]')).to_have_attribute('data-recording', setup['current'])
    expect(page.locator('#birdIdRecent [data-bird-id-species]')).to_have_count(10)
    page.locator('#birdIdRecent [data-play-full]').click()
    page.wait_for_function("document.querySelector('#birdIdRecent audio').currentTime > .1")
    page.locator('#observationTab-all').click()
    page.locator('#sightingsFilterBtn').click()
    page.locator('#sightingsFilterPanel [data-observation-method="both"]').click()
    expect(page.locator('.observation-tile')).to_have_count(2)
    for row in changed:
        card = page.locator(f'[data-collection-group="{row["speciesId"]}"]')
        expect(card.locator('.observation-tile__facts > span > span')).to_have_text(
            ['1', '1', '1', str(len(row['photoIds']))])
    page.get_by_role('button', name='Lijst', exact=True).click()
    expect(page.locator('.observation-grid--list .observation-tile')).to_have_count(2)
    registration_card(page, changed[0]['id']).click()
    expect(page.locator('#detailSightingSheet')).to_contain_text('Gezien en gehoord')
    close_observation_detail(page)
    page.locator('#appAccountButton').click()
    with page.expect_download() as downloaded:
        page.locator('#btnExport').click()
    downloaded.value.save_as(download)
    with zipfile.ZipFile(download) as archive:
        assert archive.testzip() is None
        data = json.loads(archive.read('gegevens.json'))
        assert sum(row['observationMethod'] == 'both' for row in data['sightings']) == 2
    page.wait_for_function('navigator.serviceWorker.controller', timeout=45000)
    context.set_offline(True)
    page.reload(wait_until='domcontentloaded')
    open_review(page, setup['current'])
    expect(page.locator('#birdIdReviewSummary')).to_have_text('8 gehoord · 2 gezien en gehoord')
    expect(first).to_be_checked()
    expect(first).to_be_disabled()
    assert review_inventory(page) == after and not errors, errors
    context.close()

    context = make_context(browser)
    page = start_page(context, url)
    page.locator('#appAccountButton').click()
    page.locator('#importFile').set_input_files(download)
    page.locator('#confirmOk').click()
    expect(page.locator('.toast[data-tone="success"]')).to_contain_text('Hersteld:', timeout=15000)
    restored = review_inventory(page)
    assert restored['bytes'] == after['bytes']
    assert restored['recordings'] == after['recordings']
    assert {row['id']: row for row in restored['sightings']} == {row['id']: row for row in after['sightings']}
    open_review(page, setup['current'])
    expect(page.locator('#birdIdReviewSummary')).to_have_text('8 gehoord · 2 gezien en gehoord')
    context.close()
    print('BI-08 PASS · tien ID’s, acht gehoord en twee beide, fout/retry/dubbeltik, resultaat, filters, offline en ZIP', flush=True)


def review_partial_flow(browser, url, output):
    context = make_context(browser, workers='block')
    page = start_page(context, url)
    setup = seed_review(page, extra=16)
    photo_path = page.evaluate("""async id => {
      const { guideImageSource } = await import('/src/features/species/guideViews.js');
      const { GUIDE_PHOTOS } = await import('/src/features/species/guidePhotos.js');
      const { guideHeroPhoto } = await import('/src/features/species/detailSections.js');
      return new URL(guideImageSource(GUIDE_PHOTOS[id] || guideHeroPhoto(id)), location.href).href;
    }""", setup['species'][0])
    image_requests = []

    def missing_photo(route):
        image_requests.append(route.request.url)
        route.abort()

    page.route(photo_path, missing_photo)
    open_review(page, setup['current'])
    first_row = page.locator('.bird-id-review-row').first
    expect(first_row.locator('.bird-id-picture img')).to_have_count(0)
    expect(first_row.locator('.bird-id-picture [data-icon="bird"]')).to_be_visible()
    assert image_requests
    assert_review_sizes(page, 26)
    first = page.get_by_role('checkbox', name='Ekster ook gezien', exact=True)
    second = page.get_by_role('checkbox', name='Merel ook gezien', exact=True)
    first.click()
    second.click()
    second_id = second.get_attribute('data-bird-id-review')
    page.evaluate("""async id => {
      const { updateSighting } = await import('/src/data/sightings.js');
      await updateSighting(id, {certainty:'possible'});
    }""", second_id)
    page.locator('#birdIdReviewSave').click()
    expect(page.locator('#birdIdReviewMessage')).to_have_text('Bewaard voor Ekster. Nog niet bewaard voor Merel. Probeer opnieuw.')
    expect(second).to_be_checked()
    snapshot = page.evaluate(INVENTORY)
    assert [row['speciesName'] for row in snapshot['sightings'] if row['observationMethod'] == 'both'] == ['Ekster']
    assert next(row for row in snapshot['sightings'] if row['id'] == second_id)['certainty'] == 'possible'
    screenshot(page, output, 'ook-gezien-gedeeltelijke-opslag')
    page.evaluate("""async id => {
      const { updateSighting } = await import('/src/data/sightings.js');
      await updateSighting(id, {certainty:'certain'});
    }""", second_id)
    page.keyboard.press('Escape')
    page.get_by_role('button', name='Opslaan', exact=True).click()
    expect(page.locator('#quickAddSheet')).to_have_count(0)
    expect(page.locator('#birdIdRecent > [data-recording]')).to_have_attribute('data-recording', setup['current'])
    after = page.evaluate(INVENTORY)
    assert [row['speciesName'] for row in after['sightings'] if row['observationMethod'] == 'both'] == ['Ekster', 'Merel']
    first_id = next(row['id'] for row in snapshot['sightings'] if row['observationMethod'] == 'both')
    assert next(row for row in after['sightings'] if row['id'] == first_id) == next(row for row in snapshot['sightings'] if row['id'] == first_id)
    context.close()
    print('BI-09 PASS · 26 rijen op vier breedtes, gidsfoto-uitval, gedeeltelijke opslag, Opslaan bij Terug en veilige retry', flush=True)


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
    expect(page.locator('#birdIdReviewEmpty')).to_have_text('Geen geverifieerde soorten in deze opname')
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
    expect(page.get_by_text('Onderbroken opname bewaard', exact=True)).to_be_visible(timeout=20000)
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
            check([[9564, .94]]),
        ];
    }""")
    assert projected == [
        ['quiet', []], ['possible', []], ['unknown', []],
        ['quiet', []], ['quiet', []], ['recognized', ['sp021', 'sp045']],
        ['recognized', ['sp055']],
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
        expect(page.locator('#birdIdReviewEmpty')).to_have_text('Geen geverifieerde soorten in deze opname', timeout=20000)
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


def recognition_queue_flow(browser, url):
    context = make_context(browser, workers='block')
    page = start_page(context, url)
    evidence = page.evaluate("""async () => {
        const {startSoundRecognition,SOUND_RATE,SOUND_WINDOW_SECONDS} =
          await import('/src/features/sightings/soundRecognition.js');
        const BaseWorker = globalThis.Worker;
        const windows = [], callbacks = [];
        let worker;
        globalThis.Worker = class extends EventTarget {
          constructor() { super(); worker = this; }
          postMessage({second,samples}) { windows.push([second,samples.length]); }
          emit(data) { this.dispatchEvent(new MessageEvent('message',{data})); }
          terminate() {}
        };
        try {
          const unit = SOUND_RATE * SOUND_WINDOW_SECONDS;
          const input = new Float32Array(unit);
          const recognition = startSoundRecognition(() => {}, (_,second) => callbacks.push(second));
          const finishWindow = () => worker.emit({type:'results',results:[]});
          recognition.begin();
          recognition.push(input);
          recognition.push(input);
          const whileLoading = windows.length;
          worker.emit({type:'ready'});
          recognition.push(input);
          const whileBusy = windows.length;
          finishWindow();
          finishWindow();
          const finished = recognition.finish(() => new Float32Array(3 * unit + 120));
          finishWindow();
          finishWindow();
          recognition.stop();
          return {whileLoading,whileBusy,windows,callbacks,outcome:await finished};
        } finally { globalThis.Worker = BaseWorker; }
    }""")
    assert evidence == {
        'whileLoading': 0, 'whileBusy': 1,
        'windows': [[0, 96000], [3, 96000], [6, 96000], [9, 96000]],
        'callbacks': [0, 3, 6, 9], 'outcome': 'complete',
    }, evidence
    context.close()
    print('BI-10 PASS · vensters bij laden en bezet, op volgorde en zonder dubbele eindanalyse', flush=True)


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
    page.locator('#app-nav [data-route="sightings"]').click()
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
    parser.add_argument('--review-only', action='store_true')
    options = parser.parse_args()
    if options.evidence:
        options.evidence.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as temporary, sync_playwright() as playwright, serve(ROOT) as url:
        browser = playwright.chromium.launch(executable_path=os.environ.get('AVIANDRA_CHROMIUM'),
            args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
        download = Path(temporary) / 'aviandra-test.zip'
        if not options.review_only:
            main_flow(browser, url, options.evidence, download)
            restore_flow(browser, url, download)
            failure_flow(browser, url)
            signal_flow(browser, url)
            recognition_queue_flow(browser, url)
            viewport_flow(browser, url, options.evidence)
            finish_flow(browser, url, options.evidence)
        review_flow(browser, url, options.evidence, Path(temporary) / 'aviandra-ook-gezien.zip')
        review_partial_flow(browser, url, options.evidence)
        if options.before and options.evidence:
            with serve(options.before) as before_url:
                before_flow(browser, before_url, options.evidence)
        browser.close()


if __name__ == '__main__':
    main()
