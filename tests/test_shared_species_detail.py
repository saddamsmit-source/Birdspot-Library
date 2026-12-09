"""Catalogue and interaction checks for the shared Aviandra species detail."""
import re
import threading

from playwright.sync_api import expect, sync_playwright
from test_species_redesign import Server, Quiet, clip, close_species, guide, layout

CATALOGUE_CHECK = r"""async ({start,amount}) => {
  const {SPECIES} = await import('/src/data/species.js');
  const {LIFE} = await import('/src/data/speciesLife.js');
  const {guideHeroPhoto,guideOverviewPhotos,recognitionPanel,statusPanel,wherePanel} =
    await import('/src/features/species/detailSections.js');
  const {GUIDE_ILLUSTRATIONS} = await import('/src/features/species/guideMedia.js');
  const {releasedGuidePhotos} = await import('/src/features/species/guideHeroSets.js');
  const {guideRecognition,guideRecognitionRows} = await import('/src/features/species/guideRecognition.js');
  const {hasSpeciesModel} = await import('/src/features/species/model3dEntry.js');
  const rows = new Map([...document.querySelectorAll('#speciesList .species-row')]
    .map(row => [row.dataset.id,row]));
  const assert = (valid,subject,message) => {
    if (!valid) throw Error(subject + ': ' + message);
  };
  const names = ['Herkenning', 'Leefwijze', 'Waar', 'Mijn waarnemingen'];
  const signature = element => {
    const snapshot = element.cloneNode(true);
    // The browse controls depend on how the card was opened. The catalogue
    // comparison covers the species content supplied by the detail sections.
    for (const controls of snapshot.querySelectorAll('.guide-browse-controls')) controls.remove();
    // The live weather content has its own assertions in test_photography_design.py.
    for (const field of snapshot.querySelectorAll(
      '[data-species-photo-conditions] :is(.photo-conditions__place span, .photo-conditions__status strong, li)'
    )) field.textContent = '';
    const references = [...snapshot.querySelectorAll('[href],[src],[data-guide-image]')]
      .flatMap(node => ['href','src','data-guide-image'].map(attr => node.getAttribute(attr)).filter(Boolean));
    return JSON.stringify([snapshot.textContent.replace(/\s+/g,' ').trim(),references]);
  };
  const expectedMarkup = document.createElement('template');
  const expected = html => {
    expectedMarkup.innerHTML = html;
    return signature(expectedMarkup.content.cloneNode(true));
  };
  const counts = {species:0,tabs:0,hero:0,fallback:0,galleries:0,audio:0,models:0};
  assert(rows.size === SPECIES.length,'catalogue','row count differs from source catalogue');
  for (const species of SPECIES.slice(start,start+amount)) {
    const id = species.id;
    const row = rows.get(id);
    assert(row,'catalogue','missing row for ' + id);
    row.querySelector('.species-row__name').click();
    const sheet = document.querySelector('.guide-detail.open');
    assert(sheet?.dataset.speciesId === id,id,'shared detail or matching species ID missing');
    assert(sheet.querySelector('h2')?.textContent === species.nameNL,id,'Dutch name');
    assert(sheet.querySelector('[lang=la]').textContent === species.nameSci,id,'scientific name');
    if (species.nameEN) {
      assert(sheet.querySelector('[lang=en]')?.textContent === species.nameEN,id,'English name');
    }
    const illustrations = releasedGuidePhotos(id, GUIDE_ILLUSTRATIONS);
    const images = [...illustrations, ...guideOverviewPhotos(species)];
    const hero = illustrations[0] || guideHeroPhoto(id);
    if (hero) {
      const source = hero.aiGenerated ? hero.preview : hero.image;
      assert(sheet.querySelector('.sd-hero-photo img')?.src.endsWith(source),id,'canonical hero');
      const credit = sheet.querySelector('.signature-species-detail-image .photo-info');
      assert(Boolean(credit) === Boolean(hero.author && hero.license),id,'canonical hero credits');
      if (hero.aiGenerated) {
        assert(credit.querySelector('.photo-visible-credit')?.textContent === 'AI · Artlist',
          id,'visible AI credit');
      }
      counts.hero++;
    } else {
      assert(sheet.querySelector('.guide-hero-missing'),id,'missing-photo fallback');
      counts.fallback++;
    }
    const thumbs = [...sheet.querySelectorAll('.guide-gallery-thumb[data-gallery-image] img')];
    assert(thumbs.length === images.length,id,'available photo strip');
    assert(sheet.querySelector('.guide-gallery-strip').hidden === (images.length < 2),id,'one or no photo needs no strip');
    const galleryIds = thumbs.map(img => new URL(img.parentElement.parentElement.dataset.galleryImage,location.href).pathname);
    assert(galleryIds.every(path => images.some(photo => path.endsWith(photo.image))) &&
      (!galleryIds.length || galleryIds[0].endsWith(images[0].image)),id,'photo strip sources and canonical first photo');
    if (thumbs.length > 1) counts.galleries++;
    assert(new Set(thumbs.map(img => img.parentElement.parentElement.dataset.galleryImage)).size === images.length,
      id,'distinct image sources in a single gallery');
    assert(!sheet.querySelector('.guide-recognition-rows img'),id,'recognition rows use text and gallery links');
    assert(!sheet.hasAttribute('data-blue-tit-photo-trial'),id,'4K trial must be opt-in');
    assert(Boolean(sheet.querySelector('[data-open-species-model]')) === hasSpeciesModel(id),id,'available 3D action');
    if (hasSpeciesModel(id)) counts.models++;

    const recognition = expected(recognitionPanel(species,LIFE[id],true,
      guideRecognitionRows(guideRecognition(species,images))));
    const life = expected(statusPanel(species,LIFE[id]));
    const where = expected(wherePanel(species,images[0] || hero));
    const recognitionContent = sheet.querySelector('#guideRecognition');
    const lifeContent = sheet.querySelector('[data-species-life]');
    const until = performance.now() + 1500;
    while ((signature(lifeContent) !== life ||
      signature(recognitionContent) !== recognition) && performance.now() < until) {
      await new Promise(resolve => setTimeout(resolve,0));
    }
    assert(signature(recognitionContent) === recognition,id,'recognition, comparisons, audio and credits');
    assert(signature(lifeContent) === life,id,'life and seasonal facts');
    assert(signature(sheet.querySelector('#sdPanel-waar')) === where,id,'distribution and habitat facts');
    assert(sheet.querySelector('#sdPanel-mijn #sdAllSightings'),id,'personal sightings outlet');
    const localAudio = Boolean(sheet.querySelector('#sdVoice audio'));
    assert(Boolean(sheet.querySelector('.guide-audio-toggle')) === localAudio,id,'playback requires available local audio');
    assert(sheet.querySelector('[data-guide-anchor=sdVoice]').hidden === !sheet.querySelector('#sdVoice').firstElementChild,
      id,'sound shortcut requires content');
    if (localAudio) counts.audio++;
    const tabs = [...sheet.querySelectorAll('[role=tab]')];
    assert(JSON.stringify(tabs.map(tab => tab.textContent.trim())) === JSON.stringify(names),id,'four tab labels');
    assert(tabs.every(tab => sheet.querySelector('#' + tab.getAttribute('aria-controls'))),id,'tab panel targets');
    for (const tab of tabs) {
      tab.click();
      assert(tab.getAttribute('aria-selected') === 'true' &&
        !sheet.querySelector('#' + tab.getAttribute('aria-controls')).hidden,id,'tab accessibility');
      counts.tabs++;
    }
    sheet.querySelector('.signature-species-detail-close').click();
    assert(!document.querySelector('.guide-detail.open'),id,'return to guide');
    counts.species++;
  }
  return {counts,total:SPECIES.length};
}"""


def catalogue(browser, url):
    checked = 0
    total = None
    counts = {}
    while total is None or checked < total:
        # A fresh page keeps the browser from retaining media for the whole catalogue.
        with browser.new_context(viewport={'width': 390, 'height': 844},
                                 reduced_motion='reduce', service_workers='block') as context:
            context.route(re.compile(r'^https://'), lambda route: route.abort())
            page = context.new_page()
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(url, wait_until='domcontentloaded')
            page.locator('#birdspotSplash').wait_for(state='detached', timeout=20000)
            guide(page)
            page.locator('#speciesShowAll').click()
            result = page.evaluate(CATALOGUE_CHECK, {'start': checked, 'amount': 60})
            assert not errors, errors
        batch = result['counts']
        assert batch['species'] > 0
        total = result['total']
        checked += batch['species']
        for key, value in batch.items():
            counts[key] = counts.get(key, 0) + value
        print(f'Catalogue {checked}/{total}', flush=True)
    assert checked == total
    print('PASS catalogue:', counts)


CASES = (
    ('sp030', 'Pimpelmees'),
    ('sp058', 'Fluiter'),
    ('sp089', 'Wilde Eend'),
    ('sp075', 'IJsvogel'),
    ('sp593', 'Noordse Waterlijster'),
)


def browser_review(browser, url):
    for width, height in ((320, 568), (390, 844), (1366, 1024)):
        context = browser.new_context(viewport={'width': width, 'height': height},
                                      is_mobile=width < 700, has_touch=width < 700,
                                      color_scheme='light', reduced_motion='reduce')
        page = context.new_page()
        page.goto(url, wait_until='domcontentloaded')
        page.locator('#birdspotSplash').wait_for(state='detached', timeout=20000)
        page.evaluate("""async () => {
          const {addSightings} = await import('/src/data/sightings.js');
          await addSightings([{id:'detail-qa-pimpel',date:'2026-12-03',speciesId:'sp030',
            observationMethod:'both',locationName:'Testtuin',certainty:'certain',identificationSource:'self'}]);
        }""")
        guide(page)
        if width == 390:
            page.wait_for_function('navigator.serviceWorker.controller !== null', timeout=30000)
        detail = page.locator('.guide-detail.open')
        for index, (sid, species) in enumerate(CASES):
            search = page.locator('#speciesSearch')
            search.fill(species)
            if sid == 'sp030':
                page.locator('[data-quick-filter=group]').click()
                page.locator('#guideGroupFilter').select_option('10')
                page.locator('#guideFilterClose').click()
            page.locator(f'.species-row[data-id="{sid}"] .species-row__name').click()
            expect(detail).to_have_attribute('data-species-id', sid)
            expect(detail.locator('h2').first).to_have_text(species)
            expect(detail.locator('.sheet')).to_have_css('background-color', 'rgb(17, 18, 16)')
            layout(page,'.guide-detail .sheet')
            if width == 390 and index < 3:
                clip(page, 'Soortdetail-' + species.replace(' ', '-'), '.sd-hero-photo img')
            for label in ('Leefwijze', 'Waar', 'Mijn waarnemingen', 'Herkenning'):
                tab = detail.get_by_role('tab', name=label, exact=True)
                tab.click()
                expect(tab).to_have_attribute('aria-selected', 'true')
                expect(detail.get_by_role('tabpanel', name=label, exact=True)).to_be_visible()
                if label == 'Mijn waarnemingen' and sid == 'sp030':
                    expect(detail.locator('#sdAllSightings')).to_have_text('Bekijk mijn waarnemingen')
            if sid == 'sp030':
                player = detail.locator('.guide-audio-toggle')
                player.click()
                expect(player).to_have_attribute('aria-label','Pauzeer opname')
                player.click()
                gallery = detail.locator('[data-gallery-index="1"]')
                gallery.click()
                expect(gallery).to_have_attribute('aria-pressed','true')
                expect(page.locator('.sd-photo-viewer')).to_be_visible()
                zoom = page.get_by_role('button',name='Inzoomen',exact=True)
                zoom.click()
                expect(page.locator('.sd-photo-viewport')).to_have_class(re.compile('is-zoomed'))
                page.get_by_role('button',name='Sluit foto',exact=True).click()
                page.go_back()
                expect(detail).to_have_count(0)
                expect(search).to_have_value('Pimpelmees')
                expect(page.locator('#guideGroupFilter')).to_have_value('10')
                page.locator('#guideAll').click()
                continue
            if sid == 'sp058':
                expect(detail.locator('#sdVoice')).to_contain_text('Zang en roep')
                expect(detail.locator('.guide-audio-toggle')).to_have_count(0)
                expect(detail.get_by_role('button',name='Vergelijk met Fitis',exact=True)).to_be_visible()
                expect(detail.get_by_role('button',name='3D bekijken',exact=True)).to_be_disabled()
                expect(detail.locator('.guide-audio-unavailable')).to_contain_text('Nog geen opname')
            elif sid == 'sp089':
                expect(detail.locator('#sdPanel-herkenning')).to_contain_text('Eclipskleed')
            elif sid == 'sp075':
                detail.locator('[data-open-species-model]').click()
                expect(page.locator('.m3d-overlay')).to_have_attribute('data-m3d-state','ready',timeout=35000)
                page.go_back()
                expect(page.locator('.m3d-overlay')).to_have_count(0)
            elif sid == 'sp593':
                expect(detail.get_by_text('Gidsfoto ontbreekt',exact=True)).to_be_visible()
                expect(detail.locator('.sd-hero-photo')).to_have_count(0)
                expect(detail.locator('.guide-gallery-strip')).to_be_hidden()
                expect(detail.locator('[data-guide-anchor=sdVoice]')).to_be_hidden()
            close_species(page)

        if width == 390:
            context.set_offline(True)
            page = context.new_page()
            page.goto(url, wait_until='domcontentloaded')
            page.locator('#birdspotSplash').wait_for(state='detached',timeout=20000)
            guide(page)
            page.locator('#speciesSearch').fill('Pimpelmees')
            page.locator('.species-row[data-id=sp030] .species-row__name').click()
            page.locator('.sd-hero-photo img').evaluate('img=>img.decode()')
            page.locator('#sdTab-mijn').click()
            expect(page.locator('#sdAllSightings')).to_have_text('Bekijk mijn waarnemingen')
            page.locator('#sdTab-herkenning').click()
            page.locator('.guide-audio-toggle').click()
            expect(page.locator('.guide-audio-toggle')).to_have_attribute('aria-label','Pauzeer opname')
        context.close()
        print(f'PASS {width}×{height}: Pimpelmees, Fluiter, Wilde Eend, IJsvogel (3D), Noordse Waterlijster (zonder gidsfoto).')


def main():
    with Server(('127.0.0.1',0),Quiet) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url = f'http://127.0.0.1:{server.server_address[1]}/'
        browser = pw.chromium.launch()
        catalogue(browser,url)
        browser_review(browser,url)


if __name__ == '__main__':
    main()
