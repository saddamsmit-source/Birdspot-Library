"""Reproduce the Home image and the field guide contrast review in Chromium."""
import threading
from datetime import datetime

from playwright.sync_api import expect, sync_playwright
from guide_recognition_controls import detail, gallery, open_live_comparison, select_photo

from test_species_detail import LEAFLET_STUB, Quiet, Server, SHOTS


def contrast(node, background=None):
    return node.evaluate(r"""(el, background) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1;
      const pixel = canvas.getContext('2d', { willReadFrequently: true });
      const luminance = color => {
        pixel.clearRect(0, 0, 1, 1);
        pixel.fillStyle = color;
        pixel.fillRect(0, 0, 1, 1);
        const rgb = Array.from(pixel.getImageData(0, 0, 1, 1).data.slice(0, 3), n => n / 255);
        return rgb.map(n => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
          .reduce((sum, n, i) => sum + n * [0.2126, 0.7152, 0.0722][i], 0);
      };
      const a = luminance(getComputedStyle(el).color);
      const b = luminance(getComputedStyle(background ? el.closest(background) : el).backgroundColor);
      return (Math.max(a,b) + 0.05) / (Math.min(a,b) + 0.05);
    }""", background)


def set_theme(page, theme):
    page.locator('html').evaluate("""async (html, theme) => {
      html.dataset.theme = theme;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }""", theme)


def open_species(page, name, sid):
    page.locator('.nav-item[data-route="species"]').click()
    page.locator('#speciesSearch').fill(name)
    page.locator(f'.species-row[data-id="{sid}"] .species-row__body').click()
    card = page.get_by_role('dialog', name=name, exact=True)
    expect(card).to_be_visible()
    return card


def close_species(card):
    card.get_by_role('button', name='Sluit soortdetail').click()
    expect(card).to_be_hidden()


def check_photo_pair(photos):
    expect(photos).to_have_count(2)
    result = photos.evaluate_all("""nodes => {
      const [first, second] = nodes.map(node => node.getBoundingClientRect());
      return Math.abs(first.top - second.top) <= 1 && first.right <= second.left &&
        Math.abs(first.width - second.width) <= 1 && Math.abs(first.height - second.height) <= 1;
    }""")
    assert result, 'Both photos must fill the same row'


def check_recognition_media(page):
    buzzard = open_species(page, 'Buizerd', 'sp005')
    flight = gallery(buzzard,'flight',path='sp005-flight-dark.webp').or_(
        gallery(buzzard,'flight',path='sp005-female-flight.webp'))
    for width in (320, 390, 430, 1280):
        page.set_viewport_size({'width': width, 'height': 844})
        check_photo_pair(flight.locator('.guide-gallery-picture'))
    page.set_viewport_size({'width': 390, 'height': 844})
    select_photo(flight.last).click()
    viewer = page.get_by_role('dialog', name='Vogelfoto bekijken')
    expect(viewer).to_be_visible()
    page.keyboard.press('Escape')
    expect(viewer).to_be_hidden()
    expect(buzzard.locator('#guideGalleryLabel')).to_have_text('In vlucht')
    buzzard.locator('.guide-gallery-strip').screenshot(path=str(SHOTS / 'mobile_owner_buizerd_flight_390.png'))
    buzzard.get_by_role('button',name='Alle opnamen en credits').click()

    sounds = buzzard.locator('#sdVoice')
    rows = sounds.locator('.sd-audio')
    expect(rows.locator('strong')).to_have_text(['Roep', 'Alarmroep', 'Roep, tweede voorbeeld'])
    expect(rows.locator('audio[controls]')).to_have_count(3)
    expect(rows.locator('p:visible, .sd-media-credit')).to_have_count(0)
    credits = sounds.locator('.sd-audio-credits > summary')
    expect(credits).to_have_attribute('aria-label', 'Informatie en bronvermelding bij deze geluidsopnamen')
    byline = sounds.get_by_text('Benoît Van Hecke', exact=False)
    voice_description = sounds.locator('[data-kb-voice]')
    expect(byline).to_be_hidden()
    expect(voice_description).to_be_hidden()
    credits.focus()
    page.keyboard.press('Enter')
    expect(byline).to_be_visible()
    expect(voice_description).to_be_visible()
    expect(sounds.get_by_role('link', name='CC BY-SA 3.0')).to_have_count(1)
    expect(sounds.get_by_role('link', name='Bron', exact=True)).to_have_count(3)
    page.keyboard.press('Enter')
    expect(byline).to_be_hidden()
    first = rows.nth(0).locator('audio')
    second = rows.nth(1).locator('audio')
    first.evaluate('audio => audio.play()')
    expect(first).to_have_js_property('paused', False)
    second.evaluate('audio => audio.play()')
    expect(first).to_have_js_property('paused', True)
    expect(second).to_have_js_property('paused', False)
    sounds.screenshot(path=str(SHOTS / 'mobile_owner_buizerd_audio_390.png'))
    close_species(buzzard)

    for name, sid, role in (
        ('Kleine Bonte Specht', 'sp017', 'adult_f'),
        ('Merel', 'sp045', 'adult_m'),
        ('Kuifmees', 'sp033', 'other'),
    ):
        card = open_species(page, name, sid)
        check_photo_pair(gallery(card,role,additional=True).and_(detail(card).locator('.guide-gallery-thumb:not([data-recognition-roles~=flight])')).locator('.guide-gallery-picture'))
        close_species(card)


def main():
    with Server(("127.0.0.1", 0), Quiet) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{server.server_address[1]}/"
        browser = pw.chromium.launch()
        context = browser.new_context(viewport={'width': 390, 'height': 844}, color_scheme='dark',
                                      reduced_motion='reduce', service_workers='block')
        context.add_init_script(LEAFLET_STUB)
        page = context.new_page()
        page.goto(base, wait_until='domcontentloaded')
        page.locator('#birdspotSplash').wait_for(state='detached', timeout=15000)
        catalogue = page.evaluate(r"""async () => {
          const { SPECIES } = await import('/src/data/species.js');
          const { guideHeroPhoto, recognitionPanel, wherePanel } = await import('/src/features/species/detailSections.js');
          const known = new Map();
          const invalid = [];
          const missing = [];
          for (const species of SPECIES) {
            const markup = recognitionPanel(species);
            if (/data-guide-slot=|sd-guide-action/.test(markup)) invalid.push(species.id);
            if (!guideHeroPhoto(species.id)) missing.push([species.nameNL, species.id]);
            for (const [, icon, label] of wherePanel(species).matchAll(/class="sd-habitat"><svg[^>]*data-icon="([^"]+)"[^>]*>.*?<\/svg>([^<]+)<\/span>/g)) {
              known.set(label, icon);
            }
          }
          const preferred = ['sp182', 'sp459'];
          const sample = [...missing.filter(([, id]) => preferred.includes(id)),
                          ...missing.filter(([, id]) => !preferred.includes(id))].slice(0, 2);
          return { species: SPECIES.length, missing: missing.length, sample, habitats: [...known], invalid };
        }""")
        assert catalogue['species'] > 0, catalogue
        assert not catalogue['invalid'], catalogue
        assert len(catalogue['habitats']) == 14, catalogue
        assert len({icon for _, icon in catalogue['habitats']}) == 14, catalogue
        print(f"Gidsbrede controle geslaagd: {catalogue['species']} soorten, "
              f"{catalogue['missing']} zonder gidsfoto en 14 verschillende leefgebiediconen.")
        oriole_day = page.evaluate("""async () => {
          const { FEATURED_BIRDS, featuredBirdForDate } = await import('/src/features/home/specialBirds.js');
          const days = FEATURED_BIRDS.map((_, i) => new Date(2026, 10, 1 + i, 12));
          return days.find(day => featuredBirdForDate(day)?.nl === 'Wielewaal').getTime();
        }""")
        page.clock.set_fixed_time(datetime.fromtimestamp(oriole_day / 1000).astimezone())
        page.reload(wait_until='domcontentloaded')
        page.locator('#birdspotSplash').wait_for(state='detached', timeout=15000)
        hero = page.locator('#slideshow')
        expect(hero.locator('h2')).to_have_text('Wielewaal')
        hero.locator('img').evaluate('img => img.decode()')
        cta = hero.get_by_role('button', name='Bekijk soortkaart', exact=False)
        page.evaluate("""() => {
          const probe = document.createElement('div');
          probe.id = 'small-viewport-probe';
          probe.style.cssText = 'position:fixed; visibility:hidden; height:100svh';
          document.body.append(probe);
        }""")

        for width, height in ((320, 568), (360, 640), (390, 844), (430, 900), (1280, 844)):
            page.set_viewport_size({'width': width, 'height': height})
            # Chromium can update innerHeight before it recalculates svh during resizing.
            page.wait_for_function("""({width, height}) => innerWidth === width && innerHeight === height &&
                document.getElementById('small-viewport-probe').offsetHeight === height""",
                arg={'width': width, 'height': height})
            page.locator('#main-view').evaluate("el => el.scrollTo({top: 0, behavior: 'instant'})")
            result = hero.evaluate("""async el => {
              await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
              const caption = el.querySelector('.featured-birds__caption');
              const photo = el.querySelector('#featuredBirdImage');
              const rect = photo.getBoundingClientRect();
              const label = el.querySelector('.featured-birds__identification').getBoundingClientRect();
              const media = photo.parentElement;
              const navTop = document.getElementById('app-nav').getBoundingClientRect().top;
              const nextAction = document.querySelector('.home-identify').getBoundingClientRect();
              const explore = document.querySelector('#homeMoreFeatures').getBoundingClientRect();
              const photography = document.querySelector('.home-phototip').getBoundingClientRect();
              const frame = el.getBoundingClientRect();
              const visiblePhoto = Math.min(rect.bottom, navTop) - Math.max(0, rect.top);
              const scrollToAction = Math.max(0, nextAction.bottom - navTop);
              return {
                visiblePhoto,
                scrollToAction,
                photoTop: rect.top,
                photoHeight: rect.height,
                captionHeight: caption.getBoundingClientRect().height,
                actionsHeight: el.querySelector('.field-featured-actions').getBoundingClientRect().height,
                navTop,
                checks: {
                  halfScreenPhoto: visiblePhoto >= innerHeight * .4 - 1,
                  largerPhoto: rect.height >= innerHeight * .45 - 1,
                  photoCardOnFirstScreen: innerHeight < 700 || innerWidth > 900 || frame.bottom <= navTop + 1,
                  identificationOverPhoto: label.left >= rect.left && label.right <= rect.right &&
                    label.top >= rect.top && label.bottom <= rect.bottom,
                  controlsBelowPhoto: caption.getBoundingClientRect().top >= rect.bottom - 1,
                  actionsNearPhoto: nextAction.top >= frame.bottom && nextAction.top - frame.bottom <= 24 &&
                    nextAction.bottom <= explore.top && explore.bottom <= photography.top && scrollToAction < innerHeight / 4,
                  fullPhoto: getComputedStyle(photo).objectFit === 'contain' && rect.left >= frame.left && rect.right <= frame.right,
                  noPhotoFilter: getComputedStyle(photo).filter === 'none' && getComputedStyle(photo).maskImage === 'none',
                  noPhotoShade: ['::before', '::after'].every(part => getComputedStyle(media, part).content === 'none'),
                  noPageOverflow: document.documentElement.scrollWidth <= innerWidth + 1,
                },
              };
            }""")
            assert all(result['checks'].values()), (width, height, result)
            assert contrast(cta) >= 4.5
            assert hero.locator('.featured-birds__identification').evaluate("""el => {
              const style = getComputedStyle(el);
              return style.backgroundImage.startsWith('linear-gradient(') &&
                getComputedStyle(el.querySelector('h2')).textShadow !== 'none';
            }""")
            if width == 390:
                hero.screenshot(path=str(SHOTS / 'mobile_owner_hero_390.png'))
        page.evaluate("() => document.getElementById('small-viewport-probe').remove()")

        page.set_viewport_size({'width': 390, 'height': 844})
        info = hero.get_by_text('Veldkenmerken', exact=True)
        info.focus()
        page.keyboard.press('Enter')
        expect(hero.locator('#featuredBirdWhere')).to_be_visible()
        notes = hero.locator('.field-featured-notes')
        for width in (320, 360, 390, 430, 1280):
            page.set_viewport_size({'width': width, 'height': 844})
            spacing = notes.evaluate("""el => {
              const panel = el.getBoundingClientRect();
              const title = el.querySelector('summary').getBoundingClientRect();
              const where = el.querySelector('#featuredBirdWhere').getBoundingClientRect();
              const presence = el.querySelector('#featuredBirdPresence').getBoundingClientRect();
              const rows = [...el.querySelectorAll('.field-featured-fact:not([hidden])')].map(row => row.getBoundingClientRect());
              const gaps = rows.slice(1).map((row, i) => row.top - rows[i].bottom);
              const icons = [...el.querySelectorAll('.field-featured-fact:not([hidden]) .field-featured-fact__icon')].length;
              return {
                inset: Math.min(where.left - panel.left, presence.left - panel.left,
                  panel.right - where.right, panel.right - presence.right),
                aligned: Math.abs(where.left - presence.left) <= 1,
                titleHeight: title.height,
                titleGap: where.top - title.bottom,
                rows: rows.length,
                icons,
                gaps,
                bottom: panel.bottom - presence.bottom,
              };
            }""")
            assert spacing['inset'] >= 12 and spacing['aligned'], (width, spacing)
            assert spacing['titleHeight'] >= 44 and 6 <= spacing['titleGap'] <= 14, (width, spacing)
            assert spacing['rows'] >= 3 and spacing['icons'] == spacing['rows'], (width, spacing)
            assert all(0 <= gap <= 16 for gap in spacing['gaps']) and spacing['bottom'] >= 12, (width, spacing)
            assert contrast(hero.locator('#featuredBirdWhere'), background='#slideshow') >= 4.5
            if width == 390:
                notes.screenshot(path=str(SHOTS / 'mobile_owner_fieldnotes_390.png'))
        page.set_viewport_size({'width': 390, 'height': 844})
        page.keyboard.press('Enter')
        expect(hero.locator('#featuredBirdWhere')).to_be_hidden()
        cta.click()
        close_species(page.get_by_role('dialog', name='Wielewaal', exact=True))

        flute = open_species(page, 'Fluiter', 'sp058')
        intro = flute.locator('.signature-species-detail-intro')
        names = intro.locator('.signature-species-detail-names')
        expect(names.locator('em')).to_have_text('Phylloscopus sibilatrix')
        expect(names.locator('[lang="en"]')).to_have_text('Wood Warbler')
        flute.get_by_role('tab', name='Mijn waarnemingen', exact=True).click()
        compact = flute.locator('#sdPanel-mijn .guide-compact-head')
        expect(compact.get_by_role('heading', name='Fluiter')).to_be_visible()
        expect(compact.locator('[lang="la"]')).to_have_text('Phylloscopus sibilatrix')
        gallery = flute.get_by_role('region', name='Eigen vogelfoto’s')
        media = gallery.get_by_role('button', name='Open Media Studio')
        expect(gallery.get_by_text('Nog geen foto bij een waarneming.')).to_be_visible()
        for width in (320, 390, 430):
            page.set_viewport_size({'width': width, 'height': 844})
            assert compact.bounding_box()['height'] < 120
            assert gallery.bounding_box()['height'] < 95
            assert media.bounding_box()['height'] >= 44
            assert compact.evaluate("el => getComputedStyle(el).boxShadow === 'none'")
        page.set_viewport_size({'width': 390, 'height': 844})
        compact.screenshot(path=str(SHOTS / 'mobile_owner_species_intro_390.png'))
        gallery.screenshot(path=str(SHOTS / 'mobile_owner_species_photos_390.png'))
        media.click()
        expect(page.get_by_role('heading', name='Wildlife Media Studio')).to_be_visible()

        check_recognition_media(page)

        dove = open_species(page, 'Holenduif', 'sp003')
        comparison = open_live_comparison(page,'sp002')
        tip = comparison.locator('.guide-compare-differences').get_by_text('Beide foto’s tonen een volwassen vogel van opzij.',exact=False)
        expect(tip).to_be_visible()
        themes = ['dark', 'medium', 'light', '']
        for theme in themes:
            set_theme(page, theme)
            assert contrast(tip, '.guide-compare-differences > div') >= 4.5, theme
        tip.screenshot(path=str(SHOTS / 'mobile_owner_comparison_390.png'))
        comparison.get_by_role('button',name='Terug naar soortdetail').click()
        close_species(dove)

        harrier = open_species(page, 'Steppekiekendief', 'sp250')
        fieldmarks = harrier.locator('.guide-quick-recognition .guide-fieldmarks')
        notes = harrier.locator('#guideFieldNotes')
        notes.locator(':scope > summary').click()
        warning = notes.locator('.kb-caution')
        expect(fieldmarks).to_be_visible()
        expect(warning).to_be_visible()
        for theme in themes:
            set_theme(page, theme)
            fieldmarks.scroll_into_view_if_needed()
            page.wait_for_function("""() => {
                const text = document.querySelector('.guide-detail.open .guide-quick-recognition .guide-fieldmarks');
                const sheet = text?.closest('.sheet');
                if (!sheet) return false;
                const panel = getComputedStyle(sheet);
                const swatch = document.createElement('canvas').getContext('2d');
                const color = value => {
                    swatch.fillStyle = value.trim();
                    return swatch.fillStyle;
                };
                return color(getComputedStyle(text).color) === color(panel.getPropertyValue('--guide-ink')) &&
                    color(panel.backgroundColor) === color(panel.getPropertyValue('--guide-ground'));
            }""", timeout=5000)
            ratio = contrast(fieldmarks, '.sheet')
            assert ratio >= 4.5, fieldmarks.evaluate("""(element, result) => ({
                ...result,
                foreground: getComputedStyle(element).color,
                background: getComputedStyle(element.closest('.sheet')).backgroundColor
            })""", {'theme': theme, 'contrast': ratio})
            warning.scroll_into_view_if_needed()
            assert contrast(warning) >= 4.5, theme
        notes.screenshot(path=str(SHOTS / 'mobile_owner_knowledge_390.png'))
        harrier.get_by_role('tab', name='Waar', exact=True).click()
        harrier.locator('#guideHabitat').click()
        field = harrier.locator('.sd-habitat', has_text='Boerenland')
        heath = harrier.locator('.sd-habitat', has_text='Heide')
        expect(field.locator('svg[data-icon="field"]')).to_be_visible()
        expect(heath.locator('svg[data-icon="heath"]')).to_be_visible()
        assert field.locator('svg path').first.get_attribute('d') != heath.locator('svg path').first.get_attribute('d')
        assert contrast(field.locator('svg'), '.sd-habitat') >= 3
        assert contrast(heath.locator('svg'), '.sd-habitat') >= 3
        expect(harrier.get_by_role('tab', name='Mijn waarnemingen', exact=True).locator('[data-icon="observations"]')).to_have_count(1)
        harrier.locator('.sd-habitats').screenshot(path=str(SHOTS / 'mobile_owner_habitat_390.png'))
        close_species(harrier)

        for name, sid in catalogue['sample']:
            card = open_species(page, name, sid)
            expect(card.locator('.guide-hero-missing')).to_be_visible()
            expect(card.locator('.sd-guide-action,.sd-guide-cover-choices')).to_have_count(0)
            close_species(card)

        if catalogue['sample']:
            name, sid = catalogue['sample'][0]
            await_fixture = """async ({sid, name}) => {
              const { guideHeroPhoto } = await import('/src/features/species/detailSections.js');
              const { savePhoto } = await import('/src/data/db.js');
              const { addSighting } = await import('/src/data/sightings.js');
              const blob = await (await fetch(guideHeroPhoto('sp002').image)).blob();
              await savePhoto({ id: 'compact-photo-fixture', blob, speciesId: sid, sightingId: 'compact-sighting-fixture' });
              await addSighting({ id: 'compact-sighting-fixture', speciesId: sid, speciesName: name,
                date: '2026-11-15', photoIds: ['compact-photo-fixture'] });
            }"""
            page.evaluate(await_fixture, {'sid': sid, 'name': name})
            card = open_species(page, name, sid)
            card.get_by_role('tab', name='Mijn waarnemingen', exact=True).click()
            expect(card.locator('#speciesDetailPhotos img')).to_have_count(1)
            card.get_by_role('tab', name='Herkenning', exact=True).click()
            expect(card.locator('.guide-hero-missing')).to_be_visible()
            expect(card.locator('.signature-species-detail-image img')).to_have_count(0)
            card.get_by_role('tab', name='Mijn waarnemingen', exact=True).click()
            gallery_photo = card.get_by_role('button', name=f'Bekijk foto 1 van {name}')
            gallery_photo.click()
            viewer = page.get_by_role('dialog', name='Vogelfoto bekijken')
            expect(viewer).to_be_visible()
            page.keyboard.press('Escape')
            expect(viewer).to_be_hidden()
            close_species(card)

        page.locator('#fab').click()
        page.locator('[data-quick-action="seen"]').click()
        page.locator('#spPickerSearch').fill('Pimpelmees')
        page.locator('#spPickerList [data-id="sp030"]').click()
        methods = page.locator('#sightMethodGroup')
        expect(methods.locator('[data-icon="eye"]')).to_have_count(1)
        expect(methods.locator('[data-icon="heard"]')).to_have_count(1)
        expect(methods.locator('[data-icon="both"]')).to_have_count(1)
        browser.close()
        print('Mobiele hoofdfoto 320–430 px, desktop 1280 px, contrast en herkenbare iconen gecontroleerd.')


if __name__ == '__main__':
    main()
