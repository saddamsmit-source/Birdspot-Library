"""Verify the shared Aviandra species route and all four tabs for the full catalogue."""
import argparse
import json
import os
import threading
from pathlib import Path
from urllib.parse import urlencode

from playwright.sync_api import expect, sync_playwright

from test_egret_models import WEBGL_ARGS
from test_guide_3d_comparison import boot, camera, choose, open_models, open_pair, same
from test_species_approved_designs import Quiet, Server, assert_accessibility, close_species, open_bird


LAYOUT_SIZES = ((320, 568), (360, 780), (390, 844), (430, 932))
LAYOUT_THEMES = ('light', 'dark')
LAYOUT_CHECK = Path(__file__).with_name('species_layout_browser.js').read_text(encoding='utf-8')


def open_layout_page(page, url):
    page.goto(url, wait_until='commit', timeout=20000)
    page.locator('#app:not([data-starting])').wait_for(state='attached', timeout=15000)
    page.evaluate("() => document.querySelector('#birdspotSplashSkip')?.click()")


def layout_catalogue(browser, origin, sizes, themes):
    report_path = Path(os.environ.get('AVIANDRA_LAYOUT_REPORT', 'soortkaart-layout.jsonl'))
    recorded = 0
    failures = 0
    with report_path.open('w', encoding='utf-8') as report:
        for width, height in sizes:
            for theme in themes:
                with browser.new_context(viewport={'width': width, 'height': height}, color_scheme=theme,
                                         is_mobile=True, has_touch=True, reduced_motion='reduce',
                                         service_workers='block') as context:
                    context.add_init_script("localStorage.setItem('aviandra-location-requested','1')")
                    page = context.new_page()
                    open_layout_page(page, origin)
                    birds = page.evaluate(LAYOUT_CHECK, {'action': 'inventory'})
                    assert birds and len({bird['id'] for bird in birds}) == len(birds)
                    no_photo = sum(not bird['photos'] for bird in birds)
                    no_map = sum(not bird['layers'] for bird in birds)
                    neither = sum(not bird['photos'] and not bird['layers'] for bird in birds)
                    print(f'{width}×{height} {theme} · {len(birds)} actief · {no_photo} zonder gidsfoto · '
                          f'{no_map} zonder kaart · {neither} zonder beide', flush=True)

                    def save(rows, route):
                        nonlocal recorded, failures
                        for row in rows:
                            for state in row['states']:
                                state['status'] = 'FAIL' if state['errors'] else 'PASS'
                                failures += bool(state['errors'])
                                if state['errors'] and failures <= 12:
                                    print(f"FAIL {width} {theme} {route} {row['id']} {state['state']}: "
                                          + ' | '.join(state['errors']), flush=True)
                                recorded += 1
                            row.update(width=width, height=height, theme=theme, route=route)
                            report.write(json.dumps(row, ensure_ascii=False, separators=(',', ':')) + '\n')
                        report.flush()

                    page.locator('.nav-item[data-route=species]').click()
                    for start in range(0, len(birds), 40):
                        rows = page.evaluate(LAYOUT_CHECK, {'action': 'list', 'birds': birds[start:start + 40]})
                        save(rows, 'soortenlijst')
                    print(f'{width} {theme} · soortenlijst {len(birds)}/{len(birds)}', flush=True)
                    for number, bird in enumerate(birds, start=1):
                        open_layout_page(page, origin + '?' + urlencode({'soort': bird['id']}))
                        rows = page.evaluate(LAYOUT_CHECK, {'action': 'link', 'birds': [bird]})
                        save(rows, 'directe soortlink')
                        if number % 100 == 0 or number == len(birds):
                            print(f'{width} {theme} · directe soortlinks {number}/{len(birds)}', flush=True)
    print(f'LAYOUT · {recorded} toestanden · {failures} FAIL · {report_path}', flush=True)
    assert recorded and not failures, f'{failures} van {recorded} layouttoestanden afgekeurd'


CATALOGUE_CHECK = """async ({start, amount}) => {
    const root = new URL(document.baseURI);
    const { navigate } = await import(new URL('src/app.js', root));
    const { SPECIES } = await import(new URL('src/data/species.js', root));
    const { guideGalleryPhotos, comparisonSuggestions, comparisonEvidence } = await import(new URL('src/features/species/detailSections.js', root));
    const { GUIDE_AUDIO } = await import(new URL('src/features/species/guideMedia.js', root));
    const { comparisonModel, hasSpeciesModel } = await import(new URL('src/features/species/model3dEntry.js', root));
    const { FEATURE_PHOTOS } = await import(new URL('src/features/species/guidePhotoFeatures.js', root));
    const { MONTH_MAPS, BREEDING_MAPS, WINTER_MAPS } = await import(new URL('src/data/speciesMonthMaps.js', root));
    const { DISTRIBUTION, MAP_CELL, MAP_COLUMNS } = await import(new URL('src/data/speciesDistribution.js', root));
    const expectedTabs = ['Herkenning', 'Leefwijze', 'Waar', 'Mijn waarnemingen'];
    const results = [];
    for (const bird of SPECIES.slice(start, start + amount)) {
        const photos = guideGalleryPhotos(bird);
        const suggestions = comparisonSuggestions(bird.id);
        const recommendation = SPECIES.find(other => other.id === suggestions[0]);
        const evidence = recommendation && comparisonEvidence(bird.id,recommendation.id);
        const model = comparisonModel(bird.id);
        const hasModel = hasSpeciesModel(bird.id);
        const require = (condition, message) => {
            if (!condition) throw new Error(bird.id + ' ' + bird.nameNL + ': ' + message);
        };
        navigate('species', { history:false, target:{ speciesId:bird.id, linkedDetail:true, guideQuery:bird.nameNL } });
        const detail = document.querySelector('.guide-detail.open[data-species-id]');
        require(detail?.dataset.speciesId === bird.id, 'verkeerde soortkaart');
        require(detail.querySelector('.signature-species-detail-intro h2').textContent === bird.nameNL, 'verkeerde Nederlandse naam');
        require(detail.querySelector('.signature-species-detail-names em').textContent === bird.nameSci, 'verkeerde wetenschappelijke naam');
        require(detail.querySelectorAll('.guide-gallery-thumb[data-gallery-image]').length === photos.length, 'fotostrook wijkt af van bron');
        require(Boolean(detail.querySelector('.sd-guide-stock img')) === Boolean(photos.length), 'hoofdfoto wijkt af van bron');
        require(Boolean(detail.querySelector('[data-open-species-model]')) === hasModel, 'losse 3D wijkt af van modelregister');
        const bar = detail.querySelector('.guide-detail-media-bar');
        const [audio, slot] = bar.children;
        const modelButton = slot.querySelector('button.guide-model-control');
        const recording = Boolean(GUIDE_AUDIO[bird.id]?.length);
        require(audio.classList.contains('guide-audio') && slot.classList.contains('guide-detail-actions'), 'media staan in de verkeerde volgorde');
        require(modelButton && modelButton.disabled === !hasModel, 'vaste 3D-knop heeft onjuiste status');
        require(Boolean(audio.querySelector('.guide-audio-toggle')) === recording, 'audio wijkt af van audioregister');
        if (!recording) require(audio.textContent.includes('Zang en roep') && audio.textContent.includes('Nog geen opname'), 'status bij ontbrekend geluid');
        if (!hasModel) {
            const description = document.getElementById(modelButton.getAttribute('aria-describedby'));
            require(description?.textContent === 'Nog geen 3D-model', 'ontbrekend model is onduidelijk');
        }
        const tabs = [...detail.querySelectorAll('.sd-tabs [role=tab]')];
        require(tabs.map(tab => tab.textContent.trim()).join('|') === expectedTabs.join('|'), 'onjuiste tabvolgorde');
        for (const tab of tabs) {
            tab.click();
            const panel = detail.querySelector('#' + tab.getAttribute('aria-controls'));
            require(tab.getAttribute('aria-selected') === 'true' && panel && !panel.hidden &&
                detail.querySelectorAll('.sd-panel:not([hidden])').length === 1, 'tab opent niet ' + tab.textContent);
        }
        require(detail.querySelector('#sdPanel-herkenning #guidePhotoEntryLabel')?.textContent === 'Vogelfotografie' &&
            Boolean(detail.querySelector('#sdPanel-herkenning .photo-conditions__status')?.textContent.trim()) &&
            !detail.querySelector('#sdPanel-waar :is([data-photography-entry], [data-species-photo-conditions])'),
            'foto-ingang ontbreekt');
        const map = detail.querySelector('[data-guide-month-map]');
        const layerButtons = [...map.querySelectorAll('[data-month-layer]')];
        const layers = [
            ...(MONTH_MAPS[bird.id]?.some(Boolean) ? ['records'] : []),
            ...(DISTRIBUTION[bird.id] ? ['annual'] : []),
            ...(BREEDING_MAPS[bird.id]?.length ? ['breed'] : []),
            ...(Object.values(WINTER_MAPS[bird.id] ?? {}).some(cells => cells?.length) ? ['winter'] : []),
        ];
        require(layerButtons.map(button => button.dataset.monthLayer).join('|') ===
            ['records','annual','breed',...(layers.includes('winter') ? ['winter'] : [])].join('|'), 'onjuiste laagbediening');
        require(Boolean(map.querySelector('.guide-map-unavailable')) === !layers.length, 'onjuiste toestand zonder kaart');
        tabs[2].click();
        const mapChecks = {};
        const seenCells = selector => [...map.querySelectorAll(selector)].map(mark => {
            const col = Number(mark.getAttribute('cx')) / MAP_CELL - .5;
            const row = Number(mark.getAttribute('cy')) / MAP_CELL - .5;
            return [row * MAP_COLUMNS + col, Number(mark.dataset.band)];
        });
        const checkMarks = (cells, selector, message) => {
            const rendered = seenCells(selector);
            require(rendered.length === cells.length && cells.every(([index, count], i) =>
                rendered[i][0] === index && rendered[i][1] === (count < 25 ? 0 : count < 100 ? 1 : count < 500 ? 2 : 3)), message);
        };
        for (const layer of layers) {
            layerButtons.find(button => button.dataset.monthLayer === layer)?.click();
            require(map.querySelector('.guide-map-card').dataset.activeMapLayer === layer, 'laag opent niet ' + layer);
            require(map.querySelectorAll('.guide-month-source').length === 1, 'meer dan één bronrij');
            if (layer === 'annual') {
                require(map.querySelector('.guide-month-controls').hidden, 'maandkiezer op jaarrondkaart');
                checkMarks(DISTRIBUTION[bird.id][1], '.sd-distribution-marks circle', 'jaarrondvakken wijken af');
                mapChecks.annual = DISTRIBUTION[bird.id][1].length;
            } else if (layer === 'breed') {
                require(map.querySelector('.guide-month-controls').hidden, 'maandkiezer op broedkaart');
                checkMarks(BREEDING_MAPS[bird.id], '.guide-month-marks circle', 'broedvakken wijken af');
                mapChecks.breed = BREEDING_MAPS[bird.id].length;
            } else {
                require(!map.querySelector('.guide-month-controls').hidden, 'maandkiezer ontbreekt op tijdlaag');
                const input = map.querySelector('#guideMonthInput');
                const chosen = Number(input.value);
                const checked = [];
                for (let month = 1; month <= 12; month++) {
                    input.value = month;
                    input.dispatchEvent(new Event('input',{bubbles:true}));
                    const cells = (layer === 'records' ? MONTH_MAPS[bird.id][month-1]?.[0] : WINTER_MAPS[bird.id][month]) ?? [];
                    checkMarks(cells,'.guide-month-marks circle','verkeerde kaartvakken voor ' + layer + ' maand ' + month);
                    require(input.getAttribute('aria-valuetext') === map.querySelector('output').textContent, 'maandlabel wijkt af');
                    if (layer === 'records' && !cells.length) require(Boolean(map.querySelector('.guide-month-svg') && map.querySelector('.guide-map-empty-month')), 'lege maand ontbreekt');
                    checked.push(cells.length);
                }
                input.value = chosen;
                input.dispatchEvent(new Event('input',{bubbles:true}));
                mapChecks[layer] = checked;
            }
        }
        for (const button of layerButtons.filter(button => !layers.includes(button.dataset.monthLayer))) {
            button.click();
            require(button.getAttribute('aria-pressed') === 'true' && Boolean(map.querySelector('.guide-map-unavailable')) &&
                map.querySelector('.guide-month-controls').hidden && map.querySelector('.guide-month-source').hidden,
                'lege laag toont geen expliciete terugval');
        }
        tabs[0].click();
        const photoChecks = photos.map(photo => {
            const thumb = [...detail.querySelectorAll('[data-gallery-index]')].find(button =>
                new URL(button.dataset.galleryImage,root).pathname === photo.image);
            require(Boolean(thumb),'fotostrook mist ' + photo.image);
            thumb.click();
            const viewer = document.querySelector('.sd-photo-viewer.is-guide-viewer');
            require(viewer?.dataset.guidePhotoId === photo.image,'miniatuur opent de verkeerde gidsfoto');
            viewer.querySelector('.signature-lightbox-close').click();
            const hero = detail.querySelector('.sd-hero-photo');
            const credit = detail.querySelector('.sd-guide-stock .photo-info');
            const originalIllustration = (bird.id === 'sp005' &&
                ['02', '04', '11'].some(shot => photo.image === '/assets/species/illustrations/sp005/' + shot + '.webp')) ||
                (['sp006','sp007'].includes(bird.id) && photo.image.startsWith('/assets/species/illustrations/' + bird.id + '/'));
            require(!originalIllustration || (photo.aiGenerated && !photo.reference && photo.licenseUrl),
                'originele Artlist-illustratie mist zijn licentie of heeft een onjuiste referentiefoto');
            const source = originalIllustration ? photo.licenseUrl :
                photo.aiGenerated ? photo.reference?.source : photo.source;
            require(Boolean(source), 'bronverwijzing ontbreekt voor ' + photo.image);
            require(new URL(hero.dataset.guideImage,root).pathname === photo.image && hero.querySelector('img')?.alt === (photo.alt || bird.nameNL), 'foto-ID of caption wijkt af');
            require(credit?.querySelector('summary')?.getClientRects().length && credit.textContent.includes(photo.author) &&
                credit.textContent.includes(photo.license) && [...credit.querySelectorAll('a')].some(a => a.href === new URL(source,root).href),
                'maker, licentie of bron wijkt af voor ' + photo.image);
            if (photo.visibleCredit) require(credit.querySelector('.photo-visible-credit')?.textContent === photo.visibleCredit, 'vereiste zichtbare credit ontbreekt');
            return {path:photo.image, label:hero.dataset.photoLabel, roles:thumb.dataset.recognitionRoles.split(' '), alt:hero.querySelector('img').alt};
        });
        detail.querySelector('[data-gallery-index="0"]')?.click();
        document.querySelector('.sd-photo-viewer.is-guide-viewer .signature-lightbox-close')?.click();
        const cards = detail.querySelectorAll('[data-open-comparison]');
        require(cards.length === 1 && cards[0].classList.contains('guide-compare-entry'), 'meer dan één primaire vergelijkingskaart');
        const compare = cards[0];
        require(compare && !compare.disabled && compare.getClientRects().length, 'Vergelijk is niet bereikbaar');
        require(compare.dataset.openComparison === (recommendation?.id || ''), 'verkeerde voorgestelde soort');
        const sections = ['.guide-detail-header','.signature-species-detail-hero','.guide-gallery-strip','.guide-photo-note',
            '.guide-compare-entry','.guide-detail-media-bar','.guide-quick-recognition','#guideRecognition'].map(selector => detail.querySelector(selector));
        require(sections.every((section,i) => section && (i === 0 || (sections[i-1].compareDocumentPosition(section) & 4))), 'onjuiste kaartvolgorde');
        require(detail.querySelectorAll('.guide-quick-recognition').length === 1 && !detail.querySelector('.guide-related,.sd-similar,.kb-quick'), 'dubbele herkennings- of vergelijkingskaart');
        const audioBox = audio.getBoundingClientRect();
        const modelBox = modelButton.getBoundingClientRect();
        require(audioBox.right <= modelBox.left && modelBox.width >= 44 && modelBox.height >= 44, '3D-plek staat niet rechts naast audio of is te klein');
        compare.click();
        if (recommendation) {
            require(evidence.pairings.length || evidence.notes.length, 'onbewezen primaire suggestie');
            const paired = document.querySelector('.guide-compare-screen.open');
            require(paired?.querySelector('[data-compare-mode="photos"]').getAttribute('aria-pressed') === 'true',
                'Vergelijk opent niet op Foto’s');
            const names = [...paired.querySelectorAll('.guide-compare-cards h3')].map(name => name.textContent);
            require(names[0] === bird.nameNL && names[1] === recommendation.nameNL, 'verkeerde soorten in vergelijking');
            const checked = evidence.pairings.filter(pair => pair.ownPhoto && pair.partnerPhoto);
            if (checked.length) {
                const seen = new Set();
                for (const control of paired.querySelectorAll('[data-compare-role]')) {
                    control.click();
                    const shown = [...paired.querySelectorAll('[data-compare-image]')].map(el =>
                        new URL(el.dataset.compareImage, root).pathname);
                    for (const article of paired.querySelectorAll('.guide-compare-cards article')) {
                        const image = article.querySelector('[data-compare-image]');
                        if (image) {
                            const credit = article.querySelector('.photo-info');
                            require(Boolean(credit?.querySelector('a[rel]')) && credit.textContent.includes('Maker:') && credit.textContent.includes('Licentie:'), 'beeldcredit ontbreekt in vergelijking');
                        }
                    }
                    if (shown.length === 2) seen.add(shown.join('|'));
                }
                require(checked.every(pair => seen.has([pair.ownPhoto.image,pair.partnerPhoto.image]
                    .map(image => new URL(image,root).pathname).join('|'))), 'eerder vrijgegeven fotopaar ontbreekt in Foto’s');
            }
        } else {
            const picker = document.querySelector('#speciesPickerOverlay.open');
            require(picker?.querySelectorAll('[data-id]').length === SPECIES.length - 1, 'catalogus ontbreekt in soortkiezer');
            require(!picker.querySelector('[data-id="' + bird.id + '"]'), 'eerste soort staat in soortkiezer');
        }
        results.push({
            id:bird.id, soort:bird.nameNL, taxonomie:bird.nameSci, tabs:expectedTabs, gidsfotos:photos.length,
            fotopaden:photoChecks, kaartvakken:mapChecks, browser:'PASS',
            opnamekeuzes:GUIDE_AUDIO[bird.id]?.length || 0,
            heeftModel:hasModel, modelhouding:model?.pose || null,
            fotopunten:Boolean(FEATURE_PHOTOS[bird.id]),
            kaartlagen:layers, jaarrondkaart:Boolean(DISTRIBUTION[bird.id]),
            suggestie:recommendation?.id || null, overigeSuggesties:suggestions.slice(1),
            suggestieMetFotopaar:Boolean(evidence?.pairings.some(pair => pair.ownPhoto && pair.partnerPhoto)),
            vergelijking:recommendation ? 'voorgesteld paar geopend' : 'soortkiezer geopend',
        });
        if (results.length % 5 === 0) await new Promise(resolve => setTimeout(resolve,0));
    }
    navigate('home', { history:false });
    return {total:SPECIES.length, results};
}"""


def catalog(browser, origin):
    with browser.new_context(viewport={'width':390,'height':844}, reduced_motion='reduce',
                             service_workers='block', color_scheme='dark') as context:
        context.add_init_script("localStorage.setItem('aviandra-location-requested', '1')")
        species = []
        total = None
        errors = []
        # A fresh tab per batch releases the DOM, cached image elements and IndexedDB listeners.
        while total is None or len(species) < total:
            page = context.new_page()
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(origin, wait_until='domcontentloaded')
            page.locator('#birdspotSplash').wait_for(state='detached', timeout=20000)
            batch = page.evaluate(CATALOGUE_CHECK,{'start':len(species),'amount':60})
            page.close()
            total = batch['total']
            assert batch['results'], 'De normale soortdetailroute retourneerde geen soorten'
            species.extend(batch['results'])
            print(f'CATALOGUS voortgang {len(species)}/{total}',flush=True)
        assert len({row['id'] for row in species}) == total
        assert not errors, errors[:8]
        summary = {
            'soorten':len(species), 'tabs':sum(len(row['tabs']) for row in species),
            'voorgestelde_paren':sum(bool(row['suggestie']) for row in species),
            'vrije_soortkeuze':sum(not row['suggestie'] for row in species),
            'primaire_suggestie_met_fotopaar':sum(row['suggestieMetFotopaar'] for row in species),
            'primaire_suggestie_tekst':sum(bool(row['suggestie']) and not row['suggestieMetFotopaar'] for row in species),
            'fotogids':sum(bool(row['gidsfotos']) for row in species),
            'audio':sum(bool(row['opnamekeuzes']) for row in species),
            'modellen':sum(row['heeftModel'] for row in species),
            'zonder_model':sum(not row['heeftModel'] for row in species),
            'soorten_met_fotopunten':sum(row['fotopunten'] for row in species),
            'jaarrondkaarten':sum(row['jaarrondkaart'] for row in species),
            'maandlagen':sum('records' in row['kaartlagen'] for row in species),
            'broedlagen':sum('breed' in row['kaartlagen'] for row in species),
            'winterlagen':sum('winter' in row['kaartlagen'] for row in species),
        }
        assert summary['voorgestelde_paren'] and summary['vrije_soortkeuze']
        print('CATALOGUS PASS', json.dumps(summary,ensure_ascii=False),flush=True)
        if os.environ.get('AVIANDRA_CATALOG_REPORT'):
            Path(os.environ['AVIANDRA_CATALOG_REPORT']).write_text(
                json.dumps({'samenvatting':summary,'soorten':species},ensure_ascii=False,indent=2) + '\n',
                encoding='utf-8')


def select_other(page, trigger, name, species_id):
    trigger.click()
    expect(page.locator('#speciesPickerOverlay')).to_have_count(1)
    picker = page.locator('#speciesPickerOverlay.open')
    picker.get_by_role('searchbox').fill(name)
    picker.locator(f'[data-id="{species_id}"]').press('Enter')
    expect(picker).to_have_count(0)
    comparison = page.get_by_role('dialog', name='Vergelijk soorten', exact=True)
    expect(comparison).to_be_visible()
    return comparison


def manual_pairs(browser, origin):
    for viewport,theme in [({'width':320,'height':568},'dark'),({'width':430,'height':932},'light')]:
        with browser.new_context(viewport=viewport,color_scheme=theme,reduced_motion='reduce',
                                 is_mobile=True,has_touch=True) as context:
            page = context.new_page()
            boot(page,origin)
            bird = open_bird(page,'sp021','Ekster')
            entry = bird.get_by_role('button',name='Vergelijk met…',exact=True)
            entry.click()
            search = page.locator('#speciesPickerOverlay.open').get_by_role('searchbox')
            search.fill('Ekster')
            expect(page.locator('#speciesPickerOverlay.open [data-id="sp021"]')).to_have_count(0)
            search.press('Escape')
            expect(entry).to_be_focused()
            compare = select_other(page,entry,'Rietzanger','sp110')
            expect(compare.locator('article h3')).to_have_text(['Ekster','Rietzanger'])
            expect(compare.get_by_role('button',name='Portret',exact=True)).to_have_attribute('aria-pressed','true')
            photos = compare.locator('.guide-compare-photo img')
            expect(photos).to_have_count(2)
            assert photos.evaluate_all('imgs => Promise.all(imgs.map(img => img.decode())).then(() => imgs.every(img => img.naturalWidth > 0))')
            assert_accessibility(page,'.guide-compare-panel')
            models = open_models(compare)
            expect(models).to_have_attribute('data-m3d-state','fallback')
            choose(page,compare,'Pimpelmees','sp030')
            expect(models).to_have_attribute('data-m3d-state','fallback')
            models.get_by_role('button',name='Naar Foto’s',exact=True).click()
            expect(compare.locator('article h3')).to_have_text(['Ekster','Pimpelmees'])
            expect(compare.get_by_role('button',name='Portret',exact=True)).to_have_attribute('aria-pressed','true')
            compare.get_by_role('button',name='Terug naar soortdetail').click()
            expect(entry).to_be_focused()
            expect(bird.locator('h2')).to_have_text('Ekster')
            compare = select_other(page,entry,'Gaai','sp026')
            expect(compare.get_by_role('button',name='Juveniel',exact=True)).to_have_attribute('aria-pressed','true')
            compare.get_by_role('button',name='Terug naar soortdetail').click()
            close_species(page)
            blank = open_bird(page,'sp593','Noordse Waterlijster')
            expect(blank.locator('.guide-hero-missing')).to_be_visible()
            compare = select_other(page,blank.get_by_role('button',name='Vergelijk met…',exact=True),'Ekster','sp021')
            expect(compare.locator('article h3')).to_have_text(['Noordse Waterlijster','Ekster'])
            expect(compare.locator('article').first.locator('.guide-compare-missing')).to_be_visible()
            expect(compare.get_by_role('button',name='Vergroot Ekster',exact=True)).to_be_visible()
        print(f'VRIJE SOORTKEUZE PASS {viewport["width"]} {theme} · annuleren, portret, ontbrekende foto, modus en terug',flush=True)


def gaai_and_empty_media(browser, origin):
    for width,height in ((320,568),(360,780),(390,844),(430,932)):
        for theme in ('light','dark'):
            with browser.new_context(viewport={'width':width,'height':height}, color_scheme=theme,
                                     is_mobile=True,has_touch=True,reduced_motion='reduce') as context:
                page = context.new_page()
                boot(page,origin)
                gaai = open_bird(page,'sp026','Gaai')
                model = gaai.get_by_role('button',name='3D bekijken',exact=True)
                expect(model).to_be_disabled()
                expect(model).to_have_accessible_description('Nog geen 3D-model')
                juvenile = gaai.locator('[data-gallery-index="1"]')
                juvenile.click()
                exact_photo = juvenile.get_attribute('data-gallery-image')
                viewer = page.locator('.sd-photo-viewer.is-guide-viewer')
                expect(viewer.locator('.sd-photo-frame img')).to_have_attribute('src',exact_photo)
                viewer.get_by_role('button',name='Sluit foto',exact=True).click()
                gaai.locator('.guide-photo-note').get_by_role('button',name='Meer kenmerken').click()
                row = gaai.locator('[data-recognition-row="juv"]')
                expect(row).to_have_attribute('open','')
                row.locator('[data-guide-gallery-return="1"]').click()
                expect(juvenile).to_be_focused()
                expect(juvenile).to_have_attribute('aria-pressed','true')
                expect(gaai.locator('.sd-hero-photo')).to_have_attribute('data-guide-image',exact_photo)
                gaai.get_by_role('tab',name='Leefwijze',exact=True).click()
                card = gaai.get_by_role('button',name='Vergelijk met Pestvogel',exact=True)
                card.scroll_into_view_if_needed()
                assert_accessibility(page,'.guide-detail-media-bar')
                assert_accessibility(page,'.guide-compare-entry')
                offset = gaai.evaluate('el => el.scrollTop')
                compare = open_pair(page,card)
                expect(compare.locator('article h3')).to_have_text(['Gaai','Pestvogel'])
                expect(compare.get_by_text('Kuif, zwart oogmasker en gele staartpunt.',exact=True).first).to_be_visible()
                expect(compare.locator('[data-compare-image-status]')).to_contain_text('geen gecontroleerd fotopaar')
                compare.get_by_role('button',name='Wijzig soort').click()
                picker = page.locator('#speciesPickerOverlay.open')
                expect(picker.locator('[data-compare-suggestions] [data-id]')).to_have_count(1)
                picker.locator('[data-compare-suggestions] [data-id="sp256"]').click()
                expect(compare.locator('article h3')).to_have_text(['Gaai','Hop'])
                expect(compare.locator('.guide-compare-differences')).to_contain_text('neergebogen snavel')
                choose(page,compare,'Ekster','sp021')
                compare.get_by_role('button',name='In vlucht',exact=True).click()
                expect(compare.locator('[data-compare-image-status]')).to_contain_text('geen gelijkwaardig vluchtfotopaar')
                expect(compare.get_by_role('button',name='Vergroot Ekster',exact=True)).to_have_count(0)
                compare.get_by_role('button',name='Terug naar soortdetail').click()
                expect(card).to_be_focused()
                expect(gaai.get_by_role('tab',name='Leefwijze',exact=True)).to_have_attribute('aria-selected','true')
                expect(juvenile).to_have_attribute('aria-pressed','true')
                assert abs(gaai.evaluate('el => el.scrollTop') - offset) <= 1
                compare = open_pair(page,card)
                compare.get_by_role('button',name='Open soortkaart').click()
                partner = page.get_by_role('dialog',name='Pestvogel',exact=True)
                expect(partner).to_be_visible()
                expect(partner.locator('.guide-hero-missing')).to_be_visible()
                expect(partner.locator('.guide-audio-unavailable')).to_contain_text('Nog geen opname')
                expect(partner.get_by_role('button',name='3D bekijken')).to_be_disabled()
                assert_accessibility(page,'.guide-detail-media-bar')
                partner.get_by_role('button',name='Sluit soortdetail').click()
                expect(gaai.get_by_role('tab',name='Leefwijze',exact=True)).to_have_attribute('aria-selected','true')
                expect(juvenile).to_have_attribute('aria-pressed','true')
                assert abs(gaai.evaluate('el => el.scrollTop') - offset) <= 1
            print(f'GAAI PASS {width}×{height} {theme} · fotokoppeling, Pestvogel, Hop, Ekster, terug, lege media',flush=True)


def models_for_other_birds(browser, origin):
    with browser.new_context(viewport={'width':390,'height':844},reduced_motion='reduce') as context:
        page = context.new_page()
        boot(page,origin)
        bird = open_bird(page,'sp005','Buizerd')
        compare = open_pair(page,bird.get_by_role('button',name='Vergelijk met Wespendief',exact=True))
        choose(page,compare,'Ruigpootbuizerd','sp253')
        models = open_models(compare)
        expect(models).to_have_attribute('data-m3d-state','ready',timeout=45000)
        expect(models.locator('article h3')).to_have_text(['Buizerd','Ruigpootbuizerd'])
        expect(models.locator('[data-vp=a]')).to_have_text('Middenkleed')
        for name in ('Voor','Boven','Zij'):
            models.get_by_role('button',name=name,exact=True).click()
            assert same(camera(models,'a'),camera(models,'b'))
        choose(page,compare,'Pimpelmees','sp030')
        expect(models).to_have_attribute('data-m3d-state','fallback')
        expect(models.get_by_text('De 3D-modellen tonen verschillende houdingen.',exact=False)).to_be_visible()
        expect(models.locator('[data-m3d-stage]')).to_be_hidden()
        models.get_by_role('button',name='Naar Foto’s',exact=True).click()
        expect(compare.locator('article h3')).to_have_text(['Buizerd','Pimpelmees'])
        compare.get_by_role('button',name='Terug naar soortdetail').click()
        close_species(page)
        bird = open_bird(page,'sp245','Koereiger')
        compare = open_pair(page,bird.get_by_role('button',name='Vergelijk met Kleine Zilverreiger',exact=True))
        models = open_models(compare)
        expect(models).to_have_attribute('data-m3d-state','ready',timeout=45000)
        expect(models.locator('[data-vp]')).to_have_text(['Broedkleed','Broedkleed'])
        assert same(camera(models,'a'),camera(models,'b'))
        compare.get_by_role('button',name='Foto’s',exact=True).click()
        expect(compare.locator('canvas')).to_have_count(0)
        expect(compare.locator('article h3')).to_have_text(['Koereiger','Kleine Zilverreiger'])
    print('3D BUITEN DE PROEF PASS · vliegend paar, reigers in broedkleed, onvergelijkbare houding, terug naar Foto’s',flush=True)


def fast_switches(browser, origin):
    with browser.new_context(viewport={'width':390,'height':844},reduced_motion='reduce',
                             service_workers='block') as context:
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        boot(page,origin)
        bird = open_bird(page,'sp031','Matkop')
        compare = open_pair(page,bird.get_by_role('button',name='Vergelijk met Glanskop',exact=True))
        expect(compare.locator('.guide-compare-photo .photo-point')).to_have_count(2)
        compare.evaluate("""el => {
            el.querySelector('[data-compare-role="juv"]').click();
            el.querySelector('[data-compare-role="portrait"]').click();
            el.querySelector('[data-compare-mode="3d"]').click();
            el.querySelector('[data-compare-mode="audio"]').click();
        }""")
        choose(page,compare,'Fitis','sp057')
        expect(compare.get_by_role('region',name='Geluid van Fitis')).to_be_visible()
        expect(compare.get_by_role('region',name='Geluid van Glanskop')).to_have_count(0)
        expect(compare.locator('canvas')).to_have_count(0)
        compare.get_by_role('button',name='Foto’s',exact=True).click()
        expect(compare.locator('article h3')).to_have_text(['Matkop','Fitis'])
        expect(compare.locator('.guide-compare-photo .photo-point')).to_have_count(0)
        choose(page,compare,'Glanskop','sp032')
        expect(compare.get_by_role('button',name='Wang',exact=True)).to_have_attribute('aria-pressed','true')
        expect(compare.locator('.guide-compare-photo .photo-point')).to_have_count(2)
        assert not errors, errors
    print('WISSELING PASS · soort, beeldrol en modus zonder achterblijvend geluid, canvas of fotopunt',flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--layout', action='store_true', help='Meet alle soortkaarten op de mobiele maten en thema’s')
    parser.add_argument('--width', type=int, choices=[size[0] for size in LAYOUT_SIZES])
    parser.add_argument('--theme', choices=LAYOUT_THEMES)
    args = parser.parse_args()
    with Server(('127.0.0.1',0),Quiet) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        origin = f'http://127.0.0.1:{server.server_port}/'
        with pw.chromium.launch(args=WEBGL_ARGS) as browser:
            if args.layout:
                sizes = tuple(size for size in LAYOUT_SIZES if not args.width or args.width == size[0])
                layout_catalogue(browser, origin, sizes, (args.theme,) if args.theme else LAYOUT_THEMES)
            else:
                catalog(browser,origin)
                manual_pairs(browser,origin)
                gaai_and_empty_media(browser,origin)
                models_for_other_birds(browser,origin)
                fast_switches(browser,origin)
