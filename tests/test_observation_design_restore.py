"""Approved Bird ID states and a render-only example with four existing guide photos."""
import argparse
import json
from pathlib import Path
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from test_bird_id import make_context, open_capture, screenshot, serve, start_page, stop_and_open
from test_observation_grid import CONTRAST, SIZES, grid, manual, nav, tile

ROOT = Path(__file__).resolve().parents[1]
EXAMPLE = '?voorbeeld=waarnemingen'
FOUR = ['sp075', 'sp037', 'sp063', 'sp030']
PROBE = """(() => {
  const reads = [];
  const writes = [];
  if (!new URL(location.href).searchParams.has('voorbeeld')) return;
  window.__exampleStorage = { reads, writes };
  for (const [object, method, log] of [
      [Storage.prototype, 'getItem', reads], [Storage.prototype, 'setItem', writes],
      [Storage.prototype, 'removeItem', writes], [IDBFactory.prototype, 'open', reads]]) {
    const invoke = object[method];
    object[method] = function (key, ...args) { log.push(key); return invoke.call(this, key, ...args); };
  }
})();"""


def backup(page, file):
    page.locator('#appAccountButton').click()
    with page.expect_download(timeout=30000) as captured:
        page.locator('#btnExport').click()
    captured.value.save_as(file)
    with ZipFile(file) as archive:
        manifest = json.loads(archive.read('gegevens.json'))
        rows = [manifest.get(key) for key in ('sightings', 'places', 'mediaMeta')]
    return rows


def assert_example(page):
    expect(page.get_by_text('Voorbeeldgegevens', exact=True)).to_be_visible()
    cards = page.locator('.observation-tile')
    expect(cards).to_have_count(4)
    assert cards.evaluate_all('nodes => nodes.map(n => n.dataset.collectionGroup)') == FOUR
    expect(page.locator('#observedSpeciesTotal')).to_have_text('4')
    expect(page.locator('#observationTotal')).to_have_text('5')
    expect(page.locator('#observationPhotoTotal')).to_have_text('0')
    for bird in FOUR:
        picture = tile(page, bird).locator('img')
        picture.evaluate("i => { i.loading='eager'; return i.decode(); }")
        assert picture.evaluate('i => i.naturalWidth > 100 && getComputedStyle(i).objectFit === "cover"')
        expect(tile(page, bird).locator('.observation-tile__source')).to_have_text('Gidsfoto')


def sample_routes(page, output=None):
    tile(page, 'sp030').click()
    expect(page.get_by_role('heading', name='Pimpelmees')).to_be_visible()
    expect(page.locator('#sightingCards .sight-card')).to_have_count(2)
    for row_id, text in [('example-pimpelmees-pin', 'GPS-pin'), ('example-pimpelmees-sound', 'via Bird ID')]:
        page.locator(f'[data-id="{row_id}"]').click()
        sheet = page.get_by_role('dialog', name='Pimpelmees')
        expect(sheet).to_contain_text(text)
        expect(sheet.get_by_text('Voorbeeldgegevens', exact=True)).to_be_visible()
        expect(sheet.locator('#detailEdit, #detailDelete, #detailAddPhoto, #detailSelfCheck')).to_have_count(0)
        screenshot(page, output, f'na-voorbeeld-{row_id.rsplit("-", 1)[1]}')
        sheet.locator('#detailClose').click()
        expect(sheet).to_have_count(0)
    expect(page.locator('.observation-entry__locations')).to_have_count(2)
    expect(page.locator('#sightingCards')).to_contain_text('Kaartpin')
    expect(page.locator('#sightingCards')).to_contain_text('Opnamepositie')
    page.locator('#appBack').click()
    assert_example(page)


def isolation(browser, url, output):
    context = make_context(browser)
    context.add_init_script(PROBE)
    sample = start_page(context, url + EXAMPLE)
    assert_example(sample)
    sample_routes(sample, output)
    assert sample.evaluate('__exampleStorage') == {'reads': [], 'writes': []}
    sample.close()

    normal = start_page(context, url)
    manual(normal, 'sp045', 'Merel', ('51.92081', '4.47093'))
    grid(normal)
    expect(normal.locator('#observationTotal')).to_have_text('1')
    expect(tile(normal, 'sp045')).to_be_visible()
    backup_dir = output or Path('/tmp')
    before_zip = backup(normal, backup_dir / 'herstel-prive-voor.zip')
    sample = start_page(context, url + EXAMPLE)
    assert_example(sample)
    sample_routes(sample)
    sample.locator('#sightingsSearch').fill('Pimpelmees')
    expect(sample.locator('.observation-tile')).to_have_count(1)
    assert sample.evaluate('__exampleStorage') == {'reads': [], 'writes': []}
    sample.locator('#appBack').click()
    expect(sample.locator('#screen-home')).to_be_visible(timeout=12000)
    sample.close()
    grid(normal)
    expect(normal.locator('.observation-tile')).to_have_count(1)
    expect(normal.locator('#observedSpeciesTotal')).to_have_text('1')
    expect(normal.locator('#observationTotal')).to_have_text('1')
    expect(normal.locator('#observationPhotoTotal')).to_have_text('0')
    expect(tile(normal, 'sp045')).to_be_visible()
    assert backup(normal, backup_dir / 'herstel-prive-na.zip') == before_zip
    assert len(before_zip[0]) == len(before_zip[1]) == 1
    for name in ('herstel-prive-voor.zip', 'herstel-prive-na.zip'):
        (backup_dir / name).unlink()
    context.close()
    print('H01 PASS · vier echte gidsfoto’s, twee Pimpelmees-registraties, nul profiel-/IDB-aanroepen, gelijke pins en ZIP-inhoud.', flush=True)


def visual(browser, url, output, reference=None):
    fixture = None
    for width, height in SIZES:
        context = make_context(browser, width=width, height=height, theme='dark', workers='block')
        example = start_page(context, url + EXAMPLE)
        assert_example(example)
        if fixture is None:
            fixture = example.evaluate("import('/src/features/sightings/observationExample.js').then(m => m.observationExample)")
        assert example.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert min(example.locator('.observation-stats dt, .observation-tile__body strong, .observation-tile__body i, #sightingsFilterBtn').evaluate_all(CONTRAST)) >= 4.5
        nav_label = example.locator('#app-nav [data-route="map"] span')
        assert nav_label.evaluate('s => {const r=document.createRange(); r.selectNodeContents(s); return r.getClientRects().length === 1}')
        assert example.locator('#app-nav .nav-fab-label').bounding_box()['y'] + example.locator('#app-nav .nav-fab-label').bounding_box()['height'] <= height
        screenshot(example, output, f'na-raster-{width}')
        if width == 390:
            assert example.locator('.observation-tile').last.evaluate('tile => tile.getBoundingClientRect().bottom <= document.querySelector("#app-nav").getBoundingClientRect().top')
            tile(example, 'sp030').click()
            expect(example.locator('#sightingCards .sight-card')).to_have_count(2)
            screenshot(example, output, 'na-voorbeeld-pimpelmees')
        example.close()

        page = start_page(context, url)
        capture_states(page, output, 'na', width, height, check=True)
        context.close()

        if reference:
            context = make_context(browser, width=width, height=height, theme='dark', workers='block')
            page = start_page(context, reference)
            page.evaluate("""async example => {
              const { addSightings } = await import('/src/data/sightings.js');
              await addSightings(example.sightings);
            }""", fixture)
            nav(page, 'sightings')
            expect(page.locator('.observation-tile')).to_have_count(4)
            for picture in page.locator('.observation-cover img').all():
                picture.evaluate("i => { i.loading='eager'; return i.decode(); }")
            screenshot(page, output, f'voor-raster-{width}')
            capture_states(page, output, 'voor', width, height)
            context.close()
        print(f'H02 PASS · {width}×{height}, raster en gelijke Bird ID-staten vóór en tijdens de opname.', flush=True)


def capture_states(page, output, prefix, width, height, check=False):
    page.evaluate("__birdFixture.mode = 'three'")
    open_capture(page)
    record = page.locator('#birdIdRecord')
    expect(record).to_have_text('Start opname')
    assert page.evaluate('__birdFixture.streams.length') == 0
    if check:
        expect(page.locator('#birdIdElapsed')).to_have_text('00:00')
        expect(page.locator('#birdIdElapsed')).to_be_visible()
        expect(page.locator('#birdIdSpectrogram')).to_have_attribute('data-has-sound', 'false')
        expect(page.locator('#birdIdPrivacy')).to_be_visible()
        assert page.locator('.bird-id-workspace .sheet__header').evaluate('e => getComputedStyle(e).backgroundColor') == 'rgb(243, 237, 226)'
        assert page.locator('#addSheetCancel').bounding_box()['width'] >= 44
    screenshot(page, output, f'{prefix}-bird-id-start-{width}')
    record.click()
    expect(record).to_have_text('Stop opname')
    expect(page.locator('.bird-id-detections li')).to_have_count(3, timeout=18000)
    expect(page.locator('#birdIdElapsed')).to_have_text('00:09', timeout=15000)
    if check:
        rows = page.locator('.bird-id-detections li')
        assert rows.evaluate_all('els => els.map(e => e.dataset.species)') == ['sp050', 'sp045', 'sp055']
        expect(page.locator('.bird-id-heard:visible')).to_have_count(2)
        expect(page.locator('.bird-id-previous:visible')).to_have_text('Eerder gehoord')
        expect(page.locator('#birdIdSpectrogram')).to_have_attribute('data-has-sound', 'true')
        expect(page.locator('#birdIdSignal')).to_have_text('Soort herkend')
        expect(page.locator('#birdIdMarkers span').first).to_be_visible()
        assert min(page.locator('#birdIdRecord, #birdIdElapsed, .bird-id-heard:visible, .bird-id-previous:visible').evaluate_all(CONTRAST)) >= 4.5
        dock = record.bounding_box()
        assert dock['height'] >= 44 and dock['y'] + dock['height'] <= height + 1
        assert page.locator('.bird-id-workspace').evaluate('e => getComputedStyle(e).backgroundColor') == 'rgb(243, 237, 226)'
        assert record.evaluate('e => getComputedStyle(e).backgroundColor') == 'rgb(14, 59, 40)'
    screenshot(page, output, f'{prefix}-bird-id-actief-{width}')
    stop_and_open(page)
    expect(page.locator('#birdIdRecent')).to_be_visible()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--evidence', type=Path)
    parser.add_argument('--before', type=Path)
    parser.add_argument('--audio-fixture', type=Path)
    parser.add_argument('--isolation-only', action='store_true')
    args = parser.parse_args()
    if args.evidence:
        args.evidence.mkdir(parents=True, exist_ok=True)
    with serve(ROOT) as url, sync_playwright() as pw:
        flags = ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']
        if args.audio_fixture:
            flags.append('--use-file-for-fake-audio-capture=' + str(args.audio_fixture.resolve()))
        browser = pw.chromium.launch(args=flags)
        isolation(browser, url, args.evidence)
        if not args.isolation_only:
            if args.before:
                with serve(args.before) as reference:
                    visual(browser, url, args.evidence, reference)
            else:
                visual(browser, url, args.evidence)
        browser.close()


if __name__ == '__main__':
    main()
