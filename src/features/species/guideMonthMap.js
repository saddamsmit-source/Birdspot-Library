import { CATEGORY_BADGES } from '../../data/species.js';
import { DISTRIBUTION, GBIF_YEARS, MAP_CELL, MAP_COLUMNS, MAP_PATHS, MAP_VIEW_BOX } from '../../data/speciesDistribution.js';
import { BREEDING_MAPS, MONTH_COVERAGE, MONTH_MAPS, WINTER_MAPS } from '../../data/speciesMonthMaps.js';
import { MONTH_KEYS, MONTH_NAMES, SEASONS as GUIDE_SEASONS } from '../../data/seasons.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';

const SEASONS = [['lente',4], ['zomer',7], ['herfst',10], ['winter',1]];
const OBSERVATION_SOURCE = ['https://doi.org/10.15468/aomfnb','EOD – eBird Observation Dataset via GBIF','CC BY 4.0','https://creativecommons.org/licenses/by/4.0/','eBird via GBIF'];
const BREEDING_SOURCE = ['https://doi.org/10.15468/n3rm4u','NIOO-KNAW / SPI-Birds via GBIF','CC BY 4.0','https://creativecommons.org/licenses/by/4.0/','NIOO-KNAW via GBIF'];
const WINTER_SOURCE = ['https://doi.org/10.15468/lj0udq','INBO Watervogels via GBIF','CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/','INBO via GBIF'];
const BANDS = [24,99,499,Infinity];
const [MIN_X,MIN_Y,WIDTH,HEIGHT] = MAP_VIEW_BOX.split(' ').map(Number);

function sourceLinks([url,name,license,licenseUrl]) {
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a> ·
    <a href="${licenseUrl}" target="_blank" rel="noopener noreferrer">${license}</a> ·
    <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a>`;
}

function coordinates(index) {
  return [(index % MAP_COLUMNS) * MAP_CELL,Math.floor(index / MAP_COLUMNS) * MAP_CELL];
}

function marker([index,count]) {
  const [x,y] = coordinates(index);
  const band = BANDS.findIndex(max => count <= max);
  return `<circle class="guide-month-mark" data-band="${band}" cx="${x+MAP_CELL/2}" cy="${y+MAP_CELL/2}" r="${[9,15,22,28][band]}"/>`;
}

function grid(covered, visible, suppressed) {
  const coverage = new Set(covered);
  const present = new Set(visible.map(([index]) => index));
  const low = new Set(suppressed);
  const rectangles = [];
  for (let y = Math.floor(MIN_Y/MAP_CELL); y*MAP_CELL < MIN_Y+HEIGHT; y++) {
    for (let x = Math.floor(MIN_X/MAP_CELL); x*MAP_CELL < MIN_X+WIDTH; x++) {
      const index = y*MAP_COLUMNS+x;
      const state = present.has(index) ? 'present' : low.has(index) ? 'suppressed' : coverage.has(index) ? 'empty' : 'insufficient';
      rectangles.push(`<rect x="${x*MAP_CELL}" y="${y*MAP_CELL}" width="${MAP_CELL}" height="${MAP_CELL}" data-coverage="${state}"/>`);
    }
  }
  return `<g class="guide-month-grid" clip-path="url(#guideMonthNL)" aria-hidden="true">${rectangles.join('')}</g>`;
}

function mapMarkup(bird, {title, vectors, cells, coverage = '', source}) {
  return `<div class="guide-month-frame">
    <div class="guide-map-badge">${escHtml(title)}</div>
    <svg class="guide-month-svg" viewBox="${MAP_VIEW_BOX}" role="img"
      aria-label="${escHtml('Verspreiding ' + bird.nameNL + ' · ' + title)}"
      aria-describedby="guideMonthDescription">
      <defs><clipPath id="guideMonthNL"><path clip-rule="evenodd" d="${MAP_PATHS.NLD}"/></clipPath>
        <pattern id="guideMonthHatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0v12" fill="none" stroke="#90a5a4" stroke-opacity=".46" stroke-width="2"/>
        </pattern></defs>
      ${['GBR','FRA','BEL','DEU'].map(id => `<path class="guide-month-neighbour" d="${MAP_PATHS[id]}"/>`).join('')}
      <path class="guide-month-land" fill-rule="evenodd" d="${MAP_PATHS.NLD}"/>
      <path class="guide-month-water" d="${MAP_PATHS.water}"/>
      ${coverage}
      <path class="guide-month-outline" fill-rule="evenodd" d="${MAP_PATHS[vectors]}"/>
      <g class="guide-month-labels" aria-hidden="true"><text x="620" y="835">Noordzee</text><text x="1325" y="1285">Duitsland</text>
        <text x="770" y="1450">België</text></g>
      <g class="guide-month-marks" aria-hidden="true">${cells.map(marker).join('')}</g>
    </svg>
    <span class="guide-month-map-credit">${escHtml(source[4])} · Natural Earth</span>
    <div class="guide-month-zoom" role="group" aria-label="Kaart vergroten of verkleinen">
      <button type="button" data-map-zoom="in" aria-label="Kaart inzoomen">+</button>
      <button type="button" data-map-zoom="out" aria-label="Kaart uitzoomen" disabled>−</button>
    </div>
  </div>`;
}

function legend(metric) {
  const values = BANDS.map((max,index) => {
    const min = index ? BANDS[index-1]+1 : 5;
    return Number.isFinite(max) ? `${min}–${max}` : `≥ ${min}`;
  });
  return `<p class="guide-month-metric">${metric}</p>
    <ul class="guide-month-legend" aria-label="${escHtml(metric)}">${values.map((entry,index) =>
      `<li><i data-band="${index}" aria-hidden="true"></i>${entry}</li>`).join('')}</ul>`;
}

function availableLayer(bird, options) {
  const {metric,description,source,coverage} = options;
  return {
    content: `${mapMarkup(bird, options)}${legend(metric)}<p class="sr-only" id="guideMonthDescription">${escHtml(description)}</p>`,
    details: `<p>${escHtml(description)}</p>${coverage ? '<p class="guide-month-key">Leeg · 0 meldingen · Gearceerd · onvoldoende bronactiviteit · Gestippeld · 1–4 meldingen afgeschermd</p>' : ''}
      <p class="guide-month-attribution">${sourceLinks(source)}</p>`,
  };
}

function unavailableLayer(message) {
  return {content:`<p class="guide-month-absence">${escHtml(message)}</p>`,details:''};
}

function layerMarkup(bird, layer, month) {
  if (layer === 'annual') return unavailableLayer('Geen maandgegevens beschikbaar.');
  const label = MONTH_NAMES[month-1];
  if (layer === 'breed') {
    const cells = BREEDING_MAPS[bird.id];
    if (!cells?.length) return unavailableLayer('Voor deze soort en laag zijn geen gecontroleerde kaartgegevens beschikbaar.');
    return availableLayer(bird,{title:'Nederland · broedseizoen 2023',vectors:'NLD',cells,source:BREEDING_SOURCE,
      metric:'Aantal broedparen per vak · steekproef nestkastlocaties',
      description:'Enkele onderzochte locaties. Lege vakken vallen buiten de getoonde steekproef of drempel.'});
  }
  if (layer === 'winter') {
    const cells = WINTER_MAPS[bird.id]?.[month];
    if (!cells?.length) return unavailableLayer(`Geen getoonde wintertellingen in ${label}. Kies oktober tot en met maart.`);
    return availableLayer(bird,{title:`Vlaanderen · ${label.toLowerCase()}`,vectors:'BEL',cells,source:WINTER_SOURCE,
      metric:'Positieve watervogeltellingen per vak · 2010–2016',
      description:'Onderzochte Vlaamse wetlands binnen het kaartvenster. Een leeg vak kan buiten het telgebied vallen.'});
  }
  const data = MONTH_MAPS[bird.id]?.[month-1];
  if (!data) {
    const annualFallback = Boolean(DISTRIBUTION[bird.id]);
    return { ...unavailableLayer(`Geen kaartgegevens voor ${label}.${annualFallback ?
      ' De jaarrondkaart toont alle seizoenen samen.' : ''}`), annualFallback };
  }
  const [cells,suppressed] = data;
  return availableLayer(bird,{title:`Nederland · ${label.toLowerCase()}`,vectors:'NLD',cells,source:OBSERVATION_SOURCE,
    coverage:grid(MONTH_COVERAGE[month-1],cells,suppressed),metric:`Openbare meldingen per vak · ${GBIF_YEARS}`,
    description:`${cells.length} vakken met minstens vijf meldingen. Elk vak is circa 24 km breed.`});
}

export function monthMapMarkup(bird, annualMap) {
  const month = ({sp030:4,sp114:7,sp130:1})[bird.id] || 1;
  const status = CATEGORY_BADGES[bird.category];
  const hasAnnual = Boolean(DISTRIBUTION[bird.id]);
  const hasRecords = MONTH_MAPS[bird.id]?.some(Boolean);
  const hasBreeding = Boolean(BREEDING_MAPS[bird.id]?.length);
  const hasWinter = Object.values(WINTER_MAPS[bird.id] ?? {}).some(cells => cells?.length);
  const layers = [
    ...(hasRecords ? [['records', 'Waarnemingen']] : []),
    ...(hasBreeding ? [['breed', 'Broedkaart']] : []),
    ...(hasWinter ? [['winter', 'Overwintering']] : []),
  ];
  const section = `<section class="guide-month-map" aria-labelledby="guideDistribution" data-guide-month-map="${bird.id}">
    <h3 id="guideDistribution">${escHtml(bird.nameNL)}</h3><p class="guide-map-latin" lang="la">${escHtml(bird.nameSci)}</p>
    <div class="guide-map-context">${status ? `<span class="guide-map-status" data-month-kind="${escHtml(bird.category)}">${escHtml(status)}</span>` : '<span></span>'}<span>Verspreiding</span></div>`;
  if (!layers.length) {
    const fallback = hasAnnual ? `<p class="guide-month-absence">Geen maandgegevens beschikbaar.</p>
      <div class="guide-month-annual">${annualMap}</div>` : annualMap;
    return `${section}${fallback}</section>`;
  }
  if (hasAnnual && !hasRecords) layers.unshift(['annual', 'Jaarrondkaart']);
  const initialLayer = layers[0][0];
  const initial = layerMarkup(bird,initialLayer,month);
  return `${section}
    <div class="guide-map-layers" role="group" aria-label="Kaartlaag">
      ${layers.map(([key,label],index) => `<button type="button" data-month-layer="${key}" aria-pressed="${index === 0}">${label}</button>`).join('')}
    </div>
    <div class="guide-month-layer">${initial.content}</div>
    ${(hasRecords || hasWinter) ? `<div class="guide-month-controls"${initialLayer === 'breed' || initialLayer === 'annual' ? ' hidden' : ''}>
      <div class="guide-month-head"><label for="guideMonthInput">Maand selecteren</label><output for="guideMonthInput">${MONTH_NAMES[month-1]}</output></div>
      <input id="guideMonthInput" type="range" min="1" max="12" step="1" value="${month}" style="--guide-month-progress:${(month-1)/11*100}%" aria-valuetext="${MONTH_NAMES[month-1]}">
      <div class="guide-month-ticks" aria-hidden="true">${MONTH_KEYS.map((name,index) => `<span${index+1 === month ? ' class="is-current"' : ''}>${name}</span>`).join('')}</div>
      <div class="guide-month-seasons" role="group" aria-label="Seizoen">
        ${SEASONS.map(([key,representative]) =>
          `<button type="button" data-season-month="${representative}" aria-pressed="${GUIDE_SEASONS[key].months.includes(month-1)}">${GUIDE_SEASONS[key].label}</button>`).join('')}
      </div>
    </div>` : ''}
    <details class="guide-month-source"${initialLayer === 'annual' ? ' hidden' : ''}><summary><span><strong>Bron en kaartdekking</strong><small>Meetperiode en legenda</small></span>${appIcon('chevronRight')}</summary>
      <div data-month-source>${initial.details}</div>
      ${hasRecords ? '<p>Maandmeldingen zijn een historische selectie uit eBird (Nederland, 2020–2025). Een vak heeft voldoende bronactiviteit voor het tonen van nul vanaf 30 vogelmeldingen uit diezelfde maand in de bron. Dit is geen gestandaardiseerde telinspanning. Geen stip betekent geen getoonde soortmelding of onvoldoende dekking. Ook nul meldingen kunnen voorkomen waar de soort aanwezig was.</p>' : ''}
      ${hasBreeding ? '<p>De broedlaag gebruikt het meetjaar 2023 van NIOO-KNAW.</p>' : ''}
      ${hasWinter ? '<p>De winterlaag toont geselecteerde wintertellingen uit Vlaamse wetlands (2010–2016).</p>' : ''}
      <p>De kaart toont uitsluitend openbare meldingen per vak.</p>
    </details>
    ${hasAnnual && hasRecords ? `<details class="guide-month-source guide-month-annual"${initial.annualFallback ? ' open' : ''}>
      <summary>Jaarrondkaart ${GBIF_YEARS}${appIcon('chevronRight')}</summary>${annualMap}</details>` : ''}
    ${hasAnnual && !hasRecords ? `<div class="guide-month-annual">${annualMap}</div>` : ''}
  </section>`;
}

export function mountMonthMap(sheet,bird,restore) {
  const section = sheet.querySelector('[data-guide-month-map]');
  const buttons = [...section.querySelectorAll('[data-month-layer]')];
  if (!buttons.length) return () => null;
  const controls = section.querySelector('.guide-month-controls');
  const slider = section.querySelector('input[type="range"]');
  const view = section.querySelector('.guide-month-layer');
  const source = section.querySelector('[data-month-source]');
  const annual = section.querySelector('.guide-month-annual');
  let selected = buttons.find(button => button.dataset.monthLayer === restore?.selected)?.dataset.monthLayer ?? buttons[0].dataset.monthLayer;
  let zoom = restore?.zoom ?? 1;

  function applyZoom() {
    const svg = view.querySelector('svg');
    if (!svg) return;
    const width = WIDTH/zoom, height = HEIGHT/zoom;
    svg.setAttribute('viewBox',`${MIN_X+(WIDTH-width)/2} ${MIN_Y+(HEIGHT-height)/2} ${width} ${height}`);
    view.querySelector('[data-map-zoom="in"]').disabled = zoom >= 2.25;
    view.querySelector('[data-map-zoom="out"]').disabled = zoom <= 1;
  }

  function update() {
    const month = Number(slider?.value ?? 1);
    if (controls) {
      slider.setAttribute('aria-valuetext',MONTH_NAMES[month-1]);
      slider.style.setProperty('--guide-month-progress',`${(month-1)/11*100}%`);
      controls.querySelector('output').textContent = MONTH_NAMES[month-1];
      controls.querySelectorAll('.guide-month-ticks span').forEach((tick,index) => tick.classList.toggle('is-current',index+1 === month));
      controls.querySelectorAll('[data-season-month]').forEach((button,index) =>
        button.setAttribute('aria-pressed',String(GUIDE_SEASONS[SEASONS[index][0]].months.includes(month-1))));
      controls.hidden = selected === 'breed' || selected === 'annual';
    }
    buttons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.monthLayer === selected)));
    const layer = layerMarkup(bird,selected,month);
    if (annual) {
      annual.hidden = selected !== 'records' && selected !== 'annual';
      if (layer.annualFallback) annual.open = true;
    }
    view.innerHTML = layer.content;
    source.innerHTML = layer.details;
    source.closest('details').hidden = selected === 'annual';
    applyZoom();
  }
  if (restore) {
    if (slider) slider.value = restore.month;
    if (annual?.tagName === 'DETAILS') annual.open = restore.annualOpen;
    update();
  }
  slider?.addEventListener('input',update);
  section.addEventListener('click',event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.monthLayer) {
      selected = button.dataset.monthLayer;
      if (selected === 'winter' && !WINTER_MAPS[bird.id]?.[slider.value]) slider.value = 1;
      update();
    }
    if (button.dataset.seasonMonth) {
      slider.value = button.dataset.seasonMonth;
      update();
    }
    if (button.dataset.mapZoom) {
      zoom = Math.max(1,Math.min(2.25,zoom + (button.dataset.mapZoom === 'in' ? .25 : -.25)));
      applyZoom();
      if (button.disabled) view.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
    }
  });
  return () => ({ selected, month: Number(slider?.value ?? 1), zoom, annualOpen: Boolean(annual?.open) });
}
