import { localeId, t, th } from '../../services/locale.js';
/**
 * Mijn waarnemingen — lijst met zoeken en filters (UX-02, 25-11-2026)
 *
 * - Zoeken op soort (NL/EN/wetenschappelijk), plek, plaatsnaam, datum en periodewoorden
 * - Filters: plek, soort, periode, seizoen, waarneming, media, zekerheid en herkenning
 * - Zoekopdracht, filters en scrollpositie blijven bewaard (sessie) bij bekijken, bewerken en terugkeren
 * - Zoek- en filterlogica staat in sightingQuery.js (gedeeld met de globale zoekfunctie)
 * - Filter registraties vóór groepering. Soortgeschiedenis en overzicht tonen dezelfde selectie.
 */

import { appIcon } from '../../utils/icons.js';
import { getSightings }     from '../../data/sightings.js';
import { SPECIES }          from '../../data/species.js';
import { loadPlaces }       from '../../data/places.js';
import { revokePhotoUrl } from '../../utils/photoUrl.js';
import { openDetailSheet }  from './detailSheet.js';
import { methodLabel, observationMethodKey } from './evidence.js';
import { escHtml }          from '../../utils/html.js';
import { SIGHTING_PERIODS, SEASONS, SEASON_ORDER } from '../../data/seasons.js';
import { bindObservationTabs, observationsTabs, renderBirdIdView } from './birdIdView.js';
import { observationCounts, observationMedia, observationStatsMarkup, observationTotals, uniqueObservations } from './collection.js';
import { handleGuideCoverError, observationCoverMarkup, paintObservationCover } from './observationCover.js';
import {
  FILTER_GROUPS, filterSightings, cleanFilters, emptyFilters, activeFilterCount, placeOf, periodFromQuery,
  sightingPlaceChoice, sightingSpeciesKey,
} from './sightingQuery.js';

const VIEW_KEY = 'birdspot-sightings-view';
const LAYOUT_VERSION = 2;
const SPECIES_BY_ID = new Map(SPECIES.map(sp => [sp.id, sp]));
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
      layout: raw.layoutVersion === LAYOUT_VERSION && raw.layout === 'list' ? 'list' : 'grid',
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
  const lifecycle = new AbortController();
  const covers = { urls: new Set(), observer: null, generation: 0 };
  return {
    ready: renderAllSightings(el, options, covers, lifecycle.signal),
    cleanup() { lifecycle.abort(); clearCovers(covers); },
  };
}

async function renderAllSightings(el, options, covers, signal) {
  const { sightingId, speciesId, collectionGroup, observationView, linkedDetail, rememberTarget, onSearchSelect,
    setObservationTitle, focusTab, focusGroup, focusSightingId, focusMap, example, viewTab } = options;
  const view = observationView ? { ...emptyView(), ...observationView, filters: cleanFilters(observationView.filters),
    layout: observationView.layoutVersion === LAYOUT_VERSION && observationView.layout === 'list' ? 'list' : 'grid' } :
    (speciesId && SPECIES_BY_ID.has(speciesId) ? { ...emptyView(), speciesId } : example ? emptyView() : loadView());
  view.layoutVersion = LAYOUT_VERSION;
  const sightings = uniqueObservations(example?.sightings ?? await getSightings());
  const media = example ? new Map() : await observationMedia(sightings).catch(() => null);
  if (!el.isConnected) return;
  const activeTab = example && viewTab === 'sound' ? 'sound' : 'all';
  el.dataset.observationList = '';
  const ctx = { el, view, sightings, media, rememberTarget, onSearchSelect, setObservationTitle,
    timer: 0, covers, signal, example, activeTab, collectionGroup };
  if (collectionGroup) {
    const selected = sightings.find(s => s.id === sightingId && groupKey(s) === collectionGroup);
    if (selected) {
      setObservationTitle?.('Waarneming', !focusMap);
      await openSighting(ctx, selected, { mounted: true, focusMap });
    } else {
      renderGroup(ctx, focusSightingId);
    }
    return;
  }

  rememberTarget?.({ observationView: view });
  el.innerHTML = `
    <div class="visually-hidden" id="sightingsCount"></div>
    <div id="observationStats">${observationStatsMarkup(observationTotals(sightings, media))}</div>
    ${observationsTabs(activeTab)}
    <div id="observationPanel" role="tabpanel" aria-labelledby="observationTab-${activeTab}">
    <div class="sightings-tools" id="sightingsTools">
      <div class="observation-toolbar">
      <form class="sightings-search" role="search" id="sightingsSearchForm">
        <label class="visually-hidden" for="sightingsSearch">${th("Zoek in je waarnemingen")}</label>
        ${appIcon('search', 'sightings-search__icon')}
        <input type="search" id="sightingsSearch" placeholder="${th("Zoeken")}" autocomplete="off"
          enterkeyhint="search" maxlength="120" value="${escHtml(view.query)}">
      </form>
      <div class="observation-places">
        ${appIcon('pin')}<label class="visually-hidden" for="sightingsFilter-place">${th("Plek")}</label>
        <select id="sightingsFilter-place" data-primary-filter="place"><option value="">${th("Alle plekken")}</option></select>
        ${appIcon('chevronDown', 'observation-place-chevron')}
      </div>
        <button type="button" class="sightings-filter-btn" id="sightingsFilterBtn"
          aria-expanded="${view.panelOpen}" aria-controls="sightingsFilterPanel">
          ${appIcon('filter')}
          ${th("Filters")} <span class="sightings-filter-btn__count" id="sightingsFilterCount" hidden></span>
        </button>
      </div>
      <div class="sightings-chips" id="sightingsChips"></div>
      <p class="sightings-result" id="sightingsResult" role="status" aria-live="polite"></p>
      <div class="sightings-filter-panel" id="sightingsFilterPanel" ${view.panelOpen ? '' : 'hidden'}>
        <fieldset class="sightings-filter-group">
          <legend>${th("Weergave")}</legend>
          <div class="observation-layout">
            <button type="button" data-observation-layout="grid" aria-pressed="true">${appIcon('grid')} ${th("Raster")}</button>
            <button type="button" data-observation-layout="list" aria-pressed="false">${appIcon('count')} ${th("Lijst")}</button>
          </div>
        </fieldset>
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
        <p class="sightings-filter-note">${th("‘Zeker’ toont geen ongecontroleerde suggesties van BirdNET of Merlin.")}</p>
      </div>
    </div>
    <div id="sightingsList"></div></div>`;

  bindObservationTabs(el, onSearchSelect);
  el.addEventListener('click', event => {
    if (event.target.closest('.observation-insights')) onSearchSelect?.({ route: 'insights' });
  });
  bindTools(ctx);
  renderList(ctx);
  if (focusTab && el.isConnected) el.querySelector(`#observationTab-${activeTab}`).focus({ preventScroll: true });
  if (focusGroup) el.querySelector(`[data-collection-group="${CSS.escape(focusGroup)}"]`)?.focus({ preventScroll: true });
  const selected = sightings.find(sighting => sighting?.id === sightingId);
  if (selected && el.isConnected) {
    focusObservation(ctx, selected);
    await openSighting(ctx, selected, { linkedDetail: linkedDetail === true });
  }
}

// ── Zoekbalk, filterknop en chips ──────────────────────────
function bindTools(ctx) {
  const { el, view } = ctx;
  const input = el.querySelector('#sightingsSearch');
  const panel = el.querySelector('#sightingsFilterPanel');
  const toggle = el.querySelector('#sightingsFilterBtn');
  const apply = () => {
    if (!el.isConnected) return;
    if (!ctx.example) saveView(view);
    ctx.rememberTarget?.({ speciesId: view.speciesId || null, observationView: view });
    renderList(ctx, { keepScroll: false });
  };
  ctx.signal.addEventListener('abort', () => clearTimeout(ctx.timer), { once: true });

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
    input.blur();
    view.panelOpen = panel.hidden;
    panel.hidden = !view.panelOpen;
    toggle.setAttribute('aria-expanded', String(view.panelOpen));
    if (!ctx.example) saveView(view);
    ctx.rememberTarget?.({ observationView: view });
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
  el.querySelector('#sightingsFilterBtn').setAttribute('aria-label', active ? `Filters, ${active} actief` : t("Filters"));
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
    `<button type="button" class="sightings-chip" data-chip="${escHtml(key)}"${method ? ` data-observation-method="${method}"` : ''} aria-label="${th('{label} verwijderen', { label:t(label) })}">
      <span>${th(label)}</span><span aria-hidden="true">×</span></button>`).join('')
    + (chips.length > 1 && (shown || !total) ? ("<button type=\"button\" class=\"sightings-chip sightings-chip--clear\" id=\"sightingsClearAll\">" + th("Wis filters") + "</button>") : '');
  const records = t(total === 1 ? '{count} waarneming' : '{count} waarnemingen', { count:total });
  el.querySelector('#sightingsResult').textContent = !total ? ''
    : (query || active) ? t('{shown} van {records}', { shown, records }) : records;
  el.querySelector('#sightingsResult').classList.toggle('visually-hidden', !query && !active);
}

// ── Overzicht en soortgeschiedenis ────────────────────────────
function selection(ctx, view, placesById) {
  const all = ctx.activeTab === 'sound'
    ? ctx.sightings.filter(s => s.birdId || s.birdIdHistory)
    : ctx.sightings;
  const shown = filterSightings(all, view, {
    speciesById: SPECIES_BY_ID, placesById, mediaBySighting: ctx.media, includeCombinedMethods: true,
  }).sort((a, b) => String(b.date ?? '').localeCompare(String(a.date ?? '')) ||
    String(b.time ?? '').localeCompare(String(a.time ?? '')) ||
    String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')) || a.id.localeCompare(b.id));
  return { all, shown };
}

function observationPlaces(ctx) {
  return new Map((ctx.example?.places ?? loadPlaces()).filter(place => place?.id).map(place => [place.id, place]));
}

function renderList(ctx, { keepScroll = true } = {}) {
  const { el, view } = ctx;
  const wrap = el.querySelector('#sightingsList');
  if (!wrap) return;
  const main = document.getElementById('main-view');
  const top = main.scrollTop;
  const displayedView = { ...view, filters: cleanFilters(view.filters) };
  const placesById = observationPlaces(ctx);
  const { all, shown } = selection(ctx, displayedView, placesById);
  clearCovers(ctx.covers);
  el.dataset.activeLayout = view.layout;
  for (const button of el.querySelectorAll('[data-observation-layout]')) {
    button.setAttribute('aria-pressed', String(button.dataset.observationLayout === view.layout));
  }
  renderToolsState(ctx, shown.length, all, placesById);

  if (!all.length) {
    wrap.innerHTML = `
      <div class="empty-state sightings-empty">
        ${appIcon('observations', 'ui-icon sightings-empty__icon')}
        <p>${th("Nog geen waarnemingen.")}<br>${th("Tik")} <strong>+</strong> ${th("om te beginnen.")}</p>
      </div>`;
    return;
  }
  if (!shown.length) {
    wrap.innerHTML = `
      <div class="empty-state sightings-noresult" role="status">
        <p class="sightings-noresult__title">${th("Geen waarnemingen gevonden")}</p>
        <p>${th("Pas je zoekwoord of filters aan.")}</p>
        <button type="button" class="btn-secondary" id="sightingsClearAll">${th("Wis filters")}</button>
      </div>`;
    return;
  }

  const groups = new Map();
  for (const row of shown) {
    const key = groupKey(row);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  const tiles = [...groups];
  wrap.innerHTML = `<div class="observation-grid${view.layout === 'list' ? ' observation-grid--list' : ''}" id="sightingCards">${tiles
    .map(([key, rows]) => groupTile(key, rows, ctx.media)).join('')}</div>`;
  const list = wrap.firstElementChild;
  list.addEventListener('error', handleGuideCoverError, true);
  list.addEventListener('click', event => {
    const tile = event.target.closest('[data-collection-group]');
    if (!tile) return;
    const collectionGroup = tile.dataset.collectionGroup;
    const observationView = { ...displayedView, panelOpen: view.panelOpen };
    ctx.rememberTarget?.({ observationView, focusGroup: collectionGroup });
    ctx.onSearchSelect?.({ route: 'sightings', collectionGroup, observationView, viewTab: ctx.activeTab });
  });
  if (keepScroll) main.scrollTo({ top, behavior: 'instant' });
  bindCovers(ctx, tiles.map(([, rows], index) => [list.children[index], rows]));
}

// Oudere gegevens zonder bekend gids-ID krijgen hun eigen registratiekaart.
const groupKey = record => SPECIES_BY_ID.has(record.speciesId) ? record.speciesId : 'legacy:' + record.id;

function countDescription({ sightings, seen, heard, photos }) {
  const recordsLabel = t(sightings === 1 ? '{count} waarneming' : '{count} waarnemingen', { count:sightings });
  const photoLabel = t(photos === 1 ? '{count} eigen foto' : '{count} eigen foto’s', { count:photos });
  return t('{records}, {seen} gezien, {heard} gehoord, {photos}', { records:recordsLabel, seen, heard, photos:photoLabel });
}

function groupTile(key, rows, media) {
  const bird = SPECIES_BY_ID.get(key);
  const name = bird?.nameNL || rows[0].speciesName || 'Onbekende soort';
  const counts = observationCounts(rows, media);
  const metrics = [['calendarCheck', counts.sightings], ['eye', counts.seen], ['heard', counts.heard], ['camera', counts.photos]];
  return `<button type="button" class="observation-tile" data-collection-group="${escHtml(key)}"
    data-registration-count="${rows.length}" data-registration-ids="${escHtml(JSON.stringify(rows.map(row => row.id)))}">
    ${observationCoverMarkup(bird?.id, { badge: true })}
    <span class="observation-tile__body">
      <strong>${escHtml(name)}</strong><i>${escHtml(bird?.nameSci || '')}</i>
      <span class="visually-hidden">${countDescription(counts)}</span>
      <span class="observation-tile__facts" aria-hidden="true">${metrics.map(([icon, value]) =>
        `<span>${appIcon(icon)}<span>${value}</span></span>`).join('')}</span>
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
  const byElement = new Map(entries);
  covers.observer = new IntersectionObserver((items, observer) => {
    for (const item of items) {
      const card = item.target;
      if (!item.isIntersecting) continue;
      observer.unobserve(card);
      const records = byElement.get(card).map(sighting => ({ sighting, photos: ctx.media?.get(sighting.id) ?? [] }));
      paintObservationCover(card.querySelector('[data-observation-cover]'), records,
        covers.urls, () => card.isConnected && covers.generation === generation);
    }
  }, { rootMargin: '260px' });
  for (const card of byElement.keys()) covers.observer.observe(card);
}

function renderGroup(ctx, focusSightingId) {
  const { el, collectionGroup, onSearchSelect, setObservationTitle } = ctx;
  const bird = SPECIES_BY_ID.get(collectionGroup);
  const placesById = observationPlaces(ctx);
  const { shown } = selection(ctx, ctx.view, placesById);
  const rows = shown.filter(s => groupKey(s) === collectionGroup);
  const name = bird?.nameNL || rows[0]?.speciesName || 'Onbekende soort';
  if (!rows.length) {
    setObservationTitle?.(name, true);
    el.innerHTML = `<p class="empty-state">${th("Geen waarnemingen in deze selectie.")}</p>`;
    return;
  }
  const counts = observationCounts(rows, ctx.media);
  const count = counts.seen === counts.sightings ? t('{count}× gezien', { count:counts.seen })
    : counts.heard === counts.sightings ? t('{count}× gehoord', { count:counts.heard })
      : t(counts.sightings === 1 ? '{count} waarneming' : '{count} waarnemingen', { count:counts.sightings });
  el.innerHTML = `<section class="observation-history">
    <div class="observation-group__header">
      ${observationCoverMarkup(bird?.id, { detail: true })}
      <div class="observation-group__caption">
        <i>${escHtml(bird?.nameSci || '')}</i><span aria-hidden="true">${count}</span>
        <span class="visually-hidden">${countDescription(counts)}</span>
      </div>
    </div>
    <h2>${th("Waarnemingen")}</h2>
    <ul class="observation-history__rows" id="sightingCards">
      ${rows.map(row => {
        const place = placeOf(row, placesById);
        const placeName = place.kind === 'gps' ? 'Alleen GPS' : place.name;
        const date = fmtDate(row.date) || 'Geen datum';
        return `<li class="observation-entry"><button class="observation-entry__row" type="button" data-id="${escHtml(row.id)}">
          <span class="observation-entry__when">
            <span>${appIcon('calendar')}<b>${escHtml(date)}</b>${row.time ? `<small>${escHtml(row.time)}</small>` : ''}</span>
            ${placeName ? `<span class="observation-entry__place" data-place-kind="${place.kind}">${appIcon('pin')}${escHtml(placeName)}</span>` : ''}
          </span>
          <span class="observation-entry__method"${row.observationMethod ? ` data-observation-method="${observationMethodKey(row)}"` : ''}>${escHtml(methodLabel(row))}</span>
          ${appIcon('chevronRight')}
        </button></li>`;
      }).join('')}
    </ul>
    ${bird && !ctx.example ? ("<button class=\"bird-id-secondary\" type=\"button\" id=\"observationGuide\">" + th("Bekijk soort in de gids") + "</button>") : ''}
  </section>`;
  const header = el.querySelector('.observation-group__header');
  bindCovers(ctx, [[header, rows]]);
  header.addEventListener('error', handleGuideCoverError, true);
  el.querySelector('#observationGuide')?.addEventListener('click', () => onSearchSelect?.({ route: 'species', speciesId: bird.id }));
  el.querySelector('#sightingCards').addEventListener('click', event => {
    const row = event.target.closest('[data-id]');
    if (!row) return;
    const sightingId = row.dataset.id;
    ctx.rememberTarget?.({ focusSightingId: sightingId });
    onSearchSelect?.({ route: 'sightings', collectionGroup, sightingId, observationView: ctx.view, viewTab: ctx.activeTab });
  });
  const button = focusSightingId && el.querySelector(`[data-id="${CSS.escape(focusSightingId)}"]`);
  setObservationTitle?.(name, !button);
  button?.focus({ preventScroll: true });
}

function focusObservation(ctx, sighting) {
  const card = ctx.el.querySelector(`[data-collection-group="${CSS.escape(groupKey(sighting))}"]`) ||
    ctx.el.querySelector('#sightingsSearch');
  card?.focus({ preventScroll: true });
}

async function openSighting(ctx, sighting, { mounted = false, focusMap, linkedDetail = false } = {}) {
  const isActive = () => ctx.el.isConnected && !ctx.signal.aborted;
  const options = { example: ctx.example, isActive, signal: ctx.signal };
  if (mounted) {
    await openDetailSheet(sighting, {
      ...options,
      mount: ctx.el,
      onClose: () => document.getElementById('appBack').click(),
      onNavigate: target => {
        const focusMap = target.route === 'map' ?
          (target.recordingSightingId ? 'detailOpenRecordingMap' : 'detailOpenMap') : null;
        ctx.rememberTarget?.({ focusMap });
        ctx.onSearchSelect?.(target);
      },
    });
    if (focusMap && isActive()) ctx.el.querySelector('#' + CSS.escape(focusMap))?.focus({ preventScroll: true });
    return;
  }
  if (ctx.example) return openDetailSheet(sighting, options);
  const refresh = async () => {
    if (!isActive()) return;
    const sightings = uniqueObservations(await getSightings());
    const media = await observationMedia(sightings).catch(() => null);
    if (!isActive()) return;
    Object.assign(ctx, { sightings, media });
    ctx.el.querySelector('#observationStats').innerHTML = observationStatsMarkup(observationTotals(sightings, media));
    renderList(ctx);
  };
  return openDetailSheet(sighting, {
    ...options,
    onDeleted: refresh,
    onUpdated: async () => { await refresh(); focusObservation(ctx, sighting); },
    onPlaceRenamed: refresh,
    linkedDetail,
    onClose: () => ctx.rememberTarget?.({ sightingId: null, linkedDetail: false }),
    onNavigate: target => {
      ctx.rememberTarget?.({ sightingId: sighting.id, linkedDetail });
      ctx.onSearchSelect?.(target);
    },
  });
}

// ── Helpers ────────────────────────────────────────────────
function countLabel(n) {
  return t(n === 1 ? '{count} waarneming opgeslagen' : '{count} waarnemingen opgeslagen', { count:n });
}

function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00');
  return Number.isNaN(d.getTime()) ? String(iso) : d.toLocaleDateString(localeId(), { day: 'numeric', month: 'long',
    ...(d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) });
}

function fmtRange([from, to]) {
  return from === to ? fmtDate(from) : `${fmtDate(from)} – ${fmtDate(to)}`;
}
