"""Verify the shared Aviandra species route and all four tabs for the full catalogue."""
import json
import os
import threading
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from test_egret_models import WEBGL_ARGS
from test_guide_3d_comparison import boot, camera, choose, open_models, open_pair, same
from test_species_approved_designs import Quiet, Server, assert_accessibility, close_species, open_bird


CATALOGUE_CHECK = """async ({start, amount}) => {
    const root = new URL(document.baseURI);
    const { navigate } = await import(new URL('src/app.js', root));
    const { SPECIES } = await import(new URL('src/data/species.js', root));
    const { guideOverviewPhotos, overviewComparisons } = await import(new URL('src/features/species/detailSections.js', root));
    const { GUIDE_AUDIO } = await import(new URL('src/features/species/guideMedia.js', root));
    const { comparisonModel } = await import(new URL('src/features/species/model3dEntry.js', root));
    const { FEATURE_PHOTOS } = await import(new URL('src/features/species/guidePhotoFeatures.js', root));
    const { MONTH_MAPS, BREEDING_MAPS, WINTER_MAPS } = await import(new URL('src/data/speciesMonthMaps.js', root));
    const { DISTRIBUTION } = await import(new URL('src/data/speciesDistribution.js', root));
    const expectedTabs = ['Herkenning', 'Leefwijze', 'Waar', 'Mijn waarnemingen'];
    const results = [];
    for (const bird of SPECIES.slice(start, start + amount)) {
        const photos = guideOverviewPhotos(bird);
        const recommendation = overviewComparisons(bird.id)[0];
        const model = comparisonModel(bird.id);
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
        require(Boolean(detail.querySelector('[data-open-species-model]')) === Boolean(model), 'losse 3D wijkt af van modelregister');
        const tabs = [...detail.querySelectorAll('.sd-tabs [role=tab]')];
        require(tabs.map(tab => tab.textContent.trim()).join('|') === expectedTabs.join('|'), 'onjuiste tabvolgorde');
        for (const tab of tabs) {
            tab.click();
            const panel = detail.querySelector('#' + tab.getAttribute('aria-controls'));
            require(tab.getAttribute('aria-selected') === 'true' && panel && !panel.hidden &&
                detail.querySelectorAll('.sd-panel:not([hidden])').length === 1, 'tab opent niet ' + tab.textContent);
        }
        require(detail.querySelector('#sdPanel-waar [data-photography-entry]')?.textContent.trim() === 'Foto-instellingen',
            'foto-ingang ontbreekt');
        const map = detail.querySelector('[data-guide-month-map]');
        const layers = [...map.querySelectorAll('[data-month-layer]')].map(button => button.dataset.monthLayer);
        const expectedLayers = [
            ...(MONTH_MAPS[bird.id]?.some(Boolean) ? ['records'] : []),
            ...(BREEDING_MAPS[bird.id]?.length ? ['breed'] : []),
            ...(Object.values(WINTER_MAPS[bird.id] ?? {}).some(cells => cells?.length) ? ['winter'] : []),
        ];
        if (expectedLayers.length && !expectedLayers.includes('records') && DISTRIBUTION[bird.id]) expectedLayers.unshift('annual');
        require(layers.join('|') === expectedLayers.join('|'), 'onjuiste kaartlagen');
        require(Boolean(map.querySelector('.guide-month-annual svg')) === Boolean(DISTRIBUTION[bird.id]), 'onjuiste jaarrondkaart');
        require(Boolean(map.querySelector('#guideMonthInput')) === expectedLayers.some(layer => ['records','winter'].includes(layer)),
            'maandkiezer zonder kaartlaag');
        tabs[0].click();
        const compare = detail.querySelector('.guide-compare-entry');
        require(compare && !compare.disabled && compare.getClientRects().length, 'Vergelijk is niet bereikbaar');
        require(compare.dataset.openComparison === (recommendation?.bird.id || ''), 'verkeerde voorgestelde soort');
        require(detail.querySelector('.guide-photo-note').compareDocumentPosition(compare) & 4, 'Vergelijk staat boven de foto-uitleg');
        require(compare.compareDocumentPosition(detail.querySelector('.guide-detail-media-bar')) & 4, 'Vergelijk staat onder audio en 3D');
        compare.click();
        if (recommendation) {
            const paired = document.querySelector('.guide-compare-screen.open');
            require(paired?.querySelector('[data-compare-mode="photos"]').getAttribute('aria-pressed') === 'true',
                'Vergelijk opent niet op Foto’s');
            const names = [...paired.querySelectorAll('.guide-compare-cards h3')].map(name => name.textContent);
            require(names[0] === bird.nameNL && names[1] === recommendation.bird.nameNL, 'verkeerde soorten in vergelijking');
        } else {
            const picker = document.querySelector('#speciesPickerOverlay.open');
            require(picker?.querySelectorAll('[data-id]').length === SPECIES.length - 1, 'catalogus ontbreekt in soortkiezer');
            require(!picker.querySelector('[data-id="' + bird.id + '"]'), 'eerste soort staat in soortkiezer');
        }
        results.push({
            id:bird.id, soort:bird.nameNL, tabs:4, gidsfotos:photos.length,
            opnamekeuzes:GUIDE_AUDIO[bird.id]?.length || 0,
            modelhouding:model?.pose || null,
            fotopunten:Boolean(FEATURE_PHOTOS[bird.id]),
            kaartlagen:layers, jaarrondkaart:Boolean(DISTRIBUTION[bird.id]),
            suggestie:recommendation?.bird.id || null,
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
            'soorten':len(species), 'tabs':sum(row['tabs'] for row in species),
            'voorgestelde_paren':sum(bool(row['suggestie']) for row in species),
            'vrije_soortkeuze':sum(not row['suggestie'] for row in species),
            'fotogids':sum(bool(row['gidsfotos']) for row in species),
            'audio':sum(bool(row['opnamekeuzes']) for row in species),
            'modellen':sum(bool(row['modelhouding']) for row in species),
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
            blank = open_bird(page,'sp001','Stadsduif')
            expect(blank.locator('.guide-hero-missing')).to_be_visible()
            compare = select_other(page,blank.get_by_role('button',name='Vergelijk met…',exact=True),'Ekster','sp021')
            expect(compare.locator('article h3')).to_have_text(['Stadsduif','Ekster'])
            expect(compare.locator('article').first.locator('.guide-compare-missing')).to_be_visible()
            expect(compare.get_by_role('button',name='Vergroot Ekster',exact=True)).to_be_visible()
        print(f'VRIJE SOORTKEUZE PASS {viewport["width"]} {theme} · annuleren, portret, ontbrekende foto, modus en terug',flush=True)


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
    with Server(('127.0.0.1',0),Quiet) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        origin = f'http://127.0.0.1:{server.server_port}/'
        with pw.chromium.launch(args=WEBGL_ARGS) as browser:
            catalog(browser,origin)
            manual_pairs(browser,origin)
            models_for_other_birds(browser,origin)
            fast_switches(browser,origin)
