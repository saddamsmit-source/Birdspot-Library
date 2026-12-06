"""Approved overview → history → individual record → pin with fictitious observations."""
import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from test_bird_id import make_context, screenshot, serve, start_page
from test_observation_grid import CONTRAST, SIZES, grid, tile

ROOT = Path(__file__).resolve().parents[1]
FOUR = ['sp075', 'sp037', 'sp063', 'sp030']
SEED = """async ids => {
  const {addSightings} = await import('/src/data/sightings.js');
  const {addPlace} = await import('/src/data/places.js');
  const {savePhoto} = await import('/src/data/db.js');
  const {guideHeroPhoto} = await import('/src/features/species/detailSections.js');
  const {guideDisplaySource} = await import('/src/features/species/guideViews.js');
  const {SPECIES} = await import('/src/data/species.js');
  const biesbosch = await addPlace({name:'Biesbosch', lat:51.7952, lon:4.7868});
  const dordrecht = await addPlace({name:'Dordrecht', lat:51.801, lon:4.82});
  const nearby = await addPlace({name:'Testoever', lat:51.79525, lon:4.78690});
  const rows = [];
  for (const [j, id] of ids.entries()) {
    const bird = SPECIES.find(b => b.id === id);
    const group = Array.from({length:[8,12,3,24][j]}, (_, i) => ({
      id: id + '-' + i, speciesId: id, speciesName: bird.nameNL,
      date: j === 0 ? ['2026-12-02','2026-12-02','2026-11-18','2026-11-07','2026-11-05','2026-10-25','2026-10-16','2026-10-15'][i]
        : ['','2026-12-01','2026-11-29','2026-11-28'][j],
      time: j === 0 && i < 2 ? ['10:42','08:20'][i] : null,
      identificationSource: 'self', certainty:'certain', photoIds:[],
      count: i === 0 ? 4 : 1,
      observationMethod: i < [2,0,1,4][j] ? 'both' : 'seen',
    }));
    if (j === 0) {
      for (const i of [0,1,3]) Object.assign(group[i], {placeId: biesbosch.id, lat: i === 1 ? 51.7977 : 51.7952,
        lon: i === 1 ? 4.7901 : 4.7868});
      group[2].locationName = 'Dordrecht';
      Object.assign(group[7], {placeId:dordrecht.id, lat:51.801, lon:4.82});
    }
    if (j === 1) Object.assign(group[0], {placeId:nearby.id, lat:nearby.lat, lon:nearby.lon});
    const number = [1,3,0,6][j];
    if (number) {
      // Use the existing licensed guide photo as a test-only personal attachment.
      const photo = guideHeroPhoto(id);
      const image = new Image();
      image.src = guideDisplaySource(photo);
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      canvas.getContext('2d').drawImage(image, 0, 0);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg'));
      const sighting = group.at(-1);
      for (let i=0; i<number; i++) {
        const photoId = 'test-photo-' + id + '-' + i;
        await savePhoto({id:photoId, sightingId:sighting.id, speciesId:id, type:blob.type, blob, filename:'proeffoto.jpg'});
        sighting.photoIds.push(photoId);
      }
    }
    rows.push(...group);
  }
  await addSightings(rows);
  return {biesbosch:biesbosch.id, dordrecht:dordrecht.id};
}"""


def metrics(card, expected):
    expect(card.locator('.observation-tile__facts > span > span')).to_have_text([str(n) for n in expected])


def open_detail(page, observation_id):
    page.locator(f'.observation-entry [data-id="{observation_id}"]').click()
    expect(page.locator('#detailSightingSheet[data-collection-detail]')).to_be_visible()


def back(page, selector):
    page.locator('#appBack').click()
    expect(page.locator(selector)).to_be_visible()


def four_cards(page, output, label):
    cards = page.locator('.observation-tile')
    expect(cards).to_have_count(4)
    assert cards.evaluate_all('nodes => nodes.map(n => n.dataset.collectionGroup)') == FOUR
    for card in cards.all():
        card.locator('img').evaluate("image => { image.loading = 'eager'; return image.decode(); }")
    screenshot(page, output, label)
    return cards


def approved_route(browser, url, output):
    context = make_context(browser)
    page = start_page(context, url)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    places = page.evaluate(SEED, FOUR)
    page.evaluate("sessionStorage.setItem('birdspot-sightings-view', JSON.stringify({layout:'list'}))")
    grid(page)
    kingfisher = tile(page, 'sp075')
    expect(page.locator('#sightingCards')).not_to_have_class('observation-grid--list')
    metrics(kingfisher, [8,8,2,1])
    expect(kingfisher).to_have_accessible_name('Eigen foto IJsvogel Alcedo atthis 8 waarnemingen, 8 gezien, 2 gehoord, 1 eigen foto')
    expect(page.locator('#observationTotal')).to_have_text('47')
    expect(page.locator('#observationPhotoTotal')).to_have_text('10')
    expect(page.locator('#observedSpeciesTotal')).to_have_text('4')
    expect(tile(page, 'sp063').locator('[data-cover-source="guide"] [data-icon="book"]')).to_be_visible()
    expect(kingfisher.locator('[data-cover-source="own"] [data-icon="camera"]')).to_be_visible()
    cards = four_cards(page, output, 'na-overzicht-390')
    assert cards.last.evaluate('el => el.getBoundingClientRect().bottom <= document.querySelector("#app-nav").getBoundingClientRect().top')
    assert not any('Biesbosch' in card.inner_text() for card in cards.all())

    kingfisher.click()
    expect(page.locator('#appObservationTitle')).to_have_text('IJsvogel')
    expect(page.locator('.observation-entry')).to_have_count(8)
    expect(page.locator('.observation-group__caption')).to_contain_text('8× gezien')
    assert page.locator('.observation-entry [data-id]').evaluate_all('rows => rows.map(row => row.dataset.id)') == [f'sp075-{i}' for i in range(8)]
    expect(page.locator('.observation-group__header [data-cover-source="own"]')).to_be_visible()
    screenshot(page, output, 'na-ijsvogelgeschiedenis-390')
    for index, coords in [(0,[51.7952,4.7868]), (1,[51.7977,4.7901]), (3,[51.7952,4.7868])]:
        sid = f'sp075-{index}'
        open_detail(page, sid)
        expect(page.locator('#appObservationTitle')).to_have_text('Waarneming')
        if index == 0:
            screenshot(page, output, 'na-registratie-390')
        page.get_by_role('button', name='Bekijk op kaart', exact=True).click()
        selected = page.locator(f'#mapSheetBody [data-sighting="{sid}"]')
        expect(selected).to_have_attribute('aria-current', 'true', timeout=15000)
        expect(page.locator('#mapSheetName')).to_have_text('Biesbosch')
        expect(page.locator('#mapSheetMeta')).to_contain_text(', '.join(f'{v:.6f}' for v in coords))
        expect(page.locator('.map-focused-sighting')).to_have_count(1)
        if index == 0:
            expect(page.locator('.bird-cluster-wrapper').first).to_be_attached()
        center = page.evaluate("import('/src/features/map/view.js').then(m => m.getMapView(document.querySelector('#main-view')).center)")
        assert all(abs(a - b) < .00004 for a,b in zip(center, coords)), center
        if index == 0:
            screenshot(page, output, 'na-kaartpin-390')
        page.go_back()
        expect(page.locator('#detailOpenMap')).to_be_focused()
        back(page, f'.observation-entry [data-id="{sid}"]')
        expect(page.locator(f'.observation-entry [data-id="{sid}"]')).to_be_focused()
    open_detail(page, 'sp075-2')
    expect(page.locator('.observation-record__place')).to_contain_text('Dordrecht')
    expect(page.locator('#detailOpenMap')).to_have_count(0)
    back(page, '.observation-history')
    back(page, '#sightingsTools')
    expect(kingfisher).to_be_focused()
    print('W5-01 PASS · vier soorten, 8/8/2/1, acht rijen, drie exacte pins, plek zonder pin, focus terug', flush=True)

    page.locator('#sightingsFilter-place').select_option('place:' + places['biesbosch'])
    metrics(kingfisher, [3,3,2,0])
    expect(page.locator('#observationTotal')).to_have_text('47')
    page.locator('#sightingsSearch').fill('Alcedo atthis')
    expect(page.locator('.observation-tile')).to_have_count(1)
    page.locator('#sightingsFilterBtn').click()
    for method, expected in [('seen',[3,3,2,0]), ('heard',[2,2,2,0]), ('both',[2,2,2,0])]:
        control = page.locator(f'#sightingsFilterPanel [data-observation-method="{method}"]')
        control.click()
        metrics(kingfisher, expected)
        kingfisher.click()
        expect(page.locator('.observation-entry')).to_have_count(expected[0])
        back(page, '#sightingsTools')
        expect(control).to_have_attribute('aria-pressed', 'true')
        expect(page.locator('#sightingsSearch')).to_have_value('Alcedo atthis')
        expect(kingfisher).to_be_focused()
        control.click()
    page.get_by_role('button', name='Lijst', exact=True).click()
    expect(page.locator('#sightingCards')).to_have_class('observation-grid observation-grid--list')
    expect(page.locator('.observation-tile')).to_have_count(1)
    page.locator('#sightingsSearch').fill('onbekende testsoort')
    expect(page.get_by_text('Geen waarnemingen gevonden')).to_be_visible()
    page.get_by_role('button', name='Wis filters', exact=True).click()
    expect(page.locator('.observation-tile')).to_have_count(4)
    expect(page.locator('#observationTotal')).to_have_text('47')

    kingfisher.click()
    open_detail(page, 'sp075-7')
    page.locator('.observation-detail__add summary').click()
    page.locator('#detailPhotoInput').set_input_files({
        'name': 'ongeldige-proeffoto.png', 'mimeType': 'image/png', 'buffer': b'geen afbeelding',
    })
    expect(page.locator('#detailMediaStatus')).to_contain_text('kon niet worden toegevoegd')
    page.locator('.observation-detail__menu summary').click()
    page.locator('#detailEdit').click()
    page.locator('.media-thumb__del[data-photoid="test-photo-sp075-0"]').click()
    page.locator('#addSheetSubmit').click()
    expect(page.locator('.observation-history')).to_be_visible(timeout=15000)
    back(page, '#sightingsTools')
    metrics(kingfisher, [8,8,2,0])
    expect(page.locator('#observationPhotoTotal')).to_have_text('9')
    expect(kingfisher.locator('[data-cover-source="guide"] [data-icon="book"]')).to_be_visible()
    assert not errors, errors
    context.close()
    print('W5-02 PASS · samengestelde filters, gecombineerde methoden, zoeken, wissen en gegroepeerde lijst', flush=True)
    print('W5-04 PASS · onleesbare upload geweigerd, foto uit bestaande registratie verwijderd, teller en omslag bijgewerkt', flush=True)


def viewports(browser, url, output):
    for width, height in SIZES:
        for theme in ('light', 'dark'):
            context = make_context(browser, width=width, height=height, theme=theme, workers='block')
            page = start_page(context, url)
            page.evaluate(SEED, FOUR)
            grid(page)
            cards = page.locator('.observation-tile')
            expect(cards).to_have_count(4)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            assert page.locator('#sightingsSearch, #sightingsFilter-place, #sightingsFilterBtn, #appBack, #fab, .nav-item').evaluate_all(
                'controls => controls.every(control => control.offsetHeight >= 44 && control.offsetWidth >= 44)')
            assert min(page.locator('#appObservationTitle, .observation-stats dd, .observation-tile__body strong, .observation-tile__body i, #sightingsFilterBtn').evaluate_all(CONTRAST)) >= 4.5
            cards.last.evaluate("el => el.scrollIntoView({block: 'end', behavior: 'instant'})")
            assert cards.last.evaluate('el => el.getBoundingClientRect().bottom <= document.querySelector("#app-nav").getBoundingClientRect().top + 1')
            cards.last.focus()
            page.keyboard.press('Enter')
            expect(page.locator('#appObservationTitle')).to_have_text('Pimpelmees')
            expect(page.locator('#appObservationTitle')).to_be_focused()
            back(page, '#sightingsTools')
            expect(cards.last).to_be_focused()
            if output and theme == 'dark':
                screenshot(page, output, f'na-breedte-{width}')
            context.close()
            print(f'W5-03 PASS · {width}×{height}, {theme}, toetsenbord, contrast en terug', flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--evidence', type=Path)
    parser.add_argument('--before', type=Path)
    parser.add_argument('--skip-widths', action='store_true')
    args = parser.parse_args()
    if args.evidence:
        args.evidence.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw, serve(ROOT) as url:
        browser = pw.chromium.launch()
        if args.before:
            with serve(args.before) as baseline:
                context = make_context(browser, workers='block')
                page = start_page(context, baseline)
                page.evaluate(SEED, FOUR)
                grid(page)
                four_cards(page, args.evidence, 'voor-overzicht-390')
                context.close()
        approved_route(browser, url, args.evidence)
        if not args.skip_widths:
            viewports(browser, url, args.evidence)
        browser.close()


if __name__ == '__main__':
    main()
