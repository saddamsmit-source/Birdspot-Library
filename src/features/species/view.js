/**
 * Soortenoverzicht — Stap 3 (UI-redesign)
 * Zoek + filter op categorie + gebied, waarnemingsstatus, soortdetail
 * Nieuw: foto-thumbnails, zeldzaamheid-badges, "Recent bekeken" scroll
 */

import { SPECIES, CATEGORY_LABELS, REGIONS, searchSpecies, activeCategories, CATEGORY_BADGES, matchesSpeciesStatus } from '../../data/species.js';
import { tabBar, guideHeroPhoto, guideHeroPhotos, guidePhotoRole, recognitionPanel, voicePanel, voiceText, statusPanel, wherePanel, wherePlaces, minePanel, sightingStats } from './detailSections.js';
import { SEASONS, SEASON_ORDER, toggleSeason, seasonPeriod, presentIn, periodMonthsText, isYearRound } from '../../data/seasons.js';
import { getDB, getPhotosBySpecies, getPhoto, changePhotos, isSightingAudio } from '../../data/db.js';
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
let _detailSpeciesId = null;
let _onlyFavorites = false;
let _speciesCtx = null;

function resetGuideFilters() {
  _searchQuery = '';
  _currentCategory = ALL;
  _currentRegions = [];
  _seasons = [];
  _hideYearRound = false;
  _onlyFavorites = false;
  _listLimit = LIST_PAGE;
  _listKey = '';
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
    <details class="species-filter${filterIsActive(id) ? ' has-selection' : ''}">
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

// ── IndexedDB helper ───────────────────────────────────────────
function txGet(store, key) {
  return new Promise((resolve, reject) => {
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror   = () => reject(req.error);
  });
}

// Laad de eerste foto-blob voor een soort-id uit waarnemingen.
// Geeft een objectURL string terug (of null). De AANROEPER is verantwoordelijk
// voor het intrekken van de URL via revokePhotoUrl() na gebruik.
async function loadSpeciesThumb(speciesId) {
  const preferred = await getPreferredGuideCover(speciesId);
  if (preferred) return getPhotoUrl(preferred);
  if (GUIDE_PHOTOS[speciesId]) return GUIDE_PHOTOS[speciesId].image;
  try {
    // The species IDB index covers recent records.
    const sightings = guideSightings().filter(s => s.speciesId === speciesId);
    const recordIds = new Set(sightings.map(s => s.id));
    const linkedIds = new Set(sightings.flatMap(s => s.photoIds || []));
    const photos = (await getPhotosBySpecies(speciesId)).filter(p => recordIds.has(p.sightingId) || linkedIds.has(p.id));
    let photo = photos.find(p => p?.blob instanceof Blob && (p.blob.type || p.type || '').startsWith('image/'));
    if (photo) return getPhotoUrl(photo);
    // Legacy records may have only photoIds on sightings, without by_species.
    for (const sighting of sightings) {
      if (sighting.speciesId !== speciesId) continue;
      for (const id of (sighting.photoIds || [])) {
        photo = await getPhoto(id);
        if (photo?.blob instanceof Blob && (photo.blob.type || photo.type || '').startsWith('image/')) return getPhotoUrl(photo);
      }
    }
  } catch (_) {}
  return null;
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
  container.replaceChildren(img);
}

// ── "Recent bekeken" — soorten met recente waarneming ─────────
function getRecentSpeciesIds(limit = 8) {
  try {
    const payload = JSON.parse(localStorage.getItem('birdspot-sightings') || '{"sightings":[]}');
    const sightings = Array.isArray(payload) ? payload : (Array.isArray(payload?.sightings) ? payload.sightings : []);
    const seen = new Map();
    // sorteer nieuwste eerst
    [...sightings]
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
      .forEach(s => {
        if (s.speciesId && !seen.has(s.speciesId)) seen.set(s.speciesId, s);
      });
    return [...seen.keys()].slice(0, limit);
  } catch {
    return [];
  }
}

// ── Render entrypoint ──────────────────────────────────────────
export function renderSpecies(el, { speciesId, listYear, listMonth, listAll, linkedDetail, detailTab, guideQuery, rememberTarget, onSearchSelect } = {}) {
  if (_speciesCtx?.cleanup) _speciesCtx.cleanup();
  _searchQuery = guideQuery ?? '';
  const ctx = { destroyed:false, urls:new Set(), detailCleanup:null, listGeneration:0, cleanup:null, filterEvents:new AbortController(), rememberTarget, onSearchSelect };
  _speciesCtx = ctx;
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
  const recentIds = ctx.yearList ? [] : getRecentSpeciesIds();
  const favoriteCount = getCollectionIds('species').size;

  el.innerHTML = `
    <header class="species-header signature-species-hero" aria-label="Soortenbibliotheek">
      <img class="species-hero-photo" src="${assetUrl('assets/showcase/sp268.webp')}" alt="" decoding="async">
      <div class="species-hero-content">
        <h1 tabindex="-1">Soortengids</h1>
        <p id="speciesSub">${counterText(seenIds)}</p>
      </div>
    </header>

    <div class="species-toolbar">
      ${ctx.yearList ? `<div class="phase3-route-scope" id="speciesYearScope" aria-label="Soortenlijstfilter">
        <strong>${ctx.yearLabel}</strong><button type="button" id="speciesClearYear">Alle soorten</button></div>` : ''}
      <div class="species-search-row">
        <form class="species-search-wrap" role="search">
          ${appIcon('search', 'species-search-icon')}
          <input id="speciesSearch" class="species-search" type="search" enterkeyhint="search"
            placeholder="Zoek een vogel…" aria-label="Zoek soort, familie of gebied" autocomplete="off"
            value="${escHtml(_searchQuery)}">
        </form>
        <button id="speciesFilterPanelToggle" class="species-filter-button" type="button" aria-expanded="false" aria-controls="speciesFilterPanel">
          ${appIcon('filter')} Filters <span id="speciesFilterCount" hidden></span>
        </button>
      </div>
      <div class="species-filter-menus" id="speciesFilterPanel" hidden>
        ${filterMenu('speciesFilters', 'Status', FILTER_CATEGORIES.map(([key, lbl]) => `
          <button type="button" class="filter-chip${_currentCategory === key ? ' active' : ''}"
            data-cat="${key}" aria-pressed="${_currentCategory === key}">
            ${lbl}
          </button>`).join(''))}
        ${filterMenu('gebiedFilters', 'Gebied', `
          ${Object.entries(REGIONS).map(([key, r]) => {
            const selected = _currentRegions.includes(key);
            return `<button type="button" class="filter-chip filter-chip--gebied${selected ? ' active' : ''}"
              data-region="${key}" aria-pressed="${selected}">${appIcon(regionIcons[key])}<span>${r.label}</span></button>`;
          }).join('')}
          <button type="button" class="filter-chip" id="speciesClearRegions" ${_currentRegions.length ? '' : 'hidden'}>Wis gebieden</button>`, 'species-filters--gebied')}
        ${filterMenu('seizoenFilters', 'Seizoen', `
          ${SEASON_ORDER.map(key => `
            <button type="button" class="filter-chip filter-chip--seizoen${_seasons.includes(key) ? ' active' : ''}"
              data-season="${key}" aria-pressed="${_seasons.includes(key)}">
              ${appIcon(seasonIcons[key])}<span>${SEASONS[key].label}</span>
            </button>`).join('')}
          <button type="button" class="filter-chip filter-chip--seizoen filter-chip--jaarrond${_hideYearRound ? ' active' : ''}"
            id="seasonHideYearRound" aria-pressed="${_hideYearRound}" ${_seasons.length ? '' : 'hidden'}>
            Zonder jaarrondvogels
          </button>
        `, 'species-filters--seizoen')}
      </div>
      <p class="species-season-hint" id="seasonHint" aria-live="polite"></p>
    </div>

    <section class="species-saved" aria-label="Bewaarde vogels">
      <button id="speciesOnlyFavorites" class="species-saved-favorites${_onlyFavorites ? ' is-selected' : ''}" type="button"
        data-action-tone="favorites" aria-label="Alleen mijn favorieten" aria-pressed="${_onlyFavorites}">
        ${appIcon('star')} <span>Favorieten</span>
        <span class="species-saved-count" id="speciesFavoriteCount">${favoriteCount}</span>
      </button>
      <button id="speciesOpenSightings" data-action-tone="sightings" aria-label="Mijn waarnemingen" type="button">${appIcon('observations')}<span>Waarnemingen</span></button>
      <button id="speciesOpenMedia" data-action-tone="media" aria-label="Mijn fotocollectie" type="button">${appIcon('media')}<span>Foto’s</span></button>
      <p class="species-save-status" id="speciesFavoriteStatus" role="status" hidden></p>
    </section>

    ${recentIds.length > 0 ? `
    <div class="species-recent-section" id="recentSection">
      <div class="section-head" style="padding-top:var(--space-12)">
        <span class="section-head__title">Recent waargenomen</span>
      </div>
      <div class="species-recent-scroll" id="recentScroll">
        ${recentIds.map(id => {
          const s = SPECIES.find(x => x.id === id);
          if (!s) return '';
          return `<button type="button" class="species-recent-chip" data-id="${s.id}">
            <span class="species-recent-chip__thumb" id="rthumb-${s.id}" aria-hidden="true">
              <span class="bird-placeholder">${appIcon('bird')}</span>
            </span>
            <span class="species-recent-chip__name">${escHtml(s.nameNL)}</span>
          </button>`;
        }).join('')}
      </div>
    </div>` : ''}

    <div id="speciesList" class="species-list" role="list"></div>
  `;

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

  // Laad async thumbnails voor "Recent bekeken"
  if (recentIds.length > 0) {
    recentIds.forEach(async id => {
      const url = await loadSpeciesThumb(id);
      if (!url) return;
      mountSpeciesThumb(el.querySelector(`#rthumb-${id}`),url,ctx);
    });
  }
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

// ── Render lijst ───────────────────────────────────────────────
// Lange lijsten (bijv. 243 dwaalgasten) bouwen eerst LIST_PAGE rijen op;
// de rest pas na "Toon alle" (render wat nodig is, Handbook §3.9 / L-053).
const LIST_PAGE = 60;
let _listLimit = LIST_PAGE;
let _listKey = '';

function renderList(el, seenIds, ctx = _speciesCtx) {
  seenIds = seenIds || getObservedIds();
  const favorites = getCollectionIds("species");
  const period = seasonPeriod(_seasons);
  const results = searchSpecies(_searchQuery, _currentCategory === ALL ? null : _currentCategory, _currentRegions)
    .filter(species => !ctx?.yearList || ctx.yearList.has(species.id))
    .filter(species => !_onlyFavorites || favorites.has(species.id))
    .filter(species => presentIn(species, period))
    .filter(species => !(period && _hideYearRound && isYearRound(species)));
  const generation = ctx ? ++ctx.listGeneration : 0;
  const list    = el.querySelector('#speciesList');
  if (!list) return;
  const recent = el.querySelector('#recentSection');
  if (recent) recent.hidden = Boolean(_searchQuery.trim() || _onlyFavorites || _currentCategory !== ALL ||
    _currentRegions.length || _seasons.length);
  const badge = el.querySelector('#speciesFilterCount');
  const filterCount = ['speciesFilters', 'gebiedFilters', 'seizoenFilters'].filter(filterIsActive).length;
  badge.textContent = filterCount;
  badge.hidden = filterCount === 0;
  const key = [_currentCategory, _searchQuery, _currentRegions.join('+'), _onlyFavorites, _seasons.join('+'), _hideYearRound].join('|');
  if (key !== _listKey) { _listKey = key; _listLimit = LIST_PAGE; }

  // Update sub-header teller
  const sub   = el.querySelector('#speciesSub');
  if (sub) sub.textContent = ctx?.yearList
    ? `${results.length} ${results.length===1?'soort':'soorten'} · ${ctx.yearLabel}`
    : counterText(seenIds);
  const hint  = el.querySelector('#seasonHint');
  if (hint) {
    hint.hidden = !period;
    hint.textContent = period
      ? `${period.label}: ${periodMonthsText(period)} · ${results.length} ${results.length === 1 ? 'soort' : 'soorten'}`
        + (_hideYearRound ? ' · zonder jaarrondvogels' : '')
        + (_seasons.length === 1 ? ' · tik een buurseizoen aan voor de overgang' : '')
      : '';
  }

  if (results.length === 0) {
    const emptyMsg = ctx?.yearList && !_searchQuery
      ? `Geen soorten gevonden in ${ctx.yearLabel.toLocaleLowerCase('nl')} voor deze filters.`
      : _onlyFavorites && !_searchQuery && !_currentRegions.length
      ? 'Nog geen favorieten in deze categorie. Gebruik de ster naast een vogelsoort.'
      : period && !_searchQuery
      ? `Geen soorten in deze categorie in de periode <strong>${escHtml(period.label.toLowerCase())}</strong>. Dwaalgasten zonder vaste periode tellen niet mee.`
      : _currentRegions.length
      ? `Geen soorten gevonden in <strong>${escHtml(_currentRegions.map(key => REGIONS[key].label).join(' of '))}</strong>${_searchQuery ? ` voor "${escHtml(_searchQuery)}"` : ''}`
      : `Geen soorten gevonden voor "<strong>${escHtml(_searchQuery)}</strong>"`;
    list.innerHTML = `
      <div class="empty-state" style="padding-top:48px">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <p>${emptyMsg}</p>
      </div>`;
    return;
  }

  // Groepeer op familie
  const shown = results.slice(0, _listLimit);
  const hidden = results.length - shown.length;
  const byFamily = {};
  shown.forEach(s => {
    if (!byFamily[s.family]) byFamily[s.family] = [];
    byFamily[s.family].push(s);
  });

  // Soortgroepen A-Z op Nederlandse groepsnaam (Opdracht 2, 2026-11-10).
  // Niveau 2 (Opdracht 3, 2026-11-10): binnen iedere soortgroep ook de individuele vogels A-Z op
  // Nederlandse naam — niet langer op database-volgorde, ID, waarnemingsdatum of wetenschappelijke
  // naam. Werkt ook correct door bij "Toon meer": elke nieuw zichtbare pagina wordt hier opnieuw
  // per groep gesorteerd, dus de getoonde volgorde klopt altijd, wat er ook al zichtbaar was.
  list.innerHTML = Object.entries(byFamily)
    .sort((a, b) => a[0].localeCompare(b[0], 'nl'))
    .map(([family, birds]) => `
    <div class="species-group">
      <div class="species-group__label">${escHtml(family)}</div>
      ${[...birds].sort((a, b) => a.nameNL.localeCompare(b.nameNL, 'nl')).map(s => speciesRow(s, seenIds, favorites)).join('')}
    </div>`).join('') + (hidden > 0 ? `
    <button type="button" class="species-show-all" id="speciesShowAll">Toon alle ${results.length} soorten (+${hidden})</button>` : '');

  const more = list.querySelector('#speciesShowAll');
  if (more) more.addEventListener('click', () => { _listLimit = Infinity; renderList(el, seenIds, ctx); });

  // Laad async thumbnails per zichtbare rij
  shown.forEach(async s => {
    const url = await loadSpeciesThumb(s.id);
    if (!url) return;
    if (ctx?.destroyed || (ctx && generation !== ctx.listGeneration)) { revokePhotoUrl(url); return; }
    const thumb = list.querySelector(`.species-row[data-id="${s.id}"] .species-row__thumb`);
    mountSpeciesThumb(thumb,url,ctx);
  });
}

function speciesRow(s, seenIds, favorites = getCollectionIds("species")) {
  const seen   = seenIds.has(s.id);
  const registeredOnly = !seen && !!seenIds.registeredOnly?.has(s.id);
  const rarity = getRarity(s);
  const rm     = rarity ? RARITY_MAP[rarity] : null;
  const secondary = s.category !== _currentCategory
    && (s.statusExtra === _currentCategory || !!s.statusAlso?.includes(_currentCategory));
  const badge = secondary ? `Ook ${CATEGORY_BADGES[_currentCategory].toLowerCase()}`
    : rm?.label || CATEGORY_BADGES[s.category] || 'Soort';

  return `
    <div class="species-row${seen ? ' seen' : ''}${registeredOnly ? ' registered-only' : ''}" data-id="${s.id}" role="listitem">
      <div class="species-row__thumb" aria-hidden="true">
        <span class="bird-placeholder">${appIcon('bird')}</span>
      </div>
      <div class="species-row__body">
        <button class="species-row__name" type="button">${escHtml(s.nameNL)}</button>
        <div class="species-row__sci">${escHtml(s.nameSci)}</div>
      </div>
      <span class="species-row__rarity ${secondary ? 'signature-species-category' : rm?.cls || 'signature-species-category'}">${escHtml(badge)}</span>
      <button class="signature-species-star ${favorites.has(s.id) ? "is-on" : ""}"
        type="button" data-species-fav="${s.id}" aria-pressed="${favorites.has(s.id)}"
        aria-label="${favorites.has(s.id) ? "Verwijder uit favorieten" : "Voeg toe aan favorieten"}: ${escHtml(s.nameNL)}">
        ${favorites.has(s.id) ? "★" : "☆"}
      </button>
      <span class="species-observation-status">${seen ? 'Waargenomen' : registeredOnly ? 'Geregistreerd, telt niet mee' : ''}</span>
    </div>`;
}

// ── Events ─────────────────────────────────────────────────────
function bindEvents(el, ctx = _speciesCtx) {
  const menus = el.querySelector('.species-filter-menus');
  const filterToggle = el.querySelector('#speciesFilterPanelToggle');
  const input = el.querySelector('#speciesSearch');
  const signal = ctx.filterEvents.signal;
  function showFilters(open) {
    filterToggle.setAttribute('aria-expanded', String(open));
    menus.hidden = !open;
    if (!open) menus.querySelectorAll('.species-filter[open]').forEach(menu => { menu.open = false; });
  }
  filterToggle.addEventListener('click', () => showFilters(menus.hidden));
  document.addEventListener('click', e => {
    if (!menus.contains(e.target) && !filterToggle.contains(e.target)) showFilters(false);
    for (const menu of menus.querySelectorAll('.species-filter[open]')) {
      if (!menu.contains(e.target)) menu.open = false;
    }
  }, {signal});
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    const menu = menus.querySelector('.species-filter[open]');
    if (menu) {
      e.preventDefault();
      menu.open = false;
      menu.querySelector('summary').focus({preventScroll:true});
    } else if (!menus.hidden && !el.querySelector('.signature-species-detail-overlay.open')) {
      e.preventDefault();
      showFilters(false);
      filterToggle.focus({preventScroll:true});
    }
  }, {signal});

  function updateFilterMenu(panel, close = false) {
    const menu = panel.closest('.species-filter');
    const summary = menu.querySelector('summary');
    refreshFilterSummary(menu);
    if (close) {
      menu.open = false;
      summary.focus({preventScroll:true});
    }
  }

  // UX-03A: persoonlijke waarnemingen direct vanuit de gids (bestaande route, met zoeken en filters)
  el.querySelector('#speciesOpenSightings')?.addEventListener('click', () =>
    import('../../app.js').then(({ navigate }) => navigate('sightings')));
  el.querySelector('#speciesOpenMedia')?.addEventListener('click', () => {
    import('../../app.js').then(({navigate}) => navigate('media'));
  });
  el.querySelector('#speciesOnlyFavorites')?.addEventListener('click', e => {
    _onlyFavorites = !_onlyFavorites;
    e.currentTarget.classList.toggle("is-selected",_onlyFavorites);
    e.currentTarget.setAttribute("aria-pressed",String(_onlyFavorites));
    renderList(el,undefined,ctx);
  });
  // Zoekbalk
  input.addEventListener('input', () => {
    _searchQuery = input.value;
    ctx.rememberTarget?.({ guideQuery: _searchQuery });
    renderList(el);
  });
  input.form.addEventListener('submit', event => {
    event.preventDefault();
    input.blur();
  });

  // Categorie-chips
  el.querySelector('#speciesFilters')?.addEventListener('click', e => {
    const btn = e.target.closest('.filter-chip[data-cat]');
    if (!btn) return;
    _currentCategory = btn.dataset.cat;
    el.querySelectorAll('.filter-chip[data-cat]').forEach(b => {
      b.classList.toggle('active', b.dataset.cat === _currentCategory);
      b.setAttribute('aria-pressed', b.dataset.cat === _currentCategory);
    });
    updateFilterMenu(e.currentTarget, true);
    renderList(el);
  });

  // Gebieden tellen samen mee; het paneel blijft open om keuzes te combineren.
  el.querySelector('#gebiedFilters')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-region], #speciesClearRegions');
    if (!btn) return;
    const key = btn.dataset.region;
    if (!key) _currentRegions = [];
    else if (_currentRegions.includes(key)) _currentRegions = _currentRegions.filter(region => region !== key);
    else _currentRegions = [..._currentRegions, key];
    const panel = e.currentTarget;
    panel.querySelectorAll('[data-region]').forEach(chip => {
      const selected = _currentRegions.includes(chip.dataset.region);
      chip.classList.toggle('active', selected);
      chip.setAttribute('aria-pressed', String(selected));
    });
    panel.querySelector('#speciesClearRegions').hidden = !_currentRegions.length;
    updateFilterMenu(panel);
    if (!key) panel.closest('details').querySelector('summary').focus({preventScroll:true});
    renderList(el);
  });

  // Seizoen-chips: één seizoen, of twee aangrenzende voor de overgangsperiode
  el.querySelector('#seizoenFilters')?.addEventListener('click', e => {
    const btn = e.target.closest('.filter-chip--seizoen');
    if (!btn) return;
    if (btn.id === 'seasonHideYearRound') {
      _hideYearRound = !_hideYearRound;
      btn.classList.toggle('active', _hideYearRound);
      btn.setAttribute('aria-pressed', String(_hideYearRound));
      renderList(el);
      return;
    }
    _seasons = toggleSeason(_seasons, btn.dataset.season);
    const yr = el.querySelector('#seasonHideYearRound');
    if (yr) yr.hidden = _seasons.length === 0;
    el.querySelectorAll('.filter-chip--seizoen[data-season]').forEach(b => {
      const on = _seasons.includes(b.dataset.season);
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    updateFilterMenu(e.currentTarget);
    renderList(el);
  });

  // Recent bekeken chips → open detail
  el.querySelector('#recentScroll')?.addEventListener('click', e => {
    const chip = e.target.closest('.species-recent-chip');
    if (chip) openDetail(chip.dataset.id, el);
  });

  // Lijst — favorieten, gezienstatus en detail zijn gescheiden acties.
  el.querySelector('#speciesList')?.addEventListener('click', e => {
    const favoriteBtn = e.target.closest('[data-species-fav]');
    if (favoriteBtn) {
      e.stopPropagation();
      try {
        const id = favoriteBtn.dataset.speciesFav;
        const restoreFocus = document.activeElement === favoriteBtn;
        toggleCollectionItem('species', id);
        const totalFavorites = getCollectionIds('species').size;
        const label = el.querySelector('#speciesFavoriteCount');
        if (label) label.textContent = totalFavorites;
        const status = el.querySelector('#speciesFavoriteStatus');
        if (status) status.hidden = true;
        renderList(el,undefined,ctx);
        if (restoreFocus) {
          const next = el.querySelector('[data-species-fav="' + CSS.escape(id) + '"]');
          (next || el.querySelector('#speciesOnlyFavorites'))?.focus({ preventScroll: true });
        }
      } catch (_) {
        const status = el.querySelector('#speciesFavoriteStatus');
        if (status) {
          status.hidden = false;
          status.textContent = 'Favoriet opslaan mislukt.';
        }
      }
      return;
    }
    const row = e.target.closest('.species-row');
    if (row) openDetail(row.dataset.id, el, row.querySelector('.species-row__name'));
  });
}

function counterText(seenIds) {
  const pool  = SPECIES.filter(s => matchesSpeciesStatus(s, _currentCategory === ALL ? null : _currentCategory));
  const seen  = pool.filter(s => seenIds.has(s.id)).length;
  const label = _currentCategory === ALL ? 'soorten' : (CATEGORY_LABELS[_currentCategory]?.toLowerCase() || '');
  return `Nederland · ${seen}/${pool.length} ${label} waargenomen`;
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

// ── Detail sheet ───────────────────────────────────────────────
function openDetail(speciesId, screenEl, returnFocus = document.activeElement, linkedDetail = false, detailTab) {
  const s = SPECIES.find(x => x.id === speciesId);
  if (!s) return;
  const ctx = _speciesCtx;
  if (ctx?.destroyed) return;
  screenEl.querySelector('#speciesSearch')?.blur();
  ctx?.detailCleanup?.(false);
  _detailSpeciesId = speciesId;

  const guidePhoto = guideHeroPhoto(speciesId);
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
      '<img class="species-guide-photo" data-src="' + escHtml(assetUrl(guidePhoto.image)) + '" alt="' + escHtml(guidePhoto.alt) + '"></button>' + photoInfoMarkup(guidePhoto) +
      (heroExtras.length
        ? '<small class="sd-hero-count" aria-hidden="true">1/' + heroPhotos.length + '</small>' +
          heroExtras.map((photo, i) => '<div class="sd-hero-extra" hidden data-hero-extra="' + (i + 1) + '"' +
            ' data-guide-image="' + escHtml(assetUrl(photo.image)) + '" data-alt="' + escHtml(photo.alt || s.nameNL) + '"' +
            ' data-photo-label="' + escHtml(guidePhotoRole(photo) || 'Hoofdfoto ' + (i + 2)) + '">' + photoInfoMarkup(photo) + '</div>').join('')
        : '')
    : '<span class="bird-placeholder" aria-hidden="true">' + appIcon('bird') + '</span>';

  const sheet = document.createElement('div');
  sheet.className = 'sheet-overlay signature-species-detail-overlay';
  sheet.toggleAttribute('data-route-detail', linkedDetail);
  sheet.innerHTML =
    '<div class="sheet signature-species-detail-sheet" role="dialog" aria-modal="true" aria-label="' + escHtml(s.nameNL) + '">' +
      '<div class="sheet__handle" aria-hidden="true"></div>' +
      '<div class="signature-species-detail-top">' +
        '<span class="signature-kicker">Veldgids</span>' +
        '<button type="button" class="signature-species-detail-close" aria-label="Sluit soortdetail">×</button>' +
      '</div>' +
      '<div class="sheet__content">' +
        (hasSpeciesModel(speciesId) ? speciesModelButton : '') +
        '<div class="signature-species-detail-hero' + (guidePhoto ? ' has-guide-photo' : '') + '">' +
          '<div id="detailThumb-' + escHtml(s.id) + '" class="signature-species-detail-image">' +
            personalGuideSlot('hero', 'Hoofdfoto', stockHero) + '</div>' +
          '<div class="signature-species-detail-intro"><span class="signature-eyebrow">' + escHtml(s.family) + '</span>' +
            '<h2>' + escHtml(s.nameNL) + '</h2>' +
            '<p class="signature-species-detail-names"><em lang="la">' + escHtml(s.nameSci) + '</em>' +
            (s.nameEN ? '<span><span aria-hidden="true">· </span><span lang="en">' + escHtml(s.nameEN) + '</span></span>' : '') +
            '</p></div>' +
        '</div>' +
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
        tabBar('herkenning') +
        '<div class="sd-panel" id="sdPanel-herkenning" role="tabpanel" aria-labelledby="sdTab-herkenning">' + recognitionPanel(s, null, true) + '</div>' +
        '<div class="sd-panel" id="sdPanel-status" role="tabpanel" aria-labelledby="sdTab-status" hidden>' + statusPanel(s) + '</div>' +
        '<div class="sd-panel" id="sdPanel-waar" role="tabpanel" aria-labelledby="sdTab-waar" hidden>' + wherePanel(s) + '</div>' +
        '<div class="sd-panel" id="sdPanel-mijn" role="tabpanel" aria-labelledby="sdTab-mijn" hidden>' +
          '<p class="sd-mine-note">Je eigen waarnemingen. Hun herkenningsstatus staat los van de gidsinformatie over deze soort.</p>' +
          '<div id="sdMineStats"></div>' +
          '<div id="speciesDetailSightings" class="detail-sightings-list">' +
            '<div class="detail-photos-loading"><span class="spinner" aria-hidden="true"></span></div></div>' +
        '</div>' +
      '</div></div>';

  const guideImage = sheet.querySelector('img.species-guide-photo');
  if (guideImage) {
    guideImage.addEventListener('error', () => {
      guideImage.parentElement.textContent = 'Gidsfoto niet beschikbaar';
    }, {once:true});
    guideImage.src = guideImage.dataset.src;
  }
  document.body.appendChild(sheet);
  const unmountModel = mountSpeciesModel(sheet, speciesId, () => closeViewer?.(false));
  let coverRevision = 0;
  const unmountPersonalGuide = mountPersonalGuide(sheet, s, () => {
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
  sheet.querySelector('.sd-tabs')?.addEventListener('click', e => {
    const tab = e.target.closest('[data-sd-tab]');
    if (!tab) return;
    if (tab.dataset.sdTab !== 'herkenning') sheet.querySelectorAll('.sd-audio audio').forEach(audio => audio.pause());
    sheet.querySelectorAll('[data-sd-tab]').forEach(b => {
      const on = b === tab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
      sheet.querySelector('#sdPanel-' + b.dataset.sdTab).hidden = !on;
    });
    if (tab.dataset.sdTab === 'waar' && !photoSettingsMounted) {
      photoSettingsMounted = true;
      const updateWeather = mountPhotoSettings(photoPanel, s);
      resolveLocation().then(async location => {
        if (closed || location.state === 'none') return;
        const current = await loadFieldWeather(location);
        if (!closed) updateWeather(current, location.state);
      }).catch(() => { /* Keep locally calculated settings available offline. */ });
    }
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
    }
    sheet.querySelector('#sdPanel-status').innerHTML = statusPanel(s, life);
  }).catch(() => {});
  function close(animate = true) {
    if (closed) return;
    closed = true;
    if (animate) ctx?.rememberTarget?.({ speciesId: null, detailTab: null, linkedDetail: false });
    unmountModel?.();
    unmountPersonalGuide();
    sheet.querySelectorAll('.sd-audio audio').forEach(audio => audio.pause());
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
        const focus = returnFocus?.isConnected ? returnFocus : screenEl.querySelector('h1');
        focus?.focus({ preventScroll: true });
      }
    };
    if (animate && sheet.isConnected && !matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(cleanup,250);
    else cleanup();
  }
  if (ctx) ctx.detailCleanup = close;

  function keyHandler(e) {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    if (document.querySelector('.m3d-overlay[open]')) return;
    const editor = sheet.querySelector('.sd-guide-editor[open]');
    if (editor) {
      e.preventDefault();
      editor.querySelector('.sd-guide-close').click();
      return;
    }
    if (!closePhotoInfo(sheet)) close();
  }
  document.addEventListener('keydown',keyHandler);
  sheet.addEventListener('click',e => {
    if (e.target===sheet || e.target.closest('.signature-species-detail-close')) close();
    const photo = e.target.closest('[data-guide-image]');
    if (photo) {
      const {items, index} = guideGallery(photo);
      openViewer(photo.dataset.guideImage, photo.querySelector('img')?.alt || s.nameNL, photo, items, index);
    }
    const compare = e.target.closest('[data-compare-species]');
    if (compare) {
      close(false);
      openDetail(compare.dataset.compareSpecies, screenEl, returnFocus);
    }
    const cmpTab = e.target.closest('[data-cmp-tab]');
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
    if (!e.target.matches('.sd-audio audio')) return;
    sheet.querySelectorAll('.sd-audio audio').forEach(audio => { if (audio !== e.target) audio.pause(); });
  }, true);
  sheet.addEventListener('error', e => {
    if (e.target.matches('.sd-audio audio')) e.target.nextElementSibling.hidden = false;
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
  if (detailTab) sheet.querySelector(`[data-sd-tab="${CSS.escape(detailTab)}"]`)?.click();
  sheet.querySelector('.signature-species-detail-close').focus();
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
