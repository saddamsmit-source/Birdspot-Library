import { localeId, speciesName, t, th } from '../../services/locale.js';
import { CATEGORY_BADGES } from '../../data/species.js';
import { DISTRIBUTION, GBIF_YEARS, MAP_CELL, MAP_COLUMNS, MAP_MIN_RECORDS, MAP_PATHS, MAP_VIEW_BOX } from '../../data/speciesDistribution.js';
import { BREEDING_MAPS, MONTH_COVERAGE, MONTH_MAPS, WINTER_MAPS } from '../../data/speciesMonthMaps.js';
import { MONTH_KEYS, MONTH_NAMES, SEASONS } from '../../data/seasons.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { compactSpeciesHead } from './guideViews.js';

const SEASON_JUMPS = [['lente', 4], ['zomer', 7], ['herfst', 10], ['winter', 1]];
const SOURCES = {
  records: { url: 'https://doi.org/10.15468/aomfnb', name: 'EOD – eBird Observation Dataset via GBIF',
    license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', short: 'eBird via GBIF',
    region: 'Nederland', period: GBIF_YEARS, metric: 'Openbare meldingen per vak' },
  breed: { url: 'https://doi.org/10.15468/n3rm4u', name: 'NIOO-KNAW / SPI-Birds via GBIF',
    license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', short: 'NIOO-KNAW via GBIF',
    region: 'Nederland', period: 'broedseizoen 2023', metric: 'Broedparen per vak' },
  winter: { url: 'https://doi.org/10.15468/lj0udq', name: 'INBO Watervogels via GBIF',
    license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', short: 'INBO via GBIF',
    region: 'Vlaanderen', period: '2010–2016', metric: 'Positieve watervogeltellingen per vak' },
};
const BANDS = [24, 99, 499, Infinity];
const RADII = [10, 17, 23, 28];
const [MIN_X, MIN_Y, WIDTH, HEIGHT] = MAP_VIEW_BOX.split(' ').map(Number);
const WINTER_MONTHS = [10, 11, 12, 1, 2, 3];
const DEFAULT_MONTH = { sp030: 4, sp114: 7, sp130: 1 };
const GUIDED_LAYERS = [
  ['records', 'Waarnemingen', 'binoculars'], ['annual', 'Jaarrondkaart', 'book'], ['breed', 'Broedkaart', 'nest'],
];
const PILOT_MONTHS = new Set(['sp030', 'sp114', 'sp130']);
const NO_MONTHS = 'Maandgegevens zijn nog niet beschikbaar.';
const DATA_FAILURE = 'De kaart kon niet worden geladen. Kies een andere kaartlaag of open deze soort opnieuw.';
const monthName = (index, format = 'long') => localeId() === 'nl-NL'
  ? (format === 'short' ? MONTH_KEYS : MONTH_NAMES)[index]
  : new Intl.DateTimeFormat(localeId(), { month: format, timeZone: 'UTC' }).format(new Date(Date.UTC(2020, index, 1)));

function sourceLinks({ url, name, license, licenseUrl }) {
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a> ·
    <a href="${licenseUrl}" target="_blank" rel="noopener noreferrer">${license}</a> ·
    <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">${th('Natural Earth (publiek domein)')}</a>`;
}

function marker(x, y, band, annual, symbol = false) {
  const className = annual ? 'sd-distribution-mark' : symbol ? 'guide-month-symbol' : 'guide-month-mark';
  return `<circle class="${className}" data-band="${band}"
    cx="${x}" cy="${y}" r="${RADII[band]}"/>`;
}

function grid(covered, visible, suppressed) {
  const coverage = new Set(covered);
  const present = new Set(visible.map(([index]) => index));
  const low = new Set(suppressed);
  const rectangles = [];
  for (let y = Math.floor(MIN_Y / MAP_CELL); y * MAP_CELL < MIN_Y + HEIGHT; y++) {
    for (let x = Math.floor(MIN_X / MAP_CELL); x * MAP_CELL < MIN_X + WIDTH; x++) {
      const index = y * MAP_COLUMNS + x;
      const state = present.has(index) ? 'present' : low.has(index) ? 'suppressed' : coverage.has(index) ? 'empty' : 'insufficient';
      rectangles.push(`<rect x="${x * MAP_CELL}" y="${y * MAP_CELL}" width="${MAP_CELL}" height="${MAP_CELL}" data-coverage="${state}"/>`);
    }
  }
  return `<g class="guide-month-grid" clip-path="url(#guideMonthNL)" aria-hidden="true">${rectangles.join('')}</g>`;
}

function mapMarkup(bird, { title, vectors, cells, coverage = '', source, annual }) {
  return `<div class="guide-month-frame">
    <div class="guide-map-badge">${escHtml(title)}</div>
    <svg class="guide-month-svg${annual ? ' sd-distribution-map' : ''}" viewBox="${MAP_VIEW_BOX}" role="img"
      aria-label="${th('Verspreiding {name} · {title}', { name: speciesName(bird), title })}" aria-describedby="guideMonthDescription" tabindex="0">
      <defs><clipPath id="guideMonthNL"><path clip-rule="evenodd" d="${MAP_PATHS.NLD}"/></clipPath>
        <pattern id="guideMonthHatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0v12" fill="none" stroke="#90a5a4" stroke-opacity=".46" stroke-width="2"/>
        </pattern></defs>
      ${['GBR','FRA','BEL','DEU'].map(id => `<path class="guide-month-neighbour" d="${MAP_PATHS[id]}"/>`).join('')}
      <path class="guide-month-land" fill-rule="evenodd" d="${MAP_PATHS.NLD}"/>
      <path class="guide-month-water" d="${MAP_PATHS.water}"/>
      ${coverage}
      <path class="guide-month-outline" fill-rule="evenodd" d="${MAP_PATHS[vectors]}"/>
      <g class="guide-month-labels" aria-hidden="true"><text x="620" y="835">${th('Noordzee')}</text><text x="1240" y="1285">${th('Duitsland')}</text>
        <text x="770" y="1450">${th('België')}</text></g>
      <g class="${annual ? 'sd-distribution-marks' : 'guide-month-marks'}" aria-hidden="true">${cells.map(([index, count]) => {
        const x = (index % MAP_COLUMNS + .5) * MAP_CELL;
        const y = (Math.floor(index / MAP_COLUMNS) + .5) * MAP_CELL;
        return marker(x, y, BANDS.findIndex(max => count <= max), annual);
      }).join('')}</g>
    </svg>
    <span class="guide-month-map-credit">${escHtml(source.short)} ${th("· Natural Earth")}</span>
    <div class="guide-month-zoom" role="group" aria-label="${th('Kaart vergroten of verkleinen')}">
      <button type="button" data-map-zoom="in" aria-label="${th('Kaart inzoomen')}">+</button>
      <button type="button" data-map-zoom="out" aria-label="${th('Kaart uitzoomen')}" disabled>−</button>
    </div>
  </div>`;
}

function legend(metric, annual) {
  const rows = BANDS.map((max, index) => {
    const min = index ? BANDS[index - 1] + 1 : MAP_MIN_RECORDS;
    const range = Number.isFinite(max) ? `${min}–${max}` : th('{count} of meer', { count: min });
    return `<tr><td><svg viewBox="0 0 ${MAP_CELL} ${MAP_CELL}" aria-hidden="true">${marker(MAP_CELL / 2, MAP_CELL / 2, index, annual, true)}</svg></td><td>${range}</td></tr>`;
  });
  return `<table class="sd-distribution-legend guide-layer-legend"><thead><tr><th scope="col">${th('Teken')}</th><th scope="col">${th(metric)}</th></tr></thead>
    <tbody><tr><td><span class="sd-distribution-blank" aria-hidden="true"></span></td><td>0–${MAP_MIN_RECORDS - 1} · ${th('geen stip')}</td></tr>${rows.join('')}</tbody></table>`;
}

function sourceDetails(source, { period = source.period, snapshot, cells, annual = false, limits, coverage = false } = {}) {
  const count = cells?.length;
  const coverageLabel = Number.isInteger(count)
    ? th(count === 1 ? '{count} kaartvak met getoonde gegevens' : '{count} kaartvakken met getoonde gegevens', { count }) : th('Dekking onbekend');
  return `<dl class="guide-source-facts">
      <div><dt>${th("Bron")}</dt><dd>${escHtml(source.short)}</dd></div>
      <div><dt>${th('Periode')}</dt><dd>${th(period)}</dd></div>
      <div><dt>${th('Peildatum')}</dt><dd>${th(snapshot || 'Onbekend')}</dd></div>
      <div><dt>${th("Dekking")}</dt><dd>${coverageLabel}</dd></div>
    </dl>
    <p class="guide-source-caution">${th(limits)}</p>
    <details class="guide-source-more" data-source-disclosure="legend"><summary>${th('Legenda')}</summary>
      <p class="guide-month-metric">${th(source.metric)} · ${th(source.region)} · ${th('vakken van circa 24 km')}</p>
      ${legend(source.metric, annual)}<p>${th('Elke stip staat midden in een kaartvak.')}</p>
      ${coverage ? `<p class="guide-month-key">${th('Arcering toont onvoldoende bronactiviteit. Een gestippelde rand staat voor 1–4 afgeschermde meldingen. Voldoende bronactiviteit betekent minstens 30 openbare vogelmeldingen uit dezelfde bron, maand en cel. Ook een leeg vak met voldoende bronactiviteit kan voorkomen waar de soort aanwezig was.')}</p>` : ''}
    </details>
    <details class="guide-source-more" data-source-disclosure="links"><summary>${th('Bronlinks')}</summary>
      <p class="guide-month-attribution">${sourceLinks(source)}</p>
    </details>
    ${coverage ? `<button type="button" class="guide-coverage-toggle" data-map-coverage aria-pressed="false">${th('Toon vakdekking op de kaart')}</button>` : ''}`;
}

function availableLayer(bird, options) {
  const { source, annual = false, noMonths, empty, limits, coverage } = options;
  const unit = annual || source === SOURCES.records ? 'Minder meldingen' : 'Lagere telling';
  const upper = annual || source === SOURCES.records ? 'Meer meldingen' : 'Hogere telling';
  return {
    content: `${annual ? `<h4 class="sr-only">${th("Verspreiding in Nederland · jaarrond")}</h4>
      ${noMonths ? `<span class="guide-map-layer-label">${th("Jaarrondkaart")}</span><p class="guide-map-no-months">${th(NO_MONTHS)}</p>` : ''}` : ''}
      ${mapMarkup(bird, options)}
      ${empty ? `<p class="guide-map-empty-month">${escHtml(empty)}</p>` : `<div class="guide-map-scale" aria-hidden="true">${th(unit)}
        <span>${BANDS.map((_, band) => `<svg viewBox="0 0 ${MAP_CELL} ${MAP_CELL}">${marker(MAP_CELL / 2, MAP_CELL / 2, band, annual, true)}</svg>`).join('')}</span>${th(upper)}</div>`}
      <p class="sr-only" id="guideMonthDescription">${th(limits)}</p>`,
    details: sourceDetails(source, { ...options, coverage: Boolean(coverage) }),
  };
}

function layerMarkup(bird, layer, month) {
  const label = monthName(month - 1);
  if (!available(bird.id, layer)) {
    const message = {
      records: available(bird.id, 'annual') || available(bird.id, 'breed') || available(bird.id, 'winter')
        ? NO_MONTHS : 'Kaartgegevens zijn nog niet beschikbaar.',
      annual: 'Voor deze soort zijn geen gegevens voor een jaarrondkaart beschikbaar.',
      breed: 'Voor deze soort zijn geen gegevens voor een broedkaart beschikbaar.',
    }[layer];
    return { content: `<p class="guide-map-unavailable" role="status">${appIcon('map')}${th(message)}</p>`, details: '' };
  }
  if (layer === 'annual') return availableLayer(bird, {
    title: `${t('Nederland')} · ${GBIF_YEARS}`, vectors: 'NLD', cells: DISTRIBUTION[bird.id][1], source: SOURCES.records,
    snapshot: '8 november 2026', annual: true, noMonths: !MONTH_MAPS[bird.id], limits: 'Alle seizoenen samen. Ook in een leeg vak kan de soort voorkomen. Vaak bezochte plekken kunnen meer openbare meldingen hebben.',
  });
  if (layer === 'breed') return availableLayer(bird, {
    title: `${t('Nederland')} · ${t('broedseizoen 2023')}`, vectors: 'NLD', cells: BREEDING_MAPS[bird.id], source: SOURCES.breed,
    snapshot: '3 december 2026', limits: 'Steekproef van nestkastlocaties. Een leeg vak kan buiten het onderzoek of onder de drempel vallen.',
  });
  if (layer === 'winter') {
    const cells = WINTER_MAPS[bird.id][month] ?? [];
    const limits = 'Onderzochte Vlaamse wetlands binnen het kaartvenster. Een leeg vak kan buiten het telgebied vallen.';
    const active = WINTER_MONTHS.includes(month);
    if (!active) return {
      content: `<p class="guide-month-absence" role="status">${th('Geen wintertellingen voor {month}. De Vlaamse bron telt van oktober tot en met maart.', { month: label })}</p>`,
      details: sourceDetails(SOURCES.winter, { limits, snapshot: '3 december 2026', cells: [] }),
    };
    return availableLayer(bird, {
      title: `${t('Vlaanderen')} · ${label} · ${SOURCES.winter.period}`, vectors: 'BEL', cells, source: SOURCES.winter,
      period: `${label} · ${SOURCES.winter.period}`, snapshot: '3 december 2026',
      empty: !cells.length && t('Geen getoonde wintertellingen in {month}.', { month: label }), limits,
    });
  }
  const [cells, suppressed] = MONTH_MAPS[bird.id][month - 1];
  return availableLayer(bird, {
    title: `${t('Nederland')} · ${label}`,
    period: `${label} · ${GBIF_YEARS}`, snapshot: PILOT_MONTHS.has(bird.id) ? '3 december 2026' : '5 december 2026',
    vectors: 'NLD', cells, source: SOURCES.records,
    empty: !cells.length && t('Geen getoonde meldingen in {month}.', { month: label }), coverage: grid(MONTH_COVERAGE[month - 1], cells, suppressed),
    limits: 'Openbare, historische meldingen. Vaak bezochte plekken kunnen meer meldingen hebben. De kaart toont geen exacte locaties, aantallen vogels of trefkans.',
  });
}

function renderLayer(bird, layer, month) {
  try {
    return layerMarkup(bird, layer, month);
  } catch (error) {
    console.error('Verspreidingskaart', bird.id, layer, error);
    return { content: `<p class="guide-month-absence" role="status">${th(DATA_FAILURE)}</p>`, details: '' };
  }
}

function available(id, layer) {
  switch (layer) {
    case 'records': return MONTH_MAPS[id]?.some(Boolean);
    case 'annual': return Boolean(DISTRIBUTION[id]);
    case 'breed': return Boolean(BREEDING_MAPS[id]?.length);
    case 'winter': return Object.values(WINTER_MAPS[id] ?? {}).some(cells => cells?.length);
  }
  return false;
}

function isTemporal(layer) {
  return layer === 'records' || layer === 'winter';
}

function monthControls(month, initialLayer) {
  return `<div class="guide-month-controls"${isTemporal(initialLayer) ? '' : ' hidden'}>
    <div class="guide-month-head"><label for="guideMonthSelect">${appIcon('calendar')} ${th("Maand")}</label>
      <output for="guideMonthInput" class="visually-hidden" aria-live="off">${monthName(month - 1)}</output>
      <select id="guideMonthSelect" aria-label="${th("Maand kiezen")}">${MONTH_NAMES.map((name, index) =>
        `<option value="${index + 1}"${index + 1 === month ? ' selected' : ''}>${monthName(index)}</option>`).join('')}</select>
      <details class="guide-season-menu"><summary>${th("Seizoen")} ${appIcon('chevronDown')}</summary>
        <div class="guide-month-seasons" role="group" aria-label="${th("Kies een seizoen")}">
          ${SEASON_JUMPS.map(([key, representative]) => `<button type="button" data-season-month="${representative}"
            aria-pressed="${SEASONS[key].months.includes(month - 1)}">${th(SEASONS[key].label)}</button>`).join('')}
        </div></details></div>
    <input id="guideMonthInput" type="range" min="1" max="12" step="1" value="${month}"
      style="--guide-month-progress:${(month - 1) / 11 * 100}%" aria-label="${th("Maand selecteren")}" aria-valuetext="${monthName(month - 1)}">
    <div class="guide-month-ticks" aria-hidden="true">${MONTH_KEYS.map((name, index) =>
      `<span${index + 1 === month ? ' class="is-current"' : ''}>${monthName(index, 'short')}</span>`).join('')}</div>
  </div>`;
}

export function monthMapMarkup(bird, guidePhoto) {
  const month = DEFAULT_MONTH[bird.id] ?? new Date().getMonth() + 1;
  const status = CATEGORY_BADGES[bird.category];
  const layers = available(bird.id, 'winter') ? [...GUIDED_LAYERS, ['winter', 'Overwintering', 'wave']] : GUIDED_LAYERS;
  const initialLayer = layers.find(([layer]) => available(bird.id, layer))?.[0] ?? 'records';
  const section = `<section class="guide-month-map" aria-labelledby="guideDistribution" data-guide-month-map="${bird.id}">
    ${compactSpeciesHead(bird,guidePhoto,'guideDistribution')}`;
  const initial = renderLayer(bird, initialLayer, month);
  const card = `<div class="guide-map-card" data-active-map-layer="${initialLayer}">
    ${monthControls(month, initialLayer)}
    <div class="guide-month-layer${initialLayer === 'annual' ? ' guide-month-annual' : ''}">${initial.content}</div></div>`;
  return `${section}
    <div class="guide-map-layers" role="group" aria-label="${th("Kaartlaag")}">
    ${layers.map(([key, label, icon]) => `<button type="button" data-month-layer="${key}" aria-pressed="${key === initialLayer}">${appIcon(icon)}${th(label)}</button>`).join('')}</div>
    ${card}<details class="guide-month-source" open${initial.details ? '' : ' hidden'}><summary>${appIcon('info')}${th("Bron en kaartdekking")}${appIcon('chevronDown')}</summary>
    <div data-month-source>${initial.details}</div></details>${status ? `<p class="guide-map-status" data-month-kind="${escHtml(bird.category)}">${appIcon('leaf')}${th(status)}</p>` : ''}</section>`;
}

export function mountMonthMap(sheet, bird, restore) {
  const section = sheet.querySelector('[data-guide-month-map]');
  const card = section.querySelector('.guide-map-card');
  if (!card) return () => null;
  const buttons = [...section.querySelectorAll('[data-month-layer]')];
  const controls = section.querySelector('.guide-month-controls');
  const slider = section.querySelector('input[type="range"]');
  const monthSelect = section.querySelector('#guideMonthSelect');
  const view = section.querySelector('.guide-month-layer');
  const source = section.querySelector('[data-month-source]');
  const disclosure = source.closest('details');
  const menu = section.querySelector('.guide-season-menu');
  let selected = buttons.find(button => button.dataset.monthLayer === restore?.selected)?.dataset.monthLayer ?? card.dataset.activeMapLayer;
  let zoom = restore?.zoom ?? 1;
  let left = restore?.left ?? MIN_X;
  let top = restore?.top ?? MIN_Y;
  let covering = restore?.covering ?? false;
  let pointer;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  function applyZoom() {
    const svg = view.querySelector('svg.guide-month-svg');
    if (!svg) return;
    const width = WIDTH / zoom;
    const height = HEIGHT / zoom;
    left = clamp(left, MIN_X, MIN_X + WIDTH - width);
    top = clamp(top, MIN_Y, MIN_Y + HEIGHT - height);
    svg.setAttribute('viewBox', `${left} ${top} ${width} ${height}`);
    svg.classList.toggle('is-pannable', zoom > 1);
    for (const point of svg.querySelectorAll('.guide-month-mark, .sd-distribution-mark')) {
      const { cx, cy, r } = point;
      const x = cx.baseVal.value, y = cy.baseVal.value, radius = r.baseVal.value;
      point.toggleAttribute('data-outside-view', x + radius < left || x - radius > left + width ||
        y + radius < top || y - radius > top + height);
    }
    view.querySelector('[data-map-zoom="in"]').disabled = zoom >= 2.25;
    view.querySelector('[data-map-zoom="out"]').disabled = zoom <= 1;
  }

  function applyCoverage() {
    view.classList.toggle('shows-coverage', covering);
    source.querySelector('[data-map-coverage]')?.setAttribute('aria-pressed', String(covering));
  }

  function update() {
    const month = Number(slider?.value ?? 1);
    if (controls) {
      slider.setAttribute('aria-valuetext', monthName(month - 1));
      slider.style.setProperty('--guide-month-progress', `${(month - 1) / 11 * 100}%`);
      controls.querySelector('output').textContent = monthName(month - 1);
      monthSelect.value = month;
      controls.querySelectorAll('.guide-month-ticks span').forEach((tick, index) => tick.classList.toggle('is-current', index + 1 === month));
      controls.querySelectorAll('[data-season-month]').forEach((button, index) =>
        button.setAttribute('aria-pressed', String(SEASONS[SEASON_JUMPS[index][0]].months.includes(month - 1))));
      controls.hidden = !isTemporal(selected) || !available(bird.id, selected);
    }
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.monthLayer === selected)));
    const layer = renderLayer(bird, selected, month);
    card.dataset.activeMapLayer = selected;
    view.classList.toggle('guide-month-annual', selected === 'annual');
    view.innerHTML = layer.content;
    const openSources = new Set([...source.querySelectorAll('details[open]')].map(item => item.dataset.sourceDisclosure));
    source.innerHTML = layer.details;
    for (const item of source.querySelectorAll('details')) item.open = openSources.has(item.dataset.sourceDisclosure);
    disclosure.hidden = !layer.details;
    applyZoom();
    applyCoverage();
  }

  if (restore) {
    if (slider) slider.value = restore.month;
    disclosure.open = restore.sourceOpen;
  }
  update();
  slider?.addEventListener('input', update);
  monthSelect.addEventListener('change', () => {
    slider.value = monthSelect.value;
    update();
  });
  menu?.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return;
    event.stopPropagation();
    menu.open = false;
    menu.querySelector('summary').focus({ preventScroll: true });
  });
  section.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.monthLayer && button.dataset.monthLayer !== selected) {
      selected = button.dataset.monthLayer;
      update();
    }
    if (button.dataset.seasonMonth) {
      slider.value = button.dataset.seasonMonth;
      update();
      menu.open = false;
      menu.querySelector('summary').focus({ preventScroll: true });
    }
    if (button.hasAttribute('data-map-coverage')) {
      covering = !covering;
      applyCoverage();
    }
    if (button.dataset.mapZoom) {
      const next = clamp(zoom + (button.dataset.mapZoom === 'in' ? .25 : -.25), 1, 2.25);
      left += (WIDTH / zoom - WIDTH / next) / 2;
      top += (HEIGHT / zoom - HEIGHT / next) / 2;
      zoom = next;
      applyZoom();
      if (button.disabled) view.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
    }
  });
  disclosure.addEventListener('toggle', () => {
    if (!disclosure.open || section.closest('[hidden]')) return;
    const summary = disclosure.querySelector('summary');
    const header = sheet.querySelector('.guide-detail-header');
    if (summary.getBoundingClientRect().top < header.getBoundingClientRect().bottom) {
      summary.scrollIntoView({ block: 'start' });
    }
  });
  view.addEventListener('keydown', event => {
    if (!event.target.matches('.guide-month-svg.is-pannable')) return;
    const movement = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!movement) return;
    event.preventDefault();
    left += movement[0] * MAP_CELL / zoom;
    top += movement[1] * MAP_CELL / zoom;
    applyZoom();
  });
  view.addEventListener('pointerdown', event => {
    const svg = event.target.closest('svg.guide-month-svg.is-pannable');
    if (!svg || event.button !== 0 || !event.isPrimary) return;
    svg.setPointerCapture(event.pointerId);
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  view.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId) return;
    const scale = view.querySelector('.guide-month-svg')?.getScreenCTM()?.a;
    if (!scale) return;
    left += (pointer.x - event.clientX) / scale;
    top += (pointer.y - event.clientY) / scale;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    applyZoom();
  });
  view.addEventListener('lostpointercapture', () => { pointer = undefined; });
  return () => ({ selected, month: Number(slider?.value ?? 1), zoom, left, top, covering, sourceOpen: disclosure.open });
}
