"""Focused regression of the Aviandra guide, shared detail and collection.

Run with python tests/test_species_redesign.py. AVIANDRA_SPECIES_SHOTS can point
to an output directory for desktop/mobile screenshots (fixture data only).
"""
import os
import re
import threading
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from test_species_detail import Quiet, Server

SHOTS = os.environ.get("AVIANDRA_SPECIES_SHOTS")
if SHOTS:
    Path(SHOTS).mkdir(parents=True, exist_ok=True)

FIXTURES = """async () => {
  const {addSightings} = await import('/src/data/sightings.js');
  const {savePhoto} = await import('/src/data/db.js');
  const base = {date:'2026-12-03',certainty:'certain',identificationSource:'self'};
  await addSightings([
    {...base,id:'qa-pimpel-1',speciesId:'sp030',observationMethod:'both',photoIds:['qa-pimpel-photo']},
    {...base,id:'qa-pimpel-2',speciesId:'sp030',observationMethod:'seen'},
    {...base,id:'qa-goudhaan-1',speciesId:'sp063',observationMethod:'heard',audioIds:['qa-goudhaan-audio']},
    {...base,id:'qa-ijsvogel-1',speciesId:'sp075',observationMethod:'seen'},
    {...base,id:'qa-koolmees-1',speciesId:'sp029',observationMethod:'seen'},
    {...base,id:'qa-vuurgoudhaan-mogelijk',speciesId:'sp064',observationMethod:'seen',certainty:'possible'},
  ]);
  const image = await (await fetch('/assets/species/sp030.webp')).blob();
  const bitmap = await createImageBitmap(image);
  const canvas = new OffscreenCanvas(bitmap.width,bitmap.height);
  canvas.getContext('2d').drawImage(bitmap,0,0);
  const blob = await canvas.convertToBlob({type:'image/jpeg',quality:.85});
  await savePhoto({id:'guide-sp030-hero',speciesId:'sp030',guideCoverFirst:true,type:blob.type,blob});
  await savePhoto({id:'qa-pimpel-photo',speciesId:'sp030',sightingId:'qa-pimpel-1',type:blob.type,blob});
  const audio = await (await fetch('/assets/species/audio/sp030-song.mp3')).blob();
  await savePhoto({id:'qa-goudhaan-audio',speciesId:'sp063',sightingId:'qa-goudhaan-1',kind:'sighting-audio',type:audio.type,blob:audio});
}"""


def guide(page):
    page.locator('.nav-item[data-route="species"]').click()
    expect(page.locator('#speciesSearch')).to_be_visible()


def open_species(page, query):
    page.locator('#speciesSearch').fill(query)
    page.locator('.species-row__name').first.click()
    return page.locator('.guide-detail.open .sheet[role="dialog"]')


def close_species(page):
    page.locator('.guide-detail.open .signature-species-detail-close').click()
    expect(page.locator('.guide-detail')).to_have_count(0)


def clip(page, name, image_selector=None):
    if not SHOTS:
        return
    if image_selector:
        page.locator(image_selector).first.evaluate('img => img.decode()')
    page.locator('body').evaluate('el => document.activeElement?.blur()')
    page.screenshot(path=str(Path(SHOTS) / f'{name}.png'), animations='disabled')


def layout(page, screen):
    report = page.evaluate(r"""selector => {
      const area = document.querySelector(selector);
      const boundary = area.getBoundingClientRect();
      const clipped = [...area.querySelectorAll('.guide-button, .guide-photo-card, .sd-tab, .species-row__name, .signature-species-star, .guide-detail-tiles button')]
        .filter(el => el.getClientRects().length > 0)
        .map(el => [el.textContent.trim(), el.getBoundingClientRect()])
        .filter(([,box]) => box.width < 43.9 || box.height < 43.9
          || box.left < -1 || box.right > innerWidth + 1);
      const tokens = getComputedStyle(area.closest('.guide-page,.guide-detail'));
      const level = name => tokens.getPropertyValue('--guide-'+name).trim().match(/\w{2}/g)
        .map(hex => parseInt(hex,16)/255)
        .map(v => v<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4)
        .reduce((sum,v,index)=>sum+v*[.2126,.7152,.0722][index],0);
      const palette = ['ground','card','soft'].flatMap(bg => ['ink','muted','gold'].map(fg=>[bg,fg]));
      palette.push(['selected','selected-ink']);
      const minContrast = Math.min(...palette.map(([bg,fg]) => {
        const a = level(bg), b=level(fg);
        return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      }));
      return { overflow:area.scrollWidth - area.clientWidth, clipped:clipped.map(([label,rect])=>[label,rect.width,rect.height]), width:boundary.width, minContrast };
    }""", screen)
    assert report['overflow'] <= 1 and not report['clipped'] and report['minContrast'] >= 4.5, report


def mobile_workflow(browser, url):
    context = browser.new_context(viewport={'width':390,'height':844},is_mobile=True,
                                  has_touch=True, color_scheme='dark',reduced_motion='reduce')
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(url,wait_until='domcontentloaded')
    page.locator('#birdspotSplash').wait_for(state='detached',timeout=20000)
    guide(page)
    expect(page.get_by_role('button',name='A–Z',exact=True)).to_have_attribute('aria-pressed','true')
    page.locator('#speciesSearch').fill('goudhaan')
    expect(page.locator('#guideResultCount')).to_have_text('2 soorten')
    expect(page.locator('#guide-letter-G')).to_contain_text('Goudhaantje')
    expect(page.locator('#guide-letter-V')).to_contain_text('Vuurgoudhaan')
    letters = page.locator('#guideLetter')
    assert letters.locator('option').all_text_contents() == ['Ga naar letter','G','V']
    letters.select_option('V')
    expect(page.locator('#guide-label-V')).to_be_focused()
    page.locator('#speciesSearch').fill('Cyanistes caeruleus')
    expect(page.locator('#guideResultCount')).to_have_text('1 soort')
    page.locator('#speciesSearch').fill('Pimpelmees')
    page.locator('[data-quick-filter=group]').click()
    page.locator('#guideGroupFilter').select_option('10')
    page.locator('#guideFilterClose').click()
    page.locator('[data-quick-filter=status]').click()
    page.locator('[data-cat=standvogel]').click()
    page.locator('[data-quick-filter=region]').click()
    page.locator('[data-region=bos]').click()
    page.locator('[data-region=stedelijk]').click()
    page.locator('#guideFilterClose').click()
    expect(page.locator('#guideResultCount')).to_have_text('1 soort')
    assert page.locator('#guideActiveFilters button').count() == 4
    page.locator('.species-row__name').click()
    page.go_back()
    expect(page.locator('.guide-detail')).to_have_count(0)
    expect(page.locator('#speciesSearch')).to_have_value('Pimpelmees')
    assert page.locator('#guideActiveFilters button').count() == 4
    page.locator('#guideAll').click()
    expect(page.locator('#speciesSearch')).to_have_value('Pimpelmees')
    expect(page.locator('#guideActiveFilters')).to_be_hidden()
    page.locator('#speciesSearch').fill('geen testresultaat')
    expect(page.get_by_text('Geen soorten gevonden binnen deze selectie.')).to_be_visible()
    page.locator('#guideClearSearch').click()
    assert int(page.locator('#guideResultCount').inner_text().split()[0]) > 500
    page.locator('#speciesSearch').fill('goudhaan')
    page.locator('#main-view').evaluate('el => el.scrollTop=0')
    clip(page,'01-az-mobile','#guide-letter-G img')
    page.locator('#speciesSearch').fill('')
    page.locator('[data-guide-view="Groepen"]').click()
    expect(page.locator('[data-guide-group="10"]')).to_have_attribute('aria-pressed','true')
    expect(page.get_by_role('heading',name='Groep 10',exact=True)).to_be_visible()
    page.locator('#speciesSearch').fill('Pimpelmees')
    clip(page,'02-groepen-mobile','#speciesList .species-row img')
    expect(page.locator('#guideResultCount')).to_have_text('1 soort')
    page.locator('#speciesList [data-id="sp030"] .species-row__name').click()
    close_species(page)
    expect(page.locator('#speciesSearch')).to_have_value('Pimpelmees')
    expect(page.locator('[data-guide-group="10"]')).to_have_attribute('aria-pressed','true')
    page.locator('[data-guide-view="A–Z"]').click()
    page.locator('#guideAll').click()
    detail=open_species(page,'Pimpelmees')
    expect(detail.get_by_role('heading',name='Pimpelmees')).to_be_visible()
    expect(detail.locator('.signature-species-detail-image img')).to_be_visible()
    page.context.grant_permissions(['clipboard-read','clipboard-write'])
    detail.get_by_role('button',name='Deel deze soort').click()
    expect(detail.get_by_role('status').filter(has_text='Link naar de soort gekopieerd.')).to_be_visible()
    assert page.evaluate('navigator.clipboard.readText()') == url + '?soort=sp030'
    clip(page,'05-detail-mobile','.signature-species-detail-image img')
    second=detail.locator('[data-gallery-index="1"]')
    second.click()
    expect(second).to_have_attribute('aria-pressed','true')
    viewer=page.locator('.sd-photo-viewer')
    expect(viewer.locator('.sd-photo-frame img')).to_have_attribute('src',second.get_attribute('data-gallery-image'))
    viewer.get_by_role('button',name='Inzoomen').click()
    expect(viewer.locator('.sd-photo-viewport')).to_have_class(re.compile('is-zoomed'))
    viewer.get_by_role('button',name='Sluit foto').click()
    expect(second).to_have_attribute('aria-pressed','true')
    play=detail.get_by_role('button',name='Speel opname af')
    play.click()
    expect(detail.get_by_role('button',name='Pauzeer opname')).to_be_visible()
    assert detail.locator('#sdVoice audio').first.evaluate('el => Number.isFinite(el.duration) && el.duration > 0')
    detail.get_by_role('button',name='Pauzeer opname').click()
    for tab in ['herkenning','status','waar','mijn']:
        detail.locator('#sdTab-'+tab).click()
        expect(detail.locator('#sdPanel-'+tab)).to_be_visible()
        detail.locator('#sdPanel-'+tab).evaluate('el => el.scrollIntoView()')
        clip(page,'06-detail-'+tab+'-mobile')
    detail.get_by_role('tab',name='Herkenning',exact=True).click()
    detail.locator('[data-guide-anchor=guideHabitat]').click()
    expect(detail.locator('#guideHabitat')).to_be_focused()
    detail.get_by_role('tab',name='Herkenning',exact=True).click()
    detail.locator('[data-guide-anchor=guideDistribution]').click()
    expect(detail.locator('#guideDistribution')).to_be_focused()
    detail.get_by_role('tab',name='Herkenning',exact=True).click()
    detail.locator('[data-guide-anchor=sdVoice]').click()
    expect(detail.locator('#sdVoice')).to_be_focused()
    primary = detail.locator('#sdVoice audio').first
    expect(primary).to_be_visible()
    expect(primary).to_have_attribute('controls', '')
    expect(detail.locator('.guide-bird-facts').get_by_text('Lengte',exact=True)).to_be_visible()
    expect(detail.locator('#sdPanel-herkenning .sd-tile__label').get_by_text('Lengte',exact=True)).to_have_count(1)
    detail.locator('#sdTab-herkenning').focus()
    page.keyboard.press('ArrowRight')
    expect(detail.locator('#sdTab-status')).to_be_focused()
    detail.get_by_role('button',name='Vergelijk met Koolmees',exact=True).click()
    expect(page.get_by_role('dialog', name='Vergelijk soorten')).to_be_visible()
    page.go_back()
    expect(page.get_by_role('dialog', name='Vergelijk soorten')).to_have_count(0)
    expect(detail.locator('.signature-species-detail-intro h2')).to_have_text('Pimpelmees')
    expect(detail.locator('#sdTab-status')).to_have_attribute('aria-selected','true')
    expect(second).to_have_attribute('aria-pressed','true')
    detail.get_by_role('button',name='Voeg toe aan favorieten: Pimpelmees').click()
    detail.get_by_role('tab',name='Herkenning',exact=True).click()
    detail.locator('[data-open-species-model]').click()
    expect(page.locator('.m3d-overlay')).to_have_attribute('data-m3d-state','ready',timeout=35000)
    page.go_back()
    expect(page.locator('.m3d-overlay')).to_have_count(0)
    expect(detail.locator('#sdTab-herkenning')).to_have_attribute('aria-selected','true')
    expect(second).to_have_attribute('aria-pressed','true')
    close_species(page)
    page.locator('#speciesFilterPanelToggle').click()
    page.locator('#speciesOnlyFavorites').click()
    page.locator('#guideFilterClose').click()
    expect(page.locator('#guideResultCount')).to_have_text('1 soort')
    page.locator('#speciesSearch').fill('koolmees')
    expect(page.locator('#guideResultCount')).to_have_text('0 soorten')
    page.locator('#guideAll').click()
    page.locator('#speciesSearch').fill('')
    page.locator('#speciesCollection').click()
    expect(page.locator('.guide-empty')).to_contain_text('nog geen soorten')
    page.evaluate(FIXTURES)
    page.reload(wait_until='domcontentloaded')
    page.locator('#birdspotSplash').wait_for(state='detached',timeout=20000)
    if not page.locator('#speciesSearch').is_visible():
        guide(page)
    expect(page.locator('#guideResultCount')).to_have_text('5 soorten')
    expect(page.locator('#guideCollectionCounts')).to_have_count(0)
    own = page.locator('[data-guide-bird=sp030]')
    expect(own).to_contain_text('Gidsbeeld')
    expect(own.locator('img')).to_have_attribute('src',re.compile('/assets/species/'))
    heard = page.locator('[data-guide-bird=sp063]')
    expect(heard).to_contain_text('Bekijk mijn waarnemingen')
    assert 'gezien' not in heard.inner_text()
    page.locator('#main-view').evaluate('el => el.scrollTop=0')
    clip(page,'07-mijn-soorten-mobile','.guide-personal-card img')
    own.click()
    expect(page.locator('#sightingsChips')).to_contain_text('Pimpelmees')
    expect(page.locator('[data-collection-group="sp030"]')).to_have_attribute('data-registration-count', '2')
    expect(page.locator('[data-collection-group="sp030"] img')).to_have_attribute('src',re.compile('^blob:'))
    page.go_back()
    expect(page.locator('#speciesCollection')).to_have_attribute('aria-selected','true')
    expect(own).to_contain_text('Bekijk mijn waarnemingen')
    page.locator('[data-collection=discover]').click()
    page.locator('#speciesSearch').fill('goudhaan')
    expect(page.locator('#guideResultCount')).to_have_text('0 soorten')
    page.locator('#speciesSearch').fill('mees')
    expect(page.locator('#guideResultCount')).not_to_have_text('0 soorten')
    page.locator('#speciesSearch').fill('vink')
    page.locator('#main-view').evaluate('el => el.scrollTop=0')
    clip(page,'08-nog-ontdekken-mobile','.guide-personal-card img')
    discover = page.locator('.guide-personal-card').first
    discover.click()
    expect(detail).to_be_visible()
    close_species(page)
    expect(discover).to_be_focused()
    page.locator('#fab').click()
    expect(page.get_by_role('heading',name='Toevoegen')).to_be_visible()
    page.go_back()
    expect(page.get_by_role('heading',name='Toevoegen')).to_have_count(0)
    page.wait_for_function('navigator.serviceWorker.controller',timeout=35000)
    page.evaluate("async () => (await navigator.serviceWorker.ready).active.state")
    context.set_offline(True)
    page.reload(wait_until='domcontentloaded')
    page.locator('#birdspotSplash').wait_for(state='detached',timeout=20000)
    if not page.locator('#speciesSearch').is_visible():
        guide(page)
    expect(page.locator('[data-collection=discover]')).to_have_attribute('aria-pressed','true')
    page.locator('[data-collection=mine]').click()
    page.locator('#speciesSearch').fill('Pimpelmees')
    expect(own).to_contain_text('Gidsbeeld')
    own.click()
    expect(page.locator('#sightingsChips')).to_contain_text('Pimpelmees')
    expect(page.locator('#sightingsResult')).to_contain_text('2')
    assert not errors, errors
    context.close()
    print('PASS mobile: filters, alfabet, groepen, media, detailtabs, vergelijking, 3D, favorieten, collectie, centrale +, offline en terug.')


def desktop_workflow(browser,url):
    context=browser.new_context(viewport={'width':1366,'height':1024},color_scheme='dark',reduced_motion='reduce')
    page=context.new_page()
    page.goto(url,wait_until='domcontentloaded')
    page.locator('#birdspotSplash').wait_for(state='detached',timeout=20000)
    guide(page)
    page.locator('#speciesSearch').fill('goudhaan')
    clip(page,'01-az-desktop','#guide-letter-G img')
    page.locator('#guideLetter').select_option('V')
    expect(page.locator('#guide-label-V')).to_be_focused()
    page.locator('#speciesSearch').fill('')
    page.locator('[data-guide-view="Groepen"]').click()
    page.locator('#speciesSearch').fill('Pimpelmees')
    clip(page,'02-groepen-desktop','#speciesList .species-row img')
    page.locator('[data-guide-view="A–Z"]').click()
    page.locator('#guideAll').click()
    detail=open_species(page,'Pimpelmees')
    layout(page,'.guide-detail .sheet')
    clip(page,'05-detail-desktop','.signature-species-detail-image img')
    for tab in ['herkenning','status','waar','mijn']:
        detail.locator('#sdTab-'+tab).click()
        detail.locator('#sdPanel-'+tab).evaluate('el => el.scrollIntoView()')
        clip(page,'06-detail-'+tab+'-desktop')
    close_species(page)
    detail=open_species(page,'Middelste Bonte Specht')
    close_species(page)
    page.locator('#speciesSearch').fill('')
    page.evaluate(FIXTURES)
    page.locator('#speciesCollection').click()
    expect(page.locator('#guideCollectionCounts')).to_have_count(0)
    clip(page,'07-mijn-soorten-desktop','.guide-personal-card img')
    page.locator('[data-collection=discover]').click()
    page.locator('#speciesSearch').fill('vink')
    clip(page,'08-nog-ontdekken-desktop','.guide-personal-card img')
    page.goto(url + '?soort=sp030',wait_until='domcontentloaded')
    page.locator('#birdspotSplash').wait_for(state='detached',timeout=20000)
    expect(page.locator('.guide-detail h2').first).to_have_text('Pimpelmees')
    context.close()
    print('PASS desktop: alle hoofdweergaven op 1366 px, inclusief de vier detailtabs.')


def small_viewports(browser,url):
    for width,height,theme in [(320,568,'light'),(320,568,'dark'),(360,780,'dark'),(430,932,'light')]:
        context=browser.new_context(viewport={'width':width,'height':height},
                                    is_mobile=True,has_touch=True,color_scheme=theme,reduced_motion='reduce')
        page=context.new_page()
        page.goto(url,wait_until='domcontentloaded')
        page.locator('#birdspotSplash').wait_for(state='detached',timeout=20000)
        guide(page)
        layout(page,'.guide-page')
        detail=open_species(page,'Amerikaanse Goudplevier')
        layout(page,'.guide-detail .sheet')
        close_species(page)
        detail=open_species(page,'Noordse Waterlijster')
        expect(detail.get_by_text('Gidsfoto ontbreekt')).to_be_visible()
        layout(page,'.guide-detail .sheet')
        if width == 320 and theme == 'light':
            clip(page,'09-ontbrekend-beeld-320x568-licht')
        close_species(page)
        if width == 320 and theme == 'light':
            page.locator('#speciesSearch').fill('goudhaan')
            clip(page,'10-az-320x568-licht','.species-row__thumb img')
        context.close()
        print(f'PASS {width}×{height} {theme}: overloop en tikdoelen, lange naam, ontbrekend beeld.')


def blue_tit_photo_trial(browser, url):
    roles = ('Hoofdfoto', 'Zijaanzicht', 'Driekwartaanzicht', 'In vlucht', 'Natuurlijke scène', 'Juveniel')
    trial_url = url + '?soort=sp030&fotoproef=pimpelmees'
    for width, height in ((320, 568), (390, 844)):
        context = browser.new_context(viewport={'width': width, 'height': height},
                                      is_mobile=True, has_touch=True, reduced_motion='reduce')
        page = context.new_page()
        page.goto(trial_url, wait_until='domcontentloaded')
        page.locator('#birdspotSplash').wait_for(state='detached', timeout=20000)
        page.wait_for_function('navigator.serviceWorker.controller !== null', timeout=30000)
        page.reload(wait_until='domcontentloaded')
        detail = page.locator('.guide-detail[data-blue-tit-photo-trial]')
        expect(detail.get_by_role('heading', name='Pimpelmees')).to_be_visible()
        hero = detail.locator('.sd-guide-stock .sd-hero-photo')
        strip = detail.locator('.guide-gallery-strip')
        assert strip.evaluate('el => el.scrollWidth > el.clientWidth')
        layout(page, '.guide-detail .sheet')
        assert hero.locator('img').evaluate("img => getComputedStyle(img).objectFit") == 'contain'
        hero.tap()
        viewer = page.locator('.sd-photo-viewer.is-gallery')
        expect(viewer.locator('.sd-photo-caption strong')).to_have_text(roles[0])
        expect(viewer.locator('[data-step="-1"]')).to_be_disabled()
        for index, role in enumerate(roles):
            if index:
                viewer.get_by_role('button', name=f'Volgende foto: {role}').tap()
            image = viewer.locator('.sd-photo-frame img')
            expect(viewer.locator('.sd-photo-caption strong')).to_have_text(role)
            expect(image).to_have_js_property('naturalWidth', 3840)
            assert image.evaluate('img => img.naturalWidth') == 3840
            expect(viewer.locator('.photo-info summary')).to_be_visible()
            viewer.get_by_role('button', name='Inzoomen').tap()
            expect(viewer.locator('.sd-photo-viewport')).to_have_class(re.compile('is-zoomed'))
        viewer.get_by_role('button', name='Sluit foto').tap()
        thumb = strip.locator('[data-gallery-index="5"]')
        thumb.tap()
        expect(viewer.locator('.sd-photo-frame img')).to_have_attribute('src',thumb.get_attribute('data-gallery-image'))
        viewer.get_by_role('button', name='Sluit foto').tap()
        expect(thumb).to_have_attribute('aria-pressed', 'true')
        expect(detail.locator('#guideGalleryLabel')).to_have_text('Juveniel')
        assert hero.locator('img').evaluate('async img => { await img.decode(); return img.naturalWidth; }') == 3840
        clip(page, f'11-pimpelmees-fotoproef-{width}', '.sd-hero-photo img')
        if width == 390:
            context.set_offline(True)
            page = context.new_page()
            page.goto(trial_url, wait_until='domcontentloaded')
            restored = page.locator('.guide-detail[data-blue-tit-photo-trial] .sd-hero-photo img')
            assert restored.evaluate('async img => { await img.decode(); return img.naturalWidth; }') == 3840
            preview = page.locator('.guide-gallery-strip [data-gallery-index="1"] img')
            expect(preview).to_have_js_property('naturalWidth', 320)
        context.close()
        print(f'PASS {width}×{height}: zes 4K-proeffoto’s, fotostrook, beeldwisseling vanaf hoofdfoto, credits en zoom.')


def three_species_views(browser, url):
    for width, height in ((320, 568), (390, 844)):
        context = browser.new_context(viewport={'width': width, 'height': height},
                                      is_mobile=True, has_touch=True, reduced_motion='reduce')
        page = context.new_page()

        def capture(name, selector):
            if not SHOTS:
                return
            if width == 320:
                page.set_viewport_size({'width':width,'height':760})
            page.locator('#main-view').evaluate('el => el.scrollTop=0')
            if name == 'Groepen':
                page.locator('.guide-family-strip').evaluate("""async el => {
                  const bounds=el.getBoundingClientRect();
                  const imgs=[...el.querySelectorAll('img')].filter(img=>{
                    const box=img.getBoundingClientRect();
                    return box.right > bounds.left && box.left < bounds.right;
                  });
                  await Promise.all(imgs.map(img=>img.decode()));
                }""")
            clip(page, f'{name}-{width}', selector)
            if width == 320:
                page.set_viewport_size({'width':width,'height':height})

        def tap_visible_card(card):
            position = card.evaluate("""card => {
                card.scrollIntoView({ block: 'center', behavior: 'instant' });
                const main = document.querySelector('#main-view');
                const box = card.getBoundingClientRect();
                const top = Math.max(box.top, main.getBoundingClientRect().top);
                const bottom = Math.min(box.bottom, document.querySelector('#app-nav').getBoundingClientRect().top);
                const x = box.left + box.width / 2;
                const y = (top + bottom) / 2;
                if (bottom <= top || !card.contains(document.elementFromPoint(x, y))) {
                    throw new Error('De soortkaart heeft geen zichtbaar tikpunt boven de navigatie.');
                }
                return { x, y, scrollTop: main.scrollTop, top: box.top };
            }""")
            page.touchscreen.tap(position['x'], position['y'])
            return position

        page.goto(url, wait_until='domcontentloaded')
        page.locator('#birdspotSplash').wait_for(state='detached', timeout=20000)
        page.evaluate(FIXTURES)
        page.evaluate("""async () => {
          const {toggleCollectionItem} = await import('/src/storage/collections.js');
          for (const id of ['sp030','sp063','sp064','sp087']) toggleCollectionItem('species',id);
        }""")
        guide(page)
        expect(page.get_by_role('tab', name='Soortengids')).to_have_attribute('aria-selected', 'true')
        assert page.locator('[data-guide-view]').all_inner_texts() == ['A–Z', 'Groepen']
        page.locator('#speciesFilterPanelToggle').tap()
        page.locator('#speciesOnlyFavorites').tap()
        page.locator('#guideFilterClose').tap()
        expect(page.locator('#guideResultCount')).to_have_text('4 soorten')
        for letter in ('C','G','P','V'):
            expect(page.locator(f'#guide-label-{letter} small')).to_have_text('1 soort')
        assert page.locator('.species-row__name').all_inner_texts() == ['Canadese Gans','Goudhaantje','Pimpelmees','Vuurgoudhaan']
        layout(page, '.guide-page')
        if width == 320:
            page.locator('#speciesSearch').fill('Pimpelmees')
        capture('AZ', '.species-row[data-id="sp030"] img')
        page.locator('#guideAll').tap()
        page.locator('[data-guide-view="Groepen"]').tap()
        page.locator('#speciesSearch').fill('Pimpelmees')
        expect(page.locator('[data-guide-group="10"]')).to_have_attribute('aria-pressed', 'true')
        expect(page.locator('.guide-group-controls')).to_contain_text('Mezen')
        page.locator('[data-quick-filter=group]').tap()
        expect(page.locator('#guideGroupFilter')).to_have_value('10')
        page.locator('#guideGroupFilter').select_option('1')
        expect(page.locator('[data-guide-group="1"]')).to_have_attribute('aria-pressed', 'true')
        expect(page.locator('#guideResultCount')).to_have_text('0 soorten')
        page.locator('#guideFilterClose').tap()
        page.locator('[data-guide-group="10"]').tap()
        expect(page.locator('#guideGroupFilter')).to_have_value('10')
        expect(page.locator('#guideResultCount')).to_have_text('1 soort')
        layout(page, '.guide-page')
        capture('Groepen', '#speciesList [data-id="sp030"] img')
        group_bird = page.locator('#speciesList [data-id="sp030"] .species-row__name')
        list_offset = page.locator('#speciesList').evaluate('el => el.offsetTop')
        # Measure the position at the visible tap point, after scrolling clear of the fixed navigation.
        tap = tap_visible_card(group_bird)
        before, before_y = tap['scrollTop'], tap['top']
        expect(page.get_by_role('dialog', name='Pimpelmees', exact=True)).to_be_visible()
        page.go_back()
        expect(page.locator('.guide-detail')).to_have_count(0)
        expect(page.locator('#speciesSearch')).to_have_value('Pimpelmees')
        expect(page.locator('[data-guide-group="10"]')).to_have_attribute('aria-pressed', 'true')
        recent_height = page.locator('#speciesList').evaluate('el => el.offsetTop') - list_offset
        target_scroll = before + recent_height if before > 0 else 0
        main = page.locator('#main-view')
        max_scroll = main.evaluate('el => el.scrollHeight - el.clientHeight')
        expected_scroll = min(target_scroll, max_scroll)
        expect(main).to_have_js_property('scrollTop', expected_scroll)
        if before > 0:
            expected_y = before_y + target_scroll - expected_scroll
            assert abs(group_bird.bounding_box()['y'] - expected_y) <= 1
        expect(group_bird).to_be_focused()
        page.locator('#speciesCollection').tap()
        expect(page.get_by_role('tab', name='Mijn soorten')).to_have_attribute('aria-selected', 'true')
        page.locator('#speciesSearch').fill('mees')
        bird = page.locator('#speciesList [data-guide-bird="sp030"]')
        expect(bird).to_contain_text('Bekijk mijn waarnemingen')
        expect(bird).to_contain_text('Gidsbeeld')
        expect(bird.locator('img')).to_have_attribute('src',re.compile('/assets/species/'))
        expect(page.locator('[data-guide-bird="sp029"]')).to_contain_text('Gidsbeeld')
        layout(page, '.guide-page')
        capture('Mijn-soorten', '[data-guide-bird="sp030"] img')
        before = tap_visible_card(bird)['scrollTop']
        expect(page.locator('#sightingsChips')).to_contain_text('Pimpelmees')
        expect(page.locator('[data-collection-group="sp030"]')).to_have_attribute('data-registration-count', '2')
        page.go_back()
        expect(page.locator('#speciesCollection')).to_have_attribute('aria-selected', 'true')
        expect(page.locator('#speciesSearch')).to_have_value('mees')
        expect(page.locator('#main-view')).to_have_js_property('scrollTop', before)
        page.locator('[data-collection="discover"]').tap()
        expect(bird).to_have_count(0)
        page.locator('#guideCatalogue').tap()
        expect(page.locator('#speciesSearch')).to_have_value('Pimpelmees')
        expect(page.locator('[data-guide-view="Groepen"]')).to_have_attribute('aria-pressed', 'true')
        expect(page.locator('[data-guide-group="10"]')).to_have_attribute('aria-pressed', 'true')
        context.close()
        print(f'PASS {width}×{height}: A–Z, gedeelde groepsselectie, Mijn soorten, Pimpelmees-waarnemingen en scrollherstel.')


def main():
    with Server(('127.0.0.1',0),Quiet) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url=f'http://127.0.0.1:{server.server_address[1]}/'
        browser=pw.chromium.launch()
        mobile_workflow(browser,url)
        desktop_workflow(browser,url)
        small_viewports(browser,url)
        blue_tit_photo_trial(browser,url)
        three_species_views(browser,url)


if __name__ == '__main__':
    main()
