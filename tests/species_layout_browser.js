async ({ action, birds = [] }) => {
    if (action === 'inventory') {
        const [catalogue, guide, annual, temporal, media, heroSets] = await Promise.all([
            import('/src/data/species.js'), import('/src/features/species/detailSections.js'),
            import('/src/data/speciesDistribution.js'), import('/src/data/speciesMonthMaps.js'),
            import('/src/features/species/guideMedia.js'), import('/src/features/species/guideHeroSets.js'),
        ]);
        return catalogue.SPECIES.map(bird => ({
            id: bird.id,
            name: bird.nameNL,
            photos: guide.guideOverviewPhotos(bird).length +
                heroSets.releasedGuidePhotos(bird.id, media.GUIDE_ILLUSTRATIONS).length,
            layers: [
                ...(temporal.MONTH_MAPS[bird.id]?.some(Boolean) ? ['records'] : []),
                ...(annual.DISTRIBUTION[bird.id] ? ['annual'] : []),
                ...(temporal.BREEDING_MAPS[bird.id]?.length ? ['breed'] : []),
                ...(Object.values(temporal.WINTER_MAPS[bird.id] ?? {}).some(cells => cells?.length) ? ['winter'] : []),
            ],
            winterMonths: Object.keys(temporal.WINTER_MAPS[bird.id] ?? {}).map(Number),
        }));
    }

    const tabs = ['herkenning', 'status', 'waar', 'mijn'];
    const overlaySelector = '.guide-detail.open[data-species-id]';
    const bounds = node => node.getBoundingClientRect();
    const closeEnough = (a, b) => Math.abs(a - b) <= 1;
    const rounded = number => Math.round(number * 10) / 10;
    const safeArea = document.createElement('span');
    safeArea.style.cssText = 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top,0px)';
    document.body.append(safeArea);
    const expectedTop = Math.max(6, parseFloat(getComputedStyle(safeArea).paddingTop));
    safeArea.remove();
    const nextTask = () => new Promise(resolve => setTimeout(resolve, 0));

    async function settle(panel) {
        await nextTask();
        const animations = [...panel.getAnimations(), ...panel.parentElement.getAnimations()];
        await Promise.allSettled(animations.map(animation => animation.finished));
    }

    async function afterDisclosure(element) {
        await new Promise(resolve => {
            const layout = new ResizeObserver(() => {
                layout.disconnect();
                requestAnimationFrame(resolve);
            });
            layout.observe(element);
        });
        // The layout can still change while the disclosure gains its bottom padding.
        const transitions = element.getAnimations().filter(animation => animation.transitionProperty === 'padding-bottom');
        await Promise.allSettled(transitions.map(animation => animation.finished));
    }

    function measure(panel) {
        const sheet = bounds(panel);
        const header = bounds(panel.querySelector('.guide-detail-header'));
        const tabBar = bounds(panel.querySelector('.sd-tabs'));
        const nav = bounds(document.querySelector('#app-nav'));
        const x = sheet.left + sheet.width / 3;
        const points = [expectedTop + 2, header.bottom + 2, nav.top - 2];
        const opaque = getComputedStyle(panel).backgroundColor.startsWith('rgb(') &&
            Number(getComputedStyle(panel.parentElement).opacity) === 1;
        const covered = document.querySelector('#screen-species').inert && opaque &&
            points.every(y => panel.contains(document.elementFromPoint(x, y)));
        return {
            sheetTop: rounded(sheet.top), headerTop: rounded(header.top), tabsTop: rounded(tabBar.top),
            tabsBottom: rounded(tabBar.bottom), headerBottom: rounded(header.bottom),
            bottom: rounded(sheet.bottom), navTop: rounded(nav.top), scroll: rounded(panel.scrollTop),
            covered,
        };
    }

    function frameErrors(frame, label) {
        const errors = [];
        if (!closeEnough(frame.sheetTop, expectedTop) || !closeEnough(frame.headerTop, expectedTop)) errors.push(label + ': kop buiten veilige bovenrand');
        if (frame.tabsTop < frame.headerTop || frame.tabsBottom > frame.headerBottom + 1) errors.push(label + ': tabs buiten kop');
        if (!closeEnough(frame.bottom, frame.navTop)) errors.push(label + ': onderrand sluit niet aan op de navigatie');
        if (!frame.covered) errors.push(label + ': achtergrondlijst zichtbaar of bereikbaar');
        return errors;
    }

    function checkTab(panel, key, bird) {
        const tab = panel.querySelector(`[data-sd-tab="${key}"]`);
        tab?.click();
        const errors = [];
        if (tab?.getAttribute('aria-selected') !== 'true' || panel.querySelectorAll('.sd-panel:not([hidden])').length !== 1 ||
            panel.querySelector(`#sdPanel-${key}`)?.hidden !== false) errors.push('tab ontbreekt of opent verkeerd');
        panel.scrollTop = 0;
        const initial = measure(panel);
        errors.push(...frameErrors(initial, 'bovenaan'));
        if (key !== 'herkenning') {
            const heading = panel.querySelector(`#sdPanel-${key} .guide-compact-head h3`);
            const head = heading?.closest('.guide-compact-head');
            if (!head || heading.textContent !== bird.name || !head.querySelector('p[lang="la"]')?.textContent) {
                errors.push('gedeelde compacte soortkop ontbreekt');
            } else {
                const title = bounds(heading);
                initial.compact = { top: rounded(bounds(head).top), titleTop: rounded(title.top), titleLeft: rounded(title.left) };
                if (initial.compact.top < initial.headerBottom - 1 || initial.compact.top > initial.headerBottom + 18) {
                    errors.push('compacte soortkop sluit niet aan op de tabs');
                }
            }
        }
        if (key === 'herkenning') {
            const missing = panel.querySelector('.guide-hero-missing');
            const upload = panel.querySelector('.sd-guide-action,.sd-guide-cover-choices');
            if (bird.photos ? missing || !panel.querySelector('.sd-guide-stock img') :
                !missing?.getClientRects().length || missing.textContent.trim() !== 'Gidsfoto ontbreekt') errors.push('gidsfototoestand wijkt af');
            if (upload || panel.querySelector('.sd-guide-stock img[src^="blob:"]')) errors.push('persoonlijk beeld of uploadactie in de gids');
        }
        if (key === 'mijn' && (!panel.querySelector('#speciesDetailPhotos')?.getClientRects().length ||
            !panel.querySelector('#sdAllSightings')?.getClientRects().length)) {
            errors.push('persoonlijke media of waarnemingen niet bereikbaar');
        }
        if (key === 'waar' && initial.compact) {
            const map = panel.querySelector('.guide-month-map');
            if (!map?.getClientRects().length || !closeEnough(initial.compact.titleLeft, bounds(map).left)) {
                errors.push('kaarttitel sluit niet aan op het kaartkader');
            }
        }
        if (key === 'waar' && !bird.layers.length) {
            const notice = panel.querySelector('.guide-map-unavailable');
            if (!notice || notice.textContent.trim() !== 'Kaartgegevens zijn nog niet beschikbaar.' || !notice.querySelector('svg') ||
                bounds(notice).height > 64 || bounds(notice).top < initial.headerBottom - 1 ||
                panel.querySelector('.guide-month-svg') ||
                !panel.querySelector('.guide-month-controls')?.hidden ||
                !panel.querySelector('.guide-month-source')?.hidden ||
                panel.querySelectorAll('[data-month-layer]').length !== 3) errors.push('kaartloze toestand ontbreekt of is niet compact');
        }
        panel.scrollTop = panel.scrollHeight;
        const scrolled = measure(panel);
        errors.push(...frameErrors(scrolled, 'na scrollen'));
        if (!closeEnough(initial.tabsTop, scrolled.tabsTop)) errors.push('tabs verschuiven bij scrollen');
        panel.scrollTop = 0;
        return { state: key, initial, scrolled, errors };
    }

    function mapState(panel) {
        return {
            layer: panel.querySelector('.guide-map-card')?.dataset.activeMapLayer ?? null,
            month: panel.querySelector('#guideMonthInput')?.value ?? null,
            viewBox: panel.querySelector('.guide-month-svg')?.getAttribute('viewBox') ?? null,
        };
    }

    function chooseMapState(panel, bird) {
        if (!bird.layers.length) return mapState(panel);
        const select = key => panel.querySelector(`[data-month-layer="${key}"]`)?.click();
        const alternative = bird.layers.at(-1);
        const temporal = bird.layers.find(key => key === 'records' || key === 'winter');
        if (temporal) {
            select(temporal);
            const input = panel.querySelector('#guideMonthInput');
            const months = alternative === 'winter' ? bird.winterMonths : Array.from({ length: 12 }, (_, i) => i + 1);
            input.value = months.find(month => month !== Number(input.value)) ?? months[0];
            input.dispatchEvent(new Event('input', { bubbles: true }));
        }
        select(alternative);
        const unzoomed = mapState(panel).viewBox;
        panel.querySelector('[data-map-zoom="in"]')?.click();
        const result = mapState(panel);
        if (result.layer !== alternative || !result.viewBox || result.viewBox === unzoomed) throw new Error('kaartlaag of zoom niet beschikbaar');
        return result;
    }

    async function checkPhotography(panel, bird) {
        const errors = [];
        panel.querySelector('[data-sd-tab="waar"]').click();
        const expectedMap = chooseMapState(panel, bird);
        const habitat = panel.querySelector('.guide-habitat');
        habitat.querySelector('summary').click();
        await afterDisclosure(habitat);
        panel.querySelector('[data-sd-tab="herkenning"]').click();
        const trigger = panel.querySelector('#sdPanel-herkenning [data-photography-entry]');
        trigger.scrollIntoView({ block: 'center', behavior: 'instant' });
        const before = measure(panel);
        const offset = rounded(bounds(trigger).top - bounds(panel).top);
        trigger.click();
        const back = document.querySelector('#screen-photography .photography__back');
        if (!back || document.querySelector(overlaySelector)) throw new Error('Foto-instellingen opent niet');
        await new Promise((resolve, reject) => {
            const timeout = setTimeout(() => reject(new Error('geen terugkeer uit Foto-instellingen')), 3000);
            window.addEventListener('popstate', () => { clearTimeout(timeout); resolve(); }, { once: true });
            back.click();
        });
        await nextTask();
        const overlay = document.querySelector(overlaySelector);
        const restored = overlay?.querySelector('.signature-species-detail-sheet');
        if (!restored || overlay.dataset.speciesId !== bird.id) throw new Error('andere soort na terugkeer');
        await settle(restored);
        await afterDisclosure(restored.querySelector('#guideRecognition'));
        const returned = measure(restored);
        const entry = restored.querySelector('[data-photography-entry]');
        const actualOffset = rounded(bounds(entry).top - bounds(restored).top);
        const actualMap = mapState(restored);
        errors.push(...frameErrors(returned, 'na terugkeer'));
        if (restored.querySelector('[data-sd-tab="herkenning"]').getAttribute('aria-selected') !== 'true' ||
            document.activeElement !== entry || !restored.querySelector('.guide-habitat').open) errors.push('tab, focus of Leefgebied niet hersteld');
        if (Math.abs(offset - actualOffset) > 2 || Math.abs(before.scroll - returned.scroll) > 2) errors.push('scrollpositie niet hersteld');
        if (JSON.stringify(actualMap) !== JSON.stringify(expectedMap)) errors.push('kaartlaag, maand of zoom niet hersteld');
        return { state: 'fotografie-terug', initial: before, scrolled: returned, offset, actualOffset, expectedMap, actualMap, errors };
    }

    const results = [];
    for (const bird of birds) {
        const states = [];
        try {
            if (action === 'list') {
                const search = document.querySelector('#speciesSearch');
                search.value = bird.name;
                search.dispatchEvent(new Event('input', { bubbles: true }));
                document.querySelector(`#speciesList [data-id="${CSS.escape(bird.id)}"] .species-row__name`)?.click();
            }
            await nextTask();
            const overlay = document.querySelector(overlaySelector);
            const panel = overlay?.querySelector('.signature-species-detail-sheet');
            if (!panel || overlay.dataset.speciesId !== bird.id || panel.getAttribute('aria-label') !== bird.name) throw new Error('verkeerde soort of gedeeld sjabloon ontbreekt');
            if (action === 'link' && !overlay.hasAttribute('data-route-detail')) throw new Error('soortlink niet bijgehouden als directe route');
            await settle(panel);
            for (const key of tabs) states.push(checkTab(panel, key, bird));
            const compactReference = states.find(state => state.state === 'status')?.initial.compact;
            if (compactReference) {
                for (const state of states.filter(row => row.state === 'waar' || row.state === 'mijn')) {
                    const actual = state.initial.compact;
                    const keys = state.state === 'waar' ? ['top'] : Object.keys(compactReference);
                    if (actual && keys.some(key => !closeEnough(actual[key], compactReference[key]))) {
                        state.errors.push('compacte soortkop verschuift tussen de tabs');
                    }
                }
            }
            states.push(await checkPhotography(panel, bird));
        } catch (error) {
            for (const state of [...tabs, 'fotografie-terug'].filter(state => !states.some(row => row.state === state))) {
                states.push({ state, errors: [error.message] });
            }
        } finally {
            document.querySelector(`${overlaySelector} .signature-species-detail-close`)?.click();
        }
        results.push({ ...bird, states });
    }
    return results;
}
