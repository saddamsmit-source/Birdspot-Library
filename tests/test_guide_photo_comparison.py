"""Exercise the two photo routes through their actual mobile entry points."""
import os
from itertools import product
import re
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from test_feature_reconciliation import boot
from test_fot_wee_ux import touch_swipe
from test_species_redesign import Quiet, Server, close_species, guide


EVIDENCE = Path(os.environ.get('GUIDE_PHOTO_EVIDENCE', 'test-results/guide-photo-comparison'))
MEREL = '/assets/species/plumage/sp045-hero-male.webp'
MEREL_FEMALE = '/assets/species/plumage/sp045-adult_f.webp'
MEREL_JUVENILE = '/assets/species/plumage/sp045-juv.webp'
GUIDE_VIEWER = '.sd-photo-viewer.is-guide-viewer'
COMPARE = '.guide-photos-compare'


def open_bird(page, name, sid):
    page.locator('#speciesSearch').fill(name)
    page.locator(f'.species-row[data-id={sid}] .species-row__name').click()
    detail = page.locator('.guide-detail.open')
    expect(detail).to_have_attribute('data-species-id', sid)
    return detail


def ready(image):
    expect(image).to_be_visible()
    assert image.evaluate('async img => { await img.decode(); return img.naturalWidth > 0; }')


def evidence(page, label):
    EVIDENCE.mkdir(parents=True, exist_ok=True)
    page.screenshot(path=str(EVIDENCE / f'{label}.png'), animations='disabled')


def pair_ids(compare):
    return compare.locator('[data-pair-slot]').evaluate_all('''cards => cards.map(card => [card.dataset.speciesId,
      card.querySelector('[data-compare-photo-id]')?.dataset.comparePhotoId ?? null])''')


def pick_species(compare, slot, name, sid):
    compare.locator(f'[data-pick-species="{slot}"]').click()
    search = compare.locator('[data-species-search]')
    expect(search).to_be_focused()
    search.fill('qzxqzx')
    expect(compare.locator('.guide-photo-pick-list [role=status]')).to_be_visible()
    search.fill(name)
    compare.locator(f'[data-species-choice={sid}]').click()
    expect(compare.locator(f'[data-pick-species="{slot}"]')).to_be_focused()
    expect(compare.locator(f'[data-pair-slot="{slot}"]')).to_have_attribute('data-species-id', sid)


def compare_images(compare):
    for image in compare.locator('[data-pair-slot] figure img').all():
        ready(image)


def card_and_viewer(page):
    detail = open_bird(page, 'Merel', 'sp045')
    hero = detail.locator('.sd-hero-photo')
    expect(hero).to_have_attribute('data-guide-image', re.compile(re.escape(MEREL) + '$'))
    ready(hero.locator('img'))
    strip = detail.locator('.guide-gallery-strip')
    expect(strip.locator('button')).to_have_count(6)
    assert strip.evaluate('el => el.scrollWidth > el.clientWidth')
    assert strip.locator('button').evaluate_all("""buttons => {
      const positions = ['adult_m','adult_f','juv','flight'].map(role =>
        buttons.findIndex(button => button.dataset.recognitionRole === role));
      return positions.every((pos,i) => i === 0 || pos > positions[i-1]) &&
        new Set(buttons.map(button => button.dataset.galleryImage)).size === buttons.length;
    }""")
    female = strip.locator('[data-recognition-role=adult_f]')
    preview = female.locator('img')
    female.scroll_into_view_if_needed()
    expect(preview).to_have_attribute('src', re.compile('^data:image/webp;base64,'))
    ready(preview)
    assert preview.evaluate('img => img.naturalWidth <= 144 && img.naturalHeight <= 112')
    assert page.evaluate('(path) => !performance.getEntriesByType("resource").some(({name}) => name.endsWith(path))', MEREL_FEMALE)
    evidence(page, '01-Soortkaart-Merel')

    initial_scroll = detail.evaluate('el => [el.querySelector(".sheet").scrollTop,el.querySelector(".guide-gallery-strip").scrollLeft]')
    female.tap()
    viewer = page.locator(GUIDE_VIEWER)
    expect(viewer).to_have_attribute('data-guide-photo-id', MEREL_FEMALE)
    expect(viewer.locator('.guide-viewer-count')).to_have_text('4 / 6')
    expect(viewer.locator('[data-viewer-photo="3"]')).to_have_attribute('aria-pressed', 'true')
    ready(viewer.locator('.sd-photo-frame img'))
    assert viewer.locator('.sd-photo-frame img').evaluate('img => img.naturalWidth > 144')
    evidence(page, '02-Vergrote-foto-Merel')
    viewer.locator('.photo-info summary').click()
    expect(viewer.locator('.photo-info__panel')).to_contain_text('Maker:')
    expect(viewer.locator('.photo-info__panel')).to_contain_text('Licentie:')
    expect(viewer.locator('.photo-info__panel a').filter(has_text='Open fotobron')).to_have_attribute('href', re.compile('^https://'))
    page.keyboard.press('Escape')
    expect(viewer.locator('.photo-info__panel')).to_be_hidden()

    viewer.locator('[data-viewer-role=juv]').click()
    expect(viewer).to_have_attribute('data-guide-photo-id', MEREL_JUVENILE)
    expect(viewer.locator('[data-viewer-role=juv]')).to_have_attribute('aria-pressed','true')
    expect(viewer.locator('.guide-viewer-count')).to_have_text('5 / 6')
    viewport = viewer.locator('.sd-photo-viewport')
    viewport.focus()
    page.keyboard.press('ArrowLeft')
    expect(viewer).to_have_attribute('data-guide-photo-id', MEREL_FEMALE)
    cdp = page.context.new_cdp_session(page)
    box = viewport.bounding_box()
    cy = box['y'] + box['height'] / 2
    touch_swipe(cdp, box['x'] + box['width']*.8, cy, box['x'] + box['width']*.2, cy)
    expect(viewer).to_have_attribute('data-guide-photo-id', MEREL_JUVENILE)
    ready(viewer.locator('.sd-photo-frame img'))
    viewer.locator('[data-turn="1"]').click()
    viewer.locator('[data-zoom=in]').click()
    viewer.locator('[data-zoom=in]').click()
    expect(viewer.locator('[data-zoom=reset]')).to_have_text('4×')
    touch_swipe(cdp, box['x'] + box['width']*.8, cy, box['x'] + box['width']*.2, cy)
    expect(viewer).to_have_attribute('data-guide-photo-id', MEREL_JUVENILE)
    viewport.evaluate('''viewport => new Promise(resolve => {
      let previous,stable=0;
      function frame() {
        const now = `${viewport.scrollLeft},${viewport.scrollTop}`;
        stable = now === previous ? stable + 1 : 0;
        previous = now;
        if (stable >= 5) resolve();
        else requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    })''')
    position = viewport.evaluate('v => [v.scrollLeft,v.scrollTop,v.querySelector("img").style.transform]')

    viewer.locator('[data-viewer-compare]').click()
    compare = page.locator(COMPARE)
    expect(compare.locator('[data-photo-mode=same]')).to_have_attribute('aria-selected','true')
    left = compare.locator('[data-same-slot="0"]')
    right = compare.locator('[data-same-slot="1"]')
    expect(left.locator('figure')).to_have_attribute('data-compare-photo-id',MEREL_JUVENILE)
    expect(right.locator('figure')).to_have_attribute('data-compare-photo-id',MEREL)
    right.locator('[data-pick-photo]').click()
    expect(compare.locator('[data-photo-choice]')).to_have_count(6)
    compare.locator('[data-photo-choice="3"]').click()
    expect(left.locator('figure')).to_have_attribute('data-compare-photo-id',MEREL_JUVENILE)
    expect(right.locator('figure')).to_have_attribute('data-compare-photo-id',MEREL_FEMALE)
    left.locator('[data-pick-photo]').click()
    compare.locator('[data-photo-choice="0"]').click()
    expect(left.locator('figure')).to_have_attribute('data-compare-photo-id',MEREL)
    expect(right.locator('figure')).to_have_attribute('data-compare-photo-id',MEREL_FEMALE)
    ready(left.locator('img'))
    ready(right.locator('img'))
    evidence(page, '03-Deze-soort-Merel')
    page.go_back()
    expect(compare).to_have_count(0)
    expect(viewer).to_have_attribute('data-guide-photo-id', MEREL_JUVENILE)
    expect(viewer.locator('[data-zoom=reset]')).to_have_text('4×')
    expect(viewer.locator('[data-viewer-compare]')).to_be_focused()
    restored_position = viewport.evaluate('v => [v.scrollLeft,v.scrollTop,v.querySelector("img").style.transform]')
    assert restored_position == position,(position,restored_position)
    viewer.locator('.signature-lightbox-close').click()
    expect(female).to_be_focused()
    expect(female).to_have_attribute('aria-pressed','true')
    expect(detail.get_by_role('tab',name='Herkenning',exact=True)).to_have_attribute('aria-selected','true')
    assert detail.evaluate('el => [el.querySelector(".sheet").scrollTop,el.querySelector(".guide-gallery-strip").scrollLeft]') == initial_scroll
    print('PASS Merel: exacte foto, compacte bronnen, zoom, draaien, vegen, credits, beide fotovakken en terugkeer', flush=True)
    return detail


def missing_coverage(page,detail):
    detail.locator('[data-open-guide-photo-compare]').click()
    compare = page.locator(COMPARE)
    expect(compare.locator('[data-photo-mode=pair]')).to_have_attribute('aria-selected','true')
    pick_species(compare, 1, 'Beflijster','sp283')
    assert pair_ids(compare) == [['sp045',MEREL],['sp283',None]]
    for role in ('adult_m','adult_f','juv','flight'):
        expect(compare.locator(f'[data-pair-role={role}]')).to_be_disabled()
        expect(compare.locator(f'#guidePairMissing-{role}')).to_contain_text('Beflijster')
    expect(compare.locator('#guidePairMissing-flight')).to_contain_text('Merel')
    evidence(page, '04-Ontbrekende-dekking-Merel-Beflijster')
    pick_species(compare,1,'Koolmees','sp029')
    expect(compare.locator('[data-pair-role=flight]')).to_be_disabled()
    expect(compare.locator('#guidePairMissing-flight')).to_have_text('Ontbreekt bij Merel')
    for role in ('adult_m','adult_f','juv'):
        expect(compare.locator(f'[data-pair-role={role}]')).to_be_enabled()
    compare.locator('[data-pair-role=adult_f]').tap()
    assert pair_ids(compare)[0] == ['sp045',MEREL_FEMALE]
    compare.locator('.signature-lightbox-close').click()
    expect(detail.locator('[data-open-guide-photo-compare]')).to_be_focused()
    close_species(page)
    print('PASS Merel/Beflijster zonder passende foto’s en Merel/Koolmees met drie bedienbare categorieën', flush=True)


def complete_pair(page, save=False):
    detail = open_bird(page,'Koolmees','sp029')
    detail.locator('[data-open-guide-photo-compare]').click()
    compare = page.locator(COMPARE)
    pick_species(compare,1,'Huismus','sp043')
    expected = {
        'adult_m': ['sp029-hero-sharp.webp','sp043-adult_m.webp'],
        'adult_f': ['sp029-adult_f-buik.webp','sp043.webp'],
        'juv': ['sp029-juv.webp','sp043-juv-review.webp'],
        'flight': ['sp029-flight.webp','sp043-flight.webp'],
    }
    for role,filenames in expected.items():
        compare.locator(f'[data-pair-role={role}]').tap()
        ids = pair_ids(compare)
        assert [species for species,_ in ids] == ['sp029','sp043']
        assert [Path(image).name for _,image in ids] == filenames, (role,ids)
        expect(compare.locator(f'[data-pair-role={role}]')).to_have_attribute('aria-pressed','true')
        compare_images(compare)
        if save and role in ('adult_m','adult_f'):
            evidence(page,f'05-Twee-soorten-{role}')
    controls = compare.locator('.guide-photo-pair .guide-photo-categories').bounding_box()
    cy = controls['y'] + controls['height'] / 2
    touch_swipe(page.context.new_cdp_session(page),controls['x']+32,cy,controls['x']+177,cy)
    expect(compare.locator('[data-pair-role=juv]')).to_have_attribute('aria-pressed','true')
    assert [Path(image).name for _,image in pair_ids(compare)] == expected['juv']
    pick_species(compare,0,'Spreeuw','sp112')
    assert [species for species,_ in pair_ids(compare)] == ['sp112','sp043']
    assert all(image for _,image in pair_ids(compare))
    expect(compare.locator('[data-pair-role=juv]')).to_have_attribute('aria-pressed','true')
    page.keyboard.press('Escape')
    expect(detail).to_have_attribute('data-species-id','sp029')
    expect(detail.locator('[data-open-guide-photo-compare]')).to_be_focused()
    close_species(page)
    print('PASS Koolmees/Huismus: vier echte gedeelde beeldrollen, tik, touchveeg, soort vervangen en terug',flush=True)


def edge_cases(page):
    detail = open_bird(page,'Fitis','sp057')
    expect(detail.locator('.guide-gallery-strip')).to_be_hidden()
    detail.locator('.sd-hero-photo').click()
    viewer = page.locator(GUIDE_VIEWER)
    expect(viewer.locator('.guide-viewer-count')).to_have_text('1 / 1')
    expect(viewer.locator('[data-step]')).to_have_count(0)
    viewer.locator('[data-viewer-compare]').click()
    compare = page.locator(COMPARE)
    expect(compare.locator('[data-same-slot="1"]')).to_contain_text('Geen tweede gidsfoto beschikbaar.')
    expect(compare.locator('[data-pick-photo="1"]')).to_be_disabled()
    page.keyboard.press('Escape')
    page.keyboard.press('Escape')
    close_species(page)

    detail = open_bird(page,'Bruine Kiekendief','sp173')
    both = detail.locator('[data-recognition-roles~=adult_f][data-recognition-roles~=flight]')
    expect(both).to_have_count(1)
    both.click()
    expect(viewer).to_have_attribute('data-guide-photo-id','/assets/species/plumage/sp173-adult_f.webp')
    expect(viewer.locator('[data-viewer-role=adult_f]')).to_be_enabled()
    expect(viewer.locator('[data-viewer-role=flight]')).to_be_enabled()
    page.keyboard.press('Escape')
    close_species(page)
    detail = open_bird(page,'Buizerd','sp005')
    detail.locator('[data-gallery-image$="sp005-flight-dark.webp"]').click()
    viewer.locator('.photo-info summary').click()
    expect(viewer.locator('.photo-info__panel')).to_contain_text('Donkere Buizerd in vlucht')
    page.keyboard.press('Escape')
    page.keyboard.press('Escape')
    close_species(page)

    case = page.evaluate('''async () => {
      const {guideRecognition} = await import('/src/features/species/guideRecognition.js');
      const {SPECIES} = await import('/src/data/species.js');
      const bird = SPECIES.find(bird => bird.id === 'sp045');
      const image = {image:'/fixture/sp045-female-habitat.webp',sex:'female',age:'adult',habitat:'Bosrand'};
      const {entries,rows} = guideRecognition(bird,[image]);
      return {id:entries[0].id,count:entries.length,linkCounts:rows.filter(({key}) => ['adult_f','habitat'].includes(key))
        .map(row => row.photos.filter(photo => photo.id === image.image).length)};
    }''')
    assert case == {'id':'/fixture/sp045-female-habitat.webp','count':1,'linkCounts':[1,1]}, case
    print('PASS één foto, donker roofvogelkleed en één foto voor meerdere rollen (ook expliciet habitat)',flush=True)


def assert_layout(page, selector):
    result = page.locator(selector).evaluate('''root => {
      const seen = element => element.getClientRects().length && getComputedStyle(element).visibility === 'visible';
      const luminance = color => color.match(/[\\d.]+/g).slice(0,3).map(Number).map(v => (v /= 255) <= .04045 ?
        v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((sum,value,i) => sum + value * [.2126,.7152,.0722][i],0);
      const controls = [...root.querySelectorAll('button, summary')].filter(seen);
      const boxes = controls.map(el => [el.getBoundingClientRect(),el]);
      const undersized = boxes.filter(([rect]) => rect.width < 43.9 || rect.height < 43.9).map(([,el]) => el.outerHTML.slice(0,140));
      const contrast = controls.filter(el => el.tagName === 'BUTTON' && !el.disabled).map(el => {
        const style = getComputedStyle(el);
        const [low,high] = [luminance(style.color),luminance(style.backgroundColor)].sort((a,b) => a-b);
        return (high+.05)/(low+.05);
      });
      return {undersized,contrast:Math.min(...contrast),overflow:document.documentElement.scrollWidth-innerWidth};
    }''')
    assert not result['undersized'] and result['contrast'] >= 4.5 and result['overflow'] <= 1, (selector,result)
    return round(result['contrast'],2)


def matrix(browser, url):
    local_names = {
        'nl': ('Vergelijk foto’s','Deze soort','Twee soorten','Mannetje','Vrouwtje'),
        'en': ('Compare photos','This species','Two species','Male','Female'),
        'de': ('Fotos vergleichen','Diese Art','Zwei Arten','Männchen','Weibchen'),
    }
    for theme, language in product(('dark','medium','light'), local_names):
        for width,height in ((320,568),(360,780),(390,844),(430,932)):
            with browser.new_context(viewport={'width':width,'height':height},is_mobile=True,has_touch=True,
                                     reduced_motion='reduce',service_workers='block') as context:
                page = context.new_page()
                boot(page,url)
                page.evaluate('''async ({theme,language}) => {
                  const {selectLanguage} = await import('/src/services/locale.js');
                  selectLanguage(language); document.documentElement.dataset.theme = theme;
                }''',{'theme':theme,'language':language})
                guide(page)
                detail = open_bird(page,'Parus major','sp029')
                detail.locator('.sd-hero-photo').tap()
                viewer = page.locator(GUIDE_VIEWER)
                ready(viewer.locator('.sd-photo-frame img'))
                contrast_view = assert_layout(page,GUIDE_VIEWER)
                compare_label,same_label,pair_label,male,female = local_names[language]
                expect(viewer.locator('[data-viewer-compare]')).to_have_text(compare_label)
                viewer.locator('[data-viewer-compare]').click()
                compare = page.locator(COMPARE)
                expect(compare.get_by_role('tab',name=same_label)).to_have_attribute('aria-selected','true')
                contrast_same = assert_layout(page,COMPARE)
                compare.get_by_role('tab',name=pair_label).click()
                pick_species(compare,1,'Passer domesticus','sp043')
                expect(compare.locator('[data-pair-role=adult_m]')).to_have_text(male)
                expect(compare.locator('[data-pair-role=adult_f]')).to_have_text(female)
                compare_images(compare)
                assert compare.locator('[data-pair-slot="1"]').bounding_box()['y'] > compare.locator('[data-pair-slot="0"]').bounding_box()['y']
                contrast_pair = assert_layout(page,COMPARE)
                evidence(page,f'Matrix-{width}x{height}-{theme}-{language}')
                print(f'PASS {width}×{height} {theme}/{language}: viewer {contrast_view}, Deze soort {contrast_same}, Twee soorten {contrast_pair}',flush=True)


def offline(browser,url):
    with browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce') as context:
        page = context.new_page()
        boot(page,url)
        page.wait_for_function('navigator.serviceWorker.controller !== null',timeout=30000)
        context.set_offline(True)
        page.reload(wait_until='domcontentloaded')
        page.locator('#birdspotSplash').wait_for(state='detached',timeout=20000)
        guide(page)
        detail = open_bird(page,'Merel','sp045')
        female = detail.locator('[data-recognition-role=adult_f]')
        expect(female.locator('img')).to_have_attribute('src',re.compile('^data:image/webp;base64,'))
        female.tap()
        viewer = page.locator(GUIDE_VIEWER)
        expect(viewer).to_have_attribute('data-guide-photo-id',MEREL_FEMALE)
        ready(viewer.locator('.sd-photo-frame img'))
        viewer.locator('[data-viewer-compare]').click()
        ready(page.locator(f'{COMPARE} [data-same-slot="0"] img'))
        print('PASS offline herstart: miniatuur uit versiecache en bestaande gidsfoto in viewer en vergelijking',flush=True)


def main():
    with Server(('127.0.0.1',0),Quiet) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        url = f'http://127.0.0.1:{server.server_address[1]}/'
        browser = pw.chromium.launch(args=['--no-sandbox'])
        with browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,
                                 reduced_motion='reduce',service_workers='block') as context:
            page = context.new_page()
            errors = []
            page.on('pageerror',lambda error: errors.append(str(error)))
            boot(page,url)
            guide(page)
            missing_coverage(page,card_and_viewer(page))
            complete_pair(page,True)
            edge_cases(page)
            assert not errors,errors
        if os.environ.get('GUIDE_PHOTO_CORE_ONLY') != '1':
            matrix(browser,url)
            offline(browser,url)
        browser.close()


if __name__ == '__main__':
    main()
