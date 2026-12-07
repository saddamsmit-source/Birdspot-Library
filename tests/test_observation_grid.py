"""One species tile, distinct linked observations, and independent screen themes."""
import argparse
import json
import re
import tempfile
from pathlib import Path
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from observation_test_controls import close_observation_detail
from test_bird_id import INVENTORY, make_context, screenshot, serve, start_capture, start_page, stop_and_open, file_payload

ROOT = Path(__file__).resolve().parents[1]
GPS = {'latitude': 51.9200, 'longitude': 4.4700, 'accuracy': 12}
MANUAL_PIN = ('51.92081', '4.47093')
SIZES = [(320, 568), (360, 780), (390, 844), (430, 932)]


def nav(page, name):
    page.locator(f'#app-nav [data-route="{name}"]').click()


def grid(page):
    nav(page, 'home')
    nav(page, 'sightings')
    expect(page.locator('#observationTab-all')).to_be_visible()


def tile(page, species):
    return page.locator(f'[data-collection-group="{species}"]')


def counts(page):
    return tuple(int(page.locator('#' + key).inner_text()) for key in
                 ['observedSpeciesTotal', 'observationTotal', 'observationPhotoTotal'])


def equal_dashboard(page, expected):
    assert counts(page) == expected
    nav(page, 'home')
    # 1.27.183 (akkoordbeeld 01): Home toont geen teltegels meer; alleen Media noemt een aantal, en pas vanaf 1.
    expect(page.locator('#screen-home #stat-species, #screen-home #stat-total')).to_have_count(0)
    photos = page.locator('#stat-photos .stat-tile__value')
    if expected[2]:
        expect(photos).to_have_text(str(expected[2]))
    else:
        expect(photos).to_be_hidden()
    nav(page, 'sightings')
    assert counts(page) == expected


def pick_species(page, species, name):
    page.locator('#speciesPickerBtn').click()
    page.locator('#spPickerSearch').fill(name)
    page.locator(f'#spPickerList .species-row[data-id="{species}"]').click()
    expect(page.locator('#speciesPickerOverlay')).to_have_count(0)


def saved_form(page):
    page.locator('#addSheetSubmit').click()
    expect(page.locator('#addSightingSheet')).to_have_count(0, timeout=16000)


def manual(page, species, name, pin=None):
    page.locator('#fab').click()
    page.locator('[data-quick-action="seen"]').click()
    if page.locator('#manualStepLabel').count():
        page.locator('#spPickerSearch').fill(name)
        page.locator(f'#spPickerList [data-id="{species}"]').click()
        page.locator('#sightMethodGroup [data-observation-method="seen"]').click()
        page.locator('#manualNext').click()
    else:
        pick_species(page, species, name)
    if pin:
        page.locator('#sightPinBtn').click()
        page.locator('#pinLat').fill(pin[0])
        page.locator('#pinLon').fill(pin[1])
        page.locator('#pinConfirm').click()
    saved_form(page)
    detail = page.locator('#detailSightingSheet')
    if detail.count():
        detail.locator('#detailClose').click()
        expect(detail).to_have_count(0)


def sound(page, mode, species):
    page.evaluate('(mode) => { __birdFixture.mode = mode }', mode)
    start_capture(page)
    if not species:
        expect(page.locator('#birdIdElapsed')).to_have_text('00:01', timeout=8000)
    for species_id in species:
        expect(page.locator(f'.bird-id-detections [data-species="{species_id}"]')).to_have_count(1, timeout=18000)
    stop_and_open(page)
    expect(page.locator('#birdIdRecent')).to_be_visible()


def stop_audio(page):
    recent = page.locator('#birdIdRecent')
    recent.locator('[data-play-full]').click()
    expect(recent.locator('audio')).to_be_visible()
    page.wait_for_function("document.querySelector('#birdIdRecent audio').currentTime > .1")
    recent.locator('audio').evaluate('audio => audio.pause()')


def choose_group_and_record(page, species, observation_id):
    tile(page, species).click()
    row = page.locator(f'.observation-entry__row[data-id="{observation_id}"]')
    expect(row).to_be_visible()
    row.click()
    expect(page.locator('#detailSightingSheet.open')).to_have_count(1)


def close_detail(page):
    close_observation_detail(page)


def video_payload(page):
    data = page.evaluate("""async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 120; canvas.height = 80;
      const paint = canvas.getContext('2d');
      const stream = canvas.captureStream(12);
      const recorder = new MediaRecorder(stream, {mimeType:'video/webm;codecs=vp8'});
      const chunks = [];
      const finish = new Promise(resolve => {
        recorder.ondataavailable = event => chunks.push(event.data);
        recorder.onstop = async () => resolve([...new Uint8Array(await new Blob(chunks).arrayBuffer())]);
      });
      recorder.start();
      for (let frame=0; frame<8; frame++) {
        paint.fillStyle = frame%2 ? '#0d231a' : '#f3d28a';
        paint.fillRect(0, 0, canvas.width, canvas.height);
        await new Promise(resolve => setTimeout(resolve, 85));
      }
      recorder.stop();
      stream.getTracks().forEach(track => track.stop());
      return finish;
    }""")
    return {'name': 'aviandra-test.webm', 'mimeType': 'video/webm', 'buffer': bytes(data)}


def download_zip(page, destination):
    page.locator('#appAccountButton').click()
    with page.expect_download(timeout=30000) as captured:
        page.locator('#btnExport').click()
    captured.value.save_as(destination)
    return json.loads(ZipFile(destination).read('gegevens.json'))


def restore(browser, url, archive, expected):
    context = make_context(browser)
    page = start_page(context, url)
    page.locator('#appAccountButton').click()
    page.locator('#importFile').set_input_files(archive)
    page.locator('#confirmOk').click()
    expect(page.locator('.toast[data-tone="success"]')).to_contain_text('Hersteld:', timeout=20000)
    stored = page.evaluate(INVENTORY)
    assert sorted(s['id'] for s in stored['sightings']) == sorted(s['id'] for s in expected['sightings'])
    assert len(stored['recordings']) == len(expected['recordings'])
    grid(page)
    choose_group_and_record(page, 'sp045', next(s['id'] for s in stored['sightings'] if s.get('birdIdHistory')))
    expect(page.get_by_role('button', name='Bekijk video', exact=True)).to_be_visible()
    expect(page.get_by_role('button', name='Vergroot foto', exact=True)).to_be_visible()
    expect(page.locator('.detail-recording-location')).to_contain_text('Audio verwijderd')
    context.close()


def core(browser, url, output, directory):
    context = make_context(browser)
    page = start_page(context, url)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    grid(page)
    expect(page.get_by_text('Nog geen waarnemingen.', exact=False)).to_be_visible()
    equal_dashboard(page, (0, 0, 0))

    sound(page, 'single', ['sp045'])
    stop_audio(page)
    first = page.evaluate(INVENTORY)
    assert len(first['recordings']) == len(first['sightings']) == 1
    merel_id = first['sightings'][0]['id']
    deleted_recording = first['recordings'][0]['id']
    assert first['sightings'][0]['birdnetVerification'] == 'suggested'
    assert first['sightings'][0]['count'] is None
    screenshot(page, output, 'route-01-sound-id-zojuist-opgeslagen')
    grid(page)
    equal_dashboard(page, (0, 1, 0))
    expect(tile(page, 'sp045')).to_have_count(1)
    expect(tile(page, 'sp045')).to_have_accessible_name(re.compile(r'1 waarneming, 0 gezien, 1 gehoord'))
    choose_group_and_record(page, 'sp045', merel_id)
    page.locator('#detailSelfCheck').click()
    page.locator('#selfCheckConfirm').check()
    page.locator('#selfCheckOk').click()
    expect(page.locator('#detailSightingSheet')).to_have_count(0)
    grid(page)
    equal_dashboard(page, (1, 1, 0))
    print('R01 PASS · één sessie, directe opslag zonder dubbelen, Sound ID en terugluisteren', flush=True)

    manual(page, 'sp045', 'Merel', MANUAL_PIN)
    grid(page)
    expect(tile(page, 'sp045')).to_have_attribute('data-registration-count', '2')
    expect(tile(page, 'sp045')).to_have_accessible_name(re.compile(r'2 waarnemingen, 1 gezien, 1 gehoord'))
    equal_dashboard(page, (1, 2, 0))
    manual(page, 'sp050', 'Roodborst')
    sound(page, 'multi', ['sp045', 'sp050'])
    mixed = page.evaluate(INVENTORY)
    latest = next(record for record in mixed['recordings'] if record['id'] != deleted_recording)
    linked = {row['speciesId']: row for row in mixed['sightings'] if row.get('birdId', {}).get('recordingId') == latest['id']}
    assert set(linked) == {'sp045', 'sp050'}
    assert linked['sp045']['birdId']['moments'][0]['start'] == 0
    assert linked['sp050']['birdId']['moments'][0]['start'] >= 3
    grid(page)
    expect(tile(page, 'sp050')).to_have_attribute('data-registration-count', '2')
    expect(tile(page, 'sp045')).to_have_attribute('data-registration-count', '3')
    print('R02 PASS · beide invoervolgordes, één soortkaart per soort, aparte tijdfragmenten', flush=True)

    tile(page, 'sp045').click()
    expect(page.locator('.observation-entry')).to_have_count(3)
    screenshot(page, output, 'route-02-merel-met-beide-bronnen')
    entry = page.locator('.observation-entry').filter(has=page.locator(f'[data-id="{merel_id}"]'))
    entry.locator('button').click()
    page.locator('#detailOpenRecordingMap').click()
    expect(page.locator('#mapRecordingFocus')).to_contain_text('Opnamepositie')
    expect(page.locator('.map-recording-position')).to_have_count(1)
    expect(page.locator('.bird-pin')).to_have_count(1)
    screenshot(page, output, 'route-03-opnamepositie-op-kaart')
    page.locator('#mapRecordingFocus').get_by_role('button', name='Open waarneming').click()
    expect(page.locator('#detailSightingSheet.open')).to_have_count(1)
    expect(page.locator('.detail-recording-location')).to_contain_text('Opnamepositie')
    close_detail(page)
    grid(page)
    manual_id = next(row['id'] for row in mixed['sightings'] if row['speciesId'] == 'sp045' and not row.get('birdId'))
    choose_group_and_record(page, 'sp045', manual_id)
    page.get_by_role('button', name='Bekijk op kaart', exact=True).click()
    expect(page.locator(f'#mapSheetBody [data-sighting="{manual_id}"]')).to_have_attribute('aria-current', 'true')
    screenshot(page, output, 'route-04-handmatige-kaartpin')
    page.locator('#mapSheetClose').click()
    context.set_geolocation({'latitude': 51.92112, 'longitude': 4.47103, 'accuracy': 10})
    page.locator('#mapLocateBtn').click()
    page.locator('#mapAddPinBtn').click()
    expect(page.locator('#mapPinConfirm')).to_be_enabled(timeout=13000)
    page.locator('#mapPinConfirm').click()
    pick_species(page, 'sp037', 'Putter')
    saved_form(page)
    grid(page)
    expect(tile(page, 'sp037')).to_have_attribute('data-registration-count', '1')
    print('R03 PASS · opnamepositie en pin op Kaarten, registratie terug, kaart-only soort', flush=True)

    nav(page, 'species')
    page.locator('#speciesCollection').click()
    page.locator('#speciesSearch').fill('Merel')
    page.locator('[data-guide-bird="sp045"][data-own-sightings]').click()
    expect(tile(page, 'sp045')).to_be_visible()
    expect(page.locator('#sightingCards [data-collection-group]')).to_have_count(1)
    guide_photo = tile(page, 'sp045').locator('img').get_attribute('src')
    await_own_cover = """async image => {
      const {savePhoto} = await import('/src/data/db.js');
      const img = new Image(); img.src = image; await img.decode();
      const canvas = document.createElement('canvas'); canvas.width=img.width; canvas.height=img.height;
      canvas.getContext('2d').drawImage(img, 0, 0);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg'));
      await savePhoto({id:'guide-sp045-hero',speciesId:'sp045',type:'image/jpeg',blob,
        guideCoverFirst:true,addedAt:new Date().toISOString(),filename:'test-hoofdfoto.jpg'});
    }"""
    page.evaluate(await_own_cover, guide_photo)
    grid(page)
    expect(tile(page, 'sp045').locator('.observation-tile__source')).to_have_text('Eigen soortfoto')
    tile(page, 'sp045').click()
    page.locator('#observationGuide').click()
    expect(page.locator('.signature-species-detail-overlay')).to_be_visible()
    expect(page.locator('.sd-guide-stock img')).to_have_attribute('src', guide_photo)
    expect(page.locator('.sd-guide-action,.sd-guide-cover-choices')).to_have_count(0)
    page.locator('#sdTab-mijn').click()
    expect(page.get_by_role('button', name='Bekijk mijn waarnemingen', exact=True)).to_be_visible()
    expect(page.locator('#sdMineStats, #sdWherePlaces')).to_have_count(0)
    expect(page.locator('#speciesDetailPhotos img')).to_have_attribute('src', re.compile('^blob:'))
    page.locator('#sdAllSightings').click()
    expect(tile(page, 'sp045').locator('img')).to_have_attribute('src', re.compile('^blob:'))
    expect(tile(page, 'sp045').locator('.observation-tile__source')).to_have_text('Eigen soortfoto')
    print('R04 PASS · canoniek soort-ID, redactionele gidsfoto en oude eigen soortfoto vindbaar op de persoonlijke route', flush=True)

    choose_group_and_record(page, 'sp045', merel_id)
    before_media = page.evaluate(INVENTORY)['sightings']
    page.locator('#detailPhotoInput').set_input_files([])
    page.locator('#detailPhotoInput').set_input_files({'name': 'kapot.png', 'mimeType': 'image/png', 'buffer': b'ongeldig'})
    expect(page.locator('#detailMediaStatus')).to_contain_text('kon niet worden toegevoegd')
    page.evaluate('__birdFixture.failWrite=true')
    page.locator('#detailPhotoInput').set_input_files(file_payload((30, 60, 110)))
    expect(page.locator('#detailMediaStatus')).to_contain_text('Onvoldoende opslagruimte')
    page.evaluate('__birdFixture.failWrite=false')
    assert page.evaluate(INVENTORY)['sightings'] == before_media
    page.locator('#detailPhotoInput').set_input_files(file_payload((30, 60, 110)))
    expect(page.locator('#detailMediaStatus')).to_have_text('Foto toegevoegd.')
    page.locator('#detailVideoInput').set_input_files(video_payload(page))
    expect(page.locator('#detailMediaStatus')).to_have_text('Film toegevoegd.')
    expect(page.get_by_role('button', name='Bekijk video', exact=True)).to_be_visible()
    page.get_by_role('button', name='Bekijk video', exact=True).click()
    expect(page.locator('.lightbox video, .video-lightbox video').first).to_be_visible()
    page.wait_for_function('document.querySelector("video[controls]").currentTime > 0.05')
    page.keyboard.press('Escape')
    screenshot(page, output, 'route-05-foto-en-video-bij-een-registratie')
    saved = page.evaluate(INVENTORY)['sightings']
    assert all(len(s['photoIds']) == (2 if s['id'] == merel_id else 0) for s in saved)
    close_detail(page)
    grid(page)
    equal_dashboard(page, (3, 6, 1))
    print('R05 PASS · foto en video bij één record, afspelen, annuleren, ongeldig en opslagfout', flush=True)

    archive_prior = directory / 'aviandra-grid-prior.zip'
    prior_data = download_zip(page, archive_prior)
    prior_data['sightings'][0].update(notes='Gewijzigd in de herstelproef', updatedAt='2030-01-01T10:00:00.000Z')
    revised = directory / 'aviandra-grid-herstelproef.zip'
    with ZipFile(archive_prior) as original, ZipFile(revised, 'w') as archive:
        for name in original.namelist():
            contents = json.dumps(prior_data).encode() if name == 'gegevens.json' else original.read(name)
            archive.writestr(name, contents)
    page.locator('#importFile').set_input_files(revised)
    page.locator('#confirmOk').click()
    expect(page.locator('.toast[data-tone="success"]')).to_contain_text('Hersteld:', timeout=20000)
    expect(page.locator('#btnRestore')).to_be_visible()
    grid(page)
    choose_group_and_record(page, 'sp045', merel_id)
    page.locator('#detailRemoveBirdIdAudio').click()
    page.locator('#birdIdRemoveDialog .confirm-cancel').click()
    assert len(page.evaluate(INVENTORY)['recordings']) == 2
    page.locator('#detailRemoveBirdIdAudio').click()
    page.locator('#birdIdRemoveDialog .btn-danger').click()
    expect(page.locator('#detailMediaStatus')).to_contain_text('Detecties zijn behouden')
    expect(page.locator('.detail-recording-location')).to_contain_text('Audio verwijderd')
    close_detail(page)
    grid(page)
    sound(page, 'zero', [])
    zero = page.evaluate(INVENTORY)
    expect(page.locator('#birdIdRecent')).to_contain_text('0 detecties')
    page.locator('#birdIdRecent [data-remove-recording]').click()
    page.locator('#birdIdRemoveDialog .btn-danger').click()
    expect(page.locator('#birdIdRecent')).to_have_count(0)
    expect(page.locator('.bird-id-summary')).to_contain_text('1 opname')
    assert len(zero['sightings']) == len(page.evaluate(INVENTORY)['sightings']) == 6
    archive = directory / 'aviandra-grid-restore.zip'
    data = download_zip(page, archive)
    assert all(item['id'] != deleted_recording for item in data['mediaMeta'])
    assert sum(bool(item.get('birdId')) for item in data['mediaMeta']) == 1
    kinds = {item['type'].split('/')[0] for item in data['mediaMeta']}
    assert {'image', 'video', 'audio'} <= kinds
    deleted = next(row for row in data['sightings'] if row['id'] == merel_id)
    assert deleted['birdIdHistory']['moments'] and not deleted.get('birdId') and len(deleted['photoIds']) == 2
    reference = page.evaluate(INVENTORY)
    restore(browser, url, archive, reference)
    page.locator('#btnRestore').click()
    page.locator('#confirmOk').click()
    expect(page.locator('.toast[data-tone="success"]')).to_contain_text('Teruggezet naar vorige toestand')
    assert not any(item['id'] == deleted_recording for item in page.evaluate(INVENTORY)['recordings'])

    page.wait_for_function('navigator.serviceWorker.controller', timeout=45000)
    context.set_offline(True)
    page.reload(wait_until='domcontentloaded')
    grid(page)
    expect(tile(page, 'sp045')).to_have_attribute('data-registration-count', '3')
    page.locator('#observationTab-sound').click()
    page.locator('[data-bird-id-species="sp045"]').first.click()
    page.locator('.bird-id-recording[open] [data-play-full]').click()
    page.wait_for_function("document.querySelector('.bird-id-recording[open] audio').currentTime > .1")
    assert not errors, errors
    context.close()
    print('R06 PASS · statistische gelijkheid, opnameverwijdering inclusief nul detecties, ZIP en offline', flush=True)


VISUAL_IDS = ['sp075', 'sp037', 'sp063', 'sp030', 'sp507']

CONTRAST = r"""elements => elements.map(el => {
  const luminance = color => color.match(/[\d.]+/g).slice(0,3).map(n => {
    const c=Number(n)/255; return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
  }).reduce((sum,c,i)=>sum+c*[.2126,.7152,.0722][i],0);
  let base=el;
  while (base && getComputedStyle(base).backgroundColor==='rgba(0, 0, 0, 0)') base=base.parentElement;
  const [a,b]=[luminance(getComputedStyle(el).color),luminance(getComputedStyle(base).backgroundColor)].sort((x,y)=>x-y);
  return (b+.05)/(a+.05);
})"""


def visual_seed(page):
    page.evaluate("""async ids => {
      const {addSightings} = await import('/src/data/sightings.js');
      const {SPECIES} = await import('/src/data/species.js');
      const {guideHeroPhoto} = await import('/src/features/species/detailSections.js');
      const {guideDisplaySource} = await import('/src/features/species/guideViews.js');
      const {savePhoto} = await import('/src/data/db.js');
      const rows = [];
      for (const [index, id] of ids.entries()) {
        const bird = SPECIES.find(b => b.id === id);
        for (let n=0; n<[8, 12, 3, 24, 1][index]; n++) rows.push({
          id: 'grid-fixture-'+index+'-'+n, speciesId: id, speciesName: bird.nameNL, photoIds: [],
          date: '2026-11-' + String(28-index).padStart(2,'0'), count:1, certainty:'certain',
          observationMethod:'seen', identificationSource:'self', locationName: 'Testgebied',
        });
        if (![0, 1, 3].includes(index)) continue;
        const photo = guideHeroPhoto(id);
        const image = new Image(); image.src=guideDisplaySource(photo); await image.decode().catch(() => {});
        if (!image.naturalWidth) continue;
        const canvas = document.createElement('canvas'); canvas.width=image.naturalWidth; canvas.height=image.naturalHeight;
        canvas.getContext('2d').drawImage(image, 0, 0);
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg'));
        await savePhoto({id:'guide-'+id+'-hero', speciesId:id, type:'image/jpeg', blob, guideCoverFirst:true,filename:'test-hoofdfoto.jpg'});
        const photoId='test-foto-'+id;
        await savePhoto({id:photoId, speciesId:id, sightingId:rows.at(-1).id,type:'image/jpeg',blob,filename:'test-foto.jpg'});
        rows.at(-1).photoIds.push(photoId);
      }
      await addSightings(rows);
    }""", VISUAL_IDS)


def visual(browser, url, output, before=False):
    for width, height in SIZES:
        for theme in ('dark', 'light'):
            context = make_context(browser, width=width, height=height, theme=theme, workers='block')
            page = start_page(context, url)
            visual_seed(page)
            nav(page, 'sightings')
            prefix = 'voor' if before else 'na'
            if not before:
                expect(tile(page, 'sp075')).to_contain_text('IJsvogel')
                expect(tile(page, 'sp075').locator('.observation-tile__source')).to_have_text('Eigen foto')
                expect(tile(page, 'sp063').locator('.observation-tile__source')).to_have_text('Gidsfoto')
                page.locator('#sightingCards').evaluate("""grid => {
                  const n = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
                  if (n !== 2) throw Error('Verwacht twee kolommen, gevonden '+n);
                }""")
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                # Read rendered covers in one browser task. Decoding can replace a guide image
                # with a personal image between Playwright's locator resolution and evaluation.
                cover_styles = page.evaluate("""() => [...document.querySelectorAll('#sightingCards .observation-cover img')]
                  .map(img => [img.closest('[data-collection-group]').dataset.collectionGroup,
                    getComputedStyle(img).objectFit, img.classList.contains('is-personal') ? 'contain' : 'cover'])""")
                assert cover_styles and all(actual == expected for _, actual, expected in cover_styles), cover_styles
                assert page.locator('#sightingsSearch, #sightingsFilter-place, #sightingsFilterBtn').evaluate_all(
                    'buttons => buttons.every(b => b.offsetHeight >= 44 && b.offsetWidth >= 44)')
                assert min(page.locator('#appObservationTitle, .observation-stats dt, .observation-tile__body strong, .observation-tile__body i, #sightingsFilterBtn').evaluate_all(CONTRAST)) >= 4.5
            else:
                page.locator('#sightingCards .sight-card').first.wait_for()
            screenshot(page, output, f'{prefix}-raster-{width}-{theme}')
            nav(page, 'map')
            expect(page.locator('#app-nav [data-route="map"]')).to_have_attribute('aria-current', 'page')
            if not before:
                assert page.locator('#app-nav [data-route="map"] span').evaluate(
                    's => {const r=document.createRange(); r.selectNodeContents(s); return r.getClientRects().length === 1}')
            page.evaluate("__birdFixture.mode = 'three'")
            start_capture(page)
            expect(page.locator('.bird-id-detections li')).to_have_count(3, timeout=18000)
            expect(page.locator('#birdIdElapsed')).to_have_text('00:09', timeout=9000)
            if not before:
                expect(page.locator('.bird-id-detections .is-heard')).to_have_count(2)
                expect(page.locator('.bird-id-previous:visible')).to_have_text('Eerder gehoord')
                assert page.locator('.bird-id-workspace').evaluate("e => getComputedStyle(e).backgroundColor") == 'rgb(243, 237, 226)'
                stop = page.locator('#birdIdRecord').bounding_box()
                assert stop['height'] >= 44 and stop['y'] + stop['height'] <= height
                assert min(page.locator('#birdIdRecord, #birdIdElapsed, .bird-id-heard:visible, .bird-id-previous:visible').evaluate_all(CONTRAST)) >= 4.5
            screenshot(page, output, f'{prefix}-bird-id-{width}-{theme}')
            page.locator('#birdIdRecord').click()
            context.close()
            print(f'R07 PASS · {prefix} {width}×{height}, {theme}', flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--evidence', type=Path)
    parser.add_argument('--before', type=Path)
    parser.add_argument('--audio-fixture', type=Path)
    parser.add_argument('--skip-visual', action='store_true')
    parser.add_argument('--visual-only', action='store_true')
    args = parser.parse_args()
    if args.evidence:
        args.evidence.mkdir(parents=True, exist_ok=True)
    with serve(ROOT) as url, tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        flags = ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']
        if args.audio_fixture:
            flags.append('--use-file-for-fake-audio-capture=' + str(args.audio_fixture.resolve()))
        browser = pw.chromium.launch(args=flags)
        if not args.visual_only:
            core(browser, url, args.evidence, Path(work))
        if not args.skip_visual:
            visual(browser, url, args.evidence)
            if args.before:
                with serve(args.before) as before_url:
                    visual(browser, before_url, args.evidence, before=True)
        browser.close()


if __name__ == '__main__':
    main()
