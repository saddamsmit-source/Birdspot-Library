/** Soortengids, persoonlijke collectie en gedeelde soortdetailroute. */
import { SPECIES, CATEGORY_LABELS, REGIONS, searchSpecies, activeCategories, CATEGORY_BADGES } from '../../data/species.js';
import { EXTREME_CASE_LIMIT, VAGRANT_GROUP, VAGRANT_SOURCE, isRegularGuideBird, vagrantEvidence } from '../../data/vagrants.js';
import { localeId, speciesName, speciesNames, t, th } from '../../services/locale.js';
import { normalizeSearch } from '../sightings/sightingQuery.js';
import { blueTitTrialPhotos } from './blueTitPhotoTrial.js';
import { guideHeroPhoto, guideThumbnail, guideCatalogueCover, guideGalleryPhotos, voicePanel, voiceText, statusPanel } from './detailSections.js';
import { SEASONS, SEASON_ORDER, toggleSeason, seasonPeriod, presentIn, periodMonthsText, isYearRound, monthSet, MONTH_NAMES } from '../../data/seasons.js';
import { getPhotosBySpecies, getPhoto, changePhotos, isSightingAudio, isPersonalGuidePhoto } from '../../data/db.js';
import { withDataLock } from '../../data/dataLock.js';
import { getSightings, getSightingsSnapshot }                 from '../../data/sightings.js';
import { getPhotoUrl, revokePhotoUrl }  from '../../utils/photoUrl.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { appIcon } from '../../utils/icons.js';
import { escHtml } from '../../utils/html.js';
import { getCollectionIds, toggleCollectionItem } from '../../storage/collections.js';
import { mountSpeciesModel } from './model3dEntry.js';

import { GUIDE_PHOTOS } from './guidePhotos.js';
import { GUIDE_GROUP_COVERS } from './guideMedia.js';
import { closePhotoInfo } from '../../utils/photoInfo.js';
import {
  collectionStats, cycleGuideFocus, groupByFamily, guideGroups, guidePicture, guideViews, nl,
  preferredGuideLayout, preferredView, readRecentGuideIds, recentGuideKey,
  saveGuideLayout, saveGuideView, saveRecentGuideIds, speciesById,
} from './guideViews.js';
import { mountGuideAudio } from './guideAudio.js';
import { openPhotoViewer } from '../../utils/photoViewer.js';
import { createSpeciesDetail } from './speciesDetailTemplate.js';
import { guideRecognition } from './guideRecognition.js';
import { mountGuidePhotoGallery } from './guidePhotoGallery.js';
import { openGuidePhotoCompare } from './guidePhotoCompare.js';
import { openGuideComparison } from './guideComparisonView.js';
import { mountMonthMap } from './guideMonthMap.js';
import { loadFieldWeather } from '../../services/fieldWeather.js';
import { FIELD_REFRESH_MS, resolveLocation } from '../../services/location.js';
import { photoConditionsMarkup } from '../photography/conditions.js';

import { speciesTally } from '../sightings/evidence.js';
import { openSpeciesPicker } from '../sightings/speciesPicker.js';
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
const mapPositions = new Map();
let collectionLayoutObserver;

function observeCollectionTabs(tabs) {
  if (typeof ResizeObserver === 'undefined') return;
  collectionLayoutObserver?.disconnect();
  const fitTabs = () => {
    const width = tabs.getBoundingClientRect().width;
    if (!width) return;
    const gap = parseFloat(getComputedStyle(tabs).columnGap);
    const columnWidth = (width - 3 * gap) / 4;
    const range = document.createRange();
    const fits = columnWidth >= 44 && [...tabs.children].every(button => {
      const style = getComputedStyle(button);
      const inset = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) +
        parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
      const label = button.firstChild;
      for (const word of label.data.matchAll(/\S+/g)) {
        range.setStart(label, word.index);
        range.setEnd(label, word.index + word[0].length);
        if (range.getBoundingClientRect().width + inset > columnWidth - 1) return false;
      }
      return true;
    });
    tabs.classList.toggle('guide-collection--four-columns', fits);
  };
  collectionLayoutObserver = new ResizeObserver(fitTabs);
  collectionLayoutObserver.observe(tabs);
  document.fonts.ready.then(fitTabs);
}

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
  menu.querySelector('summary strong').textContent = t(filterLabel(id));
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
        <span class="species-filter__label">${appIcon(filterIcons[id])}${th(label)}</span>
        <strong>${th(filterLabel(id))}</strong>
      </summary>
      <div class="species-filters ${variant}" id="${id}" role="group" aria-label="${th(label)}">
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

const guideImage = bird => guideHeroPhoto(bird.id);
let speciesLife;
const emptyThumb = () => '<span class="bird-placeholder">' + appIcon('bird') + ("<small>" + th("Foto ontbreekt") + "</small></span>");
const thumbnailPath = photo => photo.thumb || photo.thumbnail || photo.preview || photo.image;

function mountSpeciesThumb(container, url, fallbackUrl) {
  const img = document.createElement('img');
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.className = 'species-guide-photo';
  container.classList.add('species-guide-thumb');
  img.addEventListener('error', () => {
    if (img.parentNode !== container) return;
    if (fallbackUrl && fallbackUrl !== url) {
      mountSpeciesThumb(container, fallbackUrl);
      return;
    }
    container.classList.remove('species-guide-thumb');
    container.innerHTML = emptyThumb();
  }, { once: true });
  img.src = assetUrl(url);
  container.replaceChildren(img);
}

// ── Render entrypoint ──────────────────────────────────────────
export function renderSpecies(el, { speciesId, listYear, listMonth, listAll, discoveryIds, linkedDetail, detailTab, detailReturn, guideQuery, guideState, rememberTarget, onSearchSelect, returnToEntry } = {}) {
  if (_speciesCtx?.cleanup) _speciesCtx.cleanup();
  _searchQuery = guideQuery ?? '';
  const ctx = { destroyed:false, detailCleanup:null, returnToEntry, cleanup:null, filterEvents:new AbortController(), rememberTarget, onSearchSelect };
  _speciesCtx = ctx;
  const state = guideState || {};
  _currentCategory = FILTER_CATEGORIES.some(([key]) => key === state.category) ? state.category : ALL;
  _currentRegions = Array.isArray(state.regions) ? state.regions.filter(key => REGIONS[key]) : [];
  _seasons = Array.isArray(state.seasons) ? state.seasons.filter(key => SEASONS[key]) : [];
  _onlyFavorites = Boolean(state.favorites);
  _hideYearRound = Boolean(state.hideYearRound);
  Object.assign(ctx, {
    view: guideViews.includes(state.view) ? state.view : preferredView(),
    layout: preferredGuideLayout(),
    group: guideGroups.some(group => group.id === state.group) ? state.group : groupByFamily.get(state.family || state.group) || '',
    pageLimit: state.pageLimit === -1 ? Infinity : state.pageLimit || LIST_PAGE,
    collection: collectionModes.includes(state.collection) ? state.collection : '',
    lastCollection: collectionModes.includes(state.lastCollection) ? state.lastCollection : 'mine',
    collectionGroup: groupsById.has(state.collectionGroup) ? state.collectionGroup : '10',
    collectionQuery: state.collectionQuery || '', groupScroll: state.groupScroll, collectionGroupScroll: state.collectionGroupScroll,
    vagrantSection: Object.hasOwn(vagrantSections, state.vagrantSection) ? state.vagrantSection : '',
    vagrantFocus: Object.hasOwn(vagrantSections, state.vagrantFocus) ? state.vagrantFocus : '',
    recentIds: readRecentGuideIds(), recentCollapsed: Boolean(state.recentCollapsed),
    filterMode: '',
  });
  const seenIds = getObservedIds();

  const scopedYear=Number.isInteger(listYear)&&listYear>=1900&&listYear<=2100;
  const month=Number.isInteger(listMonth)&&listMonth>=1&&listMonth<=12?listMonth:null;
  if (scopedYear) {
    ctx.yearList=speciesTally(guideSightings().filter(s=>{
      const day=validDay(s.date);
      return day?.slice(0,4)===String(listYear)&&(!month||Number(day.slice(5,7))<=month);
    })).counting;
    if(Array.isArray(discoveryIds)) {
      ctx.yearList=new Set(discoveryIds.filter(id=>ctx.yearList.has(id)));
    }
    ctx.yearLabel=Array.isArray(discoveryIds)?t('Recente ontdekkingen in {year}',{year:listYear}):month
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
        <h1 class="sr-only" tabindex="-1">${th("Soortengids")}</h1>
        <div class="guide-main-tabs" role="tablist" aria-label="${th("Soorten")}">
          <button type="button" role="tab" id="guideCatalogue" data-guide-tab="catalogue" aria-controls="guideContent">${th("Soortengids")}</button>
          <button type="button" role="tab" id="speciesCollection" data-guide-tab="personal" aria-controls="guideContent">${th("Mijn soorten")}</button>
        </div>
        <p id="speciesSub" class="sr-only">${th("Vogels van Nederland")}</p>
      </header>
      <div id="guideContent" role="tabpanel">
      <div class="species-toolbar">
        ${ctx.yearList ? `<div class="phase3-route-scope" id="speciesYearScope" aria-label="${th("Soortenlijstfilter")}">
          <strong>${ctx.yearLabel}</strong><button type="button" id="speciesClearYear">${th("Wis lijstbereik")}</button></div>` : ''}
        <div class="species-search-row">
          <form class="species-search-wrap" role="search">
            ${appIcon('search', 'species-search-icon')}
            <input id="speciesSearch" class="species-search" type="search" enterkeyhint="search"
              placeholder="${th("Zoek op soort")}" aria-label="${th("Zoek soort, familie of gebied")}" autocomplete="off"
              value="${escHtml(ctx.collection ? ctx.collectionQuery : _searchQuery)}">
          </form>
          <button id="speciesFilterPanelToggle" class="species-filter-button" type="button" aria-label="${th("Alle filters")}" aria-expanded="false" aria-controls="speciesFilterPanel">
            ${appIcon('filter')} <span>${th("Filters")}</span> <small id="speciesFilterCount" hidden></small>
          </button>
        </div>
        <div class="guide-quick" aria-label="${th("Snelfilters")}">
          <button class="guide-button" type="button" id="guideAll">${appIcon('grid')}<span>${th("Alle soorten")}</span></button>
          ${[['group','bird','Groep'],['status','shield','Status'],['region','pin','Regio']].map(([key,icon,label]) =>
            `<button class="guide-button" type="button" data-quick-filter="${key}" aria-controls="speciesFilterPanel" aria-expanded="false">${appIcon(icon)}<span>${th(label)}</span>${appIcon('chevronDown')}</button>`).join('')}
        </div>
        <div class="species-filter-menus" id="speciesFilterPanel" hidden>
          <div class="guide-filter-head"><strong id="guideFilterTitle">${th("Filters")}</strong><button type="button" class="guide-button" id="guideFilterClose">${th("Gereed")}</button></div>
          <div class="guide-group-filter" data-filter-kind="group">
            <label for="guideGroupFilter">${th("Groep")}</label>
            <select id="guideGroupFilter"><option value="">${th("Alle groepen")}</option>${guideGroups.map(group => `<option value="${group.id}">${escHtml(groupTitle(group, true))}</option>`).join('')}</select>
          </div>
          ${filterMenu('speciesFilters', 'Status', FILTER_CATEGORIES.map(([key, lbl]) => `
            <button type="button" class="filter-chip" data-cat="${key}">${th(lbl)}</button>`).join(''))}
          ${filterMenu('gebiedFilters', 'Regio', Object.entries(REGIONS).map(([key, region]) =>
            `<button type="button" class="filter-chip filter-chip--gebied" data-region="${key}">${appIcon(regionIcons[key])}<span>${th(region.label)}</span></button>`).join('') +
            ("<button type=\"button\" class=\"filter-chip\" id=\"speciesClearRegions\">" + th("Wis gebieden") + "</button>"), 'species-filters--gebied')}
          ${filterMenu('seizoenFilters', 'Seizoen', SEASON_ORDER.map(key =>
            `<button type="button" class="filter-chip filter-chip--seizoen" data-season="${key}">${appIcon(seasonIcons[key])}<span>${th(SEASONS[key].label)}</span></button>`).join('') +
            ("<button type=\"button\" class=\"filter-chip filter-chip--seizoen\" id=\"seasonHideYearRound\">" + th("Zonder jaarrondvogels") + "</button>"), 'species-filters--seizoen')}
          <button id="speciesOnlyFavorites" class="guide-button" type="button" data-filter-kind="favorites" aria-label="${th("Alleen mijn favorieten")}">
            ${appIcon('star')} ${th("Favorieten")} <span id="speciesFavoriteCount">${favoriteCount}</span>
          </button>
        </div>
        <div class="guide-active-filters" id="guideActiveFilters" aria-label="${th("Actieve filters")}" hidden></div>
        <p class="species-season-hint" id="seasonHint" aria-live="polite" hidden></p>
      </div>
      <div id="guideViewTabs" class="guide-view-tabs">
        <div class="guide-view-options" role="group" aria-label="${th("Gidsweergave")}">
          ${guideViews.map(view => `<button type="button" class="guide-button" data-guide-view="${view}">${th(view)}</button>`).join('')}
        </div>
        <div class="guide-view-tools">
          <div id="guideAlphabet"></div>
          <div class="guide-layout-picker" role="group" aria-label="${th("Weergave van soorten")}">
            <button type="button" class="guide-button" data-guide-layout="list" aria-label="${th("Lijst")}" aria-controls="speciesList">${appIcon('list')}</button>
            <button type="button" class="guide-button" data-guide-layout="grid" aria-label="${th("Raster")}" aria-controls="speciesList">${appIcon('grid')}</button>
          </div>
        </div>
      </div>
      <div id="guideCollectionTabs" class="guide-view-tabs" role="group" aria-label="${th("Collectieweergave")}" hidden>
        <button type="button" class="guide-button" data-collection="mine">${th("Geregistreerd")}</button>
        <button type="button" class="guide-button" data-collection="discover">${th("Nog ontdekken")}</button>
        <button type="button" class="guide-button" data-collection="groups">${th("Groepen")}</button>
        <button type="button" class="guide-button" data-collection="vagrants">${th("Dwaalgasten")}</button>
      </div>
      <p class="sr-only" id="guideResultCount" role="status"></p>
      <section id="guideSecondary"></section>
      <section id="guideRecent" class="guide-recent" aria-labelledby="guideRecentTitle" hidden></section>
      <p class="sr-only" id="guideRecentStatus" role="status"></p>
      <div id="speciesList" class="species-list"></div>
      <p class="species-save-status" id="speciesFavoriteStatus" role="status" hidden></p>
      <div class="guide-other-routes">
        <button id="speciesOpenSightings" class="guide-button" type="button" aria-label="${th("Mijn waarnemingen")}">${appIcon('observations')} ${th("Waarnemingen")}</button>
        <button id="speciesOpenMedia" class="guide-button" type="button" aria-label="${th("Mijn fotocollectie")}">${appIcon('media')} ${th("Foto’s")}</button>
      </div>
      </div>
    </div>`;
  renderList(el, seenIds, ctx);
  observeCollectionTabs(el.querySelector('#guideCollectionTabs'));
  renderGuideRecent(el, ctx);
  bindEvents(el, ctx);
  if (ctx.vagrantFocus && !ctx.vagrantSection) {
    el.querySelector(`[data-vagrant-section="${ctx.vagrantFocus}"]`)?.focus({preventScroll:true});
  }
  el.querySelector('#speciesClearYear')?.addEventListener('click', () => {
    ctx.yearList=null;
    ctx.yearLabel=null;
    el.querySelector('#speciesYearScope').remove();
    rememberTarget?.({listYear:null,listMonth:null,listAll:false,discoveryIds:null});
    renderList(el,seenIds,ctx);
    el.querySelector('#speciesSearch').focus({preventScroll:true});
  });
  // K5: vanaf de kaart direct een soort openen
  let open = speciesId;
  try {
    open ||= sessionStorage.getItem('birdspot-open-species');
    sessionStorage.removeItem('birdspot-open-species');
  } catch (_) {}
  if (open) openDetail(open, el, {
    linkedDetail: linkedDetail === true, detailTab, previous: detailReturn?.previous,
    restoreView: detailReturn, browse: detailReturn?.browse,
  });

  ctx.cleanup = () => {
    if (ctx.destroyed) return;
    ctx.destroyed = true;
    ctx.filterEvents.abort();
    ctx.detailCleanup?.(false);
    if (_speciesCtx === ctx) {
      resetGuideFilters();
      _speciesCtx = null;
    }
  };
  return ctx.cleanup;
}

const LIST_PAGE = 60;
const groupsById = new Map(guideGroups.map(group => [group.id,group]));
const collectionModes = ['mine', 'discover', 'groups', VAGRANT_GROUP.id];
const vagrantSections = {
  scarce: ['Schaarse bezoekers', 'Af en toe bevestigd in Nederland, soms met jaren ertussen.'],
  extreme: ['Extreem zeldzaam', 'Uitzonderlijk weinig bevestigde Nederlandse gevallen.'],
  historic: ['Historische vermeldingen', 'Aanvaarde historische gevallen uit de negentiende eeuw.'],
};
const groupKey = ctx => ctx.collection === 'groups' ? 'collectionGroup' : 'group';
const isVagrantView = ctx => ctx.collection === VAGRANT_GROUP.id
  || ((!ctx.collection || ctx.collection === 'groups') && ctx[groupKey(ctx)] === VAGRANT_GROUP.id);
const groupTitle = (group, select = false) => group.id === VAGRANT_GROUP.id ? t(group.label)
  : select ? `${group.id}. ${t(group.label)}` : t('Groep {number}', { number: group.id });

function guideScope(ctx) {
  const favorites = getCollectionIds('species');
  const period = seasonPeriod(_seasons);
  const personal = Boolean(ctx.collection);
  const vagrants = isVagrantView(ctx);
  const filters = !personal && !vagrants;
  const group = !personal || ctx.collection === 'groups' ? ctx[groupKey(ctx)] : '';
  const query = normalizeSearch(personal ? ctx.collectionQuery : _searchQuery);
  return searchSpecies('', filters && _currentCategory !== ALL ? _currentCategory : null, filters ? _currentRegions : [])
    .filter(bird => !query || [...speciesNames(bird), bird.family, t(bird.family), ...(bird.regions ?? [])]
      .some(name => normalizeSearch(name).includes(query)))
    .filter(bird => vagrants || !ctx.yearList || ctx.yearList.has(bird.id))
    .filter(bird => vagrants ? vagrantEvidence(bird)
      : !group || (isRegularGuideBird(bird) && groupByFamily.get(bird.family) === group))
    .filter(bird => !filters || ((!_onlyFavorites || favorites.has(bird.id)) && presentIn(bird, period)
      && !(_seasons.length && _hideYearRound && isYearRound(bird))))
    .sort((a,b) => speciesName(a).localeCompare(speciesName(b), localeId()));
}

function guideTarget(ctx) {
  return { guideQuery: _searchQuery, guideState: {
    view: ctx.view, collection: ctx.collection, group: ctx.group, collectionQuery: ctx.collectionQuery,
    collectionGroup: ctx.collectionGroup, collectionGroupScroll: ctx.collectionGroupScroll,
    groupScroll: ctx.groupScroll, pageLimit: Number.isFinite(ctx.pageLimit) ? ctx.pageLimit : -1,
    category: _currentCategory, regions: _currentRegions, seasons: _seasons, favorites: _onlyFavorites,
    hideYearRound: _hideYearRound, recentCollapsed: ctx.recentCollapsed,
    vagrantSection: ctx.vagrantSection, vagrantFocus: ctx.vagrantFocus,
    lastCollection: ctx.lastCollection,
  } };
}

function rememberGuide(ctx) {
  ctx.rememberTarget?.(guideTarget(ctx));
}

function syncGuideLayout(el, layout) {
  for (const button of el.querySelectorAll('[data-guide-layout]')) {
    button.setAttribute('aria-pressed', String(layout === button.dataset.guideLayout));
  }
}

function syncGuideControls(el, ctx) {
  const filter = [
    ...(ctx.group ? [['group',groupTitle(groupsById.get(ctx.group))]] : []),
    ...(_currentCategory !== ALL ? [['status', CATEGORY_LABELS[_currentCategory]]] : []),
    ..._currentRegions.map(key => ['region-'+key,REGIONS[key].label]),
    ...(_seasons.length ? [['season',seasonPeriod(_seasons)?.label]] : []),
    ...(_onlyFavorites ? [['favorites','Favorieten']] : []),
  ];
  el.querySelector('#guideAll').setAttribute('aria-pressed', String(!filter.length));
  const visibleFilters = ctx.view === 'Groepen' ? filter.filter(([key]) => key !== 'group') : filter;
  const badges = el.querySelector('#guideActiveFilters');
  const focused = document.activeElement?.dataset.guideClear;
  const previous = [...badges.querySelectorAll('button')].map(button => button.dataset.guideClear);
  badges.innerHTML = visibleFilters.map(([key,label]) =>
    `<button type="button" class="guide-button" data-guide-clear="${key}" aria-label="${th('Wis filter {name}', { name: t(label) })}">${th(label)} ${appIcon('close')}</button>`).join('');
  if (focused && previous.includes(focused)) {
    (badges.querySelector(`[data-guide-clear="${focused}"]`) || el.querySelector('#guideAll')).focus({preventScroll:true});
  }
  const count = el.querySelector('#speciesFilterCount');
  count.textContent = filter.length;
  count.hidden = !filter.length;
  el.querySelector('#guideGroupFilter').value = ctx.group;
  el.querySelectorAll('[data-quick-filter]').forEach(button => {
    const key = button.dataset.quickFilter;
    button.classList.toggle('has-selection', Boolean({group:ctx.group, status:_currentCategory!==ALL, region:_currentRegions.length}[key]));
    button.setAttribute('aria-expanded', String(ctx.filterMode === key));
  });
  const selected = (button,on) => {
    button.classList.toggle('active', on);
    button.setAttribute('aria-pressed', String(on));
  };
  el.querySelectorAll('[data-guide-view]').forEach(button => selected(button, ctx.view === button.dataset.guideView));
  syncGuideLayout(el, ctx.layout);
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
  hint.textContent = period ? period.label + ': ' + periodMonthsText(period) + (_hideYearRound ? t(" · zonder jaarrondvogels") : '') : '';
  const isCollection = Boolean(ctx.collection);
  el.querySelector('h1').textContent = isCollection ? t("Mijn soorten") : t("Soortengids");
  el.querySelector('.guide-quick').hidden = isCollection;
  el.querySelector('#speciesFilterPanelToggle').hidden = isCollection;
  badges.hidden = isCollection || !visibleFilters.length;
  hint.hidden = isCollection || !period;
  const tabs = el.querySelectorAll('[data-guide-tab]');
  for (const tab of tabs) {
    const active = isCollection === (tab.dataset.guideTab === 'personal');
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  }
  el.querySelector('#guideContent').setAttribute('aria-labelledby', isCollection ? 'speciesCollection' : 'guideCatalogue');
  el.querySelector('#speciesSub').textContent = ctx.yearLabel || (isCollection ? t("Jouw vogelwaarnemingen") : t("Vogels van Nederland"));
  el.querySelector('#guideViewTabs').hidden = isCollection;
  el.querySelector('#guideCollectionTabs').hidden = !isCollection;
}

function groupOverview(secondary,ctx) {
  const groupId = ctx[groupKey(ctx)];
  const scrollKey = ctx.collection === 'groups' ? 'collectionGroupScroll' : 'groupScroll';
  const catalogue = scrollKey === 'groupScroll';
  let strip = secondary.querySelector('.guide-family-strip');
  if (strip?.dataset.scope !== scrollKey) {
    secondary.innerHTML = `
      <div class="guide-family-strip" role="group" aria-label="${th("Blader door vogelgroepen")}"></div>
      <div class="guide-group-controls"><h2></h2><p></p><small class="guide-group-credit" hidden></small></div>`;
    strip = secondary.querySelector('.guide-family-strip');
    strip.dataset.scope = scrollKey;
    strip.innerHTML = guideGroups.map(group => {
      const cover = GUIDE_GROUP_COVERS[group.id];
      const bird = SPECIES.find(bird => bird.nameNL === group.featured && group.families.includes(bird.family));
      const photo = cover || (bird ? guideImage(bird) : null);
      const ratio = catalogue && cover ? ` style="--guide-cover-ratio:${cover.width}/${cover.height}"` : '';
      return `<button type="button" data-guide-group="${group.id}"${cover ? ' data-guide-cover' : ''}${ratio}>
        ${guidePicture(photo)}<span class="guide-group-number">${escHtml(groupTitle(group))}</span>
        ${group.id === VAGRANT_GROUP.id ? '' : `<span class="guide-group-name sr-only">${escHtml(t(group.label))}</span>`}</button>`;
    }).join('');
    strip.addEventListener('scroll', () => { ctx[scrollKey] = strip.scrollLeft; }, {passive:true});
    if (Number.isFinite(ctx[scrollKey])) strip.scrollLeft = ctx[scrollKey];
  }
  if (strip.dataset.active !== groupId) {
    const selected = strip.querySelector(`[data-guide-group="${groupId}"]`);
    const revealSelection = !Number.isFinite(ctx[scrollKey]) || (!catalogue && strip.dataset.active !== undefined);
    strip.dataset.active = groupId;
    for (const button of strip.querySelectorAll('[data-guide-group]')) {
      button.setAttribute('aria-pressed', String(button === selected));
    }
    if (selected && revealSelection) {
      strip.scrollLeft = catalogue ? selected.offsetLeft - strip.firstElementChild.offsetLeft
        : selected.offsetLeft + selected.offsetWidth - strip.clientWidth;
    }
  }
  const group = groupsById.get(groupId);
  const isVagrantGroup = groupId === VAGRANT_GROUP.id;
  const cover = GUIDE_GROUP_COVERS[groupId];
  const controls = secondary.querySelector('.guide-group-controls');
  const title = controls.querySelector('h2');
  const label = controls.querySelector('p');
  controls.hidden = isVagrantGroup && !cover;
  title.hidden = label.hidden = isVagrantGroup;
  title.textContent = group ? groupTitle(group) : t('Alle groepen');
  label.textContent = group && !isVagrantGroup ? t(group.label) : '';
  const credit = controls.querySelector('.guide-group-credit');
  credit.hidden = !cover;
  credit.textContent = cover?.visibleCredit || '';
}

function speciesCount(total) { return t(total === 1 ? '{count} soort' : '{count} soorten', { count: total }); }
const initial = bird => speciesName(bird).normalize('NFD').replace(/\p{M}/gu,'')[0].toLocaleUpperCase(localeId());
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

function setRecentExpanded(section, expanded) {
  const toggle = section.querySelector('#guideRecentToggle');
  toggle.setAttribute('aria-expanded', String(expanded));
  toggle.setAttribute('aria-label', expanded ? t("Recent bekeken inklappen") : t("Recent bekeken uitklappen"));
  section.querySelector('#guideRecentCards').hidden = !expanded;
}

function renderGuideRecent(el, ctx) {
  const section = el.querySelector('#guideRecent');
  section.hidden = Boolean(ctx.collection || !ctx.recentIds.length);
  if (section.hidden) { section.replaceChildren(); return; }
  section.innerHTML = `
    <header class="guide-recent-header">
      <h2 id="guideRecentTitle">${appIcon('history')}<span>${th("Recent bekeken")}</span></h2>
      <button type="button" class="guide-button" id="guideRecentClear" aria-label="${th("Kijkgeschiedenis wissen")}">${th("Wissen")}</button>
      <button type="button" class="guide-button" id="guideRecentToggle" aria-controls="guideRecentCards">${appIcon('chevronDown')}</button>
    </header>
    <div id="guideRecentCards" class="guide-recent-cards">
      ${ctx.recentIds.map(id => {
        const bird = speciesById.get(id);
        return `<button type="button" class="guide-recent-card" data-guide-recent-bird="${id}">
          ${guidePicture(guideImage(bird))}<strong>${escHtml(speciesName(bird))}</strong></button>`;
      }).join('')}
    </div>`;
  setRecentExpanded(section, !ctx.recentCollapsed);
}

function resultButton(el, speciesId) {
  const id = CSS.escape(speciesId);
  return el.querySelector(`#speciesList [data-guide-bird="${id}"],#speciesList [data-id="${id}"] .species-row__name`);
}

function renderList(el, seenIds = getObservedIds(), ctx = _speciesCtx) {
  if (!ctx || ctx.destroyed) return;
  syncGuideControls(el, ctx);
  const list = el.querySelector('#speciesList');
  const count = el.querySelector('#guideResultCount');
  const secondary = el.querySelector('#guideSecondary');
  const letters = el.querySelector('#guideAlphabet');
  const source = guideScope(ctx);
  const collection = ctx.collection;
  const grouped = collection === 'groups' || (!collection && ctx.view === 'Groepen');
  const vagrants = isVagrantView(ctx);
  const isAlphabet = !collection && !grouped && !vagrants;
  let results = source;
  let tallies;
  if (grouped && !ctx.vagrantSection) groupOverview(secondary,ctx);
  else secondary.replaceChildren();
  if (collection && !vagrants) {
    tallies = collectionStats(guideSightings());
    results = source.filter(bird => collection === 'discover' ? isRegularGuideBird(bird) && !tallies.has(bird.id)
      : tallies.has(bird.id));
  }
  if (!collection && !ctx.yearList) {
    const seen = source.filter(bird => seenIds.has(bird.id)).length;
    el.querySelector('#speciesSub').textContent = t("Nederland · ") + seen + '/' + source.length + t(" soorten waargenomen");
  }
  if (!collection && _seasons.length) el.querySelector('#seasonHint').append(' · ' + speciesCount(results.length));
  count.textContent = speciesCount(results.length);
  const buckets = isAlphabet ? alphabet(results) : new Map();
  ctx.results = results;
  const selectedLetter = letters.querySelector('select')?.value || '';
  letters.innerHTML = buckets.size ? `<label class="sr-only" for="guideLetter">${th("Ga naar letter")}</label>
    <select id="guideLetter"><option value="">${th("Ga naar letter")}</option>${[...buckets.keys()].map(letter => `<option>${letter}</option>`).join('')}</select>` : '';
  if (buckets.has(selectedLetter) && letters.firstElementChild) letters.querySelector('select').value = selectedLetter;
  list.className = 'species-list';
  if (vagrants) {
    list.classList.toggle('guide-catalogue-grid', ctx.layout === 'grid');
    ctx.results = renderVagrants(list, results, ctx);
    return;
  }
  if (collection) list.classList.add('guide-grid', 'guide-collection-grid');
  else if (ctx.layout === 'grid') list.classList.add('guide-catalogue-grid');
  list.classList.toggle('guide-group-results', grouped);
  const shown = results.slice(0,ctx.pageLimit);
  if (!shown.length) {
    const message = collection === 'mine' && !tallies?.size ? 'Je hebt nog geen soorten geregistreerd.'
      : 'Geen soorten gevonden binnen deze selectie.';
    list.innerHTML = `<div class="guide-empty">${appIcon(collection ? 'book' : 'search')}<p>${th(message)}</p>
      ${(collection ? ctx.collectionQuery : _searchQuery) ? ("<button class=\"guide-button\" type=\"button\" id=\"guideClearSearch\">" + th("Wis zoekterm") + "</button>") : ''}
      ${!collection && (ctx.group || _currentCategory !== ALL || _currentRegions.length || _seasons.length || _onlyFavorites) ? ("<button class=\"guide-button\" type=\"button\" id=\"guideClearEmpty\">" + th("Wis filters") + "</button>") : ''}
      ${collection === 'mine' && !tallies?.size ? ("<button class=\"guide-button\" type=\"button\" id=\"guideDiscoverEmpty\">" + th("Nog ontdekken") + "</button>") : ''}</div>`;
    return;
  }
  const row = bird => collection ? collectionCard(bird, tallies.get(bird.id)) : speciesRow(bird, seenIds);
  list.innerHTML = (isAlphabet ? [...alphabet(shown)].map(([letter,birds]) =>
    `<section class="species-group" id="guide-letter-${letter}" aria-labelledby="guide-label-${letter}">
      <h2 tabindex="-1" class="species-group__label" id="guide-label-${letter}">${letter}<small>${speciesCount(buckets.get(letter).length)}</small></h2>
      <div class="guide-letter-rows">${birds.map(row).join('')}</div>
    </section>`).join('') : shown.map(row).join('')) + (shown.length < results.length ?
      `<button type="button" class="species-show-all guide-button" id="speciesShowAll">${th('Toon alle {count} soorten', { count: results.length })}</button>` : '');
  if (!collection) {
    const thumbs = list.querySelectorAll('.species-row__thumb');
    shown.forEach((bird, index) => {
      const cover = guideCatalogueCover(bird.id);
      const fallback = guideThumbnail(bird.id);
      const photo = cover || fallback;
      if (photo) mountSpeciesThumb(thumbs[index], thumbnailPath(photo), cover && fallback && thumbnailPath(fallback));
    });
  }
}

function renderVagrants(list, birds, ctx) {
  const section = ctx.vagrantSection;
  const query = (ctx.collection ? ctx.collectionQuery : _searchQuery).trim();
  const records = birds.map(bird => ({ bird, ...vagrantEvidence(bird) }));
  const visible = section ? records.filter(record => record.section === section) : query ? records : [];
  const [title, description] = vagrantSections[section] || [VAGRANT_GROUP.label, 'Dwaalgasten in Nederland'];
  const snapshot = new Intl.DateTimeFormat(localeId(), {dateStyle:'medium', timeZone:'UTC'}).format(new Date(VAGRANT_SOURCE.snapshot));
  const source = `<p class="guide-vagrant-source">${th('Sinds {year} · peildatum {date}', {year:VAGRANT_SOURCE.startYear, date:snapshot})}
    · <a href="${VAGRANT_SOURCE.url}" target="_blank" rel="noopener noreferrer">CDNA / CSNA</a></p>`;
  const tile = (key, icon) => `<button type="button" class="guide-vagrant-tile" data-vagrant-section="${key}">
    ${appIcon(icon)}<span><strong>${th(vagrantSections[key][0])}</strong>
      <small>${th(vagrantSections[key][1])}</small></span>${appIcon('chevronRight')}</button>`;
  const menu = `<div class="guide-vagrant-menu">${tile('scarce', 'bird')}${tile('extreme', 'star')}
    <a class="guide-vagrant-archive" href="#guideVagrantTitle" data-vagrant-section="historic">
      ${appIcon('archive')}${th(vagrantSections.historic[0])}${appIcon('chevronRight')}</a></div>`;
  const rule = section === 'scarce' ? th('Vanaf {count} aanvaarde CDNA-gevallen', {count:EXTREME_CASE_LIMIT + 1})
    : section === 'extreme' ? th('1–{count} aanvaarde CDNA-gevallen', {count:EXTREME_CASE_LIMIT}) : '';
  list.innerHTML = `<section class="guide-vagrant-page" aria-labelledby="guideVagrantTitle">
    ${section ? `<button type="button" class="guide-vagrant-back" data-vagrant-back>${appIcon('arrowLeft')}${th('Terug naar Bijzondere gasten')}</button>` : ''}
    <h2 id="guideVagrantTitle" tabindex="-1">${th(title)}</h2>
    <p class="guide-vagrant-intro">${th(description)}</p>
    ${section || query ? `<div class="guide-vagrant-results">
      ${rule ? `<p class="guide-vagrant-source">${rule}</p>` : ''}
      ${visible.length ? visible.map(vagrantRow).join('') : `<p>${th('Geen soorten gevonden binnen deze selectie.')}</p>`}
    </div>` : menu}
    ${source}
  </section>`;
  return visible.map(record => record.bird);
}

function vagrantRow({bird, count, historical, lastAccepted, assessmentEnd}) {
  const total = th(count === 1 ? '1 aanvaard geval bij de CDNA' : '{count} aanvaarde gevallen bij de CDNA', {count});
  const period = historical ? lastAccepted.slice(0, 4)
    : assessmentEnd ? th('Beoordeling tot stopjaar {year}', {year:assessmentEnd})
      : `${VAGRANT_SOURCE.startYear}–${VAGRANT_SOURCE.snapshot.slice(0, 4)}`;
  return `<button type="button" class="guide-vagrant-row" data-guide-bird="${bird.id}">
    ${appIcon('bird')}<span><strong>${escHtml(speciesName(bird))}</strong><em lang="la">${escHtml(bird.nameSci)}</em>
    <small>${total} · ${period}</small></span>${appIcon('chevronRight')}</button>`;
}

function speciesBadge(bird) {
  return bird.category !== _currentCategory && CATEGORY_BADGES[_currentCategory] && (bird.statusExtra === _currentCategory || bird.statusAlso?.includes(_currentCategory))
    ? 'Ook ' + CATEGORY_BADGES[_currentCategory].toLowerCase()
    : bird.statusLabel || CATEGORY_BADGES[bird.category] || RARITY_MAP[getRarity(bird)]?.label || '';
}

function speciesRow(bird, seenIds) {
  const seen = seenIds.has(bird.id);
  const registeredOnly = !seen && seenIds.registeredOnly.has(bird.id);
  return `<article class="species-row${seen ? ' seen' : ''}${registeredOnly ? ' registered-only' : ''}" data-id="${bird.id}">
    <div class="species-row__thumb" aria-hidden="true">${emptyThumb()}</div>
    <div class="species-row__body">
      <button type="button" class="species-row__name"><span>${escHtml(speciesName(bird))}</span>${appIcon('chevronRight')}</button>
      <em lang="la" class="species-row__sci">${escHtml(bird.nameSci)}</em>
      <div class="guide-row-meta"><span>${appIcon('bird')}${th(bird.family)}</span><span class="species-row__rarity">${th(speciesBadge(bird))}</span><span class="species-observation-status">${seen ? th('Waargenomen') : registeredOnly ? th('Geregistreerd, telt niet mee') : ''}</span></div>
    </div>
  </article>`;
}

function collectionCard(bird, tally) {
  const photo = guideImage(bird);
  const facts = tally ? ("<span class=\"guide-observations-action\">" + th("Bekijk mijn waarnemingen") + "</span>") : '';
  return `<button type="button" data-guide-bird="${bird.id}" ${tally ? 'data-own-sightings' : ''} class="guide-photo-card guide-personal-card">
    ${guidePicture(photo)}
    <span class="guide-card-body">
      <small class="guide-card-source">${th(photo ? 'Gidsbeeld' : 'Foto ontbreekt')}</small>
      <strong>${escHtml(speciesName(bird))}</strong><em lang="la">${escHtml(bird.nameSci)}</em>
      ${tally ? facts : '<small class="guide-card-status">'+th(speciesBadge(bird))+'</small>'}
    </span>
  </button>`;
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
    menus.querySelector('#guideFilterTitle').textContent = {group:'Groep',status:'Status',region:'Regio'}[mode] || t("Alle filters");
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
  function changeLayout(layout) {
    if (layout === ctx.layout) return;
    const list = el.querySelector('#speciesList');
    const scroll = el.closest('#main-view');
    const scrollTop = scroll?.scrollTop ?? 0;
    const toolbarBottom = el.querySelector('.species-toolbar').getBoundingClientRect().bottom;
    const bottom = scroll?.getBoundingClientRect().bottom ?? innerHeight;
    const anchor = scrollTop > 0 && [...list.querySelectorAll('.species-row, .guide-vagrant-row, .guide-vagrant-tile')].find(row => {
      const bounds = row.getBoundingClientRect();
      return bounds.bottom > toolbarBottom && bounds.top < bottom;
    });
    const offset = anchor && anchor.getBoundingClientRect().top;
    ctx.layout = layout;
    saveGuideLayout(layout);
    list.classList.toggle('guide-catalogue-grid', layout === 'grid');
    syncGuideLayout(el, layout);
    if (anchor) scroll.scrollTop += anchor.getBoundingClientRect().top - offset;
  }
  function openResult(speciesId, returnFocus) {
    const browse = {
      ids: ctx.results.map(bird => bird.id),
      origin: speciesId,
      scrollTop: el.closest('#main-view')?.scrollTop ?? 0,
    };
    openDetail(speciesId, el, {returnFocus, browse});
  }
  function selectMainTab(tab) {
    const personal = tab === 'personal';
    if (personal === Boolean(ctx.collection)) return;
    if (personal) ctx.pageBeforeCollection = ctx.pageLimit;
    if (!personal) ctx.lastCollection = ctx.collection;
    ctx.collection = personal ? ctx.lastCollection : '';
    ctx.vagrantSection = '';
    ctx.vagrantFocus = '';
    ctx.pageLimit = personal ? LIST_PAGE : ctx.pageBeforeCollection || LIST_PAGE;
    input.value = personal ? ctx.collectionQuery : _searchQuery;
    showFilters('');
    change({keepPage:true});
    renderGuideRecent(el, ctx);
  }
  el.querySelector('.guide-main-tabs').addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const personal = event.key === 'End' || (event.key !== 'Home' && !ctx.collection);
    selectMainTab(personal ? 'personal' : 'catalogue');
    el.querySelector('[data-guide-tab][aria-selected="true"]').focus();
  },{signal});
  function clearFilters() {
    ctx.group = '';
    ctx.groupScroll = undefined;
    ctx.vagrantSection = '';
    _currentCategory = ALL;
    _currentRegions = [];
    _seasons = [];
    _hideYearRound = false;
    _onlyFavorites = false;
    showFilters('');
    change();
  }
  input.addEventListener('focus', () => { if (!menus.hidden) showFilters(''); });
  input.form.addEventListener('submit', event => { event.preventDefault(); input.blur(); });
  window.addEventListener('storage', event => {
    if (event.key !== recentGuideKey && event.key !== null) return;
    ctx.recentIds = readRecentGuideIds();
    if (!ctx.detailCleanup) renderGuideRecent(el, ctx);
  }, {signal});
  document.addEventListener('click', event => {
    if (!menus.hidden && !menus.contains(event.target) && !event.target.closest('.guide-quick, #speciesFilterPanelToggle, #guideActiveFilters')) showFilters('');
  },{signal});
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || menus.hidden || ctx.detailCleanup) return;
    event.preventDefault();
    showFilters('');
    returnFilterFocus?.focus({preventScroll:true});
  },{signal});
  el.addEventListener('input',event => {
    if (event.target !== input) return;
    if (ctx.collection) ctx.collectionQuery = input.value;
    else _searchQuery = input.value;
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
    if (control.id === 'guideGroupFilter') {
      ctx.group = control.value;
      ctx.groupScroll = undefined;
      ctx.vagrantSection = '';
      ctx.vagrantFocus = '';
      change();
    }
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
    const button = event.target.closest('button, a[data-vagrant-section]');
    if (!button) {
      const row = event.target.closest('.species-row');
      if (row) openResult(row.dataset.id, row.querySelector('.species-row__name'));
      return;
    }
    const {quickFilter, guideView, guideLayout, guideTab, collection, guideClear, guideGroup,
      cat, region, season, guideBird, guideRecentBird, vagrantSection} = button.dataset;
    if (button.hasAttribute('data-vagrant-back')) { history.back(); return; }
    if (vagrantSection) {
      event.preventDefault();
      ctx.vagrantFocus = vagrantSection;
      rememberGuide(ctx);
      const target = guideTarget(ctx);
      target.guideState.vagrantSection = vagrantSection;
      ctx.onSearchSelect?.({route:'species', ...target, section:'guideVagrantTitle'});
      return;
    }
    if (guideTab) { selectMainTab(guideTab); return; }
    if (quickFilter) { showFilters(ctx.filterMode === quickFilter ? '' : quickFilter,button); return; }
    if (guideLayout) { changeLayout(guideLayout); return; }
    if (guideRecentBird) { openDetail(guideRecentBird, el, {returnFocus: button}); return; }
    if (guideView) {
      if (guideView !== ctx.view && guideView === 'Groepen' && !ctx.group) ctx.group = '10';
      ctx.view = guideView;
      saveGuideView(guideView);
      change();
      return;
    }
    if (collection) {
      ctx.collection = collection;
      ctx.lastCollection = collection;
      ctx.vagrantSection = '';
      ctx.vagrantFocus = '';
      change();
      return;
    }
    if (guideGroup) {
      ctx[groupKey(ctx)] = guideGroup;
      if (ctx.collection === 'groups') ctx.collectionGroupScroll = undefined;
      else ctx.groupScroll = button.parentElement.scrollLeft;
      ctx.vagrantSection = '';
      ctx.vagrantFocus = '';
      change();
      if (guideGroup === VAGRANT_GROUP.id && ctx.collection === 'groups') {
        el.querySelector('#guideVagrantTitle').focus({preventScroll:true});
      }
      return;
    }
    if (guideClear) {
      if (guideClear === 'group') { ctx.group = ''; ctx.groupScroll = undefined; }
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
    if (guideBird && button.hasAttribute('data-own-sightings')) {
      rememberGuide(ctx);
      ctx.onSearchSelect?.({route:'sightings',speciesId:guideBird});
      return;
    }
    const row = button.closest('.species-row');
    if (guideBird || row) { openResult(guideBird || row.dataset.id, button); return; }
    switch (button.id) {
      case 'speciesFilterPanelToggle': showFilters(ctx.filterMode ? '' : 'all',button); break;
      case 'guideFilterClose': showFilters(''); returnFilterFocus?.focus({preventScroll:true}); break;
      case 'guideAll':
      case 'guideClearEmpty': clearFilters(); break;
      case 'guideClearSearch':
        input.value = '';
        if (ctx.collection) ctx.collectionQuery = '';
        else _searchQuery = '';
        change(); input.focus({preventScroll:true}); break;
      case 'guideDiscoverEmpty': ctx.collection = 'discover'; change(); break;
      case 'speciesClearRegions':
        _currentRegions = []; change();
        el.querySelector('[data-region]')?.focus({preventScroll:true}); break;
      case 'seasonHideYearRound': _hideYearRound = !_hideYearRound; change(); break;
      case 'speciesOnlyFavorites': _onlyFavorites = !_onlyFavorites; change(); break;
      case 'guideRecentToggle':
        ctx.recentCollapsed = !ctx.recentCollapsed;
        setRecentExpanded(el.querySelector('#guideRecent'), !ctx.recentCollapsed);
        rememberGuide(ctx);
        break;
      case 'guideRecentClear':
        if (!saveRecentGuideIds([])) {
          el.querySelector('#guideRecentStatus').textContent = t("Kijkgeschiedenis wissen mislukt.");
          break;
        }
        ctx.recentIds = [];
        ctx.recentCollapsed = false;
        renderGuideRecent(el, ctx);
        rememberGuide(ctx);
        el.querySelector('#guideRecentStatus').textContent = t("Kijkgeschiedenis gewist.");
        input.focus({preventScroll:true});
        break;
      case 'speciesShowAll': {
        const firstNew = ctx.results[ctx.pageLimit];
        ctx.pageLimit = Infinity;
        change({keepPage:true});
        if (firstNew) resultButton(el, firstNew.id)?.focus();
        break;
      }
      case 'speciesOpenSightings': ctx.onSearchSelect?.({route:'sightings'}); break;
      case 'speciesOpenMedia': ctx.onSearchSelect?.({route:'media'}); break;
    }
  },{signal});

}

function toggleGuideFavorite(el,speciesId) {
  const status = el.querySelector('#speciesFavoriteStatus');
  try {
    toggleCollectionItem('species',speciesId);
    status.hidden = true;
    return true;
  } catch {
    status.hidden = false;
    status.textContent = t("Favoriet opslaan mislukt.");
    return false;
  }
}

function setFavoriteState(button,bird) {
  const on = getCollectionIds('species').has(bird.id);
  button.classList.toggle('is-on',on);
  button.setAttribute('aria-pressed',String(on));
  button.setAttribute('aria-label', t(on ? 'Verwijder uit favorieten: {name}' : 'Voeg toe aan favorieten: {name}', { name: speciesName(bird) }));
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

function shareGuideUrl(speciesId) {
  const url = new URL(location.pathname,location.origin);
  url.searchParams.set('soort',speciesId);
  return url.href;
}

// ── Detail sheet ───────────────────────────────────────────────
function openDetail(speciesId, screenEl, {
  returnFocus = document.activeElement, linkedDetail = false, detailTab,
  previous = null, restoreView = null, browse, direction,
} = {}) {
  const s = speciesById.get(speciesId);
  if (!s) return;
  const ctx = _speciesCtx;
  if (ctx?.destroyed) return;
  screenEl.querySelector('#speciesSearch')?.blur();
  ctx?.detailCleanup?.(false);

  const trialPhotos = blueTitTrialPhotos(speciesId);
  const guidePhotos = trialPhotos.length ? trialPhotos : guideGalleryPhotos(s);
  const guidePhoto = guidePhotos[0] || guideHeroPhoto(speciesId);
  const browseIndex = Array.isArray(browse?.ids) ? browse.ids.indexOf(speciesId) : -1;
  const neighbors = browseIndex < 0 ? null : {
    previous: browse.ids[browseIndex - 1], next: browse.ids[browseIndex + 1],
  };
  if (browse?.origin && !returnFocus?.closest('#speciesList')) {
    returnFocus = resultButton(screenEl, browse.origin) || returnFocus;
  }
  const recentTrigger = returnFocus?.dataset.guideRecentBird;
  const resultTrigger = returnFocus?.closest('.species-row')?.dataset.id;
  const triggerId = recentTrigger || returnFocus?.dataset.guideBird || resultTrigger;
  const guideScroll = screenEl.closest('#main-view');
  const guideTop = Number.isFinite(browse?.scrollTop) ? browse.scrollTop : guideScroll?.scrollTop;
  const screenWasInert = screenEl.inert;
  const photoTrial = trialPhotos.length > 0;
  const recognition = guideRecognition(s,guidePhotos,photoTrial);

  const photosUrls = new Set();
  const personalAudioUrls = new Map();
  const photoList = [];
  let closed = false;
  let closeViewer;
  let closeComparison;
  let closePhotoComparison;
  let stopPhotoPositionRestore;
  const lifeAtOpen = speciesLife?.[speciesId];
  const sheet = createSpeciesDetail(s,{guidePhoto,recognition,linkedDetail,photoTrial,life:lifeAtOpen,neighbors});
  const mapSnapshot = mountMonthMap(sheet,s,restoreView?.map || mapPositions.get(speciesId));
  document.body.appendChild(sheet);
  const selection = mountGuidePhotoGallery(sheet,s,recognition.entries,openViewer,() => selectTab('herkenning'),comparePhotos);
  screenEl.inert = true;
  const unmountModel = mountSpeciesModel(sheet, speciesId, () => {
    closeViewer?.(false);
    sheet.querySelectorAll('audio').forEach(audio => audio.pause());
  });
  const panel = sheet.querySelector('.sheet');
  const header = sheet.querySelector('.guide-detail-header');
  const measureHeader = () => panel.style.setProperty('--guide-detail-header-height',`${header.offsetHeight}px`);
  const headerObserver = new ResizeObserver(measureHeader);
  headerObserver.observe(header);
  sheet.classList.add('open'); // Immediately interactive, also before the first animation frame.
  if (ctx && ctx.recentIds[0] !== speciesId) {
    ctx.recentIds = [speciesId, ...ctx.recentIds.filter(id => id !== speciesId)].slice(0, 3);
    saveRecentGuideIds(ctx.recentIds);
  }
  measureHeader();
  const tabs = [...sheet.querySelectorAll('[data-sd-tab]')];
  const compareEntry = sheet.querySelector('.guide-compare-entry');
  const compareSlots = new Map([...sheet.querySelectorAll('[data-guide-compare-slot]')]
    .map(slot => [slot.dataset.guideCompareSlot, slot]));
  const photoEntry = sheet.querySelector('[data-photography-entry]');
  const photoConditions = sheet.querySelector('[data-species-photo-conditions]');
  const photoProfile = {speciesId, family:s.family};
  let photoCheckedAt = -Infinity;
  async function refreshPhotoTip() {
    if (Date.now() - photoCheckedAt < FIELD_REFRESH_MS) return;
    photoCheckedAt = Date.now();
    const location = await resolveLocation().catch(() => ({state:'none',reason:'unavailable'}));
    const weather = location.state !== 'none' ? await loadFieldWeather(location).catch(() => null) : null;
    if (!closed) photoConditions.innerHTML = photoConditionsMarkup({weather, location, profile:photoProfile});
  }
  let selectedTab = 'herkenning';
  function selectTab(key) {
    if (key !== 'herkenning') sheet.querySelectorAll('.sd-audio audio').forEach(audio => audio.pause());
    selectedTab = key;
    sheet.dataset.detailTab = key;
    const compareSlot = compareSlots.get(key);
    if (compareEntry.parentElement !== compareSlot) compareSlot.append(compareEntry);
    tabs.forEach(tab => {
      const active = tab.dataset.sdTab === key;
      tab.classList.toggle('is-active',active);
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex = active ? 0 : -1;
      sheet.querySelector('#sdPanel-' + tab.dataset.sdTab).hidden = !active;
    });
    if (key === 'herkenning') refreshPhotoTip();
  }
  const jump = (tab,anchor) => {
    selectTab(tab);
    const section = sheet.querySelector('#' + anchor);
    const target = anchor === 'guideRecognition'
      ? section?.querySelector(':scope > :is(.kb-quick,.sd-callout)') || section
      : section;
    if (!target) return;
    const sound = target.closest('.guide-recognition-voice');
    if (sound && !sound.hidden) sound.open = true;
    if (target.matches('summary')) target.parentElement.open = true;
    if (!target.matches('button,summary')) target.tabIndex = -1;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
  };
  function showTab(key) {
    selectTab(key);
    panel.scrollTop = 0;
  }
  sheet.querySelector('.sd-tabs').addEventListener('click', event => {
    const tab = event.target.closest('[data-sd-tab]');
    if (tab) showTab(tab.dataset.sdTab);
  });
  sheet.querySelector('.sd-tabs').addEventListener('keydown', event => {
    const tab = event.target.closest('[data-sd-tab]');
    if (!tab || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    let index = tabs.indexOf(tab);
    if (event.key === 'Home') index = 0;
    else if (event.key === 'End') index = tabs.length-1;
    else index = (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    showTab(tabs[index].dataset.sdTab);
    tabs[index].focus({preventScroll:true});
  });
  const primaryVoice = sheet.querySelector('#sdVoice');
  const facts = sheet.querySelector('.guide-bird-facts');
  if (facts.querySelector('.sd-tile')) facts.hidden = false;
  const voiceJump = () => jump('herkenning','sdVoice');
  const voiceShortcut = sheet.querySelector('[data-guide-anchor="sdVoice"]');
  voiceShortcut.hidden = !primaryVoice.firstElementChild;
  mountGuideAudio(sheet,primaryVoice,voiceJump);
  const detailStatus = sheet.querySelector('.guide-detail-feedback');
  const report = message => {
    detailStatus.hidden = false;
    detailStatus.textContent = message;
  };
  const favorite = sheet.querySelector('#guideDetailFavorite');
  setFavoriteState(favorite,s);
  favorite.addEventListener('click', () => {
    if (!toggleGuideFavorite(screenEl,s.id)) { report('Favoriet opslaan mislukt.'); return; }
    setFavoriteState(favorite,s);
    if (_onlyFavorites) renderList(screenEl,undefined,ctx);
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
      label.textContent = t("Kopieer de gidslink");
      const input = document.createElement('input');
      input.readOnly = true;
      input.value = url;
      label.append(input);
      detailStatus.append(label);
      input.focus();
      input.select();
    }
  });
  function showLife(life) {
    if (!life || closed) return;
    const description = primaryVoice.querySelector('.sd-voice-text');
    if (description) {
      // Kennisprofiel: de gebronde zang/roep-tekst blijft staan; de grove veldgidsregel vervangt die niet.
      if (life.voice && !description.querySelector('[data-kb-voice]')) description.innerHTML = voiceText(life.voice);
    } else {
      primaryVoice.innerHTML = voicePanel(s, life.voice);
      voiceShortcut.hidden = !primaryVoice.firstElementChild;
      primaryVoice.closest('.guide-recognition-voice').hidden = voiceShortcut.hidden;
      mountGuideAudio(sheet,primaryVoice,voiceJump);
    }
    const months = [...monthSet(life.breeding?.months)];
    if (months.length) {
      const shortMonth = new Intl.DateTimeFormat(localeId(), { month: 'short', timeZone: 'UTC' });
      const labels = months.map(month => localeId() === 'nl-NL' ? MONTH_NAMES[month].slice(0,3) :
        shortMonth.format(new Date(Date.UTC(2020, month, 1))));
      const continuous = months.every((month,index) => !index || month === months[index-1]+1);
      const short = continuous && labels.length > 1 ? labels[0] + ' – ' + labels.at(-1) : labels.join(', ');
      const breeding = facts.querySelector('.guide-breeding');
      breeding.querySelector('strong').textContent = short;
      breeding.hidden = false;
      facts.hidden = false;
    }
    if (!lifeAtOpen) sheet.querySelector('[data-species-life]').innerHTML = statusPanel(s, life);
  }
  if (speciesLife) showLife(lifeAtOpen);
  else import('../../data/speciesLife.js').then(({ LIFE }) => {
    speciesLife = LIFE;
    showLife(LIFE[speciesId]);
  }).catch(() => {});
  function close(animate = true) {
    if (closed) return;
    closed = true;
    headerObserver.disconnect();
    stopPhotoPositionRestore?.();
    screenEl.inert = screenWasInert;
    if (animate) ctx?.rememberTarget?.({ speciesId: null, detailTab: null, detailReturn: null, linkedDetail: false });
    unmountModel?.();
    const map = mapSnapshot();
    if (map) mapPositions.set(speciesId, map);
    sheet.querySelectorAll('audio').forEach(audio => audio.pause());
    closePhotoComparison?.(false);
    closeViewer?.(false);
    closeComparison?.(false);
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
      if (animate && ctx && !ctx.destroyed && !ctx.detailCleanup) {
        const list = screenEl.querySelector('#speciesList');
        const listTop = list.offsetTop;
        renderGuideRecent(screenEl, ctx);
        const replacement = recentTrigger
          ? screenEl.querySelector(`[data-guide-recent-bird="${CSS.escape(recentTrigger)}"]`)
          : triggerId && resultButton(screenEl, triggerId);
        const focus = returnFocus?.isConnected ? returnFocus : replacement || screenEl.querySelector('h1');
        focus?.focus({preventScroll:true});
        if (guideScroll) {
          const shift = guideTop > 0 && resultTrigger ? list.offsetTop - listTop : 0;
          guideScroll.scrollTop = guideTop + shift;
        }
      }
    };
    if (animate && sheet.isConnected && !matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(cleanup,250);
    else cleanup();
  }
  if (ctx) ctx.detailCleanup = close;

  function back() {
    if (!previous) {
      if (linkedDetail && ctx?.returnToEntry && history.state?.birdspotDepth > 0) history.back();
      else close();
      return;
    }
    close(false);
    openDetail(previous.id, screenEl, {
      returnFocus, linkedDetail: previous.linked, detailTab: previous.tab,
      previous: previous.previous, restoreView: previous, browse: previous.browse,
    });
  }
  function keyHandler(event) {
    if (event.defaultPrevented || closeViewer || closeComparison || closePhotoComparison ||
        document.querySelector('.m3d-overlay[open], #addSightingSheet, .sd-guide-editor[open]')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (!closePhotoInfo(sheet)) back();
    }
    if (event.key !== 'Tab') return;
    cycleGuideFocus(event,panel);
  }
  document.addEventListener('keydown',keyHandler);
  sheet.addEventListener('click',event => {
    if (event.target === sheet || event.target.closest('.signature-species-detail-close')) { back(); return; }
    const step = event.target.closest('[data-guide-browse]');
    if (step) {
      const direction = step.dataset.guideBrowse;
      const next = neighbors?.[direction];
      if (!next || step.disabled || closed) return;
      close(false);
      openDetail(next, screenEl, {returnFocus, detailTab: selectedTab, browse, direction});
      return;
    }
    const shortcut = event.target.closest('[data-guide-jump]');
    if (shortcut) { jump(shortcut.dataset.guideJump,shortcut.dataset.guideAnchor); return; }
    const compareGallery = event.target.closest('[data-open-guide-photo-compare]');
    if (compareGallery) {
      comparePhotos(recognition.entries[selection.index()]?.id,compareGallery);
      return;
    }
    const newComparison = event.target.closest('[data-open-comparison]');
    if (newComparison) {
      const right = speciesById.get(newComparison.dataset.openComparison);
      const returnTop = panel.scrollTop;
      sheet.querySelectorAll('audio').forEach(audio => audio.pause());
      const restoreDetail = () => {
        sheet.inert = false;
        panel.scrollTop = returnTop;
        closeComparison = undefined;
      };
      const compareWith = bird => {
        sheet.inert = true;
        const openPartner = partner => {
          const snapshot = {
            id: speciesId, tab: selectedTab, linked: linkedDetail, previous, browse,
            top: returnTop, galleryIndex: selection.index(), map: mapSnapshot(), focusComparison: true,
          };
          close(false);
          openDetail(partner.id, screenEl, {returnFocus, previous: snapshot});
        };
        closeComparison = openGuideComparison({left:s,right:bird,trigger:newComparison,openViewer,
          onClose:restoreDetail,onOpenSpecies:openPartner});
      };
      if (right) compareWith(right);
      else {
        sheet.inert = true;
        closeComparison = openSpeciesPicker(compareWith,{guideStyle:true,excludeSpeciesId:s.id,onClose:() => {
          restoreDetail();
          if (!closed) newComparison.focus({preventScroll:true});
        }});
      }
      return;
    }
    const photo = event.target.closest('[data-guide-image]');
    if (photo) {
      if (!selection.zoom(photo,event.detail)) {
        const {items,index} = guideGallery(photo);
        openViewer(photo.dataset.guideImage,photo.querySelector('img')?.alt || s.nameNL,photo,items,index);
      }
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
      fallback.textContent = t("Deze foto is nu niet beschikbaar.");
      e.target.closest('button').replaceWith(fallback);
    }
  }, true);

  function leaveFor(target, focus) {
    const detailReturn = {
      top: panel.scrollTop, galleryIndex: selection.index(), map: mapSnapshot(), previous,
      habitatOpen: sheet.querySelector('.guide-habitat').open,
      ...(browse ? { browse } : {}),
      ...focus,
    };
    ctx?.rememberTarget?.({ speciesId, detailTab: selectedTab, linkedDetail, detailReturn });
    close(false);
    ctx?.onSearchSelect?.(target);
  }
  sheet.querySelector('#speciesDetailMedia').addEventListener('click', event => {
    leaveFor({ route: 'media' }, { focusId: event.currentTarget.id });
  });
  photoEntry.addEventListener('click', () => {
    leaveFor({ route: 'photography', speciesId }, {
      photographyOffset: photoEntry.getBoundingClientRect().top - panel.getBoundingClientRect().top,
    });
  });

  sheet.querySelector('#speciesOwnAudioList').addEventListener('click', async event => {
    const button = event.target.closest('[data-private-audio-remove]');
    if (!button || button.disabled) return;
    if (button.dataset.confirm !== 'yes') {
      button.dataset.confirm = 'yes';
      button.textContent = t("Bevestig verwijderen");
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
      button.textContent = t("Verwijderen mislukt, probeer opnieuw");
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

  function rememberPhotoPosition(viewer) {
    const scrollers = viewer ? [viewer,...viewer.querySelectorAll('.sd-photo-viewport,.guide-viewer-filmstrip')] :
      [panel,sheet.querySelector('.guide-gallery-strip')];
    const positions = scrollers.map(element => [element,element.scrollLeft,element.scrollTop]);
    return () => positions.forEach(([element,left,top]) => element.scrollTo({left,top,behavior:'instant'}));
  }

  function comparePhotos(photoId,trigger,viewer) {
    const underneath = viewer || sheet;
    const restoreFocus = rememberPhotoPosition(viewer);
    const wasInert = underneath.inert;
    underneath.inert = true;
    sheet.querySelectorAll('audio').forEach(audio => audio.pause());
    closePhotoComparison = openGuidePhotoCompare({bird:s,entries:recognition.entries,photoId,trigger,restoreFocus,
      initialMode:viewer ? 'same' : 'pair',onClose:() => {
        closePhotoComparison = undefined;
        underneath.inert = wasInert;
      },
    });
  }

  function openViewer(url, alt, trigger, items = null, index = 0, onPhotoChange, guide) {
    closeViewer?.(false);
    const wasInert = sheet.inert;
    if (guide) {
      guide.restorePosition = rememberPhotoPosition();
      sheet.inert = true;
    }
    closeViewer = openPhotoViewer({
      url, alt, trigger, items, index, onPhotoChange, guide,
      photoInfo: trigger.parentElement.querySelector('.photo-info'),
      onClose: () => {
        closeViewer = undefined;
        if (guide) sheet.inert = wasInert;
      },
    });
  }

  /** The existing paired comparison still opens both photos in source order. */
  function guideGallery(trigger) {
    const scope = trigger.closest('.sd-cmp-panel, .sd-compare-grid');
    if (!scope) return {items: null, index: 0};
    const visible = [...scope.querySelectorAll('[data-guide-image]')]
      .filter(el => el.getClientRects().length);
    const items = visible.map(el => ({
      url: el.dataset.guideImage,
      alt: el.querySelector('img')?.alt || el.dataset.alt || s.nameNL,
      label: guideTriggerLabel(el),
      photoInfo: el.parentElement.querySelector('.photo-info'),
      trigger: el,
    }));
    return {items: items.length > 1 ? items : null, index: Math.max(0,visible.indexOf(trigger))};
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
          heading.textContent = item.filename || t("Eigen opname");
          const player = document.createElement('audio');
          player.controls = true;
          player.setAttribute('aria-label', t('Eigen opname van {name}', { name: speciesName(s) }));
          const url = URL.createObjectURL(item.blob);
          personalAudioUrls.set(item.id, url);
          player.src = url;
          const remove = document.createElement('button');
          remove.type = 'button';
          remove.dataset.privateAudioRemove = item.id;
          remove.textContent = t("Verwijder uit mijn soortgeluiden");
          card.append(heading, player, remove);
          ownList.append(card);
        }
      }
      const matches = sightings.filter(item=>item && item.speciesId===speciesId)
        .sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
      const recordIds = new Set(matches.map(item=>item.id));
      const linkedIds = new Set(matches.flatMap(item=>item.photoIds||[]));
      const photosById = new Map(indexed.filter(p=>recordIds.has(p.sightingId)||linkedIds.has(p.id)||isPersonalGuidePhoto(p)).map(p=>[p.id,p]));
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
        gallery.innerHTML=("<p class=\"signature-species-empty-photo\">" + th("Nog geen foto bij een waarneming.") + "</p>");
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
          button.setAttribute('aria-label', t('Bekijk foto {number} van {name}', { name: speciesName(s), number: index + 1 }));
          const img=document.createElement('img');
          img.alt=s.nameNL;
          img.loading='lazy';
          img.src=url;
          button.appendChild(img);
          gallery.appendChild(button);
        });
        gallery.querySelector('.detail-photos-loading')?.remove();

      }
    } catch (_) {
      if(closed) return;
      const gallery=sheet.querySelector('#speciesDetailPhotos');
      if(gallery) gallery.innerHTML=("<div class=\"signature-species-empty-photo\">" + th("De eigen foto’s konden niet worden geladen.") + "</div>");
    }
  })();
  sheet.querySelector('#sdAllSightings').addEventListener('click', event => {
    leaveFor({ route: 'sightings', speciesId: s.id }, { focusId: event.currentTarget.id });
  });
  sheet.querySelector('#sdShowOnMap')?.addEventListener('click', event => {
    leaveFor({ route: 'map', speciesSearch: s.nameNL }, { focusId: event.currentTarget.id });
  });
  const restorePhotography = Number.isFinite(restoreView?.photographyOffset);
  selectTab(!restorePhotography && tabs.some(tab => tab.dataset.sdTab === detailTab) ? detailTab : 'herkenning');
  if (direction) {
    const scope = selectedTab === 'waar' ? '#sdPanel-waar' : '.signature-species-detail-intro';
    const selector = scope + ' [data-guide-browse]';
    const controls = [...sheet.querySelectorAll(selector)].filter(button => !button.disabled);
    const focus = controls.find(button => button.dataset.guideBrowse === direction) || controls[0];
    (focus || sheet.querySelector('.signature-species-detail-close')).focus({preventScroll:true});
  } else if (restoreView) {
    if (Number.isInteger(restoreView.galleryIndex)) selection.select(restoreView.galleryIndex);
    if (restoreView.habitatOpen) sheet.querySelector('.guide-habitat').open = true;
    panel.scrollTop = restoreView.top;
    if (restorePhotography) {
      const restorePhotoPosition = () => {
        const offset = photoEntry.getBoundingClientRect().top - panel.getBoundingClientRect().top;
        panel.scrollTop += offset - restoreView.photographyOffset;
      };
      restorePhotoPosition();
      photoEntry.focus({preventScroll:true});
      // The guide adds details such as the breeding period after the sheet opens.
      // Keep the visual anchor during that layout, then let the user scroll freely.
      const layout = new ResizeObserver(restorePhotoPosition);
      const input = new AbortController();
      stopPhotoPositionRestore = () => {
        layout.disconnect();
        input.abort();
      };
      layout.observe(header);
      layout.observe(panel.querySelector('.sheet__content'));
      for (const type of ['pointerdown','wheel','keydown']) {
        panel.addEventListener(type,stopPhotoPositionRestore,{signal:input.signal,capture:true,passive:true});
      }
    } else {
      const savedFocus = restoreView.focusId && sheet.querySelector('#' + CSS.escape(restoreView.focusId));
      (savedFocus || sheet.querySelector(restoreView.focusComparison ? '.guide-compare-entry' : '.signature-species-detail-close'))
        .focus({preventScroll:true});
    }
  } else sheet.querySelector('.signature-species-detail-close').focus({preventScroll:true});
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
