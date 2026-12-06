/**
 * Mijn waarnemingen — lijst met zoeken en filters (UX-02, 25-11-2026)
 *
 * - Zoeken op soort (NL/EN/wetenschappelijk), plek, plaatsnaam, datum en periodewoorden
 * - Filters: plek, soort, periode, seizoen, waarneming, media, zekerheid en herkenning
 * - Zoekopdracht, filters en scrollpositie blijven bewaard (sessie) bij bekijken, bewerken en terugkeren
 * - Zoek- en filterlogica staat in sightingQuery.js (gedeeld met de globale zoekfunctie)
 * - Kaartje: soort, datum, plek, methode, zekerheid of suggestiestatus, media; neutraal vogelicoon zonder foto
 */

import { appIcon, observationIcon } from '../../utils/icons.js';
import { getSightings }     from '../../data/sightings.js';
import { SPECIES }          from '../../data/species.js';
import { loadPlaces }       from '../../data/places.js';
import { revokePhotoUrl } from '../../utils/photoUrl.js';
import { openDetailSheet }  from './detailSheet.js';
import { methodLabel, observationMethodKey, OBSERVATION_METHODS, verificationStatus, validPin } from './evidence.js';
import { escHtml }          from '../../utils/html.js';
import { SIGHTING_PERIODS, SEASONS, SEASON_ORDER } from '../../data/seasons.js';
import { bindObservationTabs, observationsTabs, renderBirdIdView } from './birdIdView.js';
import { observationMedia, observationStatsMarkup, observationTotals } from './collection.js';
import { labelBirdIdLocation, listBirdIdRecordings } from '../../data/birdId.js';
import { handleGuideCoverError, isObservationPhoto, observationCoverMarkup, paintObservationCover } from './observationCover.js';
import {
  FILTER_GROUPS, filterSightings, cleanFilters, emptyFilters, activeFilterCount, placeOf, periodFromQuery,
  sightingPlaceChoice, sightingSpeciesKey,
} from './sightingQuery.js';

const VIEW_KEY = 'birdspot-sightings-view';
const SPECIES_BY_ID = new Map(SPECIES.map(sp => [sp.id, sp]));
const CERTAINTY_NL = { certain: 'Zeker', probable: 'Waarschijnlijk', possible: 'Mogelijk' };
const PRIMARY_FILTERS = [
  { key: 'speciesId', label: 'Vogelsoort', options: [['', 'Alle soorten']] },
  { key: 'period', label: 'Periode', options: [['', 'Alles'], ...SIGHTING_PERIODS.slice(1)] },
  { key: 'season', label: 'Seizoen', options: [['', 'Alle seizoenen'], ...SEASON_ORDER.map(key => [key, SEASONS[key].label])] },
];
const emptyView = () => ({ query: '', filters: emptyFilters(), place: '', speciesId: '', period: '', season: '', panelOpen: false, layout: 'grid' });

// ── Weergavestand (alleen deze sessie; geen waarnemingsdata) ──────────
function loadView() {
  try {
    const raw = JSON.parse(sessionStorage.getItem(VIEW_KEY) || '{}');
    return {
      query: typeof raw.query === 'string' ? raw.query.slice(0, 120) : '',
      filters: cleanFilters(raw.filters),
      place: typeof raw.place === 'string' ? raw.place : '',
      speciesId: typeof raw.speciesId === 'string' ? raw.speciesId : '',
      period: SIGHTING_PERIODS.some(([key]) => key === raw.period && key !== 'all') ? raw.period : '',
      season: SEASON_ORDER.includes(raw.season) ? raw.season : '',
      panelOpen: raw.panelOpen === true,
      layout: raw.layout === 'list' ? 'list' : 'grid',
    };
  } catch (_) {
    return emptyView();
  }
}
function saveView(view) {
  try { sessionStorage.setItem(VIEW_KEY, JSON.stringify(view)); } catch (_) { /* weergave is niet leidend */ }
}

// ── Entry point ────────────────────────────────────────────
export function renderSightings(el, options = {}) {
  if (!options.example && options.viewTab === 'sound' && !options.sightingId && !options.speciesId) return renderBirdIdView(el, options);
  const covers = { urls: new Set(), observer: null, generation: 0 };
  return {
    ready: renderAllSightings(el, options, covers),
    cleanup() { clearCovers(covers); },
  };
}

async function renderAllSightings(el, { sightingId, speciesId, collectionGroup, observationView, linkedDetail, rememberTarget, onSearchSelect, focusTab, example, viewTab }, covers) {
  const view = observationView ? { ...emptyView(), ...observationView, filters: cleanFilters(observationView.filters) } :
    (speciesId && SPECIES_BY_ID.has(speciesId) ? { ...emptyView(), speciesId } : example ? emptyView() : loadView());
  const sightings = (example?.sightings ?? await getSightings()).filter(s => s && typeof s.id === 'string');
  const [media, recordings] = example ? [new Map(), []] : await Promise.all([
    observationMedia(sightings).catch(() => null),
    collectionGroup ? listBirdIdRecordings().catch(() => []) : [],
  ]);
  if (!el.isConnected) return;
  const activeTab = example && viewTab === 'sound' ? 'sound' : 'all';
  el.dataset.observationList = '';
  const ctx = { el, view, sightings, media, rememberTarget, onSearchSelect, timer: 0, covers, example, activeTab };
  if (!collectionGroup) rememberTarget?.({ observationView: view });
  if (collectionGroup) {
    Object.assign(ctx, { collectionGroup, recordings: new Map(recordings.map(record => [record.id, record.birdId])) });
    renderGroup(ctx);
    const selected = sightings.find(s => s.id === sightingId);
    if (selected) {
      focusObservation(ctx, selected);
      await openSighting(ctx, selected, linkedDetail === true);
    }
    else el.querySelector('.observation-group__header h2').focus({ preventScroll: true });
    return;
  }

  el.innerHTML = `
    <div class="visually-hidden" id="sightingsCount"></div>
    <div id="observationStats">${observationStatsMarkup(observationTotals(sightings, media))}</div>
    <div class="observation-view-switch">
      ${observationsTabs(activeTab)}
      <div class="observation-layout" role="group" aria-label="Weergave">
        <button type="button" data-observation-layout="list" aria-pressed="false" aria-label="Lijst" title="Lijst">${appIcon('count')}</button>
        <button type="button" data-observation-layout="grid" aria-pressed="true" aria-label="Raster" title="Raster">${appIcon('grid')}</button>
      </div>
    </div>
    <div id="observationPanel" role="tabpanel" aria-labelledby="observationTab-${activeTab}">
    <div class="sightings-tools" id="sightingsTools">
      <div class="observation-toolbar">
      <form class="sightings-search" role="search" id="sightingsSearchForm">
        <label class="visually-hidden" for="sightingsSearch">Zoek in je waarnemingen</label>
        <svg class="sightings-search__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></svg>
        <input type="search" id="sightingsSearch" placeholder="Zoeken" autocomplete="off"
          enterkeyhint="search" maxlength="120" value="${escHtml(view.query)}">
      </form>
      <div class="observation-places">
        ${appIcon('pin')}<label class="visually-hidden" for="sightingsFilter-place">Plek</label>
        <select id="sightingsFilter-place" data-primary-filter="place"><option value="">Alle plekken</option></select>
      </div>
        <button type="button" class="sightings-filter-btn" id="sightingsFilterBtn"
          aria-expanded="${view.panelOpen}" aria-controls="sightingsFilterPanel">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>
          Filters <span class="sightings-filter-btn__count" id="sightingsFilterCount" hidden></span>
        </button>
      </div>
      <div class="sightings-chips" id="sightingsChips"></div>
      <p class="sightings-result" id="sightingsResult" role="status" aria-live="polite"></p>
      <div class="sightings-filter-panel" id="sightingsFilterPanel" ${view.panelOpen ? '' : 'hidden'}>
        <div class="sightings-primary-filters">
          ${PRIMARY_FILTERS.map(({ key, label, options }) => `
            <div class="sightings-primary-filter">
              <label for="sightingsFilter-${key}">${label}</label>
              <select id="sightingsFilter-${key}" data-primary-filter="${key}">${options.map(([value, text]) =>
                `<option value="${value}">${text}</option>`).join('')}</select>
            </div>`).join('')}
        </div>
        ${FILTER_GROUPS.map(group => `
          <fieldset class="sightings-filter-group">
            <legend>${escHtml(group.label)}</legend>
            <div class="sightings-filter-options">
              ${group.options.map(([value, label]) => `
                <button type="button" class="sightings-filter-option" data-group="${group.key}" data-value="${value}"${group.key === 'method' ? ` data-observation-method="${value}"` : ''}
                  aria-pressed="false">${escHtml(label)}</button>`).join('')}
            </div>
          </fieldset>`).join('')}
        <p class="sightings-filter-note">‘Zeker’ toont geen ongecontroleerde suggesties van BirdNET of Merlin.</p>
      </div>
    </div>
    <div id="sightingsList"></div></div>`;

  bindObservationTabs(el, onSearchSelect);
  el.addEventListener('click', event => {
    if (event.target.closest('.observation-insights')) onSearchSelect?.({ route: 'insights' });
  });
  bindTools(ctx);
  await renderList(ctx);
  if (focusTab && el.isConnected) el.querySelector(`#observationTab-${activeTab}`).focus({ preventScroll: true });
  const selected = sightings.find(sighting => sighting?.id === sightingId);
  if (selected && el.isConnected) {
    focusObservation(ctx, selected);
    await openSighting(ctx, selected, linkedDetail === true);
  }
}

// ── Zoekbalk, filterknop en chips ──────────────────────────
function bindTools(ctx) {
  const { el, view } = ctx;
  const input = el.querySelector('#sightingsSearch');
  const panel = el.querySelector('#sightingsFilterPanel');
  const toggle = el.querySelector('#sightingsFilterBtn');
  const apply = () => {
    if (!ctx.example) saveView(view);
    ctx.rememberTarget?.({ speciesId: view.speciesId || null, observationView: view });
    renderList(ctx, { keepScroll: false });
  };

  el.querySelector('#sightingsSearchForm').addEventListener('submit', e => { e.preventDefault(); input.blur(); });
  el.querySelector('.observation-layout').addEventListener('click', event => {
    const layout = event.target.closest('button')?.dataset.observationLayout;
    if (!layout || layout === view.layout) return;
    view.layout = layout;
    apply();
  });
  input.addEventListener('input', () => {
    view.query = input.value;
    clearTimeout(ctx.timer);
    ctx.timer = setTimeout(apply, 120);
  });
  toggle.addEventListener('click', () => {
    view.panelOpen = panel.hidden;
    panel.hidden = !view.panelOpen;
    toggle.setAttribute('aria-expanded', String(view.panelOpen));
    if (!ctx.example) saveView(view);
  });
  panel.addEventListener('click', e => {
    const option = e.target.closest('.sightings-filter-option');
    if (!option) return;
    const list = view.filters[option.dataset.group];
    const at = list.indexOf(option.dataset.value);
    if (at >= 0) list.splice(at, 1);
    else list.push(option.dataset.value);
    apply();
  });
  el.addEventListener('change', e => {
    const key = e.target.dataset.primaryFilter;
    if (!key) return;
    view[key] = e.target.value;
    apply();
  });
  el.querySelector('#sightingsChips').addEventListener('click', e => {
    const chip = e.target.closest('[data-chip]');
    if (!chip) return;
    const [kind, value] = chip.dataset.chip.split(':');
    if (kind === 'query') { view.query = ''; input.value = ''; }
    else if (kind === 'species') view.speciesId = '';
    else if (value === undefined) view[kind] = '';
    else view.filters[kind] = view.filters[kind].filter(v => v !== value);
    apply();
    el.querySelector('#sightingsSearch')?.focus({ preventScroll: true });
  });
  el.addEventListener('click', e => {
    if (!e.target.closest('#sightingsClearAll')) return;
    Object.assign(view, emptyView(), { panelOpen: view.panelOpen, layout: view.layout });
    input.value = '';
    apply();
    input.focus({ preventScroll: true });
  });
}

function refreshChoices(select, options, selected, missingLabel) {
  const current = select.selectedOptions[0];
  if (selected && !options.has(selected)) {
    options.set(selected, current?.value === selected ? current.textContent : missingLabel);
  }
  const choices = [...options].sort((a, b) => a[1].localeCompare(b[1], 'nl'));
  select.replaceChildren(select.options[0], ...choices.map(([value, label]) => new Option(label, value)));
}

function renderToolsState(ctx, shown, sightings, placesById) {
  const { el, view } = ctx;
  const total = sightings.length;
  const select = key => el.querySelector(`[data-primary-filter="${key}"]`);
  const places = new Map();
  const species = new Map();
  for (const sighting of sightings) {
    const [placeKey, placeLabel] = sightingPlaceChoice(sighting, placesById);
    const speciesKey = sightingSpeciesKey(sighting);
    places.set(placeKey, placeLabel || 'Naamloze plek');
    if (speciesKey) species.set(speciesKey, SPECIES_BY_ID.get(speciesKey)?.nameNL || sighting.speciesName || 'Onbekende vogelsoort');
  }
  refreshChoices(select('place'), places, view.place, 'Onbekende plek');
  select('place').value = view.place;
  refreshChoices(select('speciesId'), species, view.speciesId, SPECIES_BY_ID.get(view.speciesId)?.nameNL || 'Onbekende vogelsoort');
  for (const { key } of PRIMARY_FILTERS) select(key).value = view[key];

  el.querySelector('#sightingsCount').textContent = countLabel(total);
  const countEl = el.querySelector('#sightingsFilterCount');
  const active = activeFilterCount(view.filters) + Number(Boolean(view.place)) + PRIMARY_FILTERS.filter(({ key }) => view[key]).length;
  countEl.hidden = !active;
  countEl.textContent = active ? String(active) : '';
  el.querySelector('#sightingsFilterBtn').setAttribute('aria-label', active ? `Filters, ${active} actief` : 'Filters');
  el.querySelectorAll('.sightings-filter-option').forEach(btn => {
    btn.setAttribute('aria-pressed', String(view.filters[btn.dataset.group].includes(btn.dataset.value)));
  });
  const chips = [];
  const query = view.query.trim();
  if (query) {
    const period = periodFromQuery(query);
    chips.push(['query', `“${query}”${period.range ? ` · ${fmtRange(period.range)}` : ''}`]);
  }
  if (view.place) chips.push(['place', `Plek: ${select('place').selectedOptions[0].textContent}`]);
  for (const { key, label } of PRIMARY_FILTERS) {
    if (!view[key]) continue;
    const selectedLabel = select(key).selectedOptions[0].textContent;
    chips.push(key === 'speciesId' ? ['species', `Soort: ${selectedLabel}`] : [key, `${label}: ${selectedLabel}`]);
  }
  for (const group of FILTER_GROUPS) {
    for (const value of view.filters[group.key]) {
      chips.push([`${group.key}:${value}`, group.options.find(([v]) => v === value)?.[1] || value, group.key === 'method' ? value : '']);
    }
  }
  el.querySelector('#sightingsChips').innerHTML = chips.map(([key, label, method]) =>
    `<button type="button" class="sightings-chip" data-chip="${escHtml(key)}"${method ? ` data-observation-method="${method}"` : ''} aria-label="${escHtml(label)} verwijderen">
      <span>${escHtml(label)}</span><span aria-hidden="true">×</span></button>`).join('')
    + (chips.length > 1 && (shown || !total) ? '<button type="button" class="sightings-chip sightings-chip--clear" id="sightingsClearAll">Wis filters</button>' : '');
  el.querySelector('#sightingsResult').textContent = !total ? ''
    : (query || active) ? `${shown} van ${total} ${total === 1 ? 'waarneming' : 'waarnemingen'}`
      : `${total} ${total === 1 ? 'waarneming' : 'waarnemingen'}`;
  el.querySelector('#sightingsResult').classList.toggle('visually-hidden', !query && !active);
}

// ── Lijst renderen ─────────────────────────────────────────
async function renderList(ctx, { keepScroll = true } = {}) {
  const { el, view } = ctx;
  const wrap = el.querySelector('#sightingsList');
  if (!wrap) return;
  const main = document.getElementById('main-view');
  const scrollTop = main?.scrollTop || 0;
  clearCovers(ctx.covers);
  const flat = view.layout === 'list';
  el.dataset.activeLayout = view.layout;
  el.querySelector('#observationStats').hidden = flat;
  for (const button of el.querySelectorAll('[data-observation-layout]')) {
    button.setAttribute('aria-pressed', String(button.dataset.observationLayout === view.layout));
  }

  const all = ctx.activeTab === 'sound' ? ctx.sightings.filter(s => s.birdId || s.birdIdHistory) : ctx.sightings;
  const placesById = new Map((ctx.example?.places ?? loadPlaces()).filter(p => p?.id).map(p => [p.id, p]));
  const shown = filterSightings(all, view, { speciesById: SPECIES_BY_ID, placesById, mediaBySighting: ctx.media }).sort((a, b) => {
    const d = (b.date || '').localeCompare(a.date || '');
    return d !== 0 ? d : (b.createdAt || '').localeCompare(a.createdAt || '');
  });
  renderToolsState(ctx, shown.length, all, placesById);

  if (!all.length) {
    wrap.innerHTML = `
      <div class="empty-state sightings-empty" style="margin-top:64px">
        ${appIcon('observations', 'ui-icon sightings-empty__icon')}
        <p>Nog geen waarnemingen.<br>Tik <strong>+</strong> om te beginnen.</p>
      </div>`;
    return;
  }
  if (!shown.length) {
    wrap.innerHTML = `
      <div class="empty-state sightings-noresult" role="status">
        <p class="sightings-noresult__title">Geen waarnemingen gevonden</p>
        <p>Pas je zoekwoord of filters aan.</p>
        <button type="button" class="btn-secondary" id="sightingsClearAll">Wis filters</button>
      </div>`;
    return;
  }

  wrap.innerHTML = flat
    ? '<h2 class="observation-recent">Recent</h2><div class="sight-list" id="sightingCards"></div>'
    : '<div class="observation-grid" id="sightingCards"></div>';
  const list = wrap.querySelector('#sightingCards');
  list.addEventListener('error', handleGuideCoverError, true);
  if (flat) {
    for (const row of shown) list.append(buildCard(ctx, row, placesById));
    bindCovers(ctx, shown.map((row, i) => [list.children[i], row]));
    if (keepScroll && main) main.scrollTo({ top: scrollTop, behavior: 'instant' });
    return;
  }

  const groups = new Map();
  for (const row of shown) {
    const key = groupKey(row);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  const tiles = [...groups];
  list.innerHTML = tiles.map(([key, rows]) => groupTile(key, rows, ctx.media, placesById)).join('');
  list.addEventListener('click', event => {
    const tile = event.target.closest('[data-collection-group]');
    if (tile) ctx.onSearchSelect?.({ route: 'sightings', collectionGroup: tile.dataset.collectionGroup });
  });
  if (keepScroll && main) main.scrollTo({ top: scrollTop, behavior: 'instant' });
  bindCovers(ctx, tiles.map(([, rows], i) => [list.children[i], rows[0]]));
}

const groupKey = record => SPECIES_BY_ID.has(record.speciesId) ? record.speciesId : 'legacy:' + record.id;

function groupTile(key, rows, media, placesById) {
  const bird = SPECIES_BY_ID.get(key);
  const name = bird?.nameNL || rows[0].speciesName || 'Onbekende soort';
  const recent = rows[0];
  const where = placeOf(recent, placesById);
  const icons = new Map();
  const kinds = new Set(rows.flatMap(sighting => (media?.get(sighting.id) || []).map(item => item.type.split('/')[0])));
  const methods = new Map();
  for (const row of rows) {
    const key = observationMethodKey(row);
    methods.set(key, (methods.get(key) || 0) + 1);
  }
  for (const [method, icon] of [['seen', 'eye'], ['heard', 'heard'], ['both', 'both']]) {
    if (methods.has(method)) icons.set(icon, `${methods.get(method)}× ${OBSERVATION_METHODS[method].toLowerCase()}`);
  }
  if (rows.some(sighting => media?.get(sighting.id)?.some(item => isObservationPhoto(item, sighting)))) icons.set('camera', 'Foto');
  if (kinds.has('video')) icons.set('film', 'Video');
  if (kinds.has('audio')) icons.set('mic', 'Geluidsopname');
  const displayMethod = ['both', 'seen', 'heard'].find(method => methods.has(method));
  const count = displayMethod ? `${methods.get(displayMethod)}× ${OBSERVATION_METHODS[displayMethod].toLowerCase()}` : `${rows.length}× vastgelegd`;
  return `<button type="button" class="observation-tile" data-collection-group="${escHtml(key)}"
    data-registration-count="${rows.length}" data-registration-ids="${escHtml(JSON.stringify(rows.map(row => row.id)))}">
    ${observationCoverMarkup(bird?.id)}
    <span class="observation-tile__body">
      <strong>${escHtml(name)}</strong><i>${escHtml(bird?.nameSci || '')}</i>
      <span class="observation-tile__date">${escHtml([fmtDate(recent.date), recent.time].filter(Boolean).join(' · '))}</span>
      <span class="observation-tile__facts"><span aria-label="${[...icons.values()].join(', ')}">${[...icons.keys()].map(icon => appIcon(icon)).join('')}</span>
        <span>${count}</span></span>
      ${where.name ? `<span class="observation-tile__place">${appIcon('pin')} <span>${escHtml(where.kind === 'gps' ? 'Alleen GPS' : where.name)}</span></span>` : ''}
    </span></button>`;
}

function clearCovers(covers) {
  covers.generation++;
  covers.observer?.disconnect();
  for (const url of covers.urls) revokePhotoUrl(url);
  covers.urls.clear();
}

function bindCovers(ctx, entries) {
  if (ctx.example) return;
  const { covers } = ctx;
  const generation = covers.generation;
  const records = new Map(entries);
  covers.observer = new IntersectionObserver((items, observer) => {
    for (const item of items) {
      const card = item.target;
      if (!item.isIntersecting) continue;
      observer.unobserve(card);
      const sighting = records.get(card);
      paintObservationCover(card.querySelector('[data-observation-cover]'), sighting, ctx.media?.get(sighting.id) || [],
        covers.urls, () => card.isConnected && covers.generation === generation);
    }
  }, { rootMargin: '260px' });
  for (const card of records.keys()) covers.observer.observe(card);
}

function renderGroup(ctx, restoreTop) {
  clearCovers(ctx.covers);
  const { el, collectionGroup, onSearchSelect } = ctx;
  const scroller = document.getElementById('main-view');
  const scrollTop = restoreTop ?? scroller?.scrollTop ?? 0;
  const bird = SPECIES_BY_ID.get(collectionGroup);
  const rows = ctx.sightings.filter(s => groupKey(s) === collectionGroup)
    .sort((a, b) => `${b.date ?? ''} ${b.time ?? ''}`.localeCompare(`${a.date ?? ''} ${a.time ?? ''}`));
  el.innerHTML = `<header class="observation-group__header">
    <h2 tabindex="-1">${escHtml(bird?.nameNL || rows[0]?.speciesName || 'Onbekende soort')}</h2>
    <p>${rows.length} ${rows.length === 1 ? 'waarneming' : 'waarnemingen'}</p>
    ${bird ? '<button class="bird-id-secondary" type="button" id="observationGuide">Bekijk soort in de gids</button>' : ''}
    </header><div class="sight-list" id="sightingCards"></div>`;
  el.querySelector('#observationGuide')?.addEventListener('click', () => onSearchSelect?.({ route: 'species', speciesId: bird.id }));
  const list = el.querySelector('#sightingCards');
  list.addEventListener('error', handleGuideCoverError, true);
  const placesById = new Map((ctx.example?.places ?? loadPlaces()).map(place => [place.id, place]));
  const entries = [];
  for (const row of rows) {
    const entry = document.createElement('section');
    entry.className = 'observation-entry';
    const card = buildCard(ctx, row, placesById);
    entry.append(card);
    entries.push([card, row]);
    const recordingId = row.birdId?.recordingId;
    const recording = ctx.recordings.get(recordingId) || row.birdIdHistory?.recording;
    const actions = document.createElement('div');
    actions.className = 'observation-entry__locations';
    const locationButton = (text, target) => {
      if (ctx.example) { const label = document.createElement('p'); label.textContent = text; actions.append(label); return; }
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'bird-id-secondary';
      button.textContent = text;
      button.addEventListener('click', () => onSearchSelect?.({ route: 'map', ...target }));
      actions.append(button);
    };
    const place = placeOf(row, placesById);
    if (validPin(row.lat, row.lon) || validPin(place.place?.lat, place.place?.lon)) {
      locationButton(`Kaartpin · ${place.name || 'gekozen locatie'}`, { sightingId: row.id, placeId: place.place?.id });
    }
    if (recording?.location?.status === 'gps') {
      locationButton(labelBirdIdLocation(recording), { recordingId, recordingSightingId: row.id });
    } else if (recording) {
      const message = document.createElement('p');
      message.textContent = labelBirdIdLocation(recording);
      actions.append(message);
    }
    entry.append(actions);
    list.append(entry);
  }
  if (!rows.length) list.innerHTML = '<p class="empty-state">Deze waarneming is verwijderd.</p>';
  scroller?.scrollTo({ top: scrollTop, behavior: 'instant' });
  bindCovers(ctx, entries);
}

function focusObservation(ctx, sighting) {
  const card = ctx.el.querySelector(`.sight-card[data-id="${CSS.escape(sighting.id)}"]`) ||
    ctx.el.querySelector(`[data-collection-group="${CSS.escape(groupKey(sighting))}"]`) ||
    ctx.el.querySelector('[data-observation-layout][aria-pressed="true"]');
  card?.focus({ preventScroll: true });
}

function openSighting(ctx, sighting, linkedDetail = false) {
  if (ctx.example) return openDetailSheet(sighting, { example: ctx.example, isActive: () => ctx.el.isConnected });
  const groupScroll = ctx.collectionGroup ? ctx.el.parentElement?.scrollTop : undefined;
  const refresh = async () => {
    if (!ctx.el.isConnected) return;
    ctx.sightings = await getSightings();
    ctx.media = await observationMedia(ctx.sightings).catch(() => null);
    if (ctx.collectionGroup) {
      ctx.recordings = new Map((await listBirdIdRecordings().catch(() => [])).map(record => [record.id, record.birdId]));
      if (ctx.el.isConnected) renderGroup(ctx, groupScroll);
      return;
    }
    const stats = ctx.el.querySelector('#observationStats');
    if (stats) stats.innerHTML = observationStatsMarkup(observationTotals(ctx.sightings, ctx.media));
    await renderList(ctx, { keepScroll: true });
  };
  return openDetailSheet(sighting, {
    onDeleted: refresh,
    onUpdated: async () => {
      await refresh();
      // Terug op dezelfde plek in de lijst: focus op het bewerkte kaartje (als het nog in de selectie zit).
      focusObservation(ctx, sighting);
    },
    onPlaceRenamed: refresh,
    isActive: () => ctx.el.isConnected,
    linkedDetail,
    onClose: () => ctx.rememberTarget?.({ sightingId: null, linkedDetail: false }),
    onNavigate: target => {
      ctx.rememberTarget?.({ sightingId: sighting.id, linkedDetail });
      ctx.onSearchSelect?.(target);
    },
  });
}

// ── Kaart bouwen ───────────────────────────────────────────
function buildCard(ctx, s, placesById) {
  const media = ctx.media?.get(s.id) || [];
  const photos = media.filter(item => isObservationPhoto(item, s)).length;
  const films = media.filter(item => item.type.startsWith('video/')).length;
  const audio = (Array.isArray(s.audioIds) ? s.audioIds.length : 0) + Number(Boolean(s.birdId?.recordingId));
  const method = s.observationMethod ? methodLabel(s) : null;
  // UX-03B: één statusbron. Kaartje toont een statuslabel alleen als er iets te melden is
  // (suggestie, zelf gecontroleerd of controle onbekend); gewone eigen herkenning blijft rustig.
  const status = verificationStatus(s);
  const showStatus = status.key !== 'self' && status.key !== 'unrecorded';
  const unchecked = status.tone === 'warn';
  const where = placeOf(s, placesById);
  const certainty = CERTAINTY_NL[s.certainty] || null;
  const name = SPECIES_BY_ID.get(s.speciesId)?.nameNL || s.speciesName || 'Onbekende soort';

  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'sight-card';
  card.dataset.id = s.id;
  card.setAttribute('aria-label', [name, fmtDate(s.date), where.name].filter(Boolean).join(', '));
  card.innerHTML = `
    <span class="sight-card__thumb">${observationCoverMarkup(s.speciesId)}</span>
    <div class="sight-card__body">
      <div class="sight-card__name">${escHtml(name)}${Number(s.count) > 1 ? ` <span class="sight-card__count">×${Number(s.count)}</span>` : ''}</div>
      <div class="sight-card__meta">
        <span class="sight-card__date">${appIcon('calendar')} ${escHtml([fmtDate(s.date), s.time].filter(Boolean).join(' · '))}</span>
        ${where.kind !== 'none' ? `<span class="sight-card__place sight-card__place--${where.kind}">${appIcon('pin')}<span class="sight-card__place-name">${where.kind === 'gps' ? 'Alleen GPS' : escHtml(where.name)}</span></span>` : ''}
      </div>
      <div class="sight-card__tags">
        ${method ? `<span class="sighting-observed-pill" data-observation-method="${observationMethodKey(s)}">${observationIcon(s.observationMethod)} ${escHtml(method)}</span>` : ''}
        ${showStatus ? `<span class="sighting-status-pill sighting-merlin-pill${status.key.startsWith('birdnet') || status.key === 'check-unknown' ? ' sighting-birdnet-pill' : ''}${unchecked ? ' is-unchecked' : ''}" data-status="${status.key}">${appIcon('shield')} ${escHtml(status.label)}</span>` : ''}
        ${certainty && !unchecked ? `<span class="sight-certainty sight-certainty--${escHtml(s.certainty)}">${escHtml(certainty)}</span>` : ''}
        ${photos ? `<span class="sight-media" aria-label="${photos} ${photos === 1 ? 'eigen foto' : 'eigen foto’s'}">${appIcon('camera')} ${photos}</span>` : ''}
        ${films ? `<span class="sight-media" aria-label="${films} ${films === 1 ? 'film' : 'films'}">${appIcon('film')} ${films}</span>` : ''}
        ${audio ? `<span class="sight-media" aria-label="${audio} ${audio === 1 ? 'geluidsopname' : 'geluidsopnamen'}">${appIcon('note')} ${audio}</span>` : ''}
      </div>
    </div>${appIcon('chevronRight')}`;
  card.addEventListener('click', () => openSighting(ctx, s));
  return card;
}

// ── Helpers ────────────────────────────────────────────────
function countLabel(n) {
  return `${n} ${n === 1 ? 'waarneming' : 'waarnemingen'} opgeslagen`;
}

function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00');
  return Number.isNaN(d.getTime()) ? String(iso) : d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long',
    ...(d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) });
}

function fmtRange([from, to]) {
  return from === to ? fmtDate(from) : `${fmtDate(from)} – ${fmtDate(to)}`;
}
