/** Soortengids, persoonlijke collectie en gedeelde soortdetailroute. */
import { SPECIES, CATEGORY_LABELS, REGIONS, searchSpecies, activeCategories, CATEGORY_BADGES } from '../../data/species.js';
import { blueTitTrialPhotos } from './blueTitPhotoTrial.js';
import { tabBar, guideHeroPhoto, guideHeroPhotos, guideOverviewPhotos, guidePhotoRole, overviewComparisons, dimensionTiles, recognitionPanel, voicePanel, voiceText, statusPanel, wherePanel, wherePlaces, minePanel, sightingStats } from './detailSections.js';
import { SEASONS, SEASON_ORDER, toggleSeason, seasonPeriod, presentIn, periodMonthsText, isYearRound, monthSet, MONTH_NAMES } from '../../data/seasons.js';
import { getPhotosBySpecies, getPhoto, changePhotos, isSightingAudio, isPersonalGuidePhoto } from '../../data/db.js';
import { withDataLock } from '../../data/dataLock.js';
import { getSightings, getSightingsSnapshot }                 from '../../data/sightings.js';
import { loadPlaces }                   from '../../data/places.js';
import { getPhotoUrl, revokePhotoUrl }  from '../../utils/photoUrl.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { appIcon } from '../../utils/icons.js';
import { getCollectionIds, toggleCollectionItem } from '../../storage/collections.js';
import { resolveLocation } from '../../services/location.js';
import { loadFieldWeather } from '../../services/fieldWeather.js';
import { mountPhotoSettings } from '../photography/settings.js';
import { hasSpeciesModel, speciesModelButton, mountSpeciesModel } from './model3dEntry.js';

import { GUIDE_PHOTOS } from './guidePhotos.js';
import { getPreferredGuideCover, mountPersonalGuide, personalGuideSlot } from './personalGuide.js';
import { closePhotoInfo, photoInfoMarkup } from '../../utils/photoInfo.js';
import { collectionStats, guideViews, markViewed, nl, preferredView, recentlyViewed, saveGuideView, silhouettes, speciesById } from './guideViews.js';
import { mountGuideAudio } from './guideAudio.js';
import { openPhotoViewer } from '../../utils/photoViewer.js';

import { BREEDING_BEHAVIORS, methodLabel, observationMethodKey, sourceLabel, speciesTally } from '../sightings/evidence.js';
import { validDay } from '../insights/analytics.js';
function guideSightings() { return getSightingsSnapshot().filter(s=>s && typeof s === 'object' && typeof s.speciesId === 'string'); }
// UX-03R: 'Waargenomen' en de teller volgen de centrale telregel; een soort met alleen suggesties zonder
// eigen controle, 'controle onbekend' of 'mogelijk' heet 'Geregistreerd, telt niet mee'.
function getObservedIds() {
  const t = speciesTally(guideSightings());
  const ids = t.counting;
  ids.registeredOnly = t.registeredOnly;
  return ids;
}

const ALL = 'alle';
let _currentCategory = ALL;
let _seasons = [];
let _hideYearRound = false;  // optie bij seizoensfilter: (bijna) jaarrondvogels verbergen            // max. twee aangrenzende seizoenen (zie data/seasons.js)
const FILTER_CATEGORIES = [[ALL, 'Alle'], ...activeCategories().map(key => [key, CATEGORY_LABELS[key]])];
let _searchQuery     = '';
let _currentRegions  = [];
let _onlyFavorites = false;
let _speciesCtx = null;

function resetGuideFilters() {
  _searchQuery = '';
  _currentCategory = ALL;
  _currentRegions = [];
  _seasons = [];
  _hideYearRound = false;
  _onlyFavorites = false;
}

function filterLabel(id) {
  if (id === 'speciesFilters') return CATEGORY_LABELS[_currentCategory] || 'Alle vogels';
  if (id === 'gebiedFilters') {
    if (_currentRegions.length > 1) return `${_currentRegions.length} gebieden`;
    return REGIONS[_currentRegions[0]]?.label || 'Alle gebieden';
  }
  return seasonPeriod(_seasons)?.label || 'Alle seizoenen';
}

function filterIsActive(id) {
  if (id === 'speciesFilters') return _currentCategory !== ALL;
  if (id === 'gebiedFilters') return _currentRegions.length > 0;
  return _seasons.length > 0;
}

function refreshFilterSummary(menu) {
  const id = menu.querySelector('.species-filters').id;
  menu.querySelector('summary strong').textContent = filterLabel(id);
  menu.classList.toggle('has-selection', filterIsActive(id));
}

const filterIcons = { speciesFilters: 'bird', gebiedFilters: 'pin', seizoenFilters: 'calendar' };
const regionIcons = {
  stedelijk: 'city', agrarisch: 'field', bos: 'tree', heide: 'heath', duinen: 'dune',
  struweel: 'bush', kust: 'coast', wadden: 'mudflat', water: 'marsh',
};
const seasonIcons = { winter: 'snow', lente: 'sprout', zomer: 'sun', herfst: 'leaf' };

function filterMenu(id, label, options, variant = '') {
  return `
    <details data-filter-kind="${({speciesFilters:'status', gebiedFilters:'region', seizoenFilters:'season'})[id]}" class="species-filter${filterIsActive(id) ? ' has-selection' : ''}">
      <summary id="${id}Toggle" class="species-filter__toggle">
        <span class="species-filter__label">${appIcon(filterIcons[id])}${label}</span>
        <strong>${escHtml(filterLabel(id))}</strong>
      </summary>
      <div class="species-filters ${variant}" id="${id}" role="group" aria-label="${label}">
        ${options}
      </div>
    </details>`;
}

// ── Zeldzaamheid mapping (id-prefix → rarity) ─────────────────
// Zonder dedicated veld in data: categoriseer op basis van species-id ranges
// Dit is een tijdelijke heuristiek totdat rarity aan species.js wordt toegevoegd
const RARITY_MAP = {
  algemeen:      { cls: 'rarity--algemeen',     label: 'Algemeen'     },
  'vrij-algemeen':{ cls: 'rarity--vrij-algemeen',label: 'Vrij algemeen'},
  zeldzaam:      { cls: 'rarity--zeldzaam',     label: 'Zeldzaam'     },
  schaars:       { cls: 'rarity--schaars',      label: 'Schaars'      },
  toevallig:     { cls: 'rarity--toevallig',    label: 'Toevallig'    },
};

// Standvogels zijn doorgaans algemeen; trek/winter schaarsder; dwaalgasten toevallig
function getRarity(species) {
  // Migratory category is not scientific evidence of rarity.
  // When there is no explicit rarity field, show the real category instead.
  return species.rarity && RARITY_MAP[species.rarity] ? species.rarity : null;
}

function speciesMedia(sightings) {
  const records = new Set(sightings.map(record => record.id));
  const links = new Set(sightings.flatMap(record => [...(record.photoIds || []), ...(record.audioIds || [])]));
  return { records, links };
}

async function personalMedia(speciesId, sightings) {
  const { records, links } = speciesMedia(sightings);
  const indexed = await getPhotosBySpecies(speciesId);
  const media = new Map(indexed.filter(item => records.has(item.sightingId) || links.has(item.id)
    || item.speciesId === speciesId && (item.personalSpecies === true || isPersonalGuidePhoto(item)))
    .map(item => [item.id, item]));
  await Promise.all([...links].filter(id => !media.has(id)).map(async id => {
    const item = await getPhoto(id);
    if (item) media.set(id, item);
  }));
  return [...media.values()];
}

const photoBlob = item => item.blob instanceof Blob && (item.blob.type || item.type || '').startsWith('image/');
const guideImage = bird => guideHeroPhoto(bird.id);
const guideThumbnail = id => GUIDE_PHOTOS[id] || guideHeroPhoto(id);
const imageSource = photo => assetUrl(photo.thumb || photo.thumbnail || photo.image);

async function loadSpeciesThumb(speciesId) {
  const preferred = await getPreferredGuideCover(speciesId).catch(() => null);
  if (preferred) return getPhotoUrl(preferred);
  const guide = guideThumbnail(speciesId);
  if (guide) return guide.thumb || guide.thumbnail || guide.image;
  const sightings = guideSightings().filter(record => record.speciesId === speciesId);
  if (!sightings.length) return null;
  const media = await personalMedia(speciesId, sightings).catch(() => []);
  const photo = media.find(photoBlob);
  return photo ? getPhotoUrl(photo) : null;
}
/** Bind listeners before src to avoid the load-event race. */
function mountSpeciesThumb(container, url, ctx) {
  if (!url) return;
  if (!container?.isConnected || ctx?.destroyed) { revokePhotoUrl(url); return; }
  const img = document.createElement('img');
  img.alt = '';
  img.loading = 'lazy';
  const guide = url.startsWith('/assets/');
  container.classList.toggle('species-guide-thumb', guide);
  img.classList.toggle('species-guide-photo', guide);
  ctx?.urls?.add(url);
  const release = () => { revokePhotoUrl(url); ctx?.urls?.delete(url); };
  img.addEventListener('load',release,{once:true});
  img.addEventListener('error',()=>{ release(); img.remove(); container.textContent='Foto niet beschikbaar'; },{once:true});
  img.src = assetUrl(url);
  img.decoding = 'async';
  container.replaceChildren(img);
}

// ── Render entrypoint ──────────────────────────────────────────
export function renderSpecies(el, { speciesId, listYear, listMonth, listAll, linkedDetail, detailTab, guideQuery, guideState, rememberTarget, onSearchSelect } = {}) {
  if (_speciesCtx?.cleanup) _speciesCtx.cleanup();
  _searchQuery = guideQuery ?? '';
  const ctx = { destroyed:false, urls:new Set(), detailCleanup:null, listGeneration:0, cleanup:null, filterEvents:new AbortController(), rememberTarget, onSearchSelect };
  _speciesCtx = ctx;
  const state = guideState || {};
  _currentCategory = FILTER_CATEGORIES.some(([key]) => key === state.category) ? state.category : ALL;
  _currentRegions = Array.isArray(state.regions) ? state.regions.filter(key => REGIONS[key]) : [];
  _seasons = Array.isArray(state.seasons) ? state.seasons.filter(key => SEASONS[key]) : [];
  _onlyFavorites = Boolean(state.favorites);
  _hideYearRound = Boolean(state.hideYearRound);
  Object.assign(ctx, {
    family: typeof state.family === 'string' && GUIDE_FAMILIES.includes(state.family) ? state.family : '',
    view: guideViews.includes(state.view) ? state.view : preferredView(), group: state.group || '',
    groupQuery: state.groupQuery || '', groupCompact: Boolean(state.groupCompact),
    shape: state.shape || '', pageLimit: state.pageLimit === -1 ? Infinity : state.pageLimit || LIST_PAGE,
    collection: state.collection || '', filterMode: '', media: new Map(),
  });
  const seenIds = getObservedIds();

  const scopedYear=Number.isInteger(listYear)&&listYear>=1900&&listYear<=2100;
  const month=Number.isInteger(listMonth)&&listMonth>=1&&listMonth<=12?listMonth:null;
  if (scopedYear) {
    ctx.yearList=speciesTally(guideSightings().filter(s=>{
      const day=validDay(s.date);
      return day?.slice(0,4)===String(listYear)&&(!month||Number(day.slice(5,7))<=month);
    })).counting;
    ctx.yearLabel=month
      ? `Jaarlijst t/m ${new Intl.DateTimeFormat('nl-NL',{month:'long'}).format(new Date(listYear,month-1,1))} ${listYear}`
      : `Jaarlijst ${listYear}`;
  } else if (listAll) {
    ctx.yearList=speciesTally(guideSightings()).counting;
    ctx.yearLabel='Mijn soortenlijst';
  }
  const favoriteCount = getCollectionIds('species').size;
  el.innerHTML = `
    <div class="guide-page">
      <header class="guide-masthead">
        <div class="guide-brand"><img src="${assetUrl('icons/aviandra-emblem.svg')}" alt="" width="34" height="34"><span class="aviandra-wordmark">Aviandra</span></div>
        <div class="guide-masthead-row">
          <h1 tabindex="-1">${ctx.collection ? 'Mijn collectie' : 'Soortengids'}</h1>
          <button type="button" class="guide-button guide-collection-entry" id="speciesCollection" aria-pressed="${Boolean(ctx.collection)}">${appIcon(ctx.collection ? 'book' : 'media')}<span>${ctx.collection ? 'Soortengids' : 'Mijn collectie'}</span></button>
        </div>
        <p id="speciesSub">Vogels van Nederland</p>
      </header>
      <div class="species-toolbar">
        ${ctx.yearList ? `<div class="phase3-route-scope" id="speciesYearScope" aria-label="Soortenlijstfilter">
          <strong>${ctx.yearLabel}</strong><button type="button" id="speciesClearYear">Wis lijstbereik</button></div>` : ''}
        <div class="species-search-row">
          <form class="species-search-wrap" role="search">
            ${appIcon('search', 'species-search-icon')}
            <input id="speciesSearch" class="species-search" type="search" enterkeyhint="search"
              placeholder="Zoek op soort, familie of Latijnse naam" aria-label="Zoek soort, familie of gebied" autocomplete="off"
              value="${escHtml(_searchQuery)}">
          </form>
          <button id="speciesFilterPanelToggle" class="species-filter-button" type="button" aria-label="Alle filters" aria-expanded="false" aria-controls="speciesFilterPanel">
            ${appIcon('filter')} <span>Filters</span> <small id="speciesFilterCount" hidden></small>
          </button>
        </div>
        <div class="guide-quick" aria-label="Snelfilters">
          <button class="guide-button" type="button" id="guideAll">${appIcon('grid')}<span>Alle soorten</span></button>
          ${[['group','bird','Groep'],['status','shield','Status'],['region','pin','Regio']].map(([key,icon,label]) =>
            `<button class="guide-button" type="button" data-quick-filter="${key}" aria-controls="speciesFilterPanel" aria-expanded="false">${appIcon(icon)}<span>${label}</span>${appIcon('chevronDown')}</button>`).join('')}
        </div>
        <div class="species-filter-menus" id="speciesFilterPanel" hidden>
          <div class="guide-filter-head"><strong id="guideFilterTitle">Filters</strong><button type="button" class="guide-button" id="guideFilterClose">Gereed</button></div>
          <div class="guide-group-filter" data-filter-kind="group">
            <label for="guideGroupFilter">Groep</label>
            <select id="guideGroupFilter"><option value="">Alle groepen</option>${GUIDE_FAMILIES.map(group => `<option value="${escHtml(group)}">${escHtml(group)}</option>`).join('')}</select>
          </div>
          ${filterMenu('speciesFilters', 'Status', FILTER_CATEGORIES.map(([key, lbl]) => `
            <button type="button" class="filter-chip" data-cat="${key}">${lbl}</button>`).join(''))}
          ${filterMenu('gebiedFilters', 'Regio', Object.entries(REGIONS).map(([key, region]) =>
            `<button type="button" class="filter-chip filter-chip--gebied" data-region="${key}">${appIcon(regionIcons[key])}<span>${region.label}</span></button>`).join('') +
            '<button type="button" class="filter-chip" id="speciesClearRegions">Wis gebieden</button>', 'species-filters--gebied')}
          ${filterMenu('seizoenFilters', 'Seizoen', SEASON_ORDER.map(key =>
            `<button type="button" class="filter-chip filter-chip--seizoen" data-season="${key}">${appIcon(seasonIcons[key])}<span>${SEASONS[key].label}</span></button>`).join('') +
            '<button type="button" class="filter-chip filter-chip--seizoen" id="seasonHideYearRound">Zonder jaarrondvogels</button>', 'species-filters--seizoen')}
          <button id="speciesOnlyFavorites" class="guide-button" type="button" data-filter-kind="favorites" aria-label="Alleen mijn favorieten">
            ${appIcon('star')} Favorieten <span id="speciesFavoriteCount">${favoriteCount}</span>
          </button>
        </div>
        <div class="guide-active-filters" id="guideActiveFilters" aria-label="Actieve filters" hidden></div>
        <p class="species-season-hint" id="seasonHint" aria-live="polite" hidden></p>
      </div>
      <div id="guideViewTabs" class="guide-view-tabs" role="group" aria-label="Gidsweergave">
        ${guideViews.map((view,i) => `<button type="button" class="guide-button" data-guide-view="${view}">${appIcon(['count','grid','bird','year'][i])}<span>${view}</span></button>`).join('')}
      </div>
      <div id="guideCollectionTabs" class="guide-view-tabs" role="group" aria-label="Collectieweergave" hidden>
        <button type="button" class="guide-button" data-collection="mine">${appIcon('checklist')} Mijn soorten</button>
        <button type="button" class="guide-button" data-collection="discover">${appIcon('compass')} Nog ontdekken</button>
      </div>
      <div id="guideCollectionCounts" class="guide-tallies" hidden></div>
      <div class="guide-results-head"><p id="guideResultCount" role="status"></p><div id="guideAlphabet"></div></div>
      <section id="guideSecondary"></section>
      <div id="speciesList" class="species-list"></div>
      <p class="species-save-status" id="speciesFavoriteStatus" role="status" hidden></p>
      <div class="guide-other-routes">
        <button id="speciesOpenSightings" class="guide-button" type="button" aria-label="Mijn waarnemingen">${appIcon('observations')} Waarnemingen</button>
        <button id="speciesOpenMedia" class="guide-button" type="button" aria-label="Mijn fotocollectie">${appIcon('media')} Foto’s</button>
      </div>
    </div>`;
  renderList(el, seenIds, ctx);
  bindEvents(el, ctx);
  el.querySelector('#speciesClearYear')?.addEventListener('click', () => {
    ctx.yearList=null;
    ctx.yearLabel=null;
    el.querySelector('#speciesYearScope').remove();
    rememberTarget?.({listYear:null,listMonth:null,listAll:false});
    renderList(el,seenIds,ctx);
    el.querySelector('#speciesSearch').focus({preventScroll:true});
  });
  // K5: vanaf de kaart direct een soort openen
  let open = speciesId;
  try {
    open ||= sessionStorage.getItem('birdspot-open-species');
    sessionStorage.removeItem('birdspot-open-species');
  } catch (_) {}
  if (open) openDetail(open, el, document.activeElement, linkedDetail===true, detailTab);

  ctx.cleanup = () => {
    if (ctx.destroyed) return;
    ctx.destroyed = true;
    ctx.filterEvents.abort();
    ctx.detailCleanup?.(false);
    ctx.urls.forEach(revokePhotoUrl);
    ctx.urls.clear();
    if (_speciesCtx === ctx) {
      resetGuideFilters();
      _speciesCtx = null;
    }
  };
  return ctx.cleanup;
}

const LIST_PAGE = 60;
const GUIDE_FAMILIES = [...new Set(SPECIES.map(bird => bird.family))].sort(nl.compare);

function guideScope(ctx) {
  const favorites = getCollectionIds('species');
  const period = seasonPeriod(_seasons);
  return searchSpecies(_searchQuery, _currentCategory === ALL ? null : _currentCategory, _currentRegions)
    .filter(bird => (!ctx.yearList || ctx.yearList.has(bird.id)) && (!ctx.family || bird.family === ctx.family)
      && (!_onlyFavorites || favorites.has(bird.id))
      && presentIn(bird, period)
      && !(_seasons.length && _hideYearRound && isYearRound(bird)))
    .sort((a,b) => nl.compare(a.nameNL,b.nameNL));
}

function rememberGuide(ctx) {
  ctx.rememberTarget?.({ guideQuery: _searchQuery, guideState: {
    view: ctx.view, collection: ctx.collection, group: ctx.group, groupQuery: ctx.groupQuery,
    groupCompact: ctx.groupCompact, shape: ctx.shape, family: ctx.family, pageLimit: Number.isFinite(ctx.pageLimit) ? ctx.pageLimit : -1,
    category: _currentCategory, regions: _currentRegions, seasons: _seasons, favorites: _onlyFavorites, hideYearRound: _hideYearRound,
  } });
}

function syncGuideControls(el, ctx) {
  const filter = [
    ...(ctx.family ? [['family',ctx.family]] : []),
    ...(_currentCategory !== ALL ? [['status', CATEGORY_LABELS[_currentCategory]]] : []),
    ..._currentRegions.map(key => ['region-'+key,REGIONS[key].label]),
    ...(_seasons.length ? [['season',seasonPeriod(_seasons)?.label]] : []),
    ...(_onlyFavorites ? [['favorites','Favorieten']] : []),
  ];
  el.querySelector('#guideAll').setAttribute('aria-pressed', String(!filter.length));
  const badges = el.querySelector('#guideActiveFilters');
  const focused = document.activeElement?.dataset.guideClear;
  const previous = [...badges.querySelectorAll('button')].map(button => button.dataset.guideClear);
  badges.hidden = !filter.length;
  badges.innerHTML = filter.map(([key,label]) =>
    `<button type="button" class="guide-button" data-guide-clear="${key}" aria-label="Wis filter ${escHtml(label)}">${escHtml(label)} ${appIcon('close')}</button>`).join('');
  if (focused && previous.includes(focused)) {
    (badges.querySelector(`[data-guide-clear="${focused}"]`) || el.querySelector('#guideAll')).focus({preventScroll:true});
  }
  const count = el.querySelector('#speciesFilterCount');
  count.textContent = filter.length;
  count.hidden = !filter.length;
  el.querySelector('#guideGroupFilter').value = ctx.family;
  el.querySelectorAll('[data-quick-filter]').forEach(button => {
    const key = button.dataset.quickFilter;
    button.classList.toggle('has-selection', Boolean({group:ctx.family, status:_currentCategory!==ALL, region:_currentRegions.length}[key]));
    button.setAttribute('aria-expanded', String(ctx.filterMode === key));
  });
  const selected = (button,on) => {
    button.classList.toggle('active', on);
    button.setAttribute('aria-pressed', String(on));
  };
  el.querySelectorAll('[data-guide-view]').forEach(button => selected(button, ctx.view === button.dataset.guideView));
  el.querySelectorAll('[data-collection]').forEach(button => selected(button, ctx.collection === button.dataset.collection));
  el.querySelectorAll('[data-cat]').forEach(button => selected(button, button.dataset.cat === _currentCategory));
  el.querySelectorAll('[data-region]').forEach(button => selected(button, _currentRegions.includes(button.dataset.region)));
  el.querySelectorAll('[data-season]').forEach(button => selected(button, _seasons.includes(button.dataset.season)));
  const yearRound = el.querySelector('#seasonHideYearRound');
  yearRound.hidden = !_seasons.length;
  selected(yearRound,_hideYearRound);
  el.querySelector('#speciesClearRegions').hidden = !_currentRegions.length;
  selected(el.querySelector('#speciesOnlyFavorites'), _onlyFavorites);
  el.querySelector('#speciesFavoriteCount').textContent = getCollectionIds('species').size;
  el.querySelectorAll('.species-filter').forEach(refreshFilterSummary);
  const hint = el.querySelector('#seasonHint');
  const period = seasonPeriod(_seasons);
  hint.hidden = !period;
  hint.textContent = period ? period.label + ': ' + periodMonthsText(period) + (_hideYearRound ? ' · zonder jaarrondvogels' : '') : '';
  const isCollection = Boolean(ctx.collection);
  el.querySelector('h1').textContent = isCollection ? 'Mijn collectie' : 'Soortengids';
  el.querySelector('#speciesSub').textContent = ctx.yearLabel || (isCollection ? 'Jouw vogelwaarnemingen' : 'Vogels van Nederland');
  el.querySelector('#guideViewTabs').hidden = isCollection;
  el.querySelector('#guideCollectionTabs').hidden = !isCollection;
  el.querySelector('#guideCollectionCounts').hidden = !isCollection;
  const action = el.querySelector('#speciesCollection');
  action.innerHTML = appIcon(isCollection ? 'book' : 'media') + '<span>' + (isCollection ? 'Soortengids' : 'Mijn collectie') + '</span>';
  action.setAttribute('aria-pressed', String(isCollection));
}

function groupOverview(secondary, results, ctx) {
  const groups = new Map();
  for (const bird of results) {
    if (!groups.has(bird.family)) groups.set(bird.family, []);
    groups.get(bird.family).push(bird);
  }
  if (!groups.size) { secondary.replaceChildren(); return []; }
  const family = groups.has(ctx.family || ctx.group) ? (ctx.family || ctx.group) :
    GUIDE_FAMILIES.find(name => groups.get(name)?.some(guideImage)) || groups.keys().next().value;
  ctx.group = family;
  const names = [...groups.keys()].sort(nl.compare);
  // Keep the family selector reachable even when its visual cards scroll.
  let controls = secondary.querySelector('.guide-group-controls');
  if (!controls) {
    secondary.innerHTML = `
      <div class="guide-group-picker"><label for="guideFamilyPicker">Vogelfamilie</label><select id="guideFamilyPicker"></select></div>
      <div class="guide-family-strip" aria-label="Blader door vogelfamilies"></div>
      <div class="guide-group-controls">
        <div><h2></h2><p></p></div>
        <button type="button" class="guide-button" id="guideGroupCompact"></button>
        <label class="sr-only" for="guideGroupSearch">Zoek in deze groep</label>
        <input type="search" id="guideGroupSearch" placeholder="Zoek in deze groep">
      </div>`;
    controls = secondary.querySelector('.guide-group-controls');
  }
  const picker = secondary.querySelector('#guideFamilyPicker');
  picker.innerHTML = names.map(name => `<option>${escHtml(name)}</option>`).join('');
  picker.value = family;
  const strip = secondary.querySelector('.guide-family-strip');
  if (strip.dataset.names !== names.join('|')) {
    strip.dataset.names = names.join('|');
    strip.innerHTML = names.map(name => {
      const match = groups.get(name);
      const featured = name === 'Mezen' && match.find(bird => bird.id === 'sp030');
      const photo = guideImage(featured || match.find(guideImage) || match[0]);
      return `<button type="button" data-guide-group="${escHtml(name)}">
        ${guidePicture(photo)}<span>${escHtml(name)}</span></button>`;
    }).join('');
  }
  if (strip.dataset.active !== family) {
    strip.dataset.active = family;
    strip.querySelectorAll('[data-guide-group]').forEach(button => {
      const active = button.dataset.guideGroup === family;
      button.setAttribute('aria-pressed', String(active));
      if (active) strip.scrollLeft = button.offsetLeft - strip.offsetLeft - (strip.clientWidth - button.clientWidth) / 2;
    });
  }
  controls.querySelector('h2').textContent = family;
  controls.querySelector('p').textContent = 'Vogelfamilie · ' + speciesCount(groups.get(family).length);
  const layout = controls.querySelector('#guideGroupCompact');
  layout.innerHTML = appIcon(ctx.groupCompact ? 'media' : 'count') + (ctx.groupCompact ? 'Fotokaarten' : 'Compacte lijst');
  layout.setAttribute('aria-pressed', String(ctx.groupCompact));
  const search = controls.querySelector('#guideGroupSearch');
  if (search.value !== ctx.groupQuery) search.value = ctx.groupQuery;
  const matching = ctx.groupQuery ? new Set(searchSpecies(ctx.groupQuery).map(bird => bird.id)) : null;
  return groups.get(family).filter(bird => !matching || matching.has(bird.id));
}

function silhouetteOverview(secondary, results, ctx) {
  const counts = new Map(silhouettes.map(form => [form.id, results.filter(bird => form.families.has(bird.family)).length]));
  secondary.innerHTML = `<div class="guide-silhouettes" aria-label="Vogelvormen">
    ${silhouettes.map(({id,label,path}) => `<button type="button" data-guide-shape="${id}" aria-pressed="${ctx.shape === id}">
      ${path ? `<svg viewBox="0 0 82 59" width="82" height="59" aria-hidden="true"><path fill="currentColor" d="${path}"/></svg>` : appIcon('bird')}
      <strong>${label}</strong><small>${speciesCount(counts.get(id))}</small></button>`).join('')}
  </div><p class="guide-silhouette-note">Zoek op bouw en houding. Een vogelfamilie kan bij meerdere vormen passen.</p>`;
  const shape = silhouettes.find(item => item.id === ctx.shape);
  return shape ? results.filter(bird => shape.families.has(bird.family)) : results;
}

function guidePicture(photo, fallback = 'Foto ontbreekt') {
  return `<span class="guide-picture">
    <span class="bird-placeholder">${appIcon('bird')}<span>${fallback}</span></span>
    ${photo ? `<img alt="" src="${escHtml(imageSource(photo))}" loading="lazy" decoding="async">` : ''}
  </span>`;
}

function speciesCount(total) { return total + (total === 1 ? ' soort' : ' soorten'); }
const initial = bird => bird.nameNL.normalize('NFD').replace(/\p{M}/gu,'')[0].toLocaleUpperCase('nl');
function groupBy(rows, keyOf) {
  const groups = new Map();
  for (const row of rows) {
    const key = keyOf(row);
    if (!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(row);
  }
  return groups;
}
const alphabet = results => groupBy(results, initial);

function renderList(el, seenIds = getObservedIds(), ctx = _speciesCtx) {
  if (!ctx || ctx.destroyed) return;
  syncGuideControls(el, ctx);
  const favorites = getCollectionIds('species');
  const list = el.querySelector('#speciesList');
  const count = el.querySelector('#guideResultCount');
  const secondary = el.querySelector('#guideSecondary');
  const letters = el.querySelector('#guideAlphabet');
  const generation = ++ctx.listGeneration;
  const focus = document.activeElement;
  const focusedGroup = secondary.contains(focus) ? focus.dataset.guideShape : null;
  const source = guideScope(ctx);
  let results = source;
  const collection = ctx.collection;
  const grouped = !collection && ctx.view === 'Groepen';
  const shaped = !collection && ctx.view === 'Silhouet';
  const historical = !collection && ctx.view === 'Historie';
  const isAlphabet = !collection && !grouped && !historical;
  let tallies;
  if (collection) {
    secondary.replaceChildren();
    tallies = renderCollectionCounts(el,ctx);
    results = source.filter(bird => collection === 'mine' ? seenIds.has(bird.id)
      : !seenIds.has(bird.id) && !seenIds.registeredOnly.has(bird.id));
  } else if (grouped) results = groupOverview(secondary,source,ctx);
  else if (shaped) results = silhouetteOverview(secondary,source,ctx);
  else {
    secondary.replaceChildren();
    if (historical) {
      const ids = new Set(source.map(bird => bird.id));
      results = recentlyViewed().filter(id => ids.has(id)).map(id => speciesById.get(id));
    }
  }
  if (!collection && !ctx.yearList) {
    const seen = source.filter(bird => seenIds.has(bird.id)).length;
    el.querySelector('#speciesSub').textContent = 'Nederland · ' + seen + '/' + source.length + ' soorten waargenomen';
  }
  if (_seasons.length) el.querySelector('#seasonHint').append(' · ' + speciesCount(results.length));
  count.textContent = speciesCount(results.length) + (historical ? ' recent bekeken' : '');
  const buckets = isAlphabet ? alphabet(results) : new Map();
  ctx.results = results;
  const selectedLetter = letters.querySelector('select')?.value || '';
  letters.innerHTML = buckets.size > 1 ? `<label class="sr-only" for="guideLetter">Ga naar letter</label>
    <select id="guideLetter"><option value="">Ga naar letter</option>${[...buckets.keys()].map(letter => `<option>${letter}</option>`).join('')}</select>
    <div class="guide-letters" role="group" aria-label="Ga naar letter">
      ${[...buckets.keys()].map(letter => `<button type="button" class="guide-button" data-guide-letter="${letter}" aria-label="Ga naar ${letter}">${letter}</button>`).join('')}
    </div>` : '';
  if (buckets.has(selectedLetter) && letters.firstElementChild) letters.querySelector('select').value = selectedLetter;
  const grid = collection || (grouped && !ctx.groupCompact);
  list.className = 'species-list' + (grid ? ' guide-grid' : '') + (collection ? ' guide-collection-grid' : '');
  const shown = results.slice(0,ctx.pageLimit);
  if (!shown.length) {
    const message = historical && !recentlyViewed().length ? 'Je hebt nog geen soorten bekeken.'
      : collection === 'mine' && !tallies.size ? 'Je hebt nog geen meetellende soorten geregistreerd.'
      : 'Geen soorten gevonden binnen deze selectie.';
    list.innerHTML = `<div class="guide-empty">${appIcon(collection ? 'book' : 'search')}<p>${message}</p>
      ${_searchQuery || (grouped && ctx.groupQuery) ? '<button class="guide-button" type="button" id="guideClearSearch">Wis zoekterm</button>' : ''}
      ${ctx.family || _currentCategory !== ALL || _currentRegions.length || _seasons.length || _onlyFavorites || ctx.shape ? '<button class="guide-button" type="button" id="guideClearEmpty">Wis filters</button>' : ''}
      ${collection === 'mine' && !tallies.size ? '<button class="guide-button" type="button" id="guideDiscoverEmpty">Nog ontdekken</button>' : ''}</div>`;
    if (focusedGroup) secondary.querySelector(`[data-guide-shape="${focusedGroup}"]`)?.focus({preventScroll:true});
    return;
  }
  const row = bird => grid ? speciesCard(bird, Boolean(collection), tallies?.get(bird.id)) : speciesRow(bird, seenIds, favorites);
  list.innerHTML = (isAlphabet ? [...alphabet(shown)].map(([letter,birds]) =>
    `<section class="species-group" id="guide-letter-${letter}" aria-labelledby="guide-label-${letter}">
      <h2 tabindex="-1" class="species-group__label" id="guide-label-${letter}">${letter}<small>${speciesCount(buckets.get(letter).length)}</small></h2>
      <div class="guide-letter-rows">${birds.map(row).join('')}</div>
    </section>`).join('') : shown.map(row).join('')) + (shown.length < results.length ?
      `<button type="button" class="species-show-all guide-button" id="speciesShowAll">Toon alle ${results.length} soorten</button>` : '');
  if (focusedGroup) secondary.querySelector(`[data-guide-shape="${focusedGroup}"]`)?.focus({preventScroll:true});
  for (const bird of shown) {
    if (collection) {
      updateCollectionCard(el,ctx,bird,generation);
    } else if (!grid) {
      const thumb = list.querySelector(`[data-id="${bird.id}"] .species-row__thumb`);
      const fallback = guideThumbnail(bird.id);
      if (fallback) mountSpeciesThumb(thumb,fallback.thumb || fallback.thumbnail || fallback.image,ctx);
      loadSpeciesThumb(bird.id).then(url => {
        if (ctx.destroyed || generation !== ctx.listGeneration) revokePhotoUrl(url);
        else if (url && thumb && thumb.querySelector('img')?.src !== assetUrl(url)) mountSpeciesThumb(thumb,url,ctx);
      }).catch(() => {});
    }
  }
}

function speciesBadge(bird) {
  return bird.category !== _currentCategory && (bird.statusExtra === _currentCategory || bird.statusAlso?.includes(_currentCategory))
    ? 'Ook ' + CATEGORY_BADGES[_currentCategory].toLowerCase()
    : RARITY_MAP[getRarity(bird)]?.label || CATEGORY_BADGES[bird.category];
}

function speciesRow(bird, seenIds, favorites) {
  const seen = seenIds.has(bird.id);
  const registeredOnly = !seen && seenIds.registeredOnly.has(bird.id);
  const favored = favorites.has(bird.id);
  return `<article class="species-row${seen ? ' seen' : ''}${registeredOnly ? ' registered-only' : ''}" data-id="${bird.id}">
    <div class="species-row__thumb" aria-hidden="true"><span class="bird-placeholder">${appIcon('bird')}<small>Foto ontbreekt</small></span></div>
    <div class="species-row__body">
      <button type="button" class="species-row__name"><span>${escHtml(bird.nameNL)}</span>${appIcon('chevronRight')}</button>
      <em lang="la" class="species-row__sci">${escHtml(bird.nameSci)}</em>
      <div class="guide-row-meta"><span class="species-row__rarity">${escHtml(speciesBadge(bird))}</span><span>${escHtml(bird.family)}</span><span class="species-observation-status">${seen ? 'Waargenomen' : registeredOnly ? 'Geregistreerd, telt niet mee' : ''}</span></div>
    </div>
    <button class="signature-species-star${favored ? ' is-on' : ''}" type="button" data-species-fav="${bird.id}" aria-pressed="${favored}"
      aria-label="${favored ? 'Verwijder uit favorieten' : 'Voeg toe aan favorieten'}: ${escHtml(bird.nameNL)}">${appIcon('star')}</button>
  </article>`;
}

function speciesCard(bird, collection, tally) {
  const photo = guideImage(bird);
  const facts = tally ? `<span class="guide-card-tallies">${observationCount('eye',tally.seen,'gezien')}${observationCount('heard',tally.heard,'gehoord')}<span data-collection-media></span></span>` : '';
  return `<button type="button" data-guide-bird="${bird.id}" class="guide-photo-card${collection ? ' guide-personal-card' : ''}">
    ${guidePicture(photo)}
    <span class="guide-card-body">
      ${collection ? '<small class="guide-card-source">'+ (photo ? 'Gidsbeeld' : 'Foto ontbreekt') + '</small>' : ''}
      <strong>${escHtml(bird.nameNL)}</strong><em lang="la">${escHtml(bird.nameSci)}</em>
      ${collection ? facts : '<small class="guide-card-status">'+escHtml(speciesBadge(bird))+'</small>'}
    </span>
  </button>`;
}

function observationCount(icon, total, label) {
  return total ? `<span>${appIcon(icon)}${total} ${label}</span>` : '';
}

function renderCollectionCounts(el,ctx) {
  const records = guideSightings();
  const tally = collectionStats(records);
  const bySpecies = groupBy(records, record => record.speciesId);
  const range = [...tally.keys()].filter(id => speciesById.has(id) && (!ctx.yearList || ctx.yearList.has(id)));
  const counts = el.querySelector('#guideCollectionCounts');
  if (!counts.firstChild) counts.innerHTML = `<div>${appIcon('bird')}<strong></strong><span>Soorten</span></div>
    <div>${appIcon('camera')}<strong></strong><span>Met foto</span></div>
    <div>${appIcon('heard')}<strong></strong><span>Gehoord</span></div>`;
  const [total, photographed, heard] = counts.querySelectorAll('strong');
  total.textContent = range.length;
  heard.textContent = range.filter(id => tally.get(id).heard > 0).length;
  photographed.textContent = '…';
  ctx.collectionMedia = new Map(range.map(id => [id, collectionMedia(ctx,id,bySpecies.get(id) || [])]));
  const snapshot = ctx.collectionMedia;
  Promise.all([...snapshot.values()]).then(media => {
    if (!ctx.destroyed && snapshot === ctx.collectionMedia) photographed.textContent = media.some(item => item.unavailable)
      ? '–' : media.filter(item => item.photos > 0).length;
  });
  return tally;
}

function collectionMedia(ctx,id,sightings) {
  if (!ctx.media.has(id)) ctx.media.set(id, Promise.all([
    getPreferredGuideCover(id), personalMedia(id,sightings),
  ]).then(([preferred,items]) => ({
    preferred, photos:new Set([...items.filter(photoBlob).map(item => item.id), ...(preferred ? [preferred.id] : [])]).size,
    recordings:items.filter(isSightingAudio).length,
  })).catch(() => ({unavailable:true})));
  return ctx.media.get(id);
}

async function updateCollectionCard(el,ctx,bird,generation) {
  const metadata = await ctx.collectionMedia.get(bird.id);
  if (!metadata || ctx.destroyed || generation !== ctx.listGeneration) return;
  const card = el.querySelector(`[data-guide-bird="${bird.id}"]`);
  if (!card) return;
  const facts = card.querySelector('[data-collection-media]');
  if (facts) facts.innerHTML = observationCount('camera',metadata.photos,'foto') + observationCount('mic',metadata.recordings,'opname');
  if (metadata.preferred) {
    const url = getPhotoUrl(metadata.preferred);
    if (!url) return;
    card.classList.add('has-own-picture');
    card.querySelector('.guide-card-source').textContent = 'Eigen foto';
    mountSpeciesThumb(card.querySelector('.guide-picture'),url,ctx);
  }
}

function bindEvents(el, ctx) {
  const menus = el.querySelector('#speciesFilterPanel');
  const toggle = el.querySelector('#speciesFilterPanelToggle');
  const input = el.querySelector('#speciesSearch');
  const signal = ctx.filterEvents.signal;
  let returnFilterFocus;
  function showFilters(mode, trigger) {
    if (trigger) returnFilterFocus = trigger;
    ctx.filterMode = mode;
    menus.hidden = !mode;
    toggle.setAttribute('aria-expanded', String(Boolean(mode)));
    el.querySelectorAll('[data-quick-filter]').forEach(button =>
      button.setAttribute('aria-expanded', String(button.dataset.quickFilter === mode)));
    menus.querySelector('#guideFilterTitle').textContent = {group:'Groep',status:'Status',region:'Regio'}[mode] || 'Alle filters';
    menus.querySelectorAll('[data-filter-kind]').forEach(item => {
      item.hidden = Boolean(mode && mode !== 'all' && item.dataset.filterKind !== mode);
      if (item.matches('details')) item.open = mode === item.dataset.filterKind;
    });
  }
  function change({keepPage = false} = {}) {
    if (!keepPage) ctx.pageLimit = LIST_PAGE;
    rememberGuide(ctx);
    renderList(el,undefined,ctx);
  }
  function clearFilters() {
    ctx.family = '';
    ctx.shape = '';
    _currentCategory = ALL;
    _currentRegions = [];
    _seasons = [];
    _hideYearRound = false;
    _onlyFavorites = false;
    showFilters('');
    change();
  }
  input.addEventListener('focus', () => { if (!menus.hidden) showFilters(''); });
  input.addEventListener('input', () => { _searchQuery = input.value; change(); });
  input.form.addEventListener('submit', event => { event.preventDefault(); input.blur(); });
  document.addEventListener('click', event => {
    if (!menus.hidden && !menus.contains(event.target) && !event.target.closest('.guide-quick, #speciesFilterPanelToggle, #guideActiveFilters')) showFilters('');
  },{signal});
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || menus.hidden || ctx.detailCleanup) return;
    event.preventDefault();
    showFilters('');
    returnFilterFocus?.focus({preventScroll:true});
  },{signal});
  el.querySelector('#guideSecondary').addEventListener('submit',event => event.preventDefault());
  el.addEventListener('input',event => {
    if (event.target.id !== 'guideGroupSearch') return;
    ctx.groupQuery = event.target.value;
    change();
  },{signal});
  function jumpToLetter(letter) {
    const index = ctx.results.findIndex(bird => initial(bird) === letter);
    if (index >= ctx.pageLimit) { ctx.pageLimit = index + LIST_PAGE; change({keepPage:true}); }
    const heading = el.querySelector('#guide-label-' + letter);
    if (heading) {
      heading.scrollIntoView({block:'start'});
      heading.focus({preventScroll:true});
    }
  }
  el.addEventListener('change',event => {
    const control = event.target;
    if (control.id === 'guideGroupFilter') { ctx.family = control.value; change(); }
    if (control.id === 'guideFamilyPicker') { ctx.group = control.value; ctx.groupQuery = ''; change(); }
    if (control.id === 'guideLetter' && control.value) jumpToLetter(control.value);
  },{signal});
  el.addEventListener('error', event => {
    if (event.target.matches('.guide-picture img')) event.target.remove();
  },{signal,capture:true});
  el.addEventListener('click', event => {
    const summary = event.target.closest('.species-filter > summary');
    if (summary) {
      menus.querySelectorAll('details[open]').forEach(section => {
        if (section !== summary.parentElement) section.open = false;
      });
      return;
    }
    const button = event.target.closest('button');
    if (!button) {
      const row = event.target.closest('.species-row');
      if (row) openDetail(row.dataset.id,el,row.querySelector('.species-row__name'));
      return;
    }
    const {quickFilter, guideView, collection, guideClear, guideGroup, guideShape, cat, region, season, speciesFav, guideBird, guideLetter} = button.dataset;
    if (guideLetter) { jumpToLetter(guideLetter); return; }
    if (quickFilter) { showFilters(ctx.filterMode === quickFilter ? '' : quickFilter,button); return; }
    if (guideView) { ctx.view = guideView; saveGuideView(guideView); change(); return; }
    if (collection) { ctx.collection = collection; change(); return; }
    if (guideGroup) { ctx.group = guideGroup; ctx.groupQuery = ''; change(); return; }
    if (guideShape) { ctx.shape = ctx.shape === guideShape ? '' : guideShape; change(); return; }
    if (guideClear) {
      if (guideClear === 'family') ctx.family = '';
      if (guideClear === 'status') _currentCategory = ALL;
      if (guideClear === 'season') { _seasons = []; _hideYearRound = false; }
      if (guideClear === 'favorites') _onlyFavorites = false;
      if (guideClear.startsWith('region-')) _currentRegions = _currentRegions.filter(key => key !== guideClear.slice(7));
      change();
      return;
    }
    if (cat) {
      _currentCategory = cat;
      showFilters('');
      returnFilterFocus?.focus({preventScroll:true});
      change();
      return;
    }
    if (region) {
      _currentRegions = _currentRegions.includes(region) ? _currentRegions.filter(key => key !== region) : [..._currentRegions,region];
      change();
      return;
    }
    if (season) {
      _seasons = toggleSeason(_seasons,season);
      if (!_seasons.length) _hideYearRound = false;
      change();
      return;
    }
    if (speciesFav) { toggleGuideFavorite(el,ctx,speciesFav,button); return; }
    const row = button.closest('.species-row');
    if (guideBird || row) { openDetail(guideBird || row.dataset.id,el,button); return; }
    switch (button.id) {
      case 'speciesFilterPanelToggle': showFilters(ctx.filterMode ? '' : 'all',button); break;
      case 'guideFilterClose': showFilters(''); returnFilterFocus?.focus({preventScroll:true}); break;
      case 'guideAll':
      case 'guideClearEmpty': clearFilters(); break;
      case 'guideClearSearch':
        if (ctx.view === 'Groepen' && ctx.groupQuery) ctx.groupQuery = '';
        else input.value = _searchQuery = '';
        change(); input.focus({preventScroll:true}); break;
      case 'speciesCollection':
        if (!ctx.collection) ctx.pageBeforeCollection = ctx.pageLimit;
        ctx.collection = ctx.collection ? '' : 'mine';
        ctx.pageLimit = ctx.collection ? LIST_PAGE : ctx.pageBeforeCollection || LIST_PAGE;
        change({keepPage:true}); break;
      case 'guideGroupCompact': ctx.groupCompact = !ctx.groupCompact; change(); break;
      case 'guideDiscoverEmpty': ctx.collection = 'discover'; change(); break;
      case 'speciesClearRegions':
        _currentRegions = []; change();
        el.querySelector('[data-region]')?.focus({preventScroll:true}); break;
      case 'seasonHideYearRound': _hideYearRound = !_hideYearRound; change(); break;
      case 'speciesOnlyFavorites': _onlyFavorites = !_onlyFavorites; change(); break;
      case 'speciesShowAll': {
        const firstNew = ctx.results[ctx.pageLimit];
        ctx.pageLimit = Infinity;
        change({keepPage:true});
        if (firstNew) el.querySelector(`[data-guide-bird="${firstNew.id}"],[data-id="${firstNew.id}"] .species-row__name`)?.focus();
        break;
      }
      case 'speciesOpenSightings': ctx.onSearchSelect?.({route:'sightings'}); break;
      case 'speciesOpenMedia': ctx.onSearchSelect?.({route:'media'}); break;
    }
  },{signal});
}

function toggleGuideFavorite(el,ctx,speciesId,button) {
  const status = el.querySelector('#speciesFavoriteStatus');
  try {
    toggleCollectionItem('species',speciesId);
    status.hidden = true;
    if (button && _onlyFavorites && !getCollectionIds('species').has(speciesId)) {
      renderList(el,undefined,ctx);
      el.querySelector('#speciesFilterPanelToggle')?.focus({preventScroll:true});
    } else if (button) {
      setFavoriteState(button,speciesById.get(speciesId));
      el.querySelector('#speciesFavoriteCount').textContent = getCollectionIds('species').size;
    }
    return true;
  } catch {
    status.hidden = false;
    status.textContent = 'Favoriet opslaan mislukt.';
    return false;
  }
}

function setFavoriteState(button,bird) {
  const on = getCollectionIds('species').has(bird.id);
  button.classList.toggle('is-on',on);
  button.setAttribute('aria-pressed',String(on));
  button.setAttribute('aria-label',(on ? 'Verwijder uit favorieten' : 'Voeg toe aan favorieten') + ': ' + bird.nameNL);
}


/** Zichtbaar label van een gidsfoto, alleen uit bestaande kaarttekst (rol, kleed, vergelijkingskop). */
function guideTriggerLabel(el) {
  if (el.dataset.photoLabel) return el.dataset.photoLabel;
  const who = el.closest('.sd-cmp-who');
  if (who) return [who.querySelector('strong')?.textContent, who.querySelector('small')?.textContent].filter(Boolean).join(' · ');
  const card = el.closest('.sd-plumage');
  if (card) {
    const title = card.querySelector(':scope > div > strong')?.firstChild?.textContent?.trim();
    const caption = el.closest('figure')?.querySelector('figcaption')?.textContent?.trim();
    // Een bijschrift dat al met de kleedtitel begint ("Mannetje, landend") vervangt de titel; geen dubbele rol.
    if (caption && title && caption.toLowerCase().startsWith(title.toLowerCase())) return caption;
    return [title, caption && caption !== title ? caption : ''].filter(Boolean).join(' · ');
  }
  return el.closest('.sd-compare-card')?.querySelector('strong')?.textContent?.trim() || '';
}

function detailIntro(bird,photos,showPhotoLabels) {
  const snapshot = bird.fieldmarks || '';
  const badges = [...new Set([CATEGORY_BADGES[bird.category], bird.breeding === 'ja' ? 'Broedvogel' : null].filter(Boolean))];
  const compare = overviewComparisons(bird.id);
  const links = [
    ['waar','guideHabitat','tree','Habitat'],
    ['herkenning','sdVoice','soundwave','Geluid'],
    ['herkenning','sdTab-herkenning','feather','Kenmerken'],
    ['waar','guideDistribution','pin','Verspreiding'],
  ];
  return {
    badges: badges.length ? '<div class="guide-detail-badges">' + badges.map(label => '<span>'+escHtml(label)+'</span>').join('') + '</div>' : '',
    gallery: photos.length ? `<div class="guide-gallery-bar">
      <div class="guide-gallery-strip" role="group" aria-label="Gidsfoto’s">
        ${photos.map((photo,index) => `<button type="button" class="guide-gallery-thumb" data-gallery-index="${index}" aria-pressed="${index === 0}"
          aria-label="Foto ${index+1}${guidePhotoRole(photo) ? ' · '+escHtml(guidePhotoRole(photo)) : ''}">
          <img alt="" src="${escHtml(imageSource(photo))}" loading="lazy" decoding="async">
          <span hidden>Foto ontbreekt</span>
        </button>`).join('')}
      </div>
      <div class="guide-gallery-selection">
        ${showPhotoLabels ? `<span id="guideGalleryLabel">${escHtml(guidePhotoRole(photos[0]))}</span>` : ''}
        <output id="guideGalleryCount" aria-label="Geselecteerde foto">1 / ${photos.length}</output>
      </div>
    </div>` : '',
    content: `
      ${snapshot ? '<p class="guide-fieldmarks">'+escHtml(snapshot)+'</p>' : ''}
      <div class="guide-bird-facts" hidden>${dimensionTiles(bird)}<button type="button" class="guide-breeding" data-guide-jump="status" data-guide-anchor="guideSeason" hidden>
        ${appIcon('calendar')}<span>Broedperiode</span><strong></strong>
      </button></div>
      <div class="guide-detail-tiles">
        ${links.map(([tab,anchor,icon,label]) => `<button type="button" data-guide-jump="${tab}" data-guide-anchor="${anchor}">
          ${appIcon(icon)}<span>${label}</span>${appIcon('chevronRight')}</button>`).join('')}
      </div>
      ${compare.length ? `<section class="guide-related" aria-labelledby="guideRelatedTitle">
        <header><h3 id="guideRelatedTitle">Vergelijkbare soorten</h3>
        ${compare.length > 2 ? '<button type="button" class="guide-button" id="guideMoreCompare" aria-expanded="false">Bekijk allemaal</button>' : ''}</header>
        <div class="guide-related-cards">${compare.map(({bird:other,photo},index) => `<button type="button" data-compare-species="${other.id}"
          aria-label="Bekijk ${escHtml(other.nameNL)}"${index >= 2 ? ' data-compare-extra hidden' : ''}>
          ${guidePicture(photo)}<span><strong>${escHtml(other.nameNL)}</strong><em lang="la">${escHtml(other.nameSci)}</em></span>
        </button>`).join('')}</div>
      </section>` : ''}`,
  };
}

function makePhotoCredit(photo) {
  const template = document.createElement('template');
  template.innerHTML = photoInfoMarkup(photo);
  return template.content.firstElementChild;
}

function shareGuideUrl(speciesId) {
  const url = new URL(location.pathname,location.origin);
  url.searchParams.set('soort',speciesId);
  return url.href;
}

// ── Detail sheet ───────────────────────────────────────────────
function openDetail(speciesId, screenEl, returnFocus = document.activeElement, linkedDetail = false, detailTab, previous = null, restoreView = null) {
  const s = speciesById.get(speciesId);
  if (!s) return;
  const ctx = _speciesCtx;
  if (ctx?.destroyed) return;
  screenEl.querySelector('#speciesSearch')?.blur();
  ctx?.detailCleanup?.(false);
  if (ctx) markViewed(speciesId);

  const trialPhotos = blueTitTrialPhotos(speciesId);
  const guidePhoto = trialPhotos[0] || guideHeroPhoto(speciesId);
  const triggerId = returnFocus?.dataset.guideBird || returnFocus?.closest('.species-row')?.dataset.id;
  const guideScroll = screenEl.closest('#main-view');
  const guideTop = guideScroll?.scrollTop;
  const gallery = guideOverviewPhotos(s,trialPhotos);
  const intro = detailIntro(s,gallery,trialPhotos.length > 0);
  let galleryIndex = 0;

  const photosUrls = new Set();
  const personalAudioUrls = new Map();
  const photoList = [];
  let closed = false;
  let closeViewer;
  // FOT-02: extra hoofdfoto's (max. 3) komen alleen uit de gecontroleerde lijst; zonder lijst blijft het één foto.
  const heroPhotos = guidePhoto ? guideHeroPhotos(speciesId) : [];
  const heroExtras = heroPhotos.slice(1);
  const stockHero = guidePhoto
    ? '<button type="button" class="sd-hero-photo" data-guide-image="' + escHtml(assetUrl(guidePhoto.image)) + '"' +
        ' data-photo-label="' + escHtml(guidePhotoRole(guidePhoto) || 'Hoofdfoto') + '"' +
        ' aria-label="' + (heroExtras.length ? 'Vergroot hoofdfoto, 1 van ' + heroPhotos.length + '; veeg of gebruik de pijlen voor de volgende' : 'Vergroot hoofdfoto') + '">' +
      '<img class="species-guide-photo" data-src="' + escHtml(assetUrl(guidePhoto.image)) + '" alt="' + escHtml(guidePhoto.alt) + '">' +
      '<span class="guide-photo-status" role="status" hidden>Gidsfoto niet beschikbaar</span></button>' + photoInfoMarkup(guidePhoto) +
      (heroExtras.length
        ? '<small class="sd-hero-count" aria-hidden="true">1/' + heroPhotos.length + '</small>' +
          heroExtras.map((photo, i) => '<div class="sd-hero-extra" hidden data-hero-extra="' + (i + 1) + '"' +
            ' data-guide-image="' + escHtml(assetUrl(photo.image)) + '" data-alt="' + escHtml(photo.alt || s.nameNL) + '"' +
            ' data-photo-label="' + escHtml(guidePhotoRole(photo) || 'Hoofdfoto ' + (i + 2)) + '">' + photoInfoMarkup(photo) + '</div>').join('')
        : '')
    : '<span class="bird-placeholder guide-hero-missing">' + appIcon('bird') + '<small>Gidsfoto ontbreekt</small></span>';

  const sheet = document.createElement('div');
  sheet.className = 'sheet-overlay signature-species-detail-overlay guide-detail';
  sheet.toggleAttribute('data-route-detail', linkedDetail);
  sheet.toggleAttribute('data-blue-tit-photo-trial', trialPhotos.length > 0);
  sheet.innerHTML =
    '<div class="sheet signature-species-detail-sheet" role="dialog" aria-modal="true" aria-label="' + escHtml(s.nameNL) + '">' +
      '<div class="sheet__handle" aria-hidden="true"></div>' +
      '<div class="signature-species-detail-top">' +
        '<button type="button" class="signature-species-detail-close" aria-label="Sluit soortdetail">' + appIcon('back') + '</button>' +
        '<div class="guide-brand"><img src="' + assetUrl('icons/aviandra-emblem.svg') + '" alt="" width="34" height="34"><span class="aviandra-wordmark">Aviandra</span></div>' +
        '<button type="button" id="guideDetailFavorite" aria-label="Favoriet">' + appIcon('heart') + '</button>' +
        '<button type="button" id="guideDetailShare" aria-label="Deel deze soort">' + appIcon('share') + '</button>' +
      '</div>' +
      '<div class="sheet__content">' +
        '<div class="guide-detail-overview"><div class="guide-detail-media">' +
        '<div class="signature-species-detail-hero' + (guidePhoto ? ' has-guide-photo' : '') + '">' +
          '<div id="detailThumb-' + escHtml(s.id) + '" class="signature-species-detail-image">' +
            personalGuideSlot('hero', 'Hoofdfoto', stockHero) + '</div>' +
          '<div class="signature-species-detail-intro"><span class="signature-eyebrow">' + escHtml(s.family) + '</span>' +
            '<h2>' + escHtml(s.nameNL) + '</h2>' +
            '<p class="signature-species-detail-names"><em lang="la">' + escHtml(s.nameSci) + '</em>' +
            (s.nameEN ? '<span><span aria-hidden="true">· </span><span lang="en">' + escHtml(s.nameEN) + '</span></span>' : '') +
            '</p>' + intro.badges + '</div>' +
        '</div>' + intro.gallery + '</div><div class="guide-detail-reading">' +
        '<div class="guide-audio" hidden></div>' +
        (hasSpeciesModel(speciesId) ? '<div class="guide-detail-actions">' + speciesModelButton + '</div>' : '') +
        '<p class="guide-detail-feedback" role="status" hidden></p>' +
        intro.content + '</div></div>' +
        '<div class="sd-guide-cover-choices" hidden>' +
          '<div class="sd-guide-cover-options" role="group" aria-label="Als eerste tonen">' +
            '<button type="button" data-cover-first="guide" aria-pressed="true">' +
              (guidePhoto ? '<img alt="" src="' + escHtml(assetUrl(guidePhoto.image)) + '">' : appIcon('bird')) +
              '<span>' + (guidePhoto ? 'Gidsfoto' : 'Standaard') + '</span></button>' +
            '<button type="button" data-cover-first="own" aria-pressed="false">' +
              '<img alt="" data-own-cover-thumb><span>Mijn foto</span></button>' +
          '</div><p class="sd-guide-cover-hint">Kies welke foto je als eerste ziet in Soorten.</p>' +
          '<p class="sd-guide-status" role="status"></p>' +
        '</div>' +
        tabBar('herkenning') +
        '<div class="sd-panel" id="sdPanel-herkenning" role="tabpanel" aria-labelledby="sdTab-herkenning">' + recognitionPanel(s, null, true) + '</div>' +
        '<div class="sd-panel" id="sdPanel-status" role="tabpanel" aria-labelledby="sdTab-status" hidden>' + statusPanel(s) + '</div>' +
        '<div class="sd-panel" id="sdPanel-waar" role="tabpanel" aria-labelledby="sdTab-waar" hidden>' + wherePanel(s) + '</div>' +
        '<div class="sd-panel" id="sdPanel-mijn" role="tabpanel" aria-labelledby="sdTab-mijn" hidden>' +
        '<section class="detail-section sd-photos" aria-labelledby="speciesPhotosTitle">' +
          '<div class="sd-photos-head"><h3 class="detail-section__label" id="speciesPhotosTitle">Eigen vogelfoto’s</h3>' +
          '<button type="button" class="signature-species-media-link" id="speciesDetailMedia" aria-label="Open Media Studio">Media Studio <span aria-hidden="true">↗</span></button></div>' +
          '<div class="signature-species-photo-grid" id="speciesDetailPhotos">' +
            '<div class="detail-photos-loading"><span class="spinner" aria-hidden="true"></span></div></div>' +
        '</section>' +
        '<section class="detail-section sd-own-audio" id="speciesOwnAudioSection" hidden>' +
          '<h3 class="detail-section__label">Mijn soortgeluiden</h3>' +
          '<p>Eigen, zelf gecontroleerde opnamen. Privé op dit toestel.</p>' +
          '<div id="speciesOwnAudioList" class="sd-own-audio-list"></div>' +
        '</section>' +
          '<p class="sd-mine-note">Je eigen waarnemingen. Hun herkenningsstatus staat los van de gidsinformatie over deze soort.</p>' +
          '<div id="sdMineStats"></div>' +
          '<div id="speciesDetailSightings" class="detail-sightings-list">' +
            '<div class="detail-photos-loading"><span class="spinner" aria-hidden="true"></span></div></div>' +
        '</div>' +
      '</div></div>';

  const guideImage = sheet.querySelector('img.species-guide-photo');
  if (guideImage) {
    const status = sheet.querySelector('.guide-photo-status');
    guideImage.addEventListener('error', () => {
      guideImage.hidden = true;
      status.hidden = false;
    });
    guideImage.addEventListener('load', () => {
      guideImage.hidden = false;
      status.hidden = true;
    });
    guideImage.fetchPriority = 'high';
    guideImage.src = guideImage.dataset.src;
  }
  document.body.appendChild(sheet);
  const unmountModel = mountSpeciesModel(sheet, speciesId, () => {
    closeViewer?.(false);
    sheet.querySelectorAll('audio').forEach(audio => audio.pause());
  });
  let coverRevision = 0;
  const unmountPersonalGuide = mountPersonalGuide(sheet, s, () => {
    const own = Boolean(sheet.querySelector('.signature-species-detail-hero.has-personal-cover'));
    sheet.querySelectorAll('[data-gallery-index]').forEach(button =>
      button.setAttribute('aria-pressed',String(!own && Number(button.dataset.galleryIndex) === galleryIndex)));
    const photoCount = sheet.querySelector('#guideGalleryCount');
    if (photoCount) photoCount.textContent = own ? 'Eigen foto' : (galleryIndex + 1) + ' / ' + gallery.length;
    const photoLabel = sheet.querySelector('#guideGalleryLabel');
    if (photoLabel) photoLabel.hidden = own;
    if (ctx?.collection) {
      ctx.media.delete(s.id);
      renderList(screenEl,undefined,ctx);
    }
    const revision = ++coverRevision;
    const generation = ctx?.listGeneration;
    const thumbs = screenEl.querySelectorAll(`.species-row[data-id="${s.id}"] .species-row__thumb, #rthumb-${s.id}`);
    for (const thumb of thumbs) {
      loadSpeciesThumb(s.id).then(url => {
        if (revision !== coverRevision || generation !== ctx?.listGeneration || ctx?.destroyed) {
          revokePhotoUrl(url);
        } else if (url) {
          mountSpeciesThumb(thumb, url, ctx);
        } else if (thumb.isConnected) {
          thumb.classList.remove('species-guide-thumb');
          thumb.innerHTML = '<span class="bird-placeholder">' + appIcon('bird') + '</span>';
        }
      });
    }
  });
  const panel = sheet.querySelector('.sheet');
  const photoPanel = sheet.querySelector('[data-photo-settings]');
  let photoSettingsMounted = false;
  sheet.classList.add('open'); // Immediately interactive, also before the first animation frame.
  const tabs = [...sheet.querySelectorAll('[data-sd-tab]')];
  let selectedTab = 'herkenning';
  function selectTab(key) {
    if (key !== 'herkenning') sheet.querySelectorAll('.sd-audio audio').forEach(audio => audio.pause());
    selectedTab = key;
    tabs.forEach(tab => {
      const active = tab.dataset.sdTab === key;
      tab.classList.toggle('is-active',active);
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex = active ? 0 : -1;
      sheet.querySelector('#sdPanel-' + tab.dataset.sdTab).hidden = !active;
    });
    if (key === 'waar' && !photoSettingsMounted) {
      photoSettingsMounted = true;
      const updateWeather = mountPhotoSettings(photoPanel, s);
      resolveLocation().then(async location => {
        if (closed || location.state === 'none') return;
        const current = await loadFieldWeather(location);
        if (!closed) updateWeather(current, location.state);
      }).catch(() => { /* Keep locally calculated settings available offline. */ });
    }
  }
  const jump = (tab,anchor) => {
    selectTab(tab);
    const target = sheet.querySelector('#' + anchor);
    if (!target) return;
    if (!target.matches('button')) target.tabIndex = -1;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
  };
  sheet.querySelector('.sd-tabs').addEventListener('click', event => {
    const tab = event.target.closest('[data-sd-tab]');
    if (tab) selectTab(tab.dataset.sdTab);
  });
  sheet.querySelector('.sd-tabs').addEventListener('keydown', event => {
    const tab = event.target.closest('[data-sd-tab]');
    if (!tab || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    let index = tabs.indexOf(tab);
    if (event.key === 'Home') index = 0;
    else if (event.key === 'End') index = tabs.length-1;
    else index = (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    selectTab(tabs[index].dataset.sdTab);
    tabs[index].focus();
  });
  const primaryVoice = sheet.querySelector('#sdVoice');
  const facts = sheet.querySelector('.guide-bird-facts');
  if (facts.querySelector('.sd-tile')) facts.hidden = false;
  const voiceJump = () => jump('herkenning','sdVoice');
  mountGuideAudio(sheet,primaryVoice,voiceJump);
  const detailStatus = sheet.querySelector('.guide-detail-feedback');
  const report = message => {
    detailStatus.hidden = false;
    detailStatus.textContent = message;
  };
  const favorite = sheet.querySelector('#guideDetailFavorite');
  setFavoriteState(favorite,s);
  favorite.addEventListener('click', () => {
    if (!toggleGuideFavorite(screenEl,ctx,s.id)) { report('Favoriet opslaan mislukt.'); return; }
    setFavoriteState(favorite,s);
    const rowFavorite = screenEl.querySelector(`[data-species-fav="${s.id}"]`);
    if (_onlyFavorites) renderList(screenEl,undefined,ctx);
    else if (rowFavorite) setFavoriteState(rowFavorite,s);
    screenEl.querySelector('#speciesFavoriteCount').textContent = getCollectionIds('species').size;
  });
  sheet.querySelector('#guideDetailShare').addEventListener('click',async () => {
    const url = shareGuideUrl(s.id);
    try {
      if (navigator.share) await navigator.share({title:s.nameNL + ' · Aviandra',url});
      else {
        await navigator.clipboard.writeText(url);
        report('Link naar de soort gekopieerd.');
      }
    } catch (error) {
      if (error.name === 'AbortError') return;
      report('');
      const label = document.createElement('label');
      label.textContent = 'Kopieer de gidslink';
      const input = document.createElement('input');
      input.readOnly = true;
      input.value = url;
      label.append(input);
      detailStatus.append(label);
      input.focus();
      input.select();
    }
  });
  sheet.querySelector('#guideMoreCompare')?.addEventListener('click', event => {
    const button = event.currentTarget;
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded',String(!expanded));
    button.textContent = expanded ? 'Bekijk allemaal' : 'Toon minder';
    sheet.querySelectorAll('[data-compare-extra]').forEach(card => { card.hidden = expanded; });
  });
  import('../../data/speciesLife.js').then(({ LIFE }) => {
    const life = LIFE[speciesId];
    if (!life || closed) return;
    const voice = sheet.querySelector('#sdVoice');
    const description = voice.querySelector('.sd-voice-text');
    if (description) {
      // Kennisprofiel: de gebronde zang/roep-tekst blijft staan; de grove veldgidsregel vervangt die niet.
      if (life.voice && !description.querySelector('[data-kb-voice]')) description.innerHTML = voiceText(life.voice);
    } else {
      voice.innerHTML = voicePanel(s, life.voice);
      mountGuideAudio(sheet,voice,voiceJump);
    }
    const months = [...monthSet(life.breeding?.months)];
    if (months.length) {
      const labels = months.map(month => MONTH_NAMES[month].slice(0,3));
      const continuous = months.every((month,index) => !index || month === months[index-1]+1);
      const short = continuous && labels.length > 1 ? labels[0] + ' – ' + labels.at(-1) : labels.join(', ');
      const breeding = facts.querySelector('.guide-breeding');
      breeding.querySelector('strong').textContent = short;
      breeding.hidden = false;
      facts.hidden = false;
    }
    sheet.querySelector('#sdPanel-status').innerHTML = statusPanel(s, life);
  }).catch(() => {});
  function close(animate = true) {
    if (closed) return;
    closed = true;
    if (animate) ctx?.rememberTarget?.({ speciesId: null, detailTab: null, linkedDetail: false });
    unmountModel?.();
    unmountPersonalGuide();
    sheet.querySelectorAll('audio').forEach(audio => audio.pause());
    closeViewer?.(false);
    document.removeEventListener('keydown',keyHandler);
    sheet.removeAttribute('data-route-detail');
    sheet.classList.remove('open');
    const cleanup = () => {
      sheet.remove();
      for (const url of photosUrls) revokePhotoUrl(url);
      photosUrls.clear();
      for (const url of personalAudioUrls.values()) URL.revokeObjectURL(url);
      personalAudioUrls.clear();
      if (ctx?.detailCleanup === close) ctx.detailCleanup = null;
      if (animate && !ctx?.destroyed && !ctx?.detailCleanup) {
        if (ctx.view === 'Historie' && !ctx.collection) renderList(screenEl,undefined,ctx);
        const replacement = triggerId && screenEl.querySelector(
          `[data-guide-bird="${CSS.escape(triggerId)}"],[data-id="${CSS.escape(triggerId)}"] .species-row__name`);
        const focus = returnFocus?.isConnected ? returnFocus : replacement || screenEl.querySelector('h1');
        focus?.focus({preventScroll:true});
        if (guideScroll) guideScroll.scrollTop = guideTop;
      }
    };
    if (animate && sheet.isConnected && !matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(cleanup,250);
    else cleanup();
  }
  if (ctx) ctx.detailCleanup = close;

  function back() {
    if (!previous) { close(); return; }
    close(false);
    openDetail(previous.id,screenEl,returnFocus,previous.linked,previous.tab,previous.previous,previous);
  }
  function keyHandler(event) {
    if (event.defaultPrevented || closeViewer || document.querySelector('.m3d-overlay[open], #addSightingSheet, .sd-guide-editor[open]')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (!closePhotoInfo(sheet)) back();
    }
    if (event.key !== 'Tab') return;
    const controls = [...panel.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select,summary,audio[controls]')]
      .filter(node => node.tabIndex >= 0 && node.getClientRects().length);
    if (!controls.length) return;
    const inside = panel.contains(document.activeElement);
    const end = event.shiftKey ? controls[0] : controls.at(-1);
    if (!inside || end === document.activeElement) {
      event.preventDefault();
      (event.shiftKey ? controls.at(-1) : controls[0]).focus();
    }
  }
  document.addEventListener('keydown',keyHandler);
  sheet.addEventListener('click',event => {
    if (event.target === sheet || event.target.closest('.signature-species-detail-close')) { back(); return; }
    const shortcut = event.target.closest('[data-guide-jump]');
    if (shortcut) { jump(shortcut.dataset.guideJump,shortcut.dataset.guideAnchor); return; }
    const thumb = event.target.closest('[data-gallery-index]');
    if (thumb) {
      const index = Number(thumb.dataset.galleryIndex);
      if (index === galleryIndex && !sheet.querySelector('.has-personal-cover')) openOverviewViewer(thumb,index);
      else {
        // Keep the user's preferred hero in its own mode. Tapping a guide image
        // opens the guide gallery without changing the saved personal preference.
        if (sheet.querySelector('.has-personal-cover')) openOverviewViewer(thumb,index);
        else setGalleryImage(index);
      }
      return;
    }
    const photo = event.target.closest('[data-guide-image]');
    if (photo) {
      if ((trialPhotos.length || galleryIndex > 0) && photo.matches('.sd-guide-stock .sd-hero-photo')) openOverviewViewer(photo,galleryIndex);
      else {
        const {items,index} = guideGallery(photo);
        openViewer(photo.dataset.guideImage,photo.querySelector('img')?.alt || s.nameNL,photo,items,index);
      }
    }
    const compare = event.target.closest('[data-compare-species]');
    if (compare) {
      if (previous?.id === compare.dataset.compareSpecies) { back(); return; }
      const snapshot = {
        id: speciesId, tab: selectedTab, linked: linkedDetail, previous,
        top: panel.scrollTop, galleryIndex, compareId: compare.dataset.compareSpecies,
        compareCard: Boolean(compare.closest('.guide-related')),
        showAll: sheet.querySelector('#guideMoreCompare')?.getAttribute('aria-expanded') === 'true',
      };
      close(false);
      openDetail(compare.dataset.compareSpecies,screenEl,returnFocus,false,undefined,snapshot);
    }
    const cmpTab = event.target.closest('[data-cmp-tab]');
    if (cmpTab) {
      const card = cmpTab.closest('.sd-cmp-card');
      const index = [...card.querySelectorAll('[data-cmp-tab]')].indexOf(cmpTab);
      card.querySelectorAll('[data-cmp-tab]').forEach((tab, i) => {
        tab.classList.toggle('is-active', i === index);
        tab.setAttribute('aria-selected', String(i === index));
      });
      card.querySelectorAll('[data-cmp-panel]').forEach((panel, i) => { panel.hidden = i !== index; });
    }
  });
  sheet.addEventListener('play', e => {
    if (!e.target.matches('audio')) return;
    sheet.querySelectorAll('audio').forEach(audio => { if (audio !== e.target) audio.pause(); });
  }, true);
  sheet.addEventListener('error', e => {
    if (e.target.matches('.sd-audio audio')) e.target.nextElementSibling.hidden = false;
    if (e.target.matches('.guide-gallery-thumb img')) {
      e.target.hidden = true;
      e.target.nextElementSibling.hidden = false;
    }
    if (e.target.matches('.guide-related img')) e.target.remove();
    if (e.target.matches('.sd-field-photo img')) {
      const fallback = document.createElement('small');
      fallback.className = 'sd-media-credit';
      fallback.textContent = 'Deze foto is nu niet beschikbaar.';
      e.target.closest('button').replaceWith(fallback);
    }
  }, true);

  function leaveFor(target) {
    const detailTab = sheet.querySelector('[data-sd-tab][aria-selected="true"]')?.dataset.sdTab;
    ctx?.rememberTarget?.({ speciesId, detailTab, linkedDetail });
    close(false);
    ctx?.onSearchSelect?.(target);
  }
  sheet.querySelector('#speciesDetailMedia').addEventListener('click', () => leaveFor({ route: 'media' }));

  sheet.querySelector('#speciesOwnAudioList').addEventListener('click', async event => {
    const button = event.target.closest('[data-private-audio-remove]');
    if (!button || button.disabled) return;
    if (button.dataset.confirm !== 'yes') {
      button.dataset.confirm = 'yes';
      button.textContent = 'Bevestig verwijderen';
      return;
    }
    button.disabled = true;
    try {
      const removedId = button.dataset.privateAudioRemove;
      await withDataLock(async () => {
        const current = await getPhoto(removedId);
        if (!current || !isSightingAudio(current) || !current.personalSpecies || current.speciesId !== speciesId) {
          throw new Error('De opname is intussen gewijzigd');
        }
        if (current.sightingId) {
          // De waarneming behoudt haar eigen audio. Alleen persoonlijke soortkoppeling vervalt.
          await changePhotos({ put: [{ ...current, personalSpecies: false, speciesId: null }] });
        } else {
          await changePhotos({ remove: [removedId] });
        }
      });
      const url = personalAudioUrls.get(removedId);
      if (url) URL.revokeObjectURL(url);
      personalAudioUrls.delete(removedId);
      button.closest('.sd-own-audio-item').remove();
      if (!sheet.querySelector('#speciesOwnAudioList').children.length) sheet.querySelector('#speciesOwnAudioSection').hidden = true;
    } catch (_) {
      button.disabled = false;
      button.textContent = 'Verwijderen mislukt, probeer opnieuw';
      button.dataset.confirm = '';
    }
  });

  sheet.querySelector('#speciesDetailPhotos').addEventListener('click',e => {
    const button=e.target.closest('[data-photo-index]');
    if (!button) return;
    const index=Number(button.dataset.photoIndex);
    const item=photoList[index];
    if (!item) return;
    openViewer(item.url, s.nameNL, button);
  });

  function setGalleryImage(index) {
    const photo = gallery[index];
    if (!photo || !guideImage || sheet.querySelector('.has-personal-cover')) return;
    galleryIndex = index;
    const hero = guideImage.parentElement;
    const src = assetUrl(photo.image);
    hero.dataset.guideImage = src;
    hero.dataset.photoLabel = guidePhotoRole(photo) || 'Hoofdfoto';
    hero.setAttribute('aria-label','Vergroot gidsfoto ' + (index + 1));
    guideImage.alt = photo.alt || s.nameNL;
    guideImage.hidden = false;
    guideImage.src = src;
    const credit = hero.parentElement.querySelector(':scope > .photo-info');
    credit?.remove();
    hero.insertAdjacentHTML('afterend',photoInfoMarkup(photo));
    sheet.querySelector('#guideGalleryCount').textContent = (index + 1) + ' / ' + gallery.length;
    const label = sheet.querySelector('#guideGalleryLabel');
    if (label) label.textContent = guidePhotoRole(photo) || 'Gidsfoto';
    sheet.querySelectorAll('[data-gallery-index]').forEach(button =>
      button.setAttribute('aria-pressed',String(Number(button.dataset.galleryIndex) === index)));
  }
  function openOverviewViewer(trigger,index) {
    const items = gallery.map(photo => ({
      url:assetUrl(photo.image), alt:photo.alt || s.nameNL,
      label:guidePhotoRole(photo), photoInfo:makePhotoCredit(photo), trigger,
    }));
    const item = items[index];
    const own = sheet.querySelector('[data-guide-slot="hero"] .sd-guide-own [data-guide-image]');
    if (own) {
      items.splice(1,0,{url:own.dataset.guideImage, alt:s.nameNL, label:'Mijn foto', trigger});
    }
    if (item) openViewer(item.url,item.alt,trigger,items,items.indexOf(item));
  }

  function openViewer(url, alt, trigger, items = null, index = 0) {
    closeViewer?.(false);
    closeViewer = openPhotoViewer({
      url, alt, trigger, items, index,
      photoInfo: trigger.parentElement.querySelector('.photo-info'),
      onClose: () => { closeViewer = undefined; },
    });
  }

  /** FOT-01/FOT-02: de zichtbare gidsfoto's uit dezelfde groep (kleedfoto's, vlucht, overige,
   * één vergelijkingspaar, of de hoofdfotoreeks) worden één doorbladerbare reeks. */
  function guideGallery(trigger) {
    const hero = trigger.closest('.signature-species-detail-image');
    const scope = hero || trigger.closest('.sd-cmp-panel, .sd-plumage-list, .sd-compare-grid');
    if (!scope) return {items: null, index: 0};
    const visible = [...scope.querySelectorAll('[data-guide-image]')]
      .filter(el => !el.hasAttribute('data-hero-extra') && el.getClientRects().length);
    const otherCover = hero && [...scope.querySelectorAll('.sd-guide-stock button[data-guide-image], .sd-guide-own button[data-guide-image]')]
      .find(el => !visible.includes(el));
    const extras = hero ? [...scope.querySelectorAll('[data-hero-extra]')] : [];
    const ordered = [...visible, ...(otherCover ? [otherCover] : []), ...extras];
    const items = ordered.map(el => ({
      url: el.dataset.guideImage,
      alt: el.querySelector('img')?.alt || el.dataset.alt || s.nameNL,
      label: guideTriggerLabel(el),
      photoInfo: el.hasAttribute('data-hero-extra') ? el.querySelector('.photo-info') : el.parentElement.querySelector('.photo-info'),
      trigger: visible.includes(el) ? el : trigger,
    }));
    return {items: items.length > 1 ? items : null, index: Math.max(0, ordered.indexOf(trigger))};
  }

  (async()=>{
    try {
      const [indexed, sightings] = await Promise.all([getPhotosBySpecies(speciesId),getSightings()]);
      if (closed || ctx?.destroyed) return;
      const privateAudio = indexed.filter(item => isSightingAudio(item) && item.personalSpecies === true &&
        item.speciesId === speciesId && item.blob instanceof Blob);
      const ownSection = sheet.querySelector('#speciesOwnAudioSection');
      const ownList = sheet.querySelector('#speciesOwnAudioList');
      if (privateAudio.length) {
        ownSection.hidden = false;
        for (const item of privateAudio) {
          const card = document.createElement('div');
          card.className = 'sd-own-audio-item';
          card.dataset.privateAudioId = item.id;
          const heading = document.createElement('strong');
          heading.textContent = item.filename || 'Eigen opname';
          const player = document.createElement('audio');
          player.controls = true;
          player.setAttribute('aria-label', 'Eigen opname van ' + s.nameNL);
          const url = URL.createObjectURL(item.blob);
          personalAudioUrls.set(item.id, url);
          player.src = url;
          const remove = document.createElement('button');
          remove.type = 'button';
          remove.dataset.privateAudioRemove = item.id;
          remove.textContent = 'Verwijder uit mijn soortgeluiden';
          card.append(heading, player, remove);
          ownList.append(card);
        }
      }
      const matches = sightings.filter(item=>item && item.speciesId===speciesId)
        .sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
      const recordIds = new Set(matches.map(item=>item.id));
      const linkedIds = new Set(matches.flatMap(item=>item.photoIds||[]));
      const photosById = new Map(indexed.filter(p=>recordIds.has(p.sightingId)||linkedIds.has(p.id)).map(p=>[p.id,p]));
      // Legacy sightings may only contain photoIds, no by_species index.
      const ids = [...new Set(matches.flatMap(item=>item.photoIds||[]))];
      for(const id of ids) {
        if (photosById.has(id)) continue;
        const photo = await getPhoto(id);
        if (closed || ctx?.destroyed) return;
        if (photo) photosById.set(photo.id,photo);
      }
      const imagePhotos = [...photosById.values()].filter(p=>p.blob instanceof Blob &&
        (p.blob.type||p.type||'').startsWith('image/'));
      const gallery=sheet.querySelector('#speciesDetailPhotos');
      if(!imagePhotos.length) {
        gallery.innerHTML='<p class="signature-species-empty-photo">Nog geen foto bij een waarneming.</p>';
      } else {
        imagePhotos.forEach(photo=>{
          const url=getPhotoUrl(photo);
          if(!url) return;
          photosUrls.add(url);
          const index=photoList.push({photo,url})-1;
          const button=document.createElement('button');
          button.type='button';
          button.className='signature-species-photo-tile';
          button.dataset.photoIndex=String(index);
          button.setAttribute('aria-label','Bekijk foto ' + (index+1) + ' van ' + s.nameNL);
          const img=document.createElement('img');
          img.alt=s.nameNL;
          img.loading='lazy';
          img.src=url;
          button.appendChild(img);
          gallery.appendChild(button);
        });
        gallery.querySelector('.detail-photos-loading')?.remove();
        const stock=sheet.querySelector('[data-guide-slot="hero"] .sd-guide-stock');
        if(stock && photoList[0] && !guidePhoto) {
          const img=document.createElement('img');
          img.alt=s.nameNL;
          img.src=photoList[0].url;
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'sd-hero-photo';
          button.dataset.guideImage = photoList[0].url;
          button.setAttribute('aria-label', 'Vergroot hoofdfoto');
          button.appendChild(img);
          stock.closest('.signature-species-detail-hero').classList.add('has-guide-photo');
          stock.replaceChildren(button);
        }
      }
      const stats=sightingStats(matches, loadPlaces());
      const mineStats=sheet.querySelector('#sdMineStats');
      mineStats.innerHTML=minePanel(stats,fmtDate);
      mineStats.querySelectorAll('[data-mine-method]').forEach(btn=>btn.addEventListener('click',()=>{
        leaveFor({ route: 'journal', speciesId: s.id, method: btn.dataset.mineMethod, resultsFirst: true });
      }));
      const where=sheet.querySelector('#sdWherePlaces');
      where.innerHTML=wherePlaces(stats.places);
      where.querySelectorAll('[data-place-id]').forEach(btn=>btn.addEventListener('click',()=>{
        leaveFor({ route: 'map', placeId: btn.dataset.placeId });
      }));
      where.querySelector('#sdShowOnMap')?.addEventListener('click',()=>{
        leaveFor({ route: 'map', speciesSearch: s.nameNL });
      });
      const rows=sheet.querySelector('#speciesDetailSightings');
      if(!matches.length) rows.innerHTML='<div class="signature-species-empty-photo">Nog geen waarnemingen vastgelegd voor deze soort.</div>';
      else {
        rows.innerHTML=matches.map(item=>
          '<button type="button" class="signature-species-sighting" data-sighting-id="'+escHtml(item.id)+'">' +
          '<span><strong>'+escHtml(fmtDate(item.date))+'</strong><small>'+escHtml(loadPlaces().find(p=>p.id===item.placeId)?.name || item.locationName || (Number.isFinite(item.lat)&&Number.isFinite(item.lon)?item.lat.toFixed(5)+', '+item.lon.toFixed(5):'Locatie niet vastgelegd'))+'</small><small><span class="sighting-method-text" data-observation-method="'+observationMethodKey(item)+'">'+escHtml(methodLabel(item))+'</span> · '+escHtml(sourceLabel(item))+'</small>' +
          (BREEDING_BEHAVIORS.includes(item.behavior) ? '<small class="sd-breeding-observation">'+escHtml(item.behavior)+'</small>' : '') +
          '</span><span aria-hidden="true">↗</span></button>').join('');
        // UX-02C: alle eigen waarnemingen van deze soort in Mijn waarnemingen (zoeken, filteren, beheren).
        rows.insertAdjacentHTML('beforeend','<button type="button" class="sd-all-sightings" id="sdAllSightings">'+
          'Bekijk in Mijn waarnemingen ('+matches.length+')</button>');
        rows.querySelector('#sdAllSightings').addEventListener('click',()=>{
          leaveFor({ route: 'sightings', speciesId: s.id });
        });
        rows.addEventListener('click',e=>{
          const btn=e.target.closest('[data-sighting-id]');
          const record=matches.find(item=>item.id===btn?.dataset.sightingId);
          if (!record) return;
          leaveFor({ route: 'sightings', sightingId: record.id, speciesId: s.id });
        });
      }
    } catch (_) {
      if(closed) return;
      const gallery=sheet.querySelector('#speciesDetailPhotos');
      if(gallery) gallery.innerHTML='<div class="signature-species-empty-photo">De eigen foto’s konden niet worden geladen.</div>';
      const rows=sheet.querySelector('#speciesDetailSightings');
      if(rows) rows.innerHTML='<div class="signature-species-empty-photo">Waarnemingen tijdelijk niet beschikbaar.</div>';
    }
  })();
  selectTab(tabs.some(tab => tab.dataset.sdTab === detailTab) ? detailTab : 'herkenning');
  if (restoreView) {
    if (restoreView.showAll) sheet.querySelector('#guideMoreCompare')?.click();
    if (restoreView.galleryIndex) setGalleryImage(restoreView.galleryIndex);
    panel.scrollTop = restoreView.top;
    const selector = (restoreView.compareCard ? '.guide-related ' : '#sdPanel-herkenning ') + '[data-compare-species="' + CSS.escape(restoreView.compareId) + '"]';
    (sheet.querySelector(selector) || sheet.querySelector('.signature-species-detail-close')).focus({preventScroll:true});
  } else sheet.querySelector('.signature-species-detail-close').focus({preventScroll:true});
}

// ── Iconen ─────────────────────────────────────────────────────
function escHtml(s) {
  return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function fmtDate(dateStr) {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch { return dateStr; }
}

const REGION_TAG_LABELS = {
  stedelijk:'Stedelijk', agrarisch:'Agrarisch', bos:'Bos',
  heide:'Heide', duinen:'Duinen', kust:'Kust', wad:'Wad',
  polder:'Polder', rivierengebied:'Rivierengebied',
  moeras:'Moeras', rietland:'Rietland', zee:'Zee', struweel:'Struweel',
};
function regionTagLabel(tag) {
  return REGION_TAG_LABELS[tag] || tag;
}
