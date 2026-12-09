"""Browser regression for the ordinary guide entry and shared 3D pair viewer."""
import base64
import io
import json
import math
import threading
from pathlib import Path

from PIL import Image
from playwright.sync_api import expect, sync_playwright

from guide_recognition_controls import disconnect
from test_egret_models import WEBGL_ARGS
from test_species_approved_designs import Server, Quiet, assert_accessibility, guide, open_bird

ROOT = Path(__file__).resolve().parents[1]
MODEL_FILES = {
    model['species']: '/' + next(variant['file'] for variant in model['variants'] if variant['key'] == 'adult')
    for model in json.loads((ROOT/'assets/models3d/manifest.json').read_text())['models']
    if model.get('species') in {'sp029','sp030'}
}


def boot(page, url):
    page.goto(url, wait_until='domcontentloaded')
    page.locator('#birdspotSplash').wait_for(state='detached', timeout=20000)
    guide(page)


def pair(page):
    detail = open_bird(page,'sp030','Pimpelmees')
    trigger = detail.get_by_role('button',name='Vergelijk met Koolmees',exact=True)
    expect(trigger).to_contain_text('Foto’s, geluid en 3D')
    assert detail.evaluate("""el => {
      const by = sel => el.querySelector(sel);
      return Boolean(by('.guide-photo-note').compareDocumentPosition(by('.guide-compare-entry')) & 4)
          && Boolean(by('.guide-compare-entry').compareDocumentPosition(by('.guide-detail-media-bar')) & 4);
    }""")
    return detail,trigger


def open_pair(page, trigger):
    trigger.click()
    compare=page.get_by_role('dialog',name='Vergelijk soorten',exact=True)
    expect(compare.get_by_role('button',name='Foto’s',exact=True)).to_have_attribute('aria-pressed','true')
    return compare


def open_models(compare):
    compare.get_by_role('button',name='3D',exact=True).click()
    return compare.locator('[data-compare-pane="3d"]')


def camera(models,key):
    return models.evaluate('(el, key) => el.m3d.camera(key)',key)


def same(left,right):
    return all(math.isclose(left[key],right[key],abs_tol=.001) for key in left)


def frame_advanced(page, models, action):
    previous=int(models.get_attribute('data-m3d-frames') or 0)
    action()
    page.wait_for_function(
        """previous => Number(document.querySelector('[data-compare-pane="3d"]').dataset.m3dFrames) > previous""",
        arg=previous)


def assert_touch_controls(page, models):
    models.locator('canvas').scroll_into_view_if_needed()
    box=models.locator('[data-m3d-viewport="a"]').bounding_box()
    x=round(box['x'] + box['width']/2)
    y=round(box['y'] + box['height']/2)
    cdp=page.context.new_cdp_session(page)

    def touch(kind, offsets):
        points=[{'x':x+dx,'y':y,'id':i} for i,dx in enumerate(offsets)]
        cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':points})

    def drag():
        touch('touchStart',[0])
        touch('touchMove',[19])
        touch('touchEnd',[])

    def pinch():
        touch('touchStart',[-15,15])
        touch('touchMove',[-29,29])
        touch('touchEnd',[])

    try:
        before=camera(models,'a')
        frame_advanced(page,models,drag)
        assert not same(before,camera(models,'a'))
        assert same(camera(models,'a'),camera(models,'b'))
        radius=camera(models,'a')['distance']
        frame_advanced(page,models,pinch)
        assert camera(models,'a')['distance'] < radius
        assert same(camera(models,'a'),camera(models,'b'))
    finally:
        cdp.detach()


def assert_full_models(models):
    result=models.evaluate("""el => {
      const canvas=el.querySelector('canvas'), cb=canvas.getBoundingClientRect();
      return {data:canvas.toDataURL(), rects:[...el.querySelectorAll('[data-m3d-viewport]')].map(frame => {
        const r=frame.getBoundingClientRect(), sx=canvas.width/cb.width, sy=canvas.height/cb.height;
        return [Math.ceil((r.left-cb.left)*sx),Math.ceil((r.top-cb.top)*sy),
                Math.floor((r.right-cb.left)*sx),Math.floor((r.bottom-cb.top)*sy)];
      })};
    }""")
    with Image.open(io.BytesIO(base64.b64decode(result['data'].split(',',1)[1]))) as image:
        for rect in result['rects']:
            a=image.crop(rect).convert('RGBA').getchannel('A')
            bounds=a.getbbox()
            assert bounds, rect
            x,y,r,b=bounds
            assert min(x,y,a.width-r,a.height-b)>=1, (rect,bounds)
            assert max(r-x,b-y)>a.width*.32,(a.size,bounds)


def choose(page, compare, name, sid):
    compare.get_by_role('button',name='Wijzig soort',exact=True).click()
    picker=page.locator('#speciesPickerOverlay')
    picker.get_by_role('searchbox').fill(name)
    picker.locator(f'.species-row[data-id={sid}]').press('Enter')
    expect(picker).to_have_count(0)
    expect(compare.get_by_role('button',name='Wijzig soort',exact=True)).to_be_focused()


def test_pair(browser, url, width, height, theme):
    with browser.new_context(viewport={'width':width,'height':height},
        color_scheme=theme,reduced_motion='reduce',is_mobile=width<600,has_touch=width<600) as context:
        page=context.new_page()
        requests=[]
        errors=[]
        page.on('request',lambda request: requests.append(request.url))
        page.on('pageerror',lambda error: errors.append(str(error)))
        boot(page,url)
        detail,trigger=pair(page)
        thumbnail = detail.get_by_role('button',name='Foto 2 · Juveniel',exact=True)
        src = thumbnail.get_attribute('data-gallery-image')
        thumbnail.click()
        viewer = page.locator('.sd-photo-viewer.is-guide-viewer')
        expect(viewer.locator('.sd-photo-frame img')).to_have_attribute('src',src)
        viewer.get_by_role('button',name='Sluit foto',exact=True).click()
        detail.get_by_role('tab',name='Leefwijze',exact=True).click()
        trigger.evaluate("el => el.scrollIntoView({block:'center',behavior:'instant'})")
        scroll=detail.evaluate('el => el.scrollTop')
        compare=open_pair(page,trigger)
        expect(compare.get_by_role('button',name='Juveniel',exact=True)).to_have_attribute('aria-pressed','true')
        compare.get_by_role('button',name='Geluid',exact=True).click()
        expect(compare.get_by_role('button',name='Wijzig soort',exact=True)).to_be_visible()
        expect(compare.get_by_role('region',name='Geluid van Koolmees')).to_be_visible()
        assert not any('/models3d/' in url or '/vendor/three/' in url for url in requests), requests
        models=open_models(compare)
        expect(models).to_have_attribute('data-m3d-state','ready',timeout=45000)
        expect(models).to_have_attribute('data-render-mode','webgl')
        expect(models.locator('article h3')).to_have_text(['Pimpelmees','Koolmees'])
        expect(models.locator('[data-vp]')).to_have_text(['Volwassen','Volwassen'])
        expect(models.get_by_text('AI-modellen · vormvergelijking zonder maatschaal')).to_be_visible()
        expect(models.get_by_text('Eigen Artlist-referenties · Tripo H3.1 High')).to_be_visible()
        expect(compare.locator('tbody tr').first).to_have_text('KruinBlauwZwart')
        for path in MODEL_FILES.values():
            assert any(r.endswith(path) for r in requests), path
        assert not any('vrouwtje.webp' in r for r in requests)
        assert_accessibility(page,'.guide-compare-panel')
        assert compare.evaluate('el => el.scrollWidth <= el.clientWidth')
        assert models.locator('[data-m3d-viewport]').evaluate_all("""els => {
          const [a,b]=els.map(el => el.getBoundingClientRect());
          return a.right < b.left && Math.abs(a.width-b.width)<1 && Math.abs(a.height-b.height)<1;
        }""")
        expect(models.get_by_role('button',name='Samen draaien')).to_have_attribute('aria-pressed','true')
        assert same(camera(models,'a'),camera(models,'b'))

        if (width,theme) in ((320,'dark'),(390,'light')):
            for label,az,el in [('Voor',90,4),('Boven',0,89),('Zij',0,5)]:
                control=models.get_by_role('button',name=label,exact=True)
                frame_advanced(page,models,control.click)
                expect(control).to_have_attribute('aria-pressed','true')
                view=camera(models,'a')
                assert math.isclose(view['azimuth'],az,abs_tol=.2),view
                assert math.isclose(view['elevation'],el,abs_tol=.2),view
                assert same(view,camera(models,'b'))
                assert_full_models(models)

            if width == 320:
                assert_touch_controls(page,models)
                frame_advanced(page,models,models.get_by_role('button',name='Zij',exact=True).click)
                print('PASS slepen en knijpen met twee gelijke camera’s in mobiele browser',flush=True)

            canvas=models.locator('canvas')
            canvas.focus()
            before=camera(models,'a')
            frame_advanced(page,models,lambda: page.keyboard.press('ArrowRight'))
            assert not same(before,camera(models,'a'))
            assert same(camera(models,'a'),camera(models,'b'))
            radius=camera(models,'a')['distance']
            frame_advanced(page,models,lambda: page.keyboard.press('+'))
            assert camera(models,'a')['distance'] < radius
            assert same(camera(models,'a'),camera(models,'b'))

            sync=models.get_by_role('button',name='Samen draaien')
            sync.click()
            models.locator('[data-m3d-target="b"]').click()
            canvas.focus()
            left,right=(camera(models,key) for key in ('a','b'))
            frame_advanced(page,models,lambda: page.keyboard.press('ArrowLeft'))
            assert same(left,camera(models,'a'))
            assert not same(right,camera(models,'b'))
            sync.click()
            assert same(camera(models,'a'),camera(models,'b'))

            choose(page,compare,'Fluiter','sp058')
            expect(models).to_have_attribute('data-m3d-state','fallback')
            expect(models.get_by_text('Voor Fluiter is geen volwassen 3D-model beschikbaar voor vergelijking.')).to_be_visible()
            models.get_by_role('button',name='Naar Foto’s',exact=True).click()
            expect(compare.locator('article h3')).to_have_text(['Pimpelmees','Fluiter'])
        else:
            compare.get_by_role('button',name='Foto’s',exact=True).click()
        expect(compare.get_by_role('button',name='Juveniel',exact=True)).to_have_attribute('aria-pressed','true')
        compare.get_by_role('button',name='Terug naar soortdetail').click()
        expect(detail.get_by_role('tab',name='Leefwijze',exact=True)).to_have_attribute('aria-selected','true')
        expect(detail.locator('#guideGalleryCount')).to_have_text('2 / 3')
        expect(trigger).to_be_focused()
        assert abs(detail.evaluate('el => el.scrollTop')-scroll)<=1
        assert not errors,errors
        print(f'PASS {width}×{height} {theme} · Foto’s, Geluid, 3D, modelpaar en terugkeer',flush=True)


def test_offline(browser,url):
    with browser.new_context(viewport={'width':390,'height':844},color_scheme='dark',reduced_motion='reduce') as context:
        page=context.new_page()
        boot(page,url)
        page.wait_for_function('!!navigator.serviceWorker.controller',timeout=45000)
        disconnect(context,page)
        _,trigger=pair(page)
        compare=open_pair(page,trigger)
        models=open_models(compare)
        expect(models).to_have_attribute('data-m3d-state','fallback',timeout=20000)
        expect(models.get_by_text('Dit 3D-paar is offline niet beschikbaar.',exact=False)).to_be_visible()
        models.get_by_role('button',name='Naar Foto’s',exact=True).click()
        expect(compare.get_by_role('button',name='Juveniel',exact=True)).to_have_attribute('aria-pressed','true')
        page.close()

        context.set_offline(False)
        page=context.new_page()
        boot(page,url)
        _,trigger=pair(page)
        compare=open_pair(page,trigger)
        models=open_models(compare)
        expect(models).to_have_attribute('data-m3d-state','ready',timeout=45000)
        models.get_by_role('button',name='Bewaar offline',exact=True).click()
        expect(models.get_by_role('button',name='Offline beschikbaar',exact=True)).to_be_disabled(timeout=25000)
        assert page.evaluate("""async paths => {
          const cache=await caches.open('aviandra-models-v1');
          return (await Promise.all(paths.map(path => cache.match(path)))).every(Boolean);
        }""",list(MODEL_FILES.values()))
        page.close()

        page=context.new_page()
        disconnect(context,page)
        boot(page,url)
        _,trigger=pair(page)
        models=open_models(open_pair(page,trigger))
        expect(models).to_have_attribute('data-m3d-state','ready',timeout=45000)
        assert_full_models(models)
    print('PASS offline-fototerugval en beide bewaarde modellen na offline heropening',flush=True)


def test_fallback(browser,url):
    with browser.new_context(service_workers='block',reduced_motion='reduce') as context:
        page=context.new_page()
        page.route('**/assets/models3d/sp029-tripo-veld2.glb',lambda route: route.abort())
        boot(page,url)
        _,trigger=pair(page)
        models=open_models(open_pair(page,trigger))
        expect(models).to_have_attribute('data-m3d-state','fallback',timeout=20000)
        expect(models.get_by_role('button',name='Naar Foto’s',exact=True)).to_be_visible()
    with browser.new_context(reduced_motion='reduce') as context:
        context.add_init_script("""(() => {
          const getContext = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function(type,...args) {
            return /^webgl/.test(type) ? null : getContext.call(this,type,...args);
          };
        })()""")
        page=context.new_page()
        boot(page,url)
        _,trigger=pair(page)
        models=open_models(open_pair(page,trigger))
        expect(models).to_have_attribute('data-m3d-state','fallback',timeout=15000)
        expect(models.get_by_text('Deze browser ondersteunt geen WebGL voor 3D-vergelijking.',exact=False)).to_be_visible()
    print('PASS laadfout en ontbrekend WebGL geven toegang tot Foto’s',flush=True)


def test_checked_portraits(browser,url):
    with browser.new_context(viewport={'width':320,'height':568},color_scheme='dark',reduced_motion='reduce') as context:
        page=context.new_page()
        boot(page,url)
        detail=open_bird(page,'sp056','Tjiftjaf')
        trigger=detail.get_by_role('button',name='Vergelijk met Fitis',exact=True)
        expect(trigger).to_have_accessible_description('Foto’s en geluid')
        compare=open_pair(page,trigger)
        portrait=compare.get_by_role('button',name='Portret',exact=True)
        expect(portrait).to_have_attribute('aria-pressed','true')
        expect(compare.locator('article h3')).to_have_text(['Tjiftjaf','Fitis'])
        assert compare.locator('.guide-compare-photo img').evaluate_all(
            'images => Promise.all(images.map(image => image.decode().then(() => image.naturalWidth))).then(widths => widths.length === 2 && widths.every(Boolean))')
        assert_accessibility(page,'.guide-compare-panel')
        assert compare.evaluate('el => el.scrollWidth <= el.clientWidth')
        compare.get_by_role('button',name='Vergroot Fitis',exact=True).click()
        expect(page.get_by_role('dialog',name='Vogelfoto bekijken')).to_be_visible()
        page.get_by_role('button',name='Sluit foto',exact=True).click()
        compare.get_by_role('button',name='Mannetje',exact=True).click()
        expect(compare.get_by_text('Geen foto voor mannetje',exact=True)).to_have_count(2)
        portrait.click()
        models=open_models(compare)
        expect(models).to_have_attribute('data-m3d-state','fallback')
        models.get_by_role('button',name='Naar Foto’s',exact=True).click()
        expect(portrait).to_have_attribute('aria-pressed','true')
    print('PASS Tjiftjaf/Fitis · gecontroleerde portretten, eerlijke rolmeldingen en terugval bij ontbrekende 3D',flush=True)


if __name__ == '__main__':
    with Server(('127.0.0.1',0),Quiet) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url=f'http://127.0.0.1:{server.server_port}/'
        with pw.chromium.launch(args=WEBGL_ARGS) as browser:
            for width,height in ((320,568),(360,780),(390,844),(430,932),(1280,900)):
                for theme in ('light','dark'):
                    test_pair(browser,url,width,height,theme)
            test_offline(browser,url)
            test_fallback(browser,url)
            test_checked_portraits(browser,url)
