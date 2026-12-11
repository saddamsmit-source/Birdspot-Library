"""Verify the integrated Aviandra follow-up through its real entry points."""
import argparse
import threading
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from test_aviandra_review import (VERSION, check_step, check_targets, choose_trait, contrast, home,
                                  no_overflow, open_app, open_step, search, show_possible_species, step_button)
from test_cinematic_wetland import Quiet, Server


SIZES = ((320, 568), (360, 780), (390, 844), (430, 932), (1366, 1024))
LANGUAGES = {
    'nl': ('Nederlands', 'Profiel & instellingen', 'Instellingen', 'Vogel vinden', 'Visdief', 'Waar', 'Pimpelmees'),
    'en': ('English', 'Profile & settings', 'Settings', 'Find a bird', 'Common Tern', 'Distribution', 'Eurasian Blue Tit'),
    'de': ('Deutsch', 'Profil & Einstellungen', 'Einstellungen', 'Vogel bestimmen', 'Flussseeschwalbe', 'Verbreitung', 'Blaumeise'),
}
THEMES = ('dark', 'medium', 'light')
COLLECTION_LABELS = {
    'nl': ('Geregistreerd', 'Nog ontdekken', 'Groepen', 'Dwaalgasten'),
    'en': ('Recorded', 'To discover', 'Groups', 'Vagrants'),
    'de': ('Erfasst', 'Noch zu entdecken', 'Gruppen', 'Irrgäste'),
}
FILTER_LABELS = {
    'nl': ('Habitat', 'Staartlengte', 'Staartvorm', 'Zoet water & oever', 'Duikt', 'Zwemt'),
    'en': ('Habitat', 'Tail length', 'Tail shape', 'Fresh water & banks', 'Dives', 'Swims'),
    'de': ('Lebensraum', 'Schwanzlänge', 'Schwanzform', 'Süßwasser & Ufer', 'Taucht', 'Schwimmt'),
}
PHOTO_LANGUAGES = {
    'nl': ('sluitertijd', 'Sluitertijd', 'Hoe beweegt de vogel?', 'Weerlocatie', 'Breedtegraad'),
    'en': ('shutter speed', 'Shutter speed', 'How is the bird moving?', 'Weather location', 'Latitude'),
    'de': ('Verschlusszeit', 'Verschlusszeit', 'Wie bewegt sich der Vogel?', 'Wetterstandort', 'Breitengrad'),
}


def settings(page):
    page.locator('#appAccountButton').click()
    expect(page.locator('#profileAvatarHeading')).to_be_visible()


def select_language(page, language):
    toggle = page.locator('#profileLanguageToggle')
    if not toggle.evaluate('el => el.parentElement.open'):
        toggle.click()
    target = page.locator(f'.profile-language label:has(input[value="{language}"])')
    target.click()
    expect(page.locator('html')).to_have_attribute('lang', language)
    expect(page.locator('#profileLanguage input:checked')).to_have_value(language)
    expect(page.locator('#profileLanguageToggle .profile-language__value')).to_have_text(LANGUAGES[language][0])
    expect(page.locator('#profileAvatarHeading')).to_have_text(LANGUAGES[language][1])
    assert page.locator('#profileLanguage').evaluate('el => el.open')


def select_theme(page, theme):
    page.locator('#profileOpenSettings').click()
    expect(page.locator('#settingsHeading')).to_be_visible()
    page.locator(f'.profile-appearance label:has(input[value="{theme}"])').click()
    expect(page.locator('html')).to_have_attribute('data-theme', theme)
    page.emulate_media(color_scheme='light' if theme == 'dark' else 'dark')
    expect(page.locator('html')).to_have_attribute('data-theme', theme)
    expect(page.locator('.profile-appearance input:checked')).to_have_value(theme)
    contrast(page, '#settingsHeading', '.profile-review__preferences')
    contrast(page, '.profile-appearance label:has(:checked)', '.profile-appearance label:has(:checked)')
    expect(page.locator('.profile-appearance label').filter(has=page.locator('input:checked'))).to_be_visible()
    page.locator('#screen-profile .profile-back').click()
    expect(page.locator('#profileAvatarHeading')).to_be_visible()


def home_frame(page):
    expect(page.locator('#featuredBirdImage')).to_be_visible()
    expect(page.locator('#slideshow')).to_have_attribute('data-bird-id', 'sp165')
    page.locator('#featuredBirdImage').evaluate('img => img.decode()')
    page.locator('#main-view').evaluate('el => el.scrollTop=0')
    geometry = page.evaluate("""() => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      const p = rect('#slideshow'), i = rect('#featuredBirdImage');
      const f = rect('.home-identify'), m = rect('#homeMoreFeatures'), a = rect('.home-phototip');
      return {order: p.bottom <= f.top && f.bottom <= m.top && m.bottom <= a.top,
        full: i.top >= p.top && i.bottom <= p.bottom && i.left >= p.left && i.right <= p.right
          && getComputedStyle(document.getElementById('featuredBirdImage')).objectFit === 'contain',
        touchTarget: f.height >= 44, plus: rect('#fab').width >= 44};
    }""")
    assert all(geometry.values()), geometry
    finder = page.locator('.home-identify')
    finder.scroll_into_view_if_needed()
    assert finder.evaluate("""button => {
      const {left, top, width, height, bottom} = button.getBoundingClientRect();
      const nav = document.querySelector('#app-nav').getBoundingClientRect();
      return top >= 0 && bottom <= nav.top + 1 && button.contains(document.elementFromPoint(left+width/2, top+height/2));
    }""")
    contrast(page, '.home-identify strong', '.home-identify')
    no_overflow(page)


def collection_label_layout(page, language):
    tabs = page.locator('#guideCollectionTabs')
    page.evaluate("() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))")
    expected_labels = COLLECTION_LABELS[language]
    for label in expected_labels:
        expect(tabs.get_by_role('button', name=label, exact=True)).to_be_visible()
    controls = tabs.locator('button').evaluate_all(r"""buttons => buttons.map(button => {
      const bounds = button.getBoundingClientRect();
      const label = button.firstChild;
      const range = document.createRange();
      const lines = new Map();
      const words = Array.from(label.data.matchAll(/\S+/g), word => {
        range.setStart(label, word.index);
        range.setEnd(label, word.index + word[0].length);
        const rects = [...range.getClientRects()];
        return {count:rects.length, width:rects.reduce((sum, rect) => sum + rect.width, 0)};
      });
      for (let offset = 0; offset < label.length; offset++) {
        range.setStart(label, offset);
        range.setEnd(label, offset + 1);
        const rect = range.getBoundingClientRect();
        if (!rect.width) continue;
        if (!lines.has(rect.top)) lines.set(rect.top, []);
        lines.get(rect.top).push({text:label.data[offset], left:rect.left, right:rect.right, bottom:rect.bottom});
      }
      const rendered = [...lines].sort(([topA], [topB]) => topA - topB);
      const style = getComputedStyle(button);
      const inset = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) +
        parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
      return {id:button.dataset.collection, text:label.data, x:bounds.x, y:bounds.y,
        width:bounds.width, height:bounds.height, fragments:words.map(word => word.count),
        required:Math.max(...words.map(word => word.width)) + inset,
        lines:rendered.map(([, glyphs]) => glyphs.map(glyph => glyph.text).join('').trim()),
        inside:rendered.every(([top, words]) => top >= bounds.top &&
          words.every(word => word.left >= bounds.left - .5 &&
            word.right <= bounds.right + .5 && word.bottom <= bounds.bottom + .5))};
    })""")
    assert tuple(item['text'] for item in controls) == expected_labels
    assert [item['id'] for item in controls] == ['mine', 'discover', 'groups', 'vagrants']
    for item in controls:
        assert item['fragments'] == [1] * len(item['text'].split()), ('word split across rendered lines', item)
        assert ' '.join(item['lines']) == item['text'] and item['inside'], ('text outside button', item)
        assert min(item['width'], item['height']) >= 44, item
        selector = f'#guideCollectionTabs [data-collection="{item["id"]}"]'
        contrast(page, selector, selector)
    columns = len({item['x'] for item in controls})
    assert (columns, len({item['y'] for item in controls})) in ((2, 2), (4, 1)), controls
    available = tabs.evaluate("el => (el.getBoundingClientRect().width - 3 * parseFloat(getComputedStyle(el).columnGap)) / 4")
    required = max(44, *(item['required'] for item in controls))
    if available < required:
        assert columns == 2, (available, required, controls)
    if available >= required + 1.5:
        assert columns == 4, (available, required, controls)
    assert tabs.evaluate('el => el.scrollWidth <= el.clientWidth + 1')
    no_overflow(page)
    return columns, [item['lines'] for item in controls]


def collection_controls(page, language, theme, folder):
    page.locator('#app-nav [data-route="species"]').click()
    page.locator('#speciesCollection').click()
    for width, height in (*SIZES, (389, 844), (391, 844)):
        page.set_viewport_size({'width':width, 'height':height})
        page.evaluate('document.fonts.ready')
        columns, lines = collection_label_layout(page, language)
        if language == 'nl' and width in (320, 389, 390, 391):
            assert columns == 2, (language, width, lines)
        if width >= 1366:
            assert columns == 4, (language, width, lines)
        print(f'PASS R1 {language}/{theme} {width}×{height} {columns} columns {lines}', flush=True)

    if language == 'nl' and theme == 'dark':
        larger_text = page.add_style_tag(content='#guideCollectionTabs button { letter-spacing: 1.5px; }')
        page.set_viewport_size({'width':430, 'height':932})
        assert collection_label_layout(page, language)[0] == 2
        larger_text.evaluate('style => style.remove()')
        print('PASS R1 430 px: bredere glyphs schakelen om naar twee kolommen', flush=True)

    page.set_viewport_size({'width':390, 'height':844})
    tabs = page.locator('#guideCollectionTabs')
    page.keyboard.press('Tab')  # Set keyboard modality before moving focus to each control.
    for key in ('mine', 'discover', 'groups', 'vagrants'):
        selected = tabs.locator(f'[data-collection="{key}"]')
        selected.press('Space')
        expect(selected).to_be_focused()
        expect(selected).to_have_attribute('aria-pressed', 'true')
        expect(tabs.locator('[aria-pressed="true"]')).to_have_count(1)
        assert selected.evaluate("""el => {
          const style = getComputedStyle(el);
          return el.matches(':focus-visible') && parseFloat(style.outlineWidth) >= 2 && style.outlineStyle !== 'none';
        }""")
        collection_label_layout(page, language)
        if key in ('groups', 'vagrants') and language == 'nl' and folder:
            if key == 'groups':
                page.locator('[data-guide-group=vagrants]').click()
            page.locator('#main-view').evaluate('el => el.scrollTop=0')
            page.screenshot(path=str(folder / f'Na-390x844-nl-{theme}-{key}.png'))
    home(page)


def dual_vagrant_route(page, outfile):
    page.locator('#app-nav [data-route="species"]').click()
    page.locator('#speciesCollection').click()
    page.locator('#guideCollectionTabs [data-collection="groups"]').click()
    tile = page.locator('[data-guide-group=vagrants]')
    tile.click()
    expect(tile).to_have_attribute('aria-pressed', 'true')
    title = page.locator('#guideVagrantTitle')
    expect(title).to_have_text('Bijzondere gasten')
    expect(page.locator('.guide-vagrant-intro')).to_have_text('Dwaalgasten in Nederland')
    menu = page.locator('.guide-vagrant-menu [data-vagrant-section]')
    assert menu.evaluate_all("tiles => tiles.map(tile => tile.dataset.vagrantSection)") == ['scarce', 'extreme', 'historic']
    expect(page.locator('.guide-vagrant-source a')).to_have_attribute('href', 'https://www.dutchavifauna.nl/list')
    page.screenshot(path=str(outfile / '03-Bijzondere-gasten-Mijn-soorten.png'))
    group_ids = {}
    for key, label, member in (
        ('scarce', 'Schaarse bezoekers', 'sp362'),
        ('extreme', 'Extreem zeldzaam', 'sp537'),
        ('historic', 'Historische vermeldingen', 'sp479'),
    ):
        entry = page.locator(f'[data-vagrant-section={key}]')
        entry.click()
        expect(title).to_have_text(label)
        expect(title).to_be_focused()
        record = page.locator(f'[data-guide-bird={member}]')
        expect(record).to_be_visible()
        group_ids[key] = set(page.locator('#speciesList [data-guide-bird]').evaluate_all(
            'rows => rows.map(row => row.dataset.guideBird)'))
        if key == 'historic':
            expect(record).to_contain_text('1899')
            expect(page.locator('[data-guide-bird=sp376]')).to_contain_text('1850')
            record.click()
            expect(page.locator('.guide-detail.open')).to_have_attribute('data-species-id', 'sp479')
            page.go_back()
            expect(record).to_be_focused()
            page.locator('[data-vagrant-back]').click()
        else:
            page.go_back()
        expect(title).to_have_text('Bijzondere gasten')
        expect(entry).to_be_focused()
    assert group_ids['historic'] == {'sp376', 'sp479'}
    assert [len(group_ids[key]) for key in ('scarce', 'extreme', 'historic')] == [150, 91, 2]
    assert sum(map(len, group_ids.values())) == len(set.union(*group_ids.values())) == 243

    page.locator('#guideCollectionTabs [data-collection="vagrants"]').click()
    expect(title).to_have_text('Bijzondere gasten')
    expect(menu).to_have_count(3)
    search = page.locator('#speciesSearch')
    search.fill('Ringsnaveleend')
    page.locator('[data-guide-bird=sp362]').click()
    expect(page.locator('.guide-detail.open')).to_have_attribute('data-species-id', 'sp362')
    page.go_back()
    expect(search).to_have_value('Ringsnaveleend')
    expect(page.locator('[data-guide-bird=sp362]')).to_be_focused()
    page.locator('#guideCatalogue').click()
    page.locator('[data-guide-view="Groepen"]').click()
    tile.click()
    expect(tile).to_have_attribute('aria-pressed', 'true')
    page.screenshot(path=str(outfile / '04-Dwaalgasten-Groepen.png'))
    search.fill('Aythya collaris')
    page.locator('[data-guide-bird=sp362]').click()
    expect(page.locator('.guide-detail.open')).to_have_attribute('data-species-id', 'sp362')
    page.go_back()
    expect(search).to_have_value('Aythya collaris')
    expect(tile).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('[data-guide-bird=sp362]')).to_be_focused()
    search.fill('Siberische Lijster')
    expect(page.locator('[data-guide-bird=sp537]')).to_be_visible()
    search.fill('Citroensijs')
    expect(page.locator('[data-guide-bird=sp574]')).to_have_count(0)
    home(page)
    for name in ('Citroensijs', 'Reuzenalk'):
        page.locator('#homeSearchTrigger').click()
        page.locator('#homeSearch').fill(name)
        expect(page.locator('#appSearchDialog').get_by_role('button', name=name, exact=False)).to_be_visible()
        page.keyboard.press('Escape')
    page.locator('#homeSearchTrigger').click()
    expect(page.locator('#appSearchDialog').get_by_role('button', name='Vogelfotografie', exact=False)).to_be_visible()
    page.locator('#homeSearch').fill('Dwaalgasten')
    page.locator('#appSearchDialog').get_by_role('button', name='Bijzondere gasten', exact=False).click()
    expect(title).to_have_text('Bijzondere gasten')
    expect(menu).to_have_count(3)
    print(f'PASS {VERSION} Bijzondere gasten · drie ingangen, zoekterm, stabiele ID’s, focus, beide subgroepen, archief en open soorten', flush=True)


def finder_filters(page, language, outfile):
    habitat_label, length_label, shape_label, water_label, dives_label, swims_label = FILTER_LABELS[language]
    expect(page.locator('.identify-step__toggle')).to_have_count(5)
    expect(step_button(page, 3)).to_contain_text(habitat_label)
    expect(page.locator('#identify-tailLength,#identify-tailShape')).to_have_text([length_label, shape_label])
    expect(page.locator('.identify-grid--habitat button')).to_have_count(8)
    expect(page.locator('.identify-grid--behavior button')).to_have_count(8)
    expect(page.locator('.identify-grid--tailLength button')).to_have_count(3)
    expect(page.locator('.identify-grid--tailShape button')).to_have_count(4)
    original_size = page.viewport_size
    for width, height in SIZES:
        page.set_viewport_size({'width':width, 'height':height})
        layout = []
        for step in range(5):
            open_step(page, step)
            check_targets(page, '.identify-screen', 'button')
            layout.extend(page.locator('.identify-choice:visible').evaluate_all(r"""buttons => {
              const rectangles = element => element.getBoundingClientRect();
              const within = (inner, outer) => inner.left >= outer.left - .5 && inner.right <= outer.right + .5
                && inner.top >= outer.top - .5 && inner.bottom <= outer.bottom + .5;
              function luminance(css) {
                const channels = css.match(/[\d.]+/g).slice(0, 3).map(Number).map(v => {
                  const s = v / 255;
                  return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4;
                });
                return .2126 * channels[0] + .7152 * channels[1] + .0722 * channels[2];
              }
              const ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
              return buttons.map(button => {
                const rect = rectangles(button), style = getComputedStyle(button);
                const label = button.querySelector('.identify-label');
                const art = button.querySelector('.identify-art, .identify-swatch');
                const textRange = document.createRange();
                textRange.selectNodeContents(label);
                const bg = luminance(style.backgroundColor);
                return { field: button.dataset.field, key: button.dataset.key, x: rect.x, y: rect.y,
                  inside: within(rectangles(art), rect) && within(textRange.getBoundingClientRect(), rect),
                  text: ratio(luminance(style.color), bg), border: ratio(luminance(style.borderTopColor), bg) };
              });
            }"""))
        assert len(layout) == 45
        assert all(item['inside'] and item['text'] >= 4.5 and item['border'] >= 3 for item in layout), (
            language, width, [item for item in layout if not item['inside'] or item['text'] < 4.5 or item['border'] < 3])
        for field, columns, rows in (('colors', 5, 2), ('habitat', 2, 4), ('behavior', 2, 4)):
            cells = [item for item in layout if item['field'] == field]
            assert len({item['x'] for item in cells}) == columns and len({item['y'] for item in cells}) == rows
        page.wait_for_function("""() => {
          const button = document.querySelector('.identify-submit');
          const c = button.getBoundingClientRect(), body = document.querySelector('.identify-body').getBoundingClientRect();
          return body.bottom <= c.top && button.contains(document.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2));
        }""")
        no_overflow(page)
    page.set_viewport_size(original_size)
    open_step(page, 3)
    contrast(page, '.identify-grid--habitat button', '.identify-grid--habitat button')
    open_step(page, 4)
    contrast(page, '.identify-grid--behavior button', '.identify-grid--behavior button')

    length = choose_trait(page, 'tailLength', 'long')
    shape = choose_trait(page, 'tailShape', 'forked')
    expect(length).to_have_attribute('aria-pressed', 'true')
    expect(shape).to_have_attribute('aria-pressed', 'true')
    show_possible_species(page)
    swallow = page.locator('[data-result-bird]').first
    expect(swallow).to_have_attribute('data-result-bird', 'sp114')
    expect(swallow).to_contain_text(length_label)
    expect(swallow).to_contain_text(shape_label)
    page.locator('[data-identify-clear]').click()

    for field, selected, third in (
        ('habitat', ('freshwater', 'reedMarsh'), 'woods'),
        ('behavior', ('dives', 'swims'), 'hovers'),
    ):
        first = choose_trait(page, field, selected[0])
        second = choose_trait(page, field, selected[1])
        expect(first.locator('.identify-check')).to_be_visible()
        expect(second.locator('.identify-check')).to_be_visible()
        blocked = choose_trait(page, field, third)
        expect(blocked).to_have_attribute('aria-pressed', 'false')
        notice = f'[data-limit-notice={field}]'
        expect(page.locator(notice)).not_to_have_text('')
        contrast(page, notice, '.identify-screen')
        second.click()
        blocked.click()
        expect(blocked).to_have_attribute('aria-pressed', 'true')
        blocked.click()
        second.click()
        expect(page.locator(f'[data-field={field}][aria-pressed=true]')).to_have_count(2)

    if outfile:
        open_step(page, 3)
        page.screenshot(path=str(outfile / '02d-Vogel-vinden-stap-4-Habitat.png'))
        open_step(page, 4)
        page.screenshot(path=str(outfile / '02e-Vogel-vinden-stap-5-Gedrag.png'))
    show_possible_species(page)
    kingfisher = page.locator('[data-result-bird=sp075]')
    expect(kingfisher).to_contain_text(water_label)
    expect(kingfisher).to_contain_text(dives_label)
    expect(kingfisher).not_to_contain_text(swims_label)
    assert 1 <= page.locator('[data-result-bird]').count() <= 4
    if outfile:
        page.locator('.identify-result__image img').evaluate_all("""images => Promise.all(images.map(image => {
          image.loading = 'eager';
          return image.decode().catch(() => {});
        }))""")
        page.screenshot(path=str(outfile / '02c-Resultaten-met-Habitat-en-Gedrag.png'))
    before_ids = page.locator('[data-result-bird]').evaluate_all('rows => rows.map(row => row.dataset.resultBird)')
    kingfisher.click()
    expect(page.locator('.guide-detail.open')).to_have_attribute('data-species-id', 'sp075')
    page.go_back()
    expect(kingfisher).to_be_focused()
    expect(page.locator('.identify-chips button')).to_have_count(4)
    assert page.locator('[data-result-bird]').evaluate_all('rows => rows.map(row => row.dataset.resultBird)') == before_ids
    page.locator('[data-remove-field=habitat][data-remove-key=freshwater]').click()
    after_ids = page.locator('[data-result-bird]').evaluate_all('rows => rows.map(row => row.dataset.resultBird)')
    assert before_ids == ['sp075', 'sp126', 'sp089', 'sp081'], before_ids
    assert after_ids == ['sp075', 'sp109', 'sp082', 'sp126'], after_ids
    expect(page.locator('[data-field=habitat][data-key=freshwater]')).to_have_attribute('aria-pressed', 'false')
    expect(page.locator('[data-remove-field=habitat][data-remove-key=reedMarsh]')).to_be_focused()
    expect(step_button(page, 4)).to_have_attribute('aria-expanded', 'true')
    expect(page.locator('[data-field=habitat][aria-pressed=true]')).to_have_count(1)
    expect(page.locator('[data-field=behavior][aria-pressed=true]')).to_have_count(2)
    page.locator('[data-identify-clear]').click()
    expect(check_step(page, 0)).to_be_focused()
    expect(page.locator('.identify-screen [data-field][aria-pressed=true]')).to_have_count(0)
    expect(page.locator('.identify-results')).to_be_hidden()


def finder(page, language, outfile=None):
    page.locator('.home-identify').click()
    expect(page.locator('.identify-heading h1')).to_have_text(LANGUAGES[language][3])
    expect(page.locator('.identify-grid--size small')).to_have_text(['6–20 cm', '21–40 cm', '41–80 cm', '81–170 cm'])
    expect(page.locator('.identify-grid--legs small')).to_have_text(['1–3 cm', '3–6 cm', '7–15 cm', '16–40 cm'])
    art = page.locator('.identify-art').evaluate_all("""async images => Promise.all(images.map(async image => {
      await image.decode();
      return { src: new URL(image.src).pathname, width: image.naturalWidth, height: image.naturalHeight, alt: image.alt };
    }))""")
    assert len({item['src'] for item in art}) == len(art) == 35
    assert all(item['src'].endswith('.webp') and '/assets/identify/' in item['src'] and
               item['width'] >= 190 and item['height'] >= 150 and item['alt'] == '' for item in art), art
    initial_size = page.viewport_size
    for width, height in SIZES:
        page.set_viewport_size({'width':width, 'height':height})
        metrics = []
        for step in (0, 2):
            open_step(page, step)
            metrics.extend(page.locator('.identify-choice:is([data-field=size],[data-field=legs],[data-field=bill]):visible').evaluate_all("""buttons => buttons.map(button => {
              const target = button.getBoundingClientRect();
              const image = button.querySelector('.identify-art').getBoundingClientRect();
              const labelElement = button.querySelector('.identify-label');
              const label = labelElement.getBoundingClientRect();
              const range = document.createRange();
              range.selectNodeContents(labelElement);
              const text = range.getBoundingClientRect();
              return { field: button.dataset.field, y: target.y, width: target.width, height: target.height,
                within: image.left >= target.left && image.right <= target.right && image.top >= target.top
                  && image.bottom <= label.top && label.right <= target.right && label.bottom <= target.bottom
                  && text.left >= target.left && text.right <= target.right };
            })"""))
        assert len(metrics) == 12
        assert all(len({target['y'] for target in metrics if target['field'] == field}) == 1 for field in ('size', 'legs', 'bill'))
        assert all(target['within'] and min(target['width'], target['height']) >= 44 for target in metrics), (language, width, metrics)
        no_overflow(page)
    page.set_viewport_size(initial_size)
    labels = {
        'nl': ('Stap 1 van 5', 'Volgende', 'Kenmerken aanpassen'),
        'en': ('Step 1 of 5', 'Next', 'Edit traits'),
        'de': ('Schritt 1 von 5', 'Weiter', 'Merkmale ändern'),
    }[language]
    open_step(page, 0)
    expect(page.locator('.identify-progress')).to_have_text(labels[0])
    expect(page.locator('[data-identify-next]')).to_have_text(labels[1])
    for step in range(1, 5):
        row = step_button(page, step)
        row.press('Enter')
        expect(check_step(page, step)).to_be_focused()
        row.press('Enter')
        check_step(page, step)
    open_step(page, 1)
    contrast(page, '.identify-heading p', '.identify-screen')
    contrast(page, '.identify-submit', '.identify-submit')
    for key in ('blue','yellow','white'):
        swatch = page.locator(f'[data-field=colors][data-key={key}]')
        swatch.click()
    assert page.locator('.identify-grid--colors [aria-pressed=true]').count() == 2
    expect(page.locator('.identify-grid--colors [aria-pressed=true] .identify-check:visible')).to_have_count(2)
    expect(page.locator('.identify-grid--colors').get_by_role('button', pressed=True)).to_have_count(2)
    expect(page.locator('[data-limit-notice=colors]')).not_to_have_text('')
    contrast(page, '[data-limit-notice=colors]', '.identify-screen')
    show_possible_species(page)
    expect(page.locator('[data-identify-next]')).to_have_text(labels[2])
    result = page.locator('[data-result-bird=sp030]')
    expect(result).to_contain_text(LANGUAGES[language][6])
    assert page.locator('[data-result-bird]').count() <= 4
    ids = page.locator('[data-result-bird]').evaluate_all('buttons => buttons.map(button => button.dataset.resultBird)')
    assert len(ids) == len(set(ids)) <= 4
    result.click()
    expect(page.locator('.guide-detail.open')).to_have_attribute('data-species-id', 'sp030')
    expect(page.locator('#guideDetailSpeciesName')).to_have_text(LANGUAGES[language][6])
    page.go_back()
    expect(result).to_be_focused()
    expect(page.locator('[data-field=colors][data-key=yellow]')).to_have_attribute('aria-pressed', 'true')
    no_overflow(page)
    if outfile:
        page.locator('.identify-body').evaluate('el => el.scrollTop=0')
        page.screenshot(path=str(outfile / '02-Vogel-vinden.png'))
    page.locator('[data-identify-clear]').click()
    finder_filters(page, language, outfile)


def map_route(page, language):
    page.locator('#homeSearchTrigger').click()
    page.locator('#homeSearch').fill(LANGUAGES[language][6])
    page.locator('#appSearchDialog').get_by_role('button', name=LANGUAGES[language][6]).first.click()
    page.get_by_role('tab', name=LANGUAGES[language][5], exact=True).click()
    for layer in ('records', 'annual', 'breed'):
        page.locator(f'[data-month-layer={layer}]').click()
        expect(page.locator('.guide-map-card')).to_have_attribute('data-active-map-layer', layer)
        expect(page.locator('.guide-month-svg')).to_be_visible()
    page.locator('[data-month-layer=records]').click()
    selector = page.locator('#guideMonthSelect')
    selector.select_option('7')
    expect(page.locator('#guideMonthInput')).to_have_attribute('aria-valuetext', {'nl':'juli', 'en':'July', 'de':'Juli'}[language])
    contrast(page, '.guide-source-facts dt', '.guide-month-source')
    page.go_back()
    page.locator('#app-nav [data-route=map]').click()
    expect(page.locator('#screen-map')).to_be_visible()


def photography_language(page, language):
    term, shutter, question, location, latitude = PHOTO_LANGUAGES[language]
    species = LANGUAGES[language][6]
    search = page.locator('#homeSearchTrigger')
    search.click()
    expect(page.locator('#homeSearch')).to_be_focused()
    contrast(page, '#appSearchTitle', '#appSearchDialog')
    page.locator('#homeSearch').fill(f'{species} {term}')
    dialog = page.locator('#appSearchDialog')
    dialog.get_by_role('button', name=species, exact=False).first.click()
    expect(page.locator('#photoSpecies')).to_have_text(species)
    expect(page.locator('[data-photo-settings] dt', has_text=shutter)).to_be_visible()
    location_picker = page.locator('[data-photo-location-pick]')
    expect(location_picker).to_have_accessible_name(location)
    location_picker.click()
    sheet = page.locator('.manual-pin-sheet')
    expect(sheet.get_by_text(latitude, exact=True)).to_be_visible()
    expect(sheet.locator('#pinConfirm')).to_be_disabled()
    contrast(page, '.manual-pin-sheet h2', '.manual-pin-sheet')
    page.keyboard.press('Escape')
    expect(location_picker).to_be_focused()
    page.locator('#photoAdviceTab').click()
    expect(page.locator('#photoAdviceQuestion')).to_have_text(question)
    for value in ('flight', 'near', 'bright', 'unknown'):
        page.locator(f'#photoAdvicePanel label:has(input[value={value}])').click()
        page.locator('[data-advice-next]').click()
    expect(page.locator('.photography__result dt', has_text=shutter)).to_be_visible()
    no_overflow(page)
    home(page)


def weather(page, language, width):
    pick = page.locator('.home-weather__pick')
    expect(pick).to_be_visible()
    title = page.locator('#homeWeatherToggle .home-disclosure__label')
    for enlarge in (False, True, False):
        title.evaluate("""(node, large) => { node.style.fontSize = large ? '1.8rem' : '';
            node.style.letterSpacing = large ? '.08em' : ''; }""", enlarge)
        bounds = title.evaluate("""node => {
          const a = node.getBoundingClientRect(), b = document.querySelector('.home-weather__pick').getBoundingClientRect();
          return { a: a.toJSON(), b: b.toJSON(),
            intersect: a.left < b.right-1 && a.right > b.left+1 && a.top < b.bottom-1 && a.bottom > b.top+1 };
        }""")
        assert not bounds['intersect'], (language, width, enlarge, bounds)
    pick.click()
    expect(page.get_by_role('dialog')).to_be_visible()
    page.keyboard.press('Escape')
    expect(page.get_by_role('dialog')).to_have_count(0)


def verify_translations(page, language, theme, folder):
    examples = {
        'nl': (
            ('sp090', 'Spatula clypeata', 'Slobeend', None, ['Grondeleend', 'beide geslachten', 'alle kleden']),
            ('sp009', 'Falco peregrinus', 'Slechtvalk', 'adult', ['volwassen kleed', 'geen bevestigd geslacht']),
            ('sp069', 'Motacilla flava', 'Gele Kwikstaart', 'adult_f', [
                'valere onderzijde', 'Gele, Noordse en Engelse Kwikstaart', 'niet met zekerheid']),
        ),
        'en': (
            ('sp090', 'Spatula clypeata', 'Northern Shoveler', None, ['dabbling duck', 'both sexes', 'all plumages']),
            ('sp009', 'Falco peregrinus', 'Peregrine Falcon', 'adult', ['adult plumage', 'sex unconfirmed']),
            ('sp069', 'Motacilla flava', 'Western Yellow Wagtail', 'adult_f', [
                'duller underparts', 'Grey-headed Wagtail', 'British Yellow Wagtail', 'cannot be distinguished reliably']),
        ),
        'de': (
            ('sp090', 'Spatula clypeata', 'Löffelente', None, ['Gründelente', 'beiden Geschlechtern', 'allen Kleidern']),
            ('sp009', 'Falco peregrinus', 'Wanderfalke', 'adult', ['Gefieder eines Altvogels', 'Geschlecht ist nicht bestätigt']),
            ('sp069', 'Motacilla flava', 'Schafstelze', 'adult_f', [
                'mattere Unterseite', 'Thunberg-Schafstelze', 'Gelbkopf-Schafstelze', 'nicht sicher zu unterscheiden']),
        ),
    }
    photo_media, weight_label, weight_text, adult_label, badge, photo_note = {
        'nl': ('Foto’s en geluid', 'Gewicht', 'Man ca. 611 g; vrouw ca. 952 g',
               'Volwassen', 'Man en vrouw lijken op elkaar', 'De fotograaf benoemt het geslacht in de bronbeschrijving.'),
        'en': ('Photos and sound', 'Weight', 'Male ca. 611 g; female ca. 952 g',
               'Adult', 'Males and females look alike', 'The photographer states the bird’s sex in the source description.'),
        'de': ('Fotos und Ton', 'Gewicht', 'Männchen ca. 611 g; Weibchen ca. 952 g',
               'Altvogel', 'Männchen und Weibchen sehen sich ähnlich', 'Die Geschlechtsangabe stammt aus der Bildbeschreibung des Fotografen.'),
    }[language]
    for species, query, name, plumage, terms in examples[language]:
        home(page)
        page.set_viewport_size({'width':390, 'height':844})
        search(page, query, name)
        expect(page.locator('.guide-detail.open')).to_have_attribute('data-species-id', species)
        if plumage:
            page.locator('#sdTab-herkenning').click()
            row = page.locator(f'[data-recognition-row={plumage}]')
            row.locator('summary').click()
            text = row.locator('.guide-recognition-description')
            if plumage == 'adult':
                expect(row.locator('summary')).to_contain_text(adult_label)
                expect(row.locator('summary small')).to_have_text(badge)
                expect(row.get_by_text(photo_note, exact=False)).to_be_visible()
        else:
            text = page.locator('.guide-fieldmarks')
        expect(text).to_be_visible()
        for term in terms:
            expect(text).to_contain_text(term)
        if species == 'sp090':
            expect(page.locator('#guideCompareMedia')).to_have_text(photo_media)
        if species == 'sp009':
            weight = page.locator('.sd-tile').filter(has=page.get_by_text(weight_label, exact=True)).locator('.sd-tile__value')
            expect(weight).to_have_text(weight_text)
        for width, height in SIZES:
            page.set_viewport_size({'width':width, 'height':height})
            no_overflow(page)
        if folder and theme == 'dark':
            page.set_viewport_size({'width':390, 'height':844})
            text.scroll_into_view_if_needed()
            page.screenshot(path=str(folder / f'Na-390x844-{language}-{species}.png'))
        page.locator('.signature-species-detail-close').click()
    home(page)
    buzzard, expected_weight = {
        'nl': ('Buizerd', 'Man ca. 780 g, vrouw ca. 970 g'),
        'en': ('Common Buzzard', 'Male ca. 780 g, female ca. 970 g'),
        'de': ('Mäusebussard', 'Männchen ca. 780 g, Weibchen ca. 970 g'),
    }[language]
    search(page, 'Buteo buteo', buzzard)
    expect(page.locator('.guide-detail.open')).to_have_attribute('data-species-id', 'sp005')
    expect(page.locator('.sd-tile').filter(has=page.get_by_text(weight_label, exact=True))
           .locator('.sd-tile__value')).to_have_text(expected_weight)
    page.locator('.signature-species-detail-close').click()
    print(f'PASS R2 {language}/{theme}: sp090 {photo_media}, sp009 {badge} {weight_text}, sp069 vrouwtjeskleed, sp005 {expected_weight}', flush=True)


def verify(browser, origin, folder):
    context = browser.new_context(viewport={'width':390, 'height':844}, is_mobile=True, has_touch=True,
                                  color_scheme='dark', reduced_motion='reduce')
    context.add_init_script("""localStorage.setItem('aviandra-location-requested','1');
      Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition(_, reject){reject({code:1})},watchPosition(){return 1},clearWatch(){}}});""")
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    open_app(page, origin)
    saved = page.evaluate("""async () => {
      const { addSightings } = await import('/src/data/sightings.js');
      await addSightings([{ id:'test-vervolg-opslag', speciesId:'sp050', speciesName:'Roodborst',
        date:'2026-11-04', count:1, observationMethod:'seen', identificationSource:'self',
        locationName:'Home', notes:'Eigen notitie – English und Deutsch', photoIds:[] }]);
      return localStorage.getItem('birdspot-sightings');
    }""")
    settings(page)
    select_theme(page, 'dark')
    home(page)
    home_frame(page)
    page.locator('#main-view').evaluate('el => el.scrollTop=0')
    page.screenshot(path=str(folder / '01-Home.png'))
    dual_vagrant_route(page, folder)
    home(page)
    finder(page, 'nl', folder)
    for language in LANGUAGES:
        home(page)
        settings(page)
        select_language(page, language)
        if language == 'nl':
            page.screenshot(path=str(folder / '05-Taalkeuze.png'))
        for theme in THEMES:
            select_theme(page, theme)
            if language == 'nl':
                page.set_viewport_size({'width':390,'height':844})
                page.locator('#profileLanguageToggle').evaluate('el => el.parentElement.open = true')
                page.locator('#main-view').evaluate('el => el.scrollTop=0')
                page.screenshot(path=str(folder / f'06-Weergave-{theme}.png'))
            home(page)
            expect(page.locator('#featuredBirdName')).to_have_text(LANGUAGES[language][4])
            collection_controls(page, language, theme, folder)
            for width,height in SIZES:
                page.set_viewport_size({'width':width,'height':height})
                home_frame(page)
            page.set_viewport_size({'width':320,'height':568})
            weather(page, language, 320)
            photography_language(page, language)
            finder(page, language)
            home(page)
            map_route(page, language)
            home(page)
            verify_translations(page, language, theme, folder)
            home(page)
            settings(page)
            print(f'PASS {VERSION} {language}/{theme} · 320/360/390/430/1366 Home en vogelfilters, 320 weer, zoeken, fotografie, quiz, gids, kaart, profiel en contrast', flush=True)
    expect(page.locator('#appVersion')).to_have_attribute('data-version', VERSION, timeout=60000)
    expect(page.locator('#appVersion')).to_have_attribute('data-offline', 'true', timeout=60000)
    context.set_offline(True)
    page.reload(wait_until='domcontentloaded')
    expect(page.locator('html')).to_have_attribute('lang', 'de')
    expect(page.locator('html')).to_have_attribute('data-theme', 'light')
    expect(page.locator('#profileAvatarHeading')).to_have_text(LANGUAGES['de'][1])
    home(page)
    finder(page, 'de')
    assert page.evaluate("localStorage.getItem('birdspot-sightings')") == saved
    assert not errors, errors
    print(f'PASS {VERSION} herstart offline · taal, weergave en de nieuwe vogelfilters blijven beschikbaar', flush=True)
    context.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--proof-dir', type=Path, default=Path('tests/screenshots'))
    args = parser.parse_args()
    args.proof_dir.mkdir(parents=True, exist_ok=True)
    with Server(('127.0.0.1', 0), Quiet) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        with pw.chromium.launch() as browser:
            verify(browser, f'http://127.0.0.1:{server.server_address[1]}/', args.proof_dir)
