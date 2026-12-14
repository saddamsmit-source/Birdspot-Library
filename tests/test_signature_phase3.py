"""Birdspot Phase 3: factual Insights and Journal browser regression.
Local synthetic fixtures only. No real records touched.
"""
from __future__ import annotations
import http.server
import json
import re
import socketserver
import threading
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

ROOT=Path(__file__).resolve().parents[1]
SHOTS=ROOT/"tests"/"screenshots"
SHOTS.mkdir(parents=True,exist_ok=True)

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(ROOT),**kwargs)
    def log_message(self,*args):pass
class Server(socketserver.TCPServer):allow_reuse_address=True

def shot(page,name):
    page.locator("#main-view").evaluate("(el) => el.scrollTop=0")
    page.screenshot(path=str(SHOTS/name),full_page=True,animations="disabled")

def use_theme(page, theme):
    page.emulate_media(color_scheme=theme, reduced_motion="reduce")
    # Chromium can keep the previous native-control background for a few frames.
    page.wait_for_function("""() => {
        const input = document.querySelector('#journalSearch');
        const surface = input || document.querySelector('.phase3-month-panel');
        const probe = document.createElement('span');
        probe.style.color = input ? 'var(--bg)' : 'var(--mi-card, var(--surface))';
        (input ? document.body : surface).append(probe);
        const painted = getComputedStyle(surface).backgroundColor === getComputedStyle(probe).color;
        probe.remove();
        return painted;
    }""")

def contrast(page, text, surface, pseudo=None):
    return page.evaluate(r"""([text, surface, pseudo]) => {
        const tone = (node, property, state=null) => getComputedStyle(document.querySelector(node), state)[property];
        const luminance = value => {
            const rgb = value.match(/[\d.]+/g).slice(0, 3).map(x => Number(x) / 255);
            return rgb.map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4)
                      .reduce((sum, x, i) => sum + x * [.2126, .7152, .0722][i], 0);
        };
        const a = luminance(tone(text, 'color', pseudo));
        const b = luminance(tone(surface, 'backgroundColor'));
        return (Math.max(a,b) + .05) / (Math.min(a,b) + .05);
    }""", [text, surface, pseudo])

def check_species_action_labels(page):
    labels = {
        ".mi-top-row .mi-guide-action > span": "Soortkaart",
        ".mi-top-records > span": "Mijn waarnemingen",
        ".mi-discovery-destination > span": "Soortkaart",
        ".mi-discovery-card .mi-mini-action > span": "Mijn waarnemingen",
    }
    for width in (320, 390):
        for scale in (1, 2):
            # A fresh document keeps the preceding viewport or enlarged font out of the measurement.
            layout = page.context.new_page()
            try:
                layout.set_viewport_size({"width": width, "height": 844})
                layout.goto(page.url, wait_until="domcontentloaded")
                layout.locator("#homeMoreFeatures summary").click()
                layout.locator('#homeMoreFeatures [data-signature-route="insights"]').click()
                layout.locator(".mi-discovery-card").first.wait_for()
                expected_size = layout.evaluate("""scale => {
                    const root = document.documentElement;
                    const size = scale * parseFloat(getComputedStyle(root).fontSize);
                    if (scale === 2) root.style.setProperty('font-size', size + 'px', 'important');
                    return size;
                }""", scale)
                layout.wait_for_function(
                    "size => parseFloat(getComputedStyle(document.documentElement).fontSize) === size",
                    arg=expected_size,
                )
                layout.evaluate("() => document.fonts.ready")
                for fallback_font in (None, 'DejaVu Sans'):
                    if fallback_font:
                        layout.add_style_tag(content=f':root {{ --font-body: "{fallback_font}", system-ui, sans-serif; }}')
                        layout.evaluate('() => document.fonts.ready')
                    assert layout.evaluate("""() => {
                        const area = document.querySelector('.mi-indigo');
                        return document.documentElement.scrollWidth <= innerWidth && area.scrollWidth <= area.clientWidth;
                    }"""), (width, scale, fallback_font)
                    for selector, label in labels.items():
                        elements = layout.locator(selector)
                        assert elements.count() > 0, selector
                        assert all(text.strip() == label for text in elements.all_text_contents()), (selector, label)
                        failures = elements.evaluate_all(r"""nodes => nodes.flatMap(node => {
                            const button = node.closest('button');
                            const bounds = button.getBoundingClientRect();
                            const text = node.firstChild;
                            if (!text || text.nodeType !== Node.TEXT_NODE || bounds.width < 43.9 || bounds.height < 43.9 ||
                                bounds.left < 0 || bounds.right > innerWidth) return [button.dataset.insightsAction];
                            return [...text.data.matchAll(/\S+/g)].flatMap(word => {
                                const range = document.createRange();
                                range.setStart(text, word.index);
                                range.setEnd(text, word.index + word[0].length);
                                const rects = [...range.getClientRects()];
                                const fits = rects.length === 1 && rects.every(rect => rect.left >= bounds.left - 1 &&
                                    rect.right <= bounds.right + 1 && rect.top >= bounds.top - 1 && rect.bottom <= bounds.bottom + 1);
                                return fits ? [] : [button.dataset.insightsAction + ': ' + word[0]];
                            });
                        })""")
                        assert not failures, (width, scale, fallback_font, failures)
            finally:
                layout.close()
    print('PASS: volledige soortacties op 320 en 390 px bij 100/200% met app- en vervangend lettertype', flush=True)


def check_fieldwork_label_reflow(page):
    expected_labels = [
        'Actieve dagen', 'Actieve maanden', 'Met GPS', 'Met notities',
        'Eigen geluidsopnamen', 'Zelf gecontroleerde geluidssuggesties',
    ]
    expected_counts = page.locator('.phase3-field-link strong').all_text_contents()
    assert len(expected_counts) == len(expected_labels)
    storage = page.evaluate('() => Object.fromEntries(Object.entries(localStorage))')
    settings = json.loads(storage.get('birdspot-settings', '{}'))
    for theme in ('light', 'dark'):
        themed_storage = {**storage, 'birdspot-settings': json.dumps({**settings, 'appearance': theme})}
        for width, height in ((320, 568), (390, 844)):
            for scale in (1, 2):
                with page.context.browser.new_context(
                    viewport={'width': width, 'height': height}, color_scheme=theme,
                    reduced_motion='reduce', is_mobile=True, has_touch=True,
                    service_workers='block',
                ) as context:
                    context.add_init_script(f"""
                        for (const [key, value] of Object.entries({json.dumps(themed_storage)})) localStorage.setItem(key, value);
                    """)
                    layout = context.new_page()
                    layout.goto(page.url, wait_until='domcontentloaded')
                    layout.locator('#homeMoreFeatures summary').click()
                    layout.locator('#homeMoreFeatures [data-signature-route="insights"]').click()
                    expect(layout.locator('html')).to_have_attribute('data-theme', theme)
                    labels = layout.locator('.phase3-field-label')
                    expect(labels).to_have_text(expected_labels)
                    expect(layout.locator('.phase3-field-link strong')).to_have_text(expected_counts)
                    normal_size = layout.evaluate('() => parseFloat(getComputedStyle(document.documentElement).fontSize)')
                    if scale == 2:
                        layout.add_style_tag(content=f'html {{ font-size: {2 * normal_size}px !important; }}')
                    layout.wait_for_function(
                        'size => parseFloat(getComputedStyle(document.documentElement).fontSize) === size',
                        arg=scale * normal_size,
                    )
                    layout.evaluate('() => document.fonts.ready')
                    for fallback_font in (None, 'DejaVu Sans'):
                        if fallback_font:
                            layout.add_style_tag(content=f'.phase3-field-label {{ font-family: "{fallback_font}", system-ui, sans-serif; }}')
                            layout.evaluate('() => document.fonts.ready')
                        failures = labels.evaluate_all(r"""labels => labels.flatMap(label => {
                            const button = label.closest('button');
                            const target = button.getBoundingClientRect();
                            const bounds = label.getBoundingClientRect();
                            const text = label.firstChild;
                            if (target.width < 44 || target.height < 44 || target.left < 0 || target.right > innerWidth ||
                                bounds.width > target.width || !text || text.nodeType !== Node.TEXT_NODE) return [label.textContent];
                            return [...text.data.matchAll(/\S+/g)].flatMap(word => {
                                const range = document.createRange();
                                range.setStart(text, word.index);
                                range.setEnd(text, word.index + word[0].length);
                                const rects = [...range.getClientRects()];
                                const lines = new Set(rects.map(rect => rect.top));
                                const fits = lines.size === 1 && rects.every(rect => rect.left >= bounds.left - 1 &&
                                    rect.right <= bounds.right + 1 && rect.top >= target.top - 1 && rect.bottom <= target.bottom + 1);
                                return fits ? [] : [word[0]];
                            });
                        })""")
                        assert not failures, (theme, width, scale, fallback_font, failures)
    print('PASS: zes veldlabels en tellers met app- en vervangend lettertype op 320/390 px, 100/200% en licht/donker', flush=True)


def check_indigo_controls(page):
    check_species_action_labels(page)
    storage_before = page.evaluate("localStorage.getItem('birdspot-sightings')")
    credit = page.locator('.mi-hero-credit').bounding_box()
    assert credit['width'] >= 44 and credit['height'] >= 44, credit
    top = page.locator('[data-insights-action=top-0]')
    expect(top).to_have_accessible_name('Soortkaart: Stadsduif, 2 waarnemingen')
    expect(top.get_by_text('Soortkaart', exact=True)).to_be_visible()
    records = page.locator('[data-insights-action=top-records-0]')
    expect(records.get_by_text('Mijn waarnemingen', exact=True)).to_be_visible()
    for label in (top.locator('.mi-guide-action'), records):
        assert label.evaluate("(el) => getComputedStyle(el).borderTopWidth !== '0px'")
    for action in (top, records):
        bounds = action.bounding_box()
        assert bounds['width'] >= 44 and bounds['height'] >= 44, bounds
    top.scroll_into_view_if_needed()
    photo = top.locator('[data-source="Eigen foto"] img')
    expect(photo).to_be_visible()
    page.wait_for_function("document.querySelector('[data-insights-action=top-0] [data-source=\"Eigen foto\"] img').naturalWidth === 240")
    holenduif = page.locator('.mi-top-row').filter(has=page.locator('[data-mi-photo=sp003]'))
    guide_photo = holenduif.locator('[data-mi-photo=sp003]')
    guide_photo.scroll_into_view_if_needed()
    expect(guide_photo).to_have_attribute('data-source', 'Gidsfoto')
    expect(guide_photo.locator('img')).to_have_attribute('data-guide-thumb', '/assets/species/sp003.webp')
    blocked_photo = '**/assets/species/sp003.webp'
    page.route(blocked_photo, lambda route: route.abort())
    guide_photo.locator('img').evaluate('image => image.src = image.dataset.thumbFallback')
    expect(guide_photo).to_have_attribute('data-source', 'AI-illustratie')
    expect(guide_photo.locator('.mi-photo-source')).to_be_visible()
    expect(holenduif.get_by_role('button', name=re.compile('Soortkaart: Holenduif'))).to_have_accessible_description('AI-illustratie')
    page.wait_for_function("document.querySelector('.mi-top-row [data-mi-photo=sp003] img')?.naturalWidth > 0")
    page.unroute(blocked_photo)
    expect(page.locator('[data-insights-action=discovery-0]')).to_have_accessible_name(re.compile(r'Voor het eerst.*2026'))
    first_discovery = page.locator('[data-insights-action=discovery-0]')
    assert first_discovery.evaluate("""el => {
        const image = el.querySelector('.mi-species-photo').getBoundingClientRect();
        const label = el.querySelector('.mi-discovery-caption strong').getBoundingClientRect();
        return label.top >= image.top && label.bottom <= image.bottom;
    }""")
    table = page.locator('.phase3-month-detail')
    for mode in ('observations', 'species'):
        page.locator(f'[data-chart-mode={mode}]').click()
        values = []
        for diagram in ('bar', 'line'):
            selector = page.locator(f'[data-chart-diagram={diagram}]')
            selector.press('Enter')
            expect(selector).to_have_attribute('aria-pressed', 'true')
            expect(page.locator('.phase3-chart-svg')).to_have_count(1)
            if diagram == 'line':
                assert page.locator('.mi-line').count() == (4 if mode == 'observations' else 1)
            else:
                assert page.locator('.phase3-chart-bar').count() > 0
            if table.get_attribute('open') is None:
                table.locator('summary').click()
            values.append(table.locator('tbody').inner_text())
        assert values[0] == values[1], (mode, values)
    page.locator('[data-chart-mode=observations]').click()
    page.locator('#insightsSegmentMonth').select_option('3')
    page.locator('#insightsSegmentMethods [data-insights-action=segment-3-both]').click()
    expect(page.locator('#journalYear')).to_have_value('2026')
    expect(page.locator('#journalResultsCount')).to_have_text('1 resultaat')
    page.locator('#appBack').click()
    expect(page.locator('#insightsSegmentMonth')).to_have_value('3')
    expect(page.locator('[data-chart-diagram=line]')).to_have_attribute('aria-pressed','true')
    expect(table).to_have_attribute('open','')
    page.locator('[data-insights-action=top-records-0]').click()
    expect(page.locator('#journalSelectionLabel')).to_contain_text('Meetellende waarnemingen')
    expect(page.locator('#journalSelectionLabel')).to_contain_text('Stadsduif')
    page.locator('#appBack').click()
    expect(page.locator('[data-insights-action=top-records-0]')).to_be_focused()
    discovery_records = page.locator('[data-insights-action=discovery-records-0]')
    name = page.locator('[data-insights-action=discovery-0] .mi-discovery-caption strong').inner_text()
    expect(discovery_records).to_have_accessible_name('Mijn waarnemingen: ' + name)
    discovery_records.click()
    expect(page.locator('#journalSelectionLabel')).to_contain_text(name)
    expect(page.locator('#journalYear')).to_have_value('2026')
    page.locator('#appBack').click()
    expect(discovery_records).to_be_focused()
    page.locator('[data-insights-action=discoveries-all]').click()
    expect(page.locator('#speciesYearScope')).to_contain_text('Recente ontdekkingen in 2026')
    expect(page.locator('#speciesList .species-row')).to_have_count(3)
    page.locator('#appBack').click()
    journal_footer = page.locator('[data-insights-action=journal-footer]')
    journal_footer.scroll_into_view_if_needed()
    assert journal_footer.locator('img').evaluate('image => image.decode().then(() => image.naturalWidth > 0)')
    expect(page.locator('.mi-journal-credit')).to_contain_text('Zeynel Cebeci · CC BY-SA 4.0')
    journal_footer.click()
    expect(page.locator('#journalYear')).to_have_value('2026')
    page.locator('#appBack').click()
    assert page.evaluate("localStorage.getItem('birdspot-sightings')") == storage_before
    page.reload(wait_until='domcontentloaded')
    expect(page.locator('[data-chart-diagram=line]')).to_have_attribute('aria-pressed','true')
    page.locator('[data-chart-diagram=bar]').click()
    print('PASS: Indigo vier grafiekstanden, jaarcontext, ontdekken, beide Journaalingangen en terugfocus', flush=True)


def check_insights_links(page):
    def tap(key):
        page.locator(f'[data-insights-action="{key}"]').click()

    def back():
        if page.locator('.sheet-overlay[data-route-detail], #mapDetailSheet.open').count():
            page.evaluate("history.back()")
        else:
            page.locator("#appBack").click()
        expect(page.locator("#insightsYear")).to_have_value("2026")
        expect(page.locator(".phase3-kpi-grid")).to_be_visible()

    def journal(expected, extra=None):
        expect(page.locator("#journalResultsCount")).to_have_text(expected)
        expect(page.locator("#journalYear")).to_have_value("2026")
        if extra:
            expect(page.locator("#journalSelectionLabel")).to_contain_text(extra)

    tap("overview-bird")
    expect(page.locator("#speciesYearScope")).to_contain_text("Jaarlijst 2026")
    expect(page.locator("#speciesList .species-row")).to_have_count(3)
    back()
    tap("overview-observations")
    journal("4 resultaten")
    back()
    tap("overview-pin")
    journal("3 resultaten", "Met locatie")
    back()
    tap("overview-media")
    journal("2 resultaten", "Met beeld of geluid")
    page.locator("#journalClearSelection").click()
    journal("4 resultaten")
    back()

    tap("field-calendar")
    journal("4 resultaten")
    expect(page.locator("#journalGrouping")).to_have_value("day")
    expect(page.locator("#journalTimeline h3")).to_have_count(3)
    back()
    position = page.locator("#main-view").evaluate("el => el.scrollTop")
    assert position > 0, position
    expect(page.locator('[data-insights-action="field-calendar"]')).to_be_focused()
    tap("field-year")
    journal("4 resultaten")
    expect(page.locator("#journalGrouping")).to_have_value("month")
    expect(page.locator("#journalTimeline h3").first).to_contain_text("maart 2026")
    expect(page.locator("#journalTimeline h3")).to_have_count(2)
    back()
    old_view = page.viewport_size
    page.set_viewport_size({"width": 320, "height": 568})
    audio = page.locator('[data-insights-action="field-soundwave"]')
    expect(audio.locator('.phase3-field-arrow')).to_be_visible()
    audio.scroll_into_view_if_needed()
    position = page.locator("#main-view").evaluate("el => el.scrollTop")
    tap("field-soundwave")
    journal("1 resultaat", "2026 · Met eigen geluidsopname")
    expect(page.locator("#journalSelectionKind")).to_have_text("Actieve filters")
    assert page.locator(".phase3-journal-hero").bounding_box()["height"] < 165
    for selector in ("#journalResultsCount", "#journalSelectionLabel", "#journalClearSelection"):
        expect(page.locator(selector)).to_be_in_viewport()
    assert page.locator("#journalTimeline").evaluate(
        "el => Boolean(el.compareDocumentPosition(document.getElementById('journalMilestones')) & Node.DOCUMENT_POSITION_FOLLOWING)"
    )
    expect(page.locator("#journalTimeline .phase3-journal-entry")).to_have_count(1)
    shot(page, "phase3_journal_field_audio_320.png")
    page.locator("#journalTimeline .phase3-journal-entry").click()
    expect(page.locator("#detailSightingSheet .sheet__title")).to_have_text("Houtduif")
    detail = page.locator("#detailSightingSheet")
    expect(detail).to_have_class(re.compile(r".*\bopen\b.*"))
    # Test dezelfde DOM-toestand als wanneer Back vóór het eerste animatieframe valt.
    detail.evaluate("el => { el.classList.remove('open'); history.back(); }")
    expect(detail).to_have_count(0)
    journal("1 resultaat", "Met eigen geluidsopname")
    back()
    expect(audio).to_be_focused()
    assert abs(page.locator("#main-view").evaluate("el => el.scrollTop") - position) < 4
    tap("field-soundwave")
    page.locator("#journalSearch").fill("bestaat niet")
    journal("0 resultaten", "Zoekterm")
    page.locator("#journalClearSelection").click()
    journal("4 resultaten", "2026")
    expect(page.locator("#journalSelectionKind")).to_have_text("Geselecteerd jaar")
    expect(page.locator("#journalSearch")).to_have_value("")
    expect(page.locator("#journalClearSelection")).to_be_hidden()
    back()
    page.set_viewport_size(old_view)

    for key, count, label in (
        ("field-book", "2 resultaten", "Met notities"),
        ("field-shield", "1 resultaat", "Zelf gecontroleerd geluid"),
        ("method-seen", "1 resultaat", "Alleen gezien"),
        ("moment-year", "2 resultaten", "januari"),
        ("moment-calendar", "2 resultaten", "1 maart 2026"),
    ):
        tap(key)
        journal(count,label)
        back()

    page.route("https://**/*", lambda route: route.abort())
    tap("field-pin")
    expect(page.locator("#mapPeriodSelect")).to_have_value("2026", timeout=12000)
    expect(page.locator("#mapCount")).to_have_text("1 pin · 2026")
    page.locator("#explorerSightingsBtn").click()
    journal("1 resultaat","Met GPS")
    page.locator("#appBack").click()
    expect(page.locator("#mapPeriodSelect")).to_have_value("2026", timeout=12000)
    back()

    tap("moment-first")
    detail = page.locator("#detailSightingSheet")
    detail.locator("#detailOpenMap").click()
    expect(page.locator("#mapDetailSheet")).to_have_class(re.compile(r'.*open.*'))
    page.locator('#mapSheetBody [data-sighting="p3-a"]').click()
    expect(detail.locator(".sheet__title")).to_have_text("Stadsduif")
    page.evaluate("history.back()")
    expect(page.locator('#mapSheetBody [data-sighting="p3-a"]')).to_be_visible()
    page.evaluate("history.back()")
    expect(detail.locator(".sheet__title")).to_have_text("Stadsduif")
    back()
    page.unroute("https://**/*")

    tap("top-0")
    expect(page.locator(".signature-species-detail-sheet")).to_be_visible()
    page.get_by_role('button',name='Sluit soortdetail').click()
    expect(page.locator('[data-insights-action=top-0]')).to_be_focused()
    tap("moment-first")
    expect(page.locator("#detailSightingSheet .sheet__title")).to_have_text("Stadsduif")
    back()
    page.locator(".phase3-month-detail summary").click()
    tap("month-3")
    journal("2 resultaten","maart")
    back()
    expect(page.locator(".phase3-month-detail")).to_have_attribute("open","")
    page.locator(".phase3-month-detail summary").click()
    print("PASS: doorklikken naar jaarlijst, dagboekfilters, GPS, soortdetail en mijlpalen met terugkeer")

def main():
    with Server(("127.0.0.1",0),Handler) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            browser=pw.chromium.launch(headless=True)
            ctx=browser.new_context(viewport={"width":390,"height":844},
                                    reduced_motion="reduce",service_workers="block")
            page=ctx.new_page(); errors=[]
            page.on("pageerror",lambda err:errors.append(str(err)))
            page.goto("http://127.0.0.1:"+str(server.server_address[1])+"/",wait_until="domcontentloaded")
            page.locator(".signature-home-intro").wait_for(timeout=13000)
            page.locator("#homeMoreFeatures summary").click()
            page.locator('#homeMoreFeatures [data-signature-route="insights"]').click()
            page.locator(".phase3-insights-empty").wait_for(timeout=9000)
            assert "Jouw ontdekkingen beginnen" in page.locator(".phase3-insights-empty").inner_text()
            expect(page.locator(".phase3-chart-svg")).to_have_count(0)
            expect(page.locator("[data-chart-diagram=line] [data-icon=chartLine]")).to_have_count(1)
            page.locator(".phase3-month-detail summary").click()
            expect(page.locator(".phase3-month-detail tbody tr")).to_have_count(12)
            page.locator(".phase3-month-detail summary").click()
            first_observation=page.locator(".mi-add-observation")
            first_observation.click()
            expect(page.locator("#quickAddSheet [data-quick-action=seen]")).to_be_visible()
            expect(page.locator("#quickAddSheet [data-quick-action=sound]")).to_be_visible()
            page.locator("#addSheetCancel").click()
            expect(first_observation).to_be_focused()
            shot(page,"phase3_insights_empty_390.png")

            # Real IDB photo plus dated, historical and invalid-date records.
            page.evaluate("""async () => {
              const {getDB}=await import('/src/data/db.js');
              const db=await getDB();
              const canvas=document.createElement('canvas');
              canvas.width=4096; canvas.height=2160;
              const context=canvas.getContext('2d');
              context.fillStyle='#398267'; context.fillRect(0,0,canvas.width,canvas.height);
              const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg'));
              await new Promise((resolve,reject)=>{
                const tx=db.transaction('photos','readwrite');
                tx.objectStore('photos').put({id:'p3-photo-1',blob,type:'image/jpeg',
                  sightingId:'p3-a',speciesId:'sp001',filename:'journaal.jpg'});
                tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
              });
              localStorage.setItem('birdspot-sightings',JSON.stringify({schemaVersion:2,
                sightings:[
                  {id:'p3-a',speciesId:'sp001',speciesName:'Stadsduif',date:'2026-01-15',time:'08:30',
                    locationName:'Duinpad',habitat:'bos',count:2,photoIds:['p3-photo-1'],notes:'Mijn eerste excursie',
                    observationMethod:'seen',lat:52.1,lon:4.5},
                  {id:'p3-b',speciesId:'sp002',speciesName:'Houtduif',date:'2026-01-16',time:'09:30',
                    locationName:'Zuidplas',habitat:'water',count:1,photoIds:[],notes:'',
                    observationMethod:'heard',audioIds:['p3-audio-1'],identificationSource:'merlin',merlinVerification:'checked'},
                  {id:'p3-c',speciesId:'sp001',speciesName:'Stadsduif',date:'2026-03-01',time:'10:30',
                    locationName:'Duinpad',habitat:'bos',count:3,photoIds:[],notes:'Tweede ontmoeting',observationMethod:'both'},
                  {id:'p3-d',speciesId:'sp003',speciesName:'Holenduif',date:'2026-03-01',time:'11:30',
                    locationName:'',habitat:'wei',count:1,photoIds:[],notes:''},
                  {id:'p3-old',speciesId:'sp004',speciesName:'Buizerd',date:'2025-12-31',time:'12:30',
                    locationName:'Vorig jaar',habitat:'stad',count:1,photoIds:[],notes:'',lat:52.2,lon:4.7},
                  {id:'p3-invalid',speciesId:'sp005',speciesName:'Uil',date:'2026-02-30',
                    locationName:'Ongeldige datum',habitat:'stad',count:1,photoIds:[],notes:''}
                ]}));
            }""")

            # Shared analytics functions must not invent or silently count invalid dates.
            data=page.evaluate("""async () => {
              const a=await import('/src/features/insights/analytics.js');
              const source=JSON.parse(localStorage.getItem('birdspot-sightings')).sightings;
              return {current:a.calculateInsights(source,2026),
                      historical:a.calculateInsights(source,2025),
                      combinedMedia:a.summarizeFieldwork([{photoIds:['foto'],audioIds:['geluid']}]),
                      validLeap:a.validDay('2024-02-29'),
                      invalidLeap:a.validDay('2026-02-30')};
            }""")
            s=data["current"]
            assert s["total"]==4,s
            assert s["speciesCount"]==3,s
            assert s["locationsCount"]==2,s
            assert s["photographed"]==1,s
            assert s["months"][0]["count"]==2,s
            assert s["months"][0]["methods"]=={"seen":1,"heard":1,"both":0,"unrecorded":0},s
            assert s["months"][2]["methods"]=={"seen":0,"heard":0,"both":1,"unrecorded":1},s
            assert s["activeDays"]==3 and s["activeMonths"]==2,s
            assert s["fieldwork"]=={
                "methods":{"seen":1,"heard":1,"both":1,"unrecorded":1},
                "mediaCount":2,"audioCount":1,"notesCount":2,"gpsCount":1,"sourceReviewCount":1,
            },s
            assert data["combinedMedia"]["mediaCount"]==1,data
            assert s["months"][2]["count"]==2,s
            assert s["months"][2]["uniqueSpecies"]==3,s
            assert s["habitatTotal"]==4,s
            assert s["topSpecies"][0]["name"]=="Stadsduif",s
            assert s["topSpecies"][0]["count"]==2,s
            assert s["unknownDateCount"]==1,s
            assert s["previousYearTotal"]==1,s
            assert data["historical"]["total"]==1,data["historical"]
            assert data["validLeap"]=="2024-02-29"
            assert data["invalidLeap"] is None

            # View data is freshly fetched on navigation; previously opened screen is stale.
            page.locator('.nav-item[data-route="home"]').click()
            page.locator("#homeMoreFeatures summary").click()
            page.locator('#homeMoreFeatures [data-signature-route="insights"]').click()
            page.locator(".phase3-kpi").first.wait_for(timeout=10000)
            assert page.locator("#insightsYear").input_value()=="2026"
            assert page.locator(".phase3-kpi").count()==4
            assert page.locator(".phase3-kpi").nth(0).locator("strong").inner_text()=="3"
            assert page.locator(".phase3-bar-group").count()==12
            assert page.locator(".phase3-chart-bar[data-method]").count()==4
            assert page.locator(".phase3-kpi").nth(3).locator("strong").inner_text()=="2"
            assert page.locator(".phase3-field-link strong").all_text_contents()==["3","2","1","2","1","1"]
            page.get_by_text("Bekijk aantallen per maand", exact=True).click()
            assert page.locator(".phase3-month-detail tbody tr").first.locator("td").all_text_contents()==["2","1","1","0","0"]
            assert page.locator(".phase3-month-detail tbody tr").nth(2).locator("td").all_text_contents()==["2","0","0","1","1"]
            page.get_by_text("Bekijk aantallen per maand", exact=True).click()
            assert "Stadsduif" in page.locator(".phase3-top-species").inner_text()
            assert "Bos" in page.locator(".phase3-habitat-legend").inner_text()
            shot(page,"phase3_insights_2026_390.png")
            page.locator("#main-view").evaluate("(el) => el.scrollTop=540")
            page.screenshot(path=str(SHOTS/"phase3_insights_chart_390.png"),animations="disabled")
            page.locator("#main-view").evaluate("(el) => el.scrollTop=1160")
            page.screenshot(path=str(SHOTS/"phase3_insights_habitat_390.png"),animations="disabled")
            check_insights_links(page)
            check_fieldwork_label_reflow(page)
            check_indigo_controls(page)
            page.locator('[data-chart-mode="species"]').click()
            assert page.locator('[data-chart-mode="species"]').get_attribute("aria-pressed")=="true"
            assert "Cumulatief" in page.locator(".phase3-panel-sub").first.inner_text()
            assert page.locator(".phase3-chart-bar--teal").count()==12
            assert page.locator('[data-chart-mode="species"]').evaluate("(el) => el === document.activeElement")
            page.locator("#insightsYear").select_option("2025")
            assert page.locator(".phase3-kpi").nth(1).locator("strong").inner_text()=="1"
            shot(page,"phase3_insights_2025_390.png")

            page.locator("#insightsToJournal").click()
            page.locator(".phase3-journal-hero").wait_for(timeout=9000)
            expect(page.locator("#journalYear")).to_have_value("2025")
            expect(page.locator("#journalResultsCount")).to_have_text("1 resultaat")
            page.locator("#journalYear").select_option("all")
            assert page.locator("#journalResultsCount").inner_text()=="6 resultaten"
            assert page.locator(".phase3-journal-milestone").count()==4
            assert page.locator("#journalMethods .phase3-method--unrecorded strong").inner_text()=="3"
            assert page.locator("[data-journal-id='p3-invalid']").count()==1
            assert page.locator(".phase3-journal-feature").is_visible()
            page.locator(".phase3-journal-photo img").first.wait_for(timeout=10000)
            page.wait_for_function("""() => {
              const img=document.querySelector(".phase3-journal-photo img");
              return !!img && img.complete && img.naturalWidth>0;
            }""",timeout=10000)
            shot(page,"phase3_journal_390.png")
            page.locator("#main-view").evaluate("(el) => el.scrollTop=640")
            page.screenshot(path=str(SHOTS/"phase3_journal_timeline_390.png"),animations="disabled")
            page.locator("#journalYear").select_option("2025")
            assert page.locator("#journalResultsCount").inner_text()=="1 resultaat"
            assert page.locator("#journalTimeline [data-journal-id='p3-old']").count()==1
            page.locator("#journalYear").select_option("all")
            page.locator("#journalSearch").fill("Stadsduif")
            assert page.locator("#journalResultsCount").inner_text()=="2 resultaten"
            assert page.locator(".phase3-journal-entry").count()==2
            assert page.locator("#journalMethods .phase3-method--seen strong").inner_text()=="1"
            assert page.locator("#journalMethods .phase3-method--both strong").inner_text()=="1"
            assert page.locator("#journalMethods .phase3-method--unrecorded").count()==0
            page.locator("#journalSearch").fill("")
            page.locator("#journalSort").select_option("oldest")
            assert page.locator(".phase3-journal-entry").first.get_attribute("data-journal-id")=="p3-invalid"
            page.locator("#journalSort").select_option("newest")
            page.locator("[data-journal-id='p3-a']").first.click()
            detail = page.locator("#detailSightingSheet")
            detail.wait_for(timeout=9000)
            detail.get_by_role("button", name="Vergroot foto").click()
            zoom = page.get_by_role("dialog", name="Vogelfoto bekijken")
            zoom.get_by_role("button", name="Inzoomen").click()
            assert zoom.get_by_role("button", name="Zoom herstellen").inner_text() == "2×"
            page.keyboard.press("Escape")
            zoom.wait_for(state="detached")
            assert detail.is_visible()
            page.locator("#detailClose").click()
            page.locator("#journalSearch").fill("Stadsduif")
            page.locator("#journalSort").select_option("oldest")
            page.locator("#journalTimeline [data-journal-id='p3-a']").click()
            page.locator("#detailOpenSpecies").click()
            expect(page.locator(".signature-species-detail-sheet")).to_be_visible()
            page.evaluate("history.back()")
            expect(page.locator("#detailSightingSheet .sheet__title")).to_have_text("Stadsduif")
            page.locator("#detailClose").click()
            expect(page.locator("#journalSearch")).to_have_value("Stadsduif")
            expect(page.locator("#journalSort")).to_have_value("oldest")

            # Viewports: no hidden controls and no new JS exceptions.
            page.locator("#journalSearch").fill("")
            for width in (320,360,390,430):
                page.set_viewport_size({"width":width,"height":844})
                assert page.locator("#journalSearch").is_visible()
                assert page.locator(".phase3-journal-hero").is_visible()
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                shot(page,"phase3_journal_"+str(width)+".png")
            for theme in ('light', 'dark'):
                use_theme(page,theme)
                for surface in ['.phase3-metric--bird', '.phase3-metric--observations', '.phase3-metric--pin', '.phase3-metric--media']:
                    assert contrast(page, f"{surface} strong", surface) >= 4.5, (theme, surface, "number")
                    assert contrast(page, f"{surface} small", surface) >= 4.5, (theme, surface, "label")
                    assert contrast(page, f"{surface} .ui-icon", surface) >= 3, (theme, surface, "icon")
                assert contrast(page, "#journalSearch", "#journalSearch", "::placeholder") >= 4.5, theme
            page.locator("#journalToInsights").click()
            page.locator("#insightsYear").wait_for(timeout=10000)
            page.locator(".phase3-chart-svg").wait_for(timeout=10000)
            page.locator(".phase3-month-detail summary").click()
            for width in (320,360,390,430):
                page.set_viewport_size({"width":width,"height":844})
                assert page.locator("#insightsYear").is_visible()
                assert page.locator(".phase3-chart-svg").count()==1
                assert page.locator(".phase3-month-panel").evaluate("(el) => el.scrollWidth <= el.clientWidth")
                shot(page,"phase3_insights_"+str(width)+".png")
            for theme in ('light', 'dark'):
                use_theme(page,theme)
                assert contrast(page, ".phase3-month-panel .phase3-method--heard svg", ".phase3-month-panel") >= 3, theme
                assert contrast(page, ".phase3-month-detail summary", ".phase3-month-panel") >= 4.5, theme

            # Neither Insights nor Journal writes to the canonical sightings data.
            assert page.evaluate("""() =>
              JSON.parse(localStorage.getItem('birdspot-sightings')).sightings.length""")==6
            assert not errors,errors
            print("PASS: Phase3 Insights/Journal real data, invalid dates, photos, filters, mobile")
            ctx.close();browser.close()
        server.shutdown()

if __name__=="__main__":main()
