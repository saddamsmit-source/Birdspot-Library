"""Manual observation through the real navigation, storage, catalogue, map and media paths."""
import argparse
import io
import json
import math
import re
import struct
import wave
from pathlib import Path
from zipfile import ZipFile

from playwright.sync_api import TimeoutError, expect, sync_playwright
from observation_test_controls import close_observation_detail
from test_bird_id import INVENTORY, file_payload, make_context, screenshot, serve, start_page, open_capture
from test_observation_grid import SIZES, nav

ROOT = Path(__file__).resolve().parents[1]
VERSION = re.search(r"APP_VERSION = '([^']+)'", (ROOT / 'sw.js').read_text()).group(1)
PIN = ('52.09320', '5.12231')
PLACE = 'Park aan het water'


def stored(page):
    return page.evaluate(INVENTORY)['sightings']


def start_manual(page):
    page.locator('#fab').click()
    page.locator('[data-quick-action="seen"]').click()
    expect(page.locator('#manualStepLabel')).to_have_text('Stap 1 van 4')


def select(page, query, species):
    page.locator('#spPickerSearch').fill(query)
    page.locator(f'#spPickerList [data-id="{species}"]').click()
    expect(page.locator('#manualStepLabel')).to_have_text('Stap 2 van 4')


def method(page, key):
    page.locator(f'#sightMethodGroup [data-observation-method="{key}"]').click()
    expect(page.locator('#manualStepLabel')).to_have_text('Stap 3 van 4')


def choose_pin(page, lat, lon):
    page.locator('#sightPinBtn').click()
    page.locator('#pinLat').fill(lat)
    page.locator('#pinLon').fill(lon)
    page.locator('#pinConfirm').click()
    expect(page.locator('#manualStepLabel')).to_have_text('Stap 4 van 4')


def save(page):
    page.locator('#addSheetSubmit').evaluate('(button) => { button.click(); button.click(); }')
    expect(page.locator('#detailSightingSheet')).to_be_visible(timeout=16000)


def audio_payload():
    buffer = io.BytesIO()
    with wave.open(buffer, 'wb') as audio:
        audio.setparams((1, 2, 8000, 0, 'NONE', 'not compressed'))
        audio.writeframes(b''.join(struct.pack('<h', int(1800 * math.sin(i / 10))) for i in range(4000)))
    return {'name': 'voorbeeld.wav', 'mimeType': 'audio/wav', 'buffer': buffer.getvalue()}


def assert_photo(page, selector, source):
    frame = page.locator(selector)
    expect(frame.locator('.observation-tile__source')).to_have_text(source)
    frame.locator('img').evaluate("image => { image.loading = 'eager'; return image.decode(); }")


def upload(page, kind, payload):
    menu = page.locator('.observation-detail__add')
    if not menu.evaluate('menu => menu.open'):
        menu.locator('summary').click()
    expect(menu).to_contain_text('Bij deze waarneming van')
    expect(menu.locator(f'#detailAdd{kind}')).to_be_visible()
    page.locator(f'#detail{kind}Input').set_input_files(payload)
    expect(page.locator('#detailMediaStatus')).to_contain_text('toegevoegd.', timeout=15000)


def core(browser, url, evidence):
    context = make_context(browser)
    page = start_page(context, url)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    start_manual(page)
    search = page.locator('#spPickerSearch')
    search.fill('pimpel')
    row = page.locator('#spPickerList [data-id="sp030"]')
    expect(row).to_contain_text('Cyanistes caeruleus')
    row.locator('img').evaluate('image => image.decode()')
    assert row.locator('img').evaluate("""async image => {
      const {guideThumbnail} = await import('/src/features/species/detailSections.js');
      const {guideImageSource} = await import('/src/features/species/guideViews.js');
      return image.src === guideImageSource(guideThumbnail('sp030'));
    }""")
    screenshot(page, evidence, '01-welke-vogel')
    absent = page.evaluate("""async () => {
      const [{SPECIES}, {guideThumbnail}] = await Promise.all([
        import('/src/data/species.js'), import('/src/features/species/detailSections.js')]);
      return SPECIES.find(bird => !guideThumbnail(bird.id));
    }""")
    search.fill(absent['nameSci'])
    fallback = page.locator(f'#spPickerList [data-id="{absent["id"]}"]')
    expect(fallback.locator('[data-icon="bird"]')).to_be_visible()
    expect(fallback.locator('img')).to_have_count(0)
    search.fill('kool')
    search.fill('cyanistes caeruleus')
    expect(row).to_be_visible()
    select(page, 'Cyanistes caeruleus', 'sp030')
    method(page, 'heard')
    expect(page.locator('#sightDate')).not_to_have_value('')
    page.locator('#sightTime').fill('10:48')
    page.locator('#manualPrevious').click()
    expect(page.locator('[data-observation-method="heard"]')).to_have_attribute('aria-pressed', 'true')
    screenshot(page, evidence, '02-hoe-waargenomen')
    method(page, 'heard')
    expect(page.locator('#sightTime')).to_have_value('10:48')
    screenshot(page, evidence, '03-datum-en-tijd')
    page.locator('#manualNext').click()
    page.locator('#manualUseGps').click()
    expect(page.locator('#manualGpsStatus')).to_have_text('Huidige locatie gekozen.')
    choose_pin(page, *PIN)
    choose_pin(page, '52.09420', PIN[1])
    expect(page.locator('#sightLocation')).to_be_visible()
    page.locator('#sightLocation').fill(PLACE)
    expect(page.locator('#manualMapPin')).to_be_visible()
    expect(page.locator('#coordsHint')).to_contain_text('52.09420')
    if evidence:
        try:
            page.locator('#manualMap .leaflet-tile-loaded').first.wait_for(timeout=9000)
        except TimeoutError:
            print('MANUAL kaarttegels niet beschikbaar voor screenshot', flush=True)
    page.locator('#sightLocation').evaluate('element => element.blur()')
    screenshot(page, evidence, '04-locatie')
    page.locator('#addSheetCancel').click()
    page.get_by_role('button', name='Verder bewerken').click()
    expect(page.locator('#sightLocation')).to_have_value(PLACE)
    page.evaluate('__birdFixture.failWrite = true')
    page.locator('#addSheetSubmit').click()
    expect(page.locator('#addSheetSubmit')).to_be_enabled(timeout=12000)
    expect(page.locator('#sightLocation')).to_have_value(PLACE)
    assert not stored(page)
    page.evaluate('__birdFixture.failWrite = false')
    save(page)
    record, = stored(page)
    assert (record['speciesId'], record['observationMethod'], record['time'], record['lat']) == ('sp030', 'heard', '10:48', 52.0942)
    assert record['placeId'] and not record['photoIds']
    assert_photo(page, '#detailSightingSheet [data-observation-cover]', 'Gidsfoto')
    expect(page.locator('.observation-detail__photo-badge')).to_have_count(0)
    expect(page.locator('.toast.show[data-tone="success"]')).to_have_count(0)
    screenshot(page, evidence, '06-detail')
    page.locator('#detailOpenMap').click()
    expect(page.locator('#mapSheetName')).to_have_text(PLACE, timeout=16000)
    expect(page.locator(f'[data-sighting="{record["id"]}"]')).to_have_attribute('aria-current', 'true')
    page.locator('#placeMediaAdd').click()
    expect(page.locator('.place-media-choices')).to_contain_text(PLACE)
    page.locator('#placeMediaInput').set_input_files(file_payload((155, 94, 41), 'plekfoto.png'))
    expect(page.locator('#placeMedia img[alt="plekfoto.png"]')).to_be_visible(timeout=15000)
    page.go_back()
    expect(page.locator('#detailSightingSheet .sheet__title')).to_have_text('Pimpelmees')
    page.locator('#detailClose').click()
    page.locator('#sightingsFilterBtn').click()
    page.locator('[data-observation-layout="list"]').click()
    page.locator('#sightingsFilterBtn').click()
    tile = page.locator('[data-collection-group="sp030"]')
    assert_photo(page, '[data-collection-group="sp030"] [data-observation-cover]', 'Gidsfoto')
    screenshot(page, evidence, '05-mijn-waarnemingen')
    tile.click()
    card = page.locator(f'.observation-entry__row[data-id="{record["id"]}"]')
    expect(card).to_contain_text('Gehoord')
    expect(card).to_contain_text(PLACE)
    card.click()
    upload(page, 'Photo', file_payload((220, 55, 25)))
    upload(page, 'Photo', file_payload((25, 115, 220)))
    upload(page, 'Audio', audio_payload())
    assert_photo(page, '#detailSightingSheet [data-observation-cover]', 'Eigen foto')
    expect(page.get_by_role('button', name='Vergroot foto', exact=True)).to_have_count(2)
    expect(page.locator('#detailSightingSheet [data-observation-method="heard"]')).to_have_text('Gehoord')
    ids = stored(page)[0]['photoIds']
    page.locator('#detailChangeCover').click()
    page.locator(f'#detailCoverDialog [data-choice="{ids[1]}"]').click()
    expect(page.locator('#detailMediaStatus')).to_have_text('Omslag bijgewerkt.')
    assert stored(page)[0]['coverPhotoId'] == ids[1]
    page.locator('#detailChangeCover').click()
    page.get_by_role('button', name='Automatische omslag').click()
    page.wait_for_function("() => JSON.parse(localStorage.getItem('birdspot-sightings')).sightings[0].coverPhotoId === null")
    expect(page.locator('#detailMediaStatus')).to_have_text('Omslag bijgewerkt.')
    assert stored(page)[0]['coverPhotoId'] is None
    close_observation_detail(page)
    expect(card).to_be_focused()
    start_manual(page)
    select(page, 'koolmees', 'sp029')
    method(page, 'both')
    page.locator('#manualNext').click()
    page.locator('#manualPlace').select_option(record['placeId'])
    expect(page.locator('#sightLocation')).to_have_value(PLACE)
    assert page.locator('#sightLocation').evaluate('el => el.readOnly')
    save(page)
    records = stored(page)
    assert len(records) == 2 and {row['placeId'] for row in records} == {record['placeId']}
    assert next(row for row in records if row['speciesId'] == 'sp029')['time'] is None
    page.locator('#detailClose').click()
    page.locator('#appAccountButton').click()
    with page.expect_download(timeout=30000) as downloaded:
        page.locator('#btnExport').click()
    with ZipFile(downloaded.value.path()) as archive:
        backup = json.loads(archive.read('gegevens.json'))
    media = backup['mediaMeta']
    assert sum(item['sightingId'] == record['id'] for item in media) == 3
    assert any(item['placeId'] == record['placeId'] and not item['sightingId'] for item in media)
    target = make_context(browser)
    fresh = start_page(target, url)
    fresh.locator('#appAccountButton').click()
    fresh.locator('#importFile').set_input_files({
        'name': 'aviandra-proef.zip', 'mimeType': 'application/zip',
        'buffer': downloaded.value.path().read_bytes(),
    })
    fresh.locator('#confirmOk').click(timeout=15000)
    fresh.wait_for_function("() => JSON.parse(localStorage.getItem('birdspot-sightings') || '{}').sightings?.length === 2", timeout=25000)
    assert {row['id'] for row in stored(fresh)} == {row['id'] for row in records}
    sizes_script = """async ids => {
      const {getPhoto} = await import('/src/data/db.js');
      return Promise.all(ids.map(async id => {
        const photo = await getPhoto(id);
        const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', await photo.blob.arrayBuffer()));
        return [photo.id, photo.sightingId, photo.placeId, Array.from(hash)];
      }));
    }"""
    media_ids = [item['id'] for item in media]
    assert page.evaluate(sizes_script, media_ids) == fresh.evaluate(sizes_script, media_ids)
    target.close()
    page.evaluate('navigator.serviceWorker.ready')
    context.set_offline(True)
    page.reload(wait_until='domcontentloaded')
    expect(page.locator('#appVersion')).to_contain_text(VERSION, timeout=18000)
    assert {row['id'] for row in stored(page)} == {row['id'] for row in records}
    nav(page, 'home')
    open_capture(page)
    expect(page.locator('#birdIdElapsed')).to_have_text('00:00')
    assert not errors, errors
    context.close()
    print('MANUAL PASS · search, four steps, GPS, placed and moved pin, existing place, cancel, storage error, double submit, map return, media, cover, ZIP, offline', flush=True)


def widths(browser, url):
    for theme in ('light', 'dark'):
        for width, height in SIZES:
            context = make_context(browser, width=width, height=height, theme=theme, gps=False)
            context.add_init_script("""(() => {
              const original = navigator.permissions.query.bind(navigator.permissions);
              navigator.permissions.query = descriptor => descriptor.name === 'geolocation'
                ? Promise.resolve({state: 'denied'}) : original(descriptor);
            })()""")
            page = start_page(context, url)
            start_manual(page)
            select(page, 'pimpel', 'sp030')
            method(page, 'seen')
            expect(page.locator('#manualNext')).to_be_in_viewport()
            page.locator('#manualNext').click()
            expect(page.locator('#addSheetSubmit')).to_be_in_viewport()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            assert page.locator('#addSheetCancel, #manualPrevious, #addSheetSubmit, #manualUseGps').evaluate_all(
                'buttons => buttons.every(button => button.offsetHeight >= 44 && button.offsetWidth >= 44)')
            page.locator('#manualUseGps').click()
            expect(page.locator('#manualGpsStatus')).to_contain_text('Kies handmatig een pin.')
            choose_pin(page, *PIN)
            expect(page.locator('#sightLocation')).to_be_visible()
            context.close()
            print(f'MANUAL PASS · {width}×{height}, {theme}, GPS geweigerd', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--evidence', type=Path)
    parser.add_argument('--core-only', action='store_true')
    options = parser.parse_args()
    if options.evidence:
        options.evidence.mkdir(parents=True, exist_ok=True)
    with serve(ROOT) as url, sync_playwright() as pw:
        browser = pw.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
        core(browser, url, options.evidence)
        if not options.core_only:
            widths(browser, url)
        browser.close()
