"""Verify photo-bound clues and the approved 4K gallery contract."""
import hashlib
import json
import math
from pathlib import Path
import re
import subprocess
import threading

from playwright.sync_api import expect, sync_playwright
from PIL import Image

from test_guide_3d_comparison import boot, open_pair
from test_species_approved_designs import Server, Quiet, assert_accessibility, open_bird

ROOT = Path(__file__).resolve().parents[1]


def verify_photo_identity():
    assets = json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e',
         "import { FEATURE_PHOTOS } from './src/features/species/guidePhotoFeatures.js';"
         "console.log(JSON.stringify(FEATURE_PHOTOS))"], cwd=ROOT,
    ))
    for asset in assets.values():
        path = ROOT / asset['image'].lstrip('/')
        assert hashlib.sha256(path.read_bytes()).hexdigest() == asset['hash'], path
    print('PASS foto-identiteit voor beide paren', flush=True)


def compare_tits(page, url, reverse=False):
    boot(page, url)
    if reverse:
        detail = open_bird(page, 'sp032', 'Glanskop')
        other = 'Matkop'
    else:
        detail = open_bird(page, 'sp031', 'Matkop')
        other = 'Glanskop'
    return open_pair(page, detail.get_by_role('button', name=f'Vergelijk met {other}', exact=True))


def check_positions(compare):
    placements = compare.locator('.guide-compare-photo .photo-point').evaluate_all("""markers => markers.map(marker => {
      const circle = marker.querySelector('circle'), coords = marker.viewBox.baseVal;
      const actual = new DOMPoint(circle.cx.baseVal.value, circle.cy.baseVal.value).matrixTransform(circle.getScreenCTM());
      const image = marker.parentElement.querySelector('img');
      const box = image.getBoundingClientRect();
      const scale = Math.min(box.width/image.naturalWidth,box.height/image.naturalHeight);
      const drawnWidth = image.naturalWidth*scale, drawnHeight = image.naturalHeight*scale;
      const left = box.left + (box.width-drawnWidth)/2, top = box.top + (box.height-drawnHeight)/2;
      return {
        x: circle.cx.baseVal.value/coords.width, y: circle.cy.baseVal.value/coords.height,
        dx: Math.abs(actual.x-(left+drawnWidth*circle.cx.baseVal.value/coords.width)),
        dy: Math.abs(actual.y-(top+drawnHeight*circle.cy.baseVal.value/coords.height))
      };
    })""")
    assert len(placements) == 2, placements
    assert all(mark['dx'] <= 1 and mark['dy'] <= 1 for mark in placements), placements
    return placements[0]


def check_zoom_marker(viewer, position, turns=0):
    point = viewer.locator('.sd-photo-frame').evaluate("""frame => {
      const image = frame.querySelector('img').getBoundingClientRect();
      const marker = frame.querySelector('circle');
      const center = new DOMPoint(marker.cx.baseVal.value,marker.cy.baseVal.value).matrixTransform(marker.getScreenCTM());
      return {x:(center.x-image.left)/image.width,y:(center.y-image.top)/image.height};
    }""")
    expected = (1-position['y'], position['x']) if turns else (position['x'], position['y'])
    assert math.isclose(point['x'],expected[0],abs_tol=.006), (point,expected)
    assert math.isclose(point['y'],expected[1],abs_tol=.006), (point,expected)


def check_tit_features(browser,url,width,height,theme):
    with browser.new_context(viewport={'width':width,'height':height},color_scheme=theme,
        reduced_motion='reduce',is_mobile=width<600,has_touch=width<600) as context:
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        compare = compare_tits(page,url)
        portrait = compare.get_by_role('button',name='Portret',exact=True)
        expect(portrait).to_have_attribute('aria-pressed','true')
        expect(compare.get_by_role('button',name='Wang',exact=True)).to_have_attribute('aria-pressed','true')
        images = compare.locator('.guide-compare-photo img')
        expect(images).to_have_count(2)
        assert images.evaluate_all('images => Promise.all(images.map(i => i.decode())).then(() => images.every(i => i.naturalWidth > 0))')
        position = check_positions(compare)
        assert_accessibility(page,'.guide-compare-panel')
        assert compare.evaluate('el => el.scrollWidth <= el.clientWidth')
        for button in compare.locator('.guide-feature-choices button, [data-compare-points]').all():
            assert button.evaluate('e => e.offsetWidth >= 44 && e.offsetHeight >= 44')
        if width == 320:
            compare.get_by_role('button',name='Snavelbasis',exact=True).press('Enter')
            expect(compare.get_by_role('button',name='Snavelbasis',exact=True)).to_be_focused()
            expect(compare.locator('.guide-compare-photo .photo-point')).to_have_count(1)
            expect(compare.get_by_text('Kenmerk op deze foto niet goed zichtbaar.')).to_have_count(1)
            for label in ('Vleugel','Kruin','Wang'):
                compare.get_by_role('button',name=label,exact=True).click()
                expect(compare.locator('.guide-compare-photo .photo-point')).to_have_count(2)
            marker_control = compare.get_by_role('button',name='Markeringen',exact=True)
            marker_control.click()
            expect(marker_control).to_have_attribute('aria-pressed','false')
            expect(compare.locator('.guide-compare-photo .photo-point')).to_have_count(0)
            expect(compare.get_by_role('heading',name='Wang',exact=True)).to_be_visible()
            marker_control.click()
            zoom = compare.get_by_role('button',name='Vergroot Matkop',exact=True)
            zoom.click()
            viewer = page.get_by_role('dialog',name='Vogelfoto bekijken',exact=True)
            expect(viewer.locator('.photo-point')).to_be_visible()
            expect(viewer.get_by_role('button',name='Markering',exact=True)).to_have_attribute('aria-pressed','true')
            check_zoom_marker(viewer,position)
            viewer.get_by_role('button',name='Inzoomen',exact=True).click()
            check_zoom_marker(viewer,position)
            viewer.get_by_role('button',name='Draai rechtsom',exact=True).click()
            expect(viewer.locator('.sd-photo-frame img')).to_have_css('transform',re.compile(r'^matrix\(0, 1, -1, 0,'))
            check_zoom_marker(viewer,position,turns=1)
            viewer.get_by_role('button',name='Markering',exact=True).click()
            expect(viewer.locator('.photo-point')).to_be_hidden()
            viewer.locator('.photo-info summary').click()
            expect(viewer.get_by_text('Francis Franklin',exact=False).last).to_be_visible()
            viewer.get_by_role('button',name='Sluit foto').click()
            expect(zoom).to_be_focused()
            compare.get_by_role('button',name='Juveniel',exact=True).click()
            expect(compare.locator('.guide-compare-photo .photo-point')).to_have_count(0)
            expect(compare.get_by_text('Voor deze variant is geen markering gecontroleerd.')).to_have_count(2)
            portrait.click()
            compare.get_by_role('button',name='Geluid',exact=True).click()
            compare.get_by_role('button',name='Foto’s',exact=True).click()
            expect(portrait).to_have_attribute('aria-pressed','true')
            expect(compare.get_by_role('button',name='Wang',exact=True)).to_have_attribute('aria-pressed','true')
        assert not errors, errors
    print(f'PASS Matkop/Glanskop {width}×{height} {theme}',flush=True)


def check_reverse_and_goldcrests(browser,url):
    with browser.new_context(viewport={'width':390,'height':844},reduced_motion='reduce') as context:
        page=context.new_page()
        compare=compare_tits(page,url,reverse=True)
        expect(compare.locator('article h3')).to_have_text(['Glanskop','Matkop'])
        expect(compare.locator('[data-compare-feature-explanation] dt')).to_have_text(['Glanskop','Matkop'])
        compare.get_by_role('button',name='Terug naar soortdetail').click()
        page.get_by_role('button',name='Sluit soortdetail').click()
        detail=open_bird(page,'sp063','Goudhaantje')
        compare=open_pair(page,detail.get_by_role('button',name='Vergelijk met Vuurgoudhaan',exact=True))
        expect(compare.get_by_role('button',name='Wenkbrauw',exact=True)).to_have_attribute('aria-pressed','true')
        expect(compare.locator('.guide-compare-photo .photo-point')).to_have_count(2)
        compare.get_by_role('button',name='Oogstreek',exact=True).click()
        expect(compare.get_by_role('heading',name='Oogstreek',exact=True)).to_be_visible()
        expect(compare.locator('.guide-compare-photo .photo-point')).to_have_count(2)
    print('PASS omgedraaid paar en gecontroleerde wenkbrauw en oogstreek bij goudhanen',flush=True)


def prepare_photo(browser,url):
    trial='/assets/species/trials/pimpelmees/'
    full=trial+'portret.webp'
    preview=trial+'portret-qa-preview.webp'
    thumb=trial+'portret-mini.webp'
    with Image.open(ROOT/full.lstrip('/')) as image:
        width,height=image.size
    record={
        'image':full, 'preview':preview, 'thumb':thumb, 'width':width, 'height':height,
        'view':'Zijaanzicht', 'age':'adult', 'author':'keith.gallie', 'license':'CC BY 2.0',
        'alt':'Pimpelmees op een tak.', 'note':'Lichte wang en blauwe vleugel bij het zijaanzicht.',
        'source':'https://commons.wikimedia.org/wiki/File:Blue_Tit._Cyanistes_caeruleus_(36920966354).jpg',
    }
    script=(ROOT/'src/features/species/guideHeroSets.js').read_text()
    empty='export const GUIDE_RELEASED_PHOTO_SETS = {};'
    assert empty in script
    for released, block_full in ((False,False),(True,False),(True,True)):
        trial_data=json.dumps({'sp030':{'released':released, 'photos':[record]}},ensure_ascii=False)
        with browser.new_context(viewport={'width':390,'height':844},reduced_motion='reduce',service_workers='block') as context:
            page=context.new_page()
            requests=[]
            page.on('request',lambda request: requests.append(request.url))
            page.route('**/guideHeroSets.js',lambda route: route.fulfill(
                content_type='application/javascript',body=script.replace(empty,'export const GUIDE_RELEASED_PHOTO_SETS = '+trial_data+';')))
            page.route('**'+preview,lambda route: route.fulfill(path=ROOT/thumb.lstrip('/'),content_type='image/webp'))
            if block_full:
                page.route('**'+full, lambda route: route.abort())
            page.goto(url+'?soort=sp030',wait_until='domcontentloaded')
            detail=page.get_by_role('dialog',name='Pimpelmees',exact=True)
            hero=detail.locator('.sd-guide-stock .sd-hero-photo')
            expected=preview if released else '/assets/species/sp030.webp'
            expect(hero.locator('img')).to_have_attribute('src',url.rstrip('/')+expected)
            if not released:
                expect(detail.get_by_role('heading',name='Portret',exact=True)).to_be_visible()
                assert not any(u.endswith(full) for u in requests)
                continue
            expect(detail.get_by_role('heading',name='Zijaanzicht',exact=True)).to_be_visible()
            expect(detail.get_by_text('Lichte wang en blauwe vleugel bij het zijaanzicht.').first).to_be_visible()
            expect(hero.locator('img')).to_have_js_property('naturalWidth',320)
            assert not any(u.endswith(full) for u in requests)
            hero.click()
            viewer=page.locator('.sd-photo-viewer')
            if block_full:
                expect(viewer.get_by_text('4K-foto niet beschikbaar. Je ziet de voorvertoning.')).to_be_visible()
            expect(viewer.locator('.sd-photo-frame img')).to_have_js_property('naturalWidth',320 if block_full else 3840)
            expect(viewer.locator('.photo-info summary')).to_be_visible()
            assert any(u.endswith(full) for u in requests)
    print('PASS vrijgavegrens, voorvertoning, 4K op aanvraag, credits en terugval bij fout',flush=True)


def main():
    verify_photo_identity()
    with Server(('127.0.0.1',0),Quiet) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url=f'http://127.0.0.1:{server.server_port}/'
        with pw.chromium.launch() as browser:
            for width,height in ((320,568),(360,780),(390,844),(430,932),(1280,900)):
                for theme in ('light','dark'):
                    check_tit_features(browser,url,width,height,theme)
            check_reverse_and_goldcrests(browser,url)
            prepare_photo(browser,url)


if __name__ == '__main__':
    main()
