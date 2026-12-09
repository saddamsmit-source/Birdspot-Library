"""The six B-015 design states, the shared entry points and the catalogue."""
from datetime import datetime
import os
from pathlib import Path
import threading

from playwright.sync_api import expect, sync_playwright

from test_gps01_weerlocatie import GPS, PAYLOAD, SUN, WEATHER
from test_species_approved_designs import Quiet, Server, open_bird
from test_species_redesign import close_species, guide
from test_ux03c_afwerking import SWEEP


NOW = '2026-12-05T08:50'
FIXTURE = {
    'utc_offset_seconds': 3600,
    'current': {**PAYLOAD['current'], 'time': NOW, 'weather_code':3, 'cloud_cover':80,
                'is_day':1, 'shortwave_radiation':100, 'wind_speed_10m':1,
                'wind_direction_10m':112, 'temperature_2m':7, 'apparent_temperature':6, 'relative_humidity_2m':90},
    'hourly': {'time':['2026-12-05T09:00','2026-12-05T10:00'], 'weather_code':[0,3],
               'cloud_cover':[15,80], 'is_day':[1,1], 'shortwave_radiation':[123,110],
               'wind_speed_10m':[2,2]},
}
SHOTS = os.environ.get('AVIANDRA_PHOTO_SHOTS')


def open_app(page, origin):
    page.clock.set_fixed_time(datetime.fromisoformat('2026-12-05T08:50:00+01:00'))
    page.goto(origin, wait_until='domcontentloaded', timeout=30000)
    page.locator('#birdspotSplash').wait_for(state='detached', timeout=30000)


def capture(page, name, enabled):
    if SHOTS and enabled:
        dest = Path(SHOTS)
        dest.mkdir(parents=True,exist_ok=True)
        page.evaluate('document.fonts.ready')
        page.evaluate("Promise.all([...document.querySelectorAll('img')].filter(i => i.getBoundingClientRect().top < innerHeight && i.getBoundingClientRect().bottom > 0).map(i => i.decode().catch(() => {})))")
        page.screenshot(path=str(dest/(name+'.png')),animations='disabled')


def accessible(page):
    too_small = page.locator('.photography').evaluate("""panel => [...panel.querySelectorAll('button, summary, label:has(input[type=radio])')]
      .filter(el => el.getClientRects().length)
      .filter(el => el.offsetHeight < 44 || el.offsetWidth < 44)
      .map(el => el.textContent.trim())""")
    assert not too_small, too_small
    assert page.locator('.photography').evaluate('el => el.scrollWidth <= el.clientWidth + 1')
    assert page.locator('#main-view').evaluate('el => el.scrollWidth <= el.clientWidth + 1')
    problems = page.evaluate(SWEEP,'.photography')
    assert not problems, problems


def expect_overview(page):
    expect(page.get_by_role('tab',name='Tips & tricks')).to_have_attribute('aria-selected','true')
    expect(page.get_by_role('button',name='Nu',exact=True)).to_have_attribute('aria-pressed','true')
    expect(page.locator('[data-photo-theme]')).to_have_text([
        'Licht & weer','Camera-instellingen','Scherpstellen','Vlucht & actie','Compositie & omgeving','In het veld',
    ])
    assert page.locator('#photoTipsPanel').evaluate("""panel => {
      const by = s => panel.querySelector(s);
      return ['.photography__hero','#photoLearningTitle','#photoThemesTitle','#photoTodayTitle'].every((s,i,array) =>
        !i || (by(array[i-1]).compareDocumentPosition(by(s)) & Node.DOCUMENT_POSITION_FOLLOWING));
    }""")


def answer(page, name, action='Volgende'):
    page.get_by_role('radio',name=name,exact=True).check()
    if action:
        page.get_by_role('button',name=action,exact=True).click()


def expect_photo_position(page):
    page.wait_for_function("""() => {
      const el = document.querySelector('.guide-detail.open [data-photography-entry]');
      if (!el || !window.qaPhotoReturn) return false;
      const sheet = el.closest('.sheet');
      const rect = el.getBoundingClientRect(), panel = sheet.getBoundingClientRect();
      const header = sheet.querySelector('.guide-detail-header').getBoundingClientRect();
      return Math.abs(rect.top - panel.top - window.qaPhotoReturn.offset) <= 2 &&
        rect.top >= header.bottom && rect.bottom <= panel.bottom;
    }""",timeout=5000)


def menu_workflow(browser, origin, width, height, theme):
    with browser.new_context(viewport={'width':width,'height':height}, color_scheme=theme,
            timezone_id='Europe/Amsterdam', geolocation=GPS, permissions=['geolocation'],
            service_workers='block', has_touch=True, reduced_motion='reduce') as context:
        failures = []
        requests = []
        def weather(route):
            requests.append(route.request.url)
            route.fulfill(status=200,json=FIXTURE)
        context.route(WEATHER,weather)
        context.add_init_script(SUN)
        page = context.new_page()
        page.on('pageerror',lambda error: failures.append(str(error)))
        open_app(page,origin)
        shots = width==390 and theme=='dark'
        entry = page.locator('.home-phototip')
        expect(page.locator('#homePhotoTip')).to_have_text('Open het diafragma voor meer licht.')
        # Weer & gouden uur opent na de drie acties onder het volledige dagfotokader.
        toggle = page.locator('#homeWeatherToggle')
        if toggle.get_attribute('aria-expanded') != 'true': toggle.locator('.home-disclosure__label').click()
        expect(page.locator('#sunSection .golden-now')).to_be_visible()
        expect(page.locator('#slideshow + .home-identify + #homeMoreFeatures + .home-phototip + .home-weather')).to_have_count(1)
        assert page.locator('#weatherSection').get_by_role('heading',name='Fotograferen bij dit weer').count()==1
        assert not page.evaluate(SWEEP,'.home-weather')
        assert not page.evaluate(SWEEP,'.home-phototip')
        assert page.locator('#homePhotoTip').evaluate("el => el.getBoundingClientRect().height <= parseFloat(getComputedStyle(el).lineHeight) * 2 + 1")
        assert (entry.bounding_box() or {})['height']>=44
        page.locator('#slideshow').evaluate("el => el.scrollIntoView({block:'start'})")
        capture(page,'01-home',shots)
        entry.evaluate("el => el.scrollIntoView({block:'center', behavior:'instant'})")
        home_position = page.locator('#main-view').evaluate('el => el.scrollTop')
        entry.click()
        expect_overview(page)
        expect(page.get_by_role('region',name='Foto-instellingen',exact=True)).to_be_visible()
        expect(page.get_by_role('button',name='Weerlocatie',exact=True)).to_be_visible()
        assert page.locator('.photography__hero').evaluate("""async image => {
          await image.decode();
          return new URL(image.src).pathname.endsWith('/assets/photography/ijsvogel-gids-rietwater.webp')
            && image.naturalWidth === 1325 && image.naturalHeight === 500;
        }""")
        assert page.locator('.photography__theme-image').evaluate_all("""async nodes => {
          const sources = nodes.map(node => node.getAttribute('src'));
          if (sources.length !== 6 || new Set(sources).size !== 6 || !sources.every(Boolean)) return false;
          return (await Promise.all(sources.map(async src => {
            const image = new Image();
            image.src = src;
            await image.decode();
            return image.naturalWidth === 1120;
          }))).every(Boolean);
        }""")
        accessible(page)
        capture(page,'03-tips',shots)
        tips_tab = page.get_by_role('tab',name='Tips & tricks')
        tips_tab.focus()
        tips_tab.press('ArrowRight')
        quiz_tab = page.get_by_role('tab',name='Oefenquiz')
        expect(quiz_tab).to_be_focused()
        assert quiz_tab.evaluate("el => el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none'")
        quiz_tab.press('ArrowLeft')
        expect(tips_tab).to_be_focused()
        expect_overview(page)

        page.get_by_role('button',name='Geoefend',exact=True).click()
        composition = page.get_by_role('button',name='Compositie & omgeving',exact=True)
        composition.click()
        expect(page.get_by_role('heading',name='Compositie & omgeving',exact=True)).to_be_visible()
        expect(page.locator('[data-photo-lesson]')).to_have_text(['Kijkruimte','Achtergrond Beginner','Vogel in zijn omgeving Ervaren'])
        assert page.locator('.photography__frames img').evaluate_all("""async frames => {
          await Promise.all(frames.map(frame => frame.decode()));
          return frames.length === 2 && frames[0].src !== frames[1].src
            && frames.every(frame => frame.naturalWidth === 770);
        }""")
        expect(page.locator('.photography__frames figcaption')).to_have_text(['Vogelportret','Vogel in zijn omgeving'])
        accessible(page)
        capture(page,'04-compositie',shots)
        page.get_by_role('button',name='Kijkruimte',exact=True).click()
        expect(page.get_by_role('heading',name='Geef de vogel kijkruimte',exact=True)).to_be_visible()
        expect(page.locator('.photography__why')).to_have_attribute('open','')
        page.go_back()
        expect(composition).to_be_focused()
        expect(page.get_by_role('button',name='Geoefend',exact=True)).to_have_attribute('aria-pressed','true')

        page.get_by_role('button',name='Camera-instellingen',exact=True).click()
        hours = page.get_by_role('group',name='Tijd',exact=True)
        expect(hours.get_by_role('button')).to_have_text(['Nu','09:00','10:00'])
        hours.get_by_role('button',name='Verwachting 10:00').click()
        expect(page.locator('[data-photo-period]')).to_have_text('Verwachting · 10:00')
        panel = page.get_by_role('region',name='Foto-instellingen',exact=True)
        expect(panel.locator('.photography__values dd')).to_have_text(['1/640 s','f/4–5,6','Auto'])
        accessible(page)
        if shots:
            page.locator('#photoTodayTitle').evaluate("el => el.scrollIntoView({block:'start'})")
        capture(page,'05-camera',shots)
        panel.get_by_role('button',name='Schemer',exact=True).click()
        expect(panel.locator('[data-photo-shutter]')).to_have_text('1/400 s')
        panel.get_by_role('button',name='Automatisch',exact=True).click()
        page.locator('.photography__back').click()
        page.locator('.photography__back').click()
        expect(page.locator('.home-phototip')).to_be_focused()
        expect(page.locator('#homePhotoTip')).to_have_text('Open het diafragma voor meer licht.')
        assert abs(page.locator('#main-view').evaluate('el => el.scrollTop')-home_position)<=2

        page.locator('.home-phototip').click()
        expect_overview(page)
        page.get_by_role('tab',name='Oefenquiz',exact=True).click()
        quiz = page.locator('#photoQuizPanel')
        quiz.get_by_label('Onderwerp').select_option('1')
        expect(quiz.get_by_role('status')).to_contain_text('nog geen oefeningen')
        quiz.get_by_label('Niveau').select_option('1')
        quiz.get_by_role('button',name='Start oefening').click()
        expect(quiz.get_by_role('heading',name='Welk kader geeft meer kijkruimte?')).to_be_visible()
        expect(quiz.get_by_role('button',name='Bevestig antwoord')).to_be_disabled()
        assert quiz.locator('img.photography__answer-image').evaluate_all("""async images => {
          await Promise.all(images.map(image => image.decode()));
          return images.length === 2 && images[0].src !== images[1].src
            && images.every(image => image.naturalWidth === 770);
        }""")
        answer(quiz,'Kader A',None)
        accessible(page)
        capture(page,'06-oefenvraag',shots)
        answer(quiz,'Kader A','Bevestig antwoord')
        expect(quiz.get_by_role('heading',name='Waarom werkt dit?')).to_be_visible()
        expect(quiz.get_by_text('Een andere keuze past beter')).to_be_visible()
        accessible(page)
        capture(page,'07-antwoorduitleg',shots)
        lesson = quiz.get_by_role('link',name='Bekijk het thema')
        lesson.click()
        expect(page.get_by_role('heading',name='Geef de vogel kijkruimte',exact=True)).to_be_visible()
        page.go_back()
        expect(lesson).to_be_focused()
        page.locator('.photography__back').click()
        expect(quiz.get_by_role('radio',name='Kader A')).to_be_checked()
        answer(quiz,'Kader B','Bevestig antwoord')
        expect(quiz.get_by_text('Deze keuze past')).to_be_visible()
        page.locator('.photography__back').click()
        page.locator('.photography__back').click()

        page.get_by_role('tab',name='Sneladvies',exact=True).click()
        advice = page.locator('#photoAdvicePanel')
        expect(advice.locator('.photography__step')).to_have_text('Stap 1 van 4')
        assert advice.locator('img.photography__answer-image').evaluate_all("""async images => {
          await Promise.all(images.map(image => image.decode()));
          return images.length === 2 && images[0].src !== images[1].src
            && images.every(image => image.naturalWidth === 1040);
        }""")
        answer(advice,'In vlucht')
        answer(advice,'Veraf')
        expect(advice.locator('[data-advice-weather]')).to_be_visible()
        answer(advice,'Helder')
        expect(advice.locator('.photography__step')).to_have_text('Stap 4 van 4')
        answer(advice,'Tegenlicht',None)
        accessible(page)
        capture(page,'08-situatie',shots)
        page.go_back()
        expect(advice.get_by_role('radio',name='Helder')).to_be_checked()
        answer(advice,'Helder')
        expect(advice.get_by_role('radio',name='Tegenlicht')).to_be_checked()
        answer(advice,'Tegenlicht','Bekijk advies')
        expect(advice.get_by_role('heading',name='Jouw startadvies',exact=True)).to_be_visible()
        expect(advice.locator('.photography__values dd')).to_have_text(['1/2500 s','f/5,6–7,1','Auto'])
        expect(advice.locator('.photography__situation')).to_contain_text('Tegenlicht')
        flight_image = advice.locator('.photography__situation-image').get_attribute('src')
        assert flight_image.endswith('/quiz-in-vlucht.webp')
        accessible(page)
        capture(page,'09-startadvies',shots)
        advice.get_by_role('button',name='Pas situatie aan',exact=True).click()
        expect(advice.get_by_role('radio',name='In vlucht')).to_be_checked()
        answer(advice,'Stilzittend')
        answer(advice,'Veraf')
        answer(advice,'Schemer')
        answer(advice,'Weet ik niet','Bekijk advies')
        expect(advice.locator('[data-photo-shutter]')).to_have_text('1/400 s')
        assert advice.locator('.photography__situation-image').get_attribute('src').endswith('/quiz-stilzittend.webp')

        guide(page)
        tit = open_bird(page,'sp030','Pimpelmees')
        recognition = tit.locator('#sdPanel-herkenning')
        expect(recognition.locator('.photo-conditions__status')).to_have_text('Bewolkt · zacht licht')
        entry = recognition.get_by_role('button',name='Vogelfotografie',exact=True)
        entry.scroll_into_view_if_needed()
        assert entry.bounding_box()['height'] >= 44
        assert not page.evaluate(SWEEP,'#sdPanel-herkenning [data-photography-entry]')
        assert not page.evaluate(SWEEP,'#sdPanel-herkenning .photo-conditions')
        capture(page,f'02-herkenning-{width}-{theme}',width in (320,390))
        tit.get_by_role('tab',name='Waar',exact=True).click()
        expect(tit.locator('#sdPanel-waar .guide-month-map')).to_be_visible()
        expect(tit.locator('#sdPanel-waar [data-photography-entry], #sdPanel-waar .photo-conditions')).to_have_count(0)
        capture(page,f'02-waar-{width}-{theme}',width in (320,390))
        close_species(page)
        swallow = open_bird(page,'sp114','Boerenzwaluw')
        swallow.get_by_role('tab',name='Waar',exact=True).click()
        month = swallow.locator('.guide-month-map')
        month.get_by_role('button',name='Kaart inzoomen').click()
        month.locator('.guide-season-menu summary').click()
        month.get_by_role('button',name='Winter',exact=True).click()
        box = month.locator('.guide-month-svg').get_attribute('viewBox')
        recognition_tab = swallow.get_by_role('tab',name='Herkenning',exact=True)
        recognition_tab.click()
        selected_photo = swallow.locator('[data-gallery-index="1"]')
        source = selected_photo.get_attribute('data-gallery-image')
        selected_photo.click()
        viewer = page.locator('.sd-photo-viewer.is-guide-viewer')
        expect(viewer.locator('.sd-photo-frame img')).to_have_attribute('src', source)
        viewer.get_by_role('button',name='Sluit foto',exact=True).click()
        expect(selected_photo).to_have_attribute('aria-pressed','true')
        photo = swallow.get_by_role('button',name='Vogelfotografie',exact=True)
        tip = swallow.locator('.photo-conditions__status')
        expect(tip).to_have_text('Bewolkt · zacht licht')
        page.evaluate('document.fonts.ready')
        photo.scroll_into_view_if_needed()
        photo.evaluate("""el => el.addEventListener('click', () => {
          const sheet = el.closest('.sheet');
          window.qaPhotoReturn = {offset:el.getBoundingClientRect().top - sheet.getBoundingClientRect().top};
        }, {capture:true,once:true})""")
        photo.click()
        expect_overview(page)
        assert page.evaluate('history.state.birdspotTarget.speciesId')=='sp114'
        page.locator('.photography__back').click()
        expect(recognition_tab).to_have_attribute('aria-selected','true')
        expect(selected_photo).to_have_attribute('aria-pressed','true')
        expect(photo).to_be_focused()
        expect(tip).to_have_text('Bewolkt · zacht licht')
        expect_photo_position(page)
        if width == 320 and theme == 'dark':
            # The breeding period can increase the layout above the tip after restoring focus.
            photo.evaluate("""async el => {
              el.closest('.sheet').style.overflowAnchor = 'none';
              await new Promise(requestAnimationFrame);
              const added = document.createElement('div');
              added.style.height = '11px';
              el.before(added);
            }""")
            expect_photo_position(page)
            expect(photo).to_be_focused()
        swallow.get_by_role('tab',name='Waar',exact=True).click()
        expect(month.locator('output')).to_have_text('januari')
        expect(month.locator('.guide-month-svg')).to_have_attribute('viewBox',box)
        assert len(requests)==1,requests
        assert not failures,failures
        print(f'PASS zes B-015-toestanden {width}×{height} {theme} · beide ingangen, focus, camera, quiz, contrast en tikvlak',flush=True)


def direct_recognition(browser, origin):
    with browser.new_context(viewport={'width':390,'height':844}, geolocation=GPS, permissions=['geolocation'],
                             timezone_id='Europe/Amsterdam', service_workers='block', reduced_motion='reduce') as context:
        context.route(WEATHER,lambda route: route.fulfill(status=200,json=FIXTURE))
        page = context.new_page()
        open_app(page,origin + '?soort=sp030')
        bird = page.get_by_role('dialog',name='Pimpelmees',exact=True)
        expect(bird.get_by_role('tab',name='Herkenning',exact=True)).to_have_attribute('aria-selected','true')
        expect(bird.locator('#sdPanel-herkenning .photo-conditions__status')).to_have_text('Bewolkt · zacht licht')
        expect(bird.locator('.photo-conditions__place')).to_contain_text('GPS')
        print('PASS direct geopende Herkenning haalt het actuele soortadvies op',flush=True)


def no_weather(browser, origin):
    with browser.new_context(viewport={'width':320,'height':568},service_workers='block',reduced_motion='reduce') as context:
        context.add_init_script("localStorage.setItem('aviandra-location-requested','1')")
        context.route(WEATHER,lambda route: route.abort())
        page=context.new_page()
        open_app(page,origin)
        page.locator('.home-phototip').click()
        page.get_by_role('button',name='Camera-instellingen',exact=True).click()
        expect(page.locator('[data-photo-weather-title]')).to_have_text('Weer niet beschikbaar')
        page.get_by_role('button',name='Schemer',exact=True).click()
        expect(page.locator('[data-photo-shutter]')).to_have_text('1/400 s')
        open_app(page,origin + '?photoTab=quiz')
        advice = page.locator('#photoAdvicePanel')
        expect(page.get_by_role('tab',name='Sneladvies')).to_have_attribute('aria-selected','true')
        answer(advice,'In vlucht')
        answer(advice,'Veraf')
        expect(advice.locator('[data-advice-weather]')).to_have_count(0)
        answer(advice,'Schemer')
        answer(advice,'Weet ik niet','Bekijk advies')
        expect(advice.locator('[data-photo-shutter]')).to_have_text('1/1250 s')
        open_app(page,origin + '?soort=sp030')
        weather = page.locator('#sdPanel-herkenning [data-species-photo-conditions]')
        expect(weather.locator('.photo-conditions__place')).not_to_have_text('Locatie bepalen…')
        expect(weather.locator('.photo-conditions__status')).to_have_text('Weer niet beschikbaar')
        expect(weather.locator('li')).to_have_text('Kies het licht zelf.')
        page.locator('#sdPanel-herkenning [data-photography-entry]').click()
        expect_overview(page)
        print('PASS handmatige instellingen, quiz en Herkenning zonder GPS of actuele weergegevens',flush=True)

def stale_weather(browser, origin):
    with browser.new_context(viewport={'width':390,'height':844}, geolocation=GPS, permissions=['geolocation'],
                             timezone_id='Europe/Amsterdam', service_workers='block', reduced_motion='reduce') as context:
        stale = {**FIXTURE, 'current': {**FIXTURE['current'], 'time':'2026-12-05T07:15'}}
        context.route(WEATHER,lambda route: route.fulfill(status=200,json=stale))
        page = context.new_page()
        open_app(page,origin)
        expect(page.locator('#weatherSection .photo-conditions__status')).to_have_text('Weer verouderd')
        expect(page.locator('#weatherSection .weather-temp')).to_have_text('7 °C')
        page.locator('.home-phototip').click()
        expect(page.locator('[data-photo-weather-title]')).to_have_text('Weer verouderd')
        expect(page.get_by_role('group',name='Tijd').get_by_role('button')).to_have_text(['Nu'])
        page.get_by_role('button',name='Helder',exact=True).click()
        expect(page.locator('[data-photo-shutter]')).to_have_text('1/800 s')
        print('PASS verouderd weer gemarkeerd; handmatig licht bruikbaar',flush=True)


CATALOG = """async ({start,amount}) => {
    const root = new URL(document.baseURI);
    const {navigate} = await import(new URL('src/app.js',root));
    const {SPECIES} = await import(new URL('src/data/species.js',root));
    const group = SPECIES.slice(start,start+amount);
    for (const bird of group) {
      navigate('species',{history:false,target:{speciesId:bird.id,linkedDetail:true}});
      const detail = document.querySelector('.guide-detail.open');
      const recognition = detail.querySelector('#guideRecognition');
      const where = detail.querySelector('#sdPanel-waar');
      const button = recognition.querySelector('[data-photography-entry]');
      const conditions = recognition.querySelector('[data-species-photo-conditions]');
      if (recognition.parentElement.hidden || !button || recognition.lastElementChild !== button ||
          button.previousElementSibling !== conditions ||
          conditions?.querySelector('h3')?.textContent.trim() !== 'Fotograferen bij dit weer' ||
          button.querySelector('small')?.textContent !== 'Leer vogels fotograferen' ||
          ['[data-photography-entry]','[data-species-photo-conditions]'].some(selector =>
            detail.querySelectorAll(selector).length !== 1 || where.querySelector(selector)) ||
          !where.firstElementChild?.matches('[data-guide-month-map]')) {
        throw Error(`${bird.id} heeft een onjuiste plaatsing van fotografie of de kaart`);
      }
      button.click();
      const remembered = history.state?.birdspotTarget;
      if (remembered?.speciesId!==bird.id || remembered?.photoTab!=='tips' ||
          document.querySelector('[data-photo-hour=now]')?.getAttribute('aria-pressed')!=='true') {
        throw Error(`${bird.id} opent niet op Tips & tricks met Nu en de juiste soort`);
      }
      await new Promise(resolve => setTimeout(resolve,0));
    }
    return {checked:group.length,total:SPECIES.length};
}"""


def catalogue(browser, origin):
    with browser.new_context(service_workers='block',reduced_motion='reduce') as context:
        context.route(WEATHER,lambda route: route.abort())
        total = None
        count = 0
        while total is None or count<total:
            page=context.new_page()
            open_app(page,origin)
            result = page.evaluate(CATALOG,{'start':count,'amount':60})
            page.close()
            assert result['checked']>0
            count += result['checked']
            total = result['total']
        print(f'PASS beide fotografiekaarten elk één keer onderaan Herkenning op {count}/{total} soortkaarten · juiste soortcontext en kaart eerst in Waar',flush=True)


def conditional_goal(browser, origin):
    with browser.new_context(viewport={'width': 390, 'height': 844}, service_workers='block') as context:
        page = context.new_page()
        open_app(page, origin)
        # Injected only by this test. Production never supplies a goal rule.
        result = page.evaluate("""async () => {
          const {adviceFlow} = await import('/src/features/photography/flows.js');
          const panel = document.createElement('section');
          document.body.append(panel);
          const answers = {motion:'flight',distance:'far',light:'bright',direction:'backlit'};
          const state = {step:3,answers};
          const goalRule = {
            applies: candidate => candidate.motion === 'flight',
            question: {key:'goal',title:'Fotodoel',options:[['freeze','Bevriezen'],['motion','Beweging']]},
            adjust: (advice, candidate) => ({...advice, shutter:candidate.goal === 'freeze' ? '1/4000 s' : advice.shutter})
          };
          const flow = adviceFlow(panel,{
            profile:{}, state, weatherContext:() => ({}), onState() {}, goalRule,
            goTo(step, result) { Object.assign(state,{step,result}); flow.render(); }
          });
          flow.render();
          const before = panel.querySelector('.photography__step').textContent;
          panel.querySelector('[data-advice-next]').click();
          const after = panel.querySelector('.photography__step').textContent;
          panel.querySelector('input[value=freeze]').click();
          panel.querySelector('[data-advice-next]').click();
          const adjusted = panel.querySelector('[data-photo-shutter]').textContent;
          answers.motion = 'perched';
          flow.render();
          return {before,after,adjusted,answers,shutter:panel.querySelector('[data-photo-shutter]').textContent};
        }""")
        assert result == {
            'before': 'Stap 4 van 5', 'after': 'Stap 5 van 5', 'adjusted': '1/4000 s',
            'answers': {'motion': 'perched', 'distance': 'far', 'light': 'bright', 'direction': 'backlit'},
            'shutter': '1/800 s',
        }, result
        print('PASS afgeschermde vijfstapsfixture en vervallen fotodoel', flush=True)


if __name__ == '__main__':
    with Server(('127.0.0.1',0),Quiet) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        origin = f'http://127.0.0.1:{server.server_port}/'
        with pw.chromium.launch() as browser:
            for width,height in ((390,844),(320,568),(360,780),(430,932)):
                for theme in ('dark','light'):
                    menu_workflow(browser,origin,width,height,theme)
            direct_recognition(browser,origin)
            no_weather(browser,origin)
            stale_weather(browser,origin)
            conditional_goal(browser,origin)
            catalogue(browser,origin)
