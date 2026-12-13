import { localeId, recordedSpeciesName, t, th } from '../../services/locale.js';
/**
 * Aviandra Signature — Insights, Phase 3
 * Calculations run locally against canonical sightings; read-only, no API.
 */
import { appIcon, observationIcon } from '../../utils/icons.js';
import { getSightingsSnapshot } from '../../data/sightings.js';
import { getPhoto } from '../../data/db.js';
import { makeEnvThumbnail } from '../../data/placeEnv.js';
import { getPhotoUrl, revokePhotoUrl } from '../../utils/photoUrl.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { guideThumbnail, guideCatalogueCover } from '../species/detailSections.js';
import { getPreferredGuideCover } from '../species/personalGuide.js';
import { guideThumbAttributes, hydrateGuideThumbnails } from '../species/guidePhotoThumbnails.js';
import { SPECIES } from '../../data/species.js';
import { escHtml } from '../../utils/html.js';
import { calculateInsights, recentDiscoveries } from './analytics.js';
import { OBSERVATION_BREAKDOWN } from '../sightings/evidence.js';

const PALETTE=['#769054','#6b9abc','#d9ac51','#b77e89','#75a9a4','#9d9aac'];
const DIAGRAM_KEY='aviandra-insights-diagram';
const numberLabel=value=>new Intl.NumberFormat(localeId()).format(value);
const heading=(icon,label)=>`<h3><span aria-hidden="true">${appIcon(icon)}</span>${th(label)}</h3>`;
const arrow='<span class="mi-chevron" aria-hidden="true">›</span>';

function storedDiagram() {
  try { return localStorage.getItem(DIAGRAM_KEY)==='line'?'line':'bar'; }
  catch (_) { return 'bar'; }
}
function rememberDiagram(type) {
  try { localStorage.setItem(DIAGRAM_KEY,type); }
  catch (_) { /* Keep the current view usable when storage is unavailable. */ }
}
const GUIDE_IDS=new Set(SPECIES.map(species=>species.id));
const safe=x=>escHtml(String(x??''));
const monthLabel = month => new Intl.DateTimeFormat(localeId(), { month:'short', timeZone:'UTC' })
  .format(new Date(Date.UTC(2026,month - 1,1)));
const fmtDay=day=>{
  if(!day) return '—';
  const date=new Date(day+'T12:00:00');
  return Number.isNaN(date.getTime())?'—':date.toLocaleDateString(localeId(),{day:'numeric',month:'long',year:'numeric'});
};

function chartMonthCount(stats) {
  const current=new Date();
  const calendarMonths=stats.year===current.getFullYear()?current.getMonth()+1:stats.year<current.getFullYear()?12:0;
  return Math.max(calendarMonths,stats.months.findLastIndex(month=>month.count>0)+1);
}

function chartSvg(stats, speciesMode, diagram, methods, visibleCount, segmentAction, monthAction) {
  const values=stats.months.map(m=>speciesMode?m.uniqueSpecies:m.count);
  const maximum=Math.max(1,...values.slice(0,visibleCount));
  const rawStep=maximum/5;
  const magnitude=10**Math.floor(Math.log10(rawStep));
  const roundedStep=[1,2,5,10].find(unit=>unit*magnitude>=rawStep);
  const step=Math.max(1,roundedStep*magnitude);
  const ceiling=Math.ceil(maximum/step)*step;
  const bottom=148, plot=124, width=366, bar=19;
  const xAt=i=>49+i*27;
  const yAt=value=>bottom-(value/ceiling)*plot;
  const series=speciesMode?[['species','Soorten op jaarlijst']]:methods;
  const dataFor=(m,key)=>key==='species'?m.uniqueSpecies:m.methods[key];
  const tone=key=>key==='species'?'phase3-chart-bar--teal':`chart-method--${key}`;
  const dataAction=(month,key)=>speciesMode?monthAction(month):segmentAction(month,key);
  const guides=Array.from({length:Math.round(ceiling/step)+1},(_,i)=>i*step).map(value=>{
    const y=yAt(value);
    return `<line x1="36" y1="${y}" x2="359" y2="${y}" class="phase3-chart-grid"/>
      <text x="30" y="${y+4}" text-anchor="end" class="phase3-chart-grid-label">${safe(numberLabel(value))}</text>`;
  }).join('');
  const lines=diagram==='line'?series.map(([key])=>{
    const points=stats.months.slice(0,visibleCount).map((month,i)=>`${xAt(i)},${yAt(dataFor(month,key))}`);
    return `<polyline points="${points.join(' ')}" class="mi-line ${tone(key)}"/>`;
  }).join(''):'';
  const marks=stats.months.map((month,i)=>{
    const x=xAt(i);
    const summary=speciesMode?`${monthLabel(month.month)}: ${values[i]}`:
      `${monthLabel(month.month)}: ${values[i]} · ${methods.map(([key,label])=>`${t(label)} ${month.methods[key]}`).join(' · ')}`;
    let stack=0;
    const mark=i>=visibleCount?'':series.map(([key,label])=>{
      const value=dataFor(month,key);
      if(diagram==='line') return `<circle cx="${x}" cy="${yAt(value)}" r="3.8"
        class="mi-point ${tone(key)}"${value?` data-insights-action="${dataAction(month,key)}"`:''}>
        <title>${safe(monthLabel(month.month)+': '+t(label)+' '+value)}</title></circle>`;
      if(!value) return '';
      stack+=value;
      return `<rect x="${x-bar/2}" y="${yAt(stack)}" width="${bar}" height="${value/ceiling*plot}"
        class="phase3-chart-bar phase3-chart-segment ${tone(key)}" data-method="${key}" data-insights-action="${dataAction(month,key)}"/>`;
    }).join('');
    return `<g class="phase3-bar-group" data-month="${month.month}">
      ${i<visibleCount?`<title>${safe(summary)}</title>`:''}${mark}
      <text x="${x}" y="170" text-anchor="middle" class="phase3-chart-label">${safe(monthLabel(month.month))}</text></g>`;
  }).join('');
  return `<svg class="phase3-chart-svg" viewBox="0 0 ${width} 180" role="img" aria-label="${th(speciesMode
    ?'Soorten op je jaarlijst, cumulatief per maand in {year}':'Waarnemingen per maand in {year}',{year:stats.year})}">${guides}${lines}${marks}</svg>`;
}

// Toegankelijke keuze naast de grafiek: kleine kleurvlakken zijn lastig te raken, dus kies hier een maand
// en daarna een waarnemingswijze (knoppen ≥ 44 px, toetsenbord). Zelfde bestemming als het kleurvlak.
function segmentPicker(stats, methods, month) {
  const active=stats.months.filter(m=>m.count);
  if(!active.length) return '';
  const chosen=active.find(m=>m.month===month)||stats.topMonth||active[0];
  return `<div class="phase3-segment-picker">
    <label for="insightsSegmentMonth">${th("Open een maand en wijze")}</label>
    <select id="insightsSegmentMonth">${active.map(m=>`<option value="${m.month}"${m.month===chosen.month?' selected':''}>${safe(monthLabel(m.month))} · ${countLabel(m.count)}</option>`).join('')}</select>
    <ul class="phase3-method-list" id="insightsSegmentMethods" aria-live="polite">${segmentButtons(chosen, methods)}</ul>
  </div>`;
}
function segmentButtons(month, methods) {
  return methods.filter(([key])=>month.methods[key]).map(([key,label])=>`<li><button type="button"
    class="phase3-method phase3-method--${key} phase3-method-link" data-insights-action="segment-${month.month}-${key}"
    aria-label="${safe(monthLabel(month.month))} · ${th(label)}: ${month.methods[key]}, ${th('open in Dagboek')}">
    <span aria-hidden="true">${observationIcon(key)}</span><span>${th(label)}</span><strong>${month.methods[key]}</strong></button></li>`).join('');
}

function chartDetails(stats, speciesMode, methods, visibleCount, isOpen, action) {
  const keys=speciesMode ? [['uniqueSpecies', 'Soorten op jaarlijst']] : [['count', 'Totaal'], ...methods];
  return `<details class="phase3-month-detail"${isOpen ? ' open' : ''}>
    <summary>${th("Bekijk aantallen per maand")}</summary>
    <table aria-label="${th(speciesMode ? 'Jaarlijst per maand' : 'Waarnemingen per maand')}">
      <thead><tr><th scope="col">${th("Maand")}</th>${keys.map(([,label])=>`<th scope="col">${th(label)}</th>`).join('')}</tr></thead>
      <tbody>${stats.months.map(month=>`<tr><th scope="row">${month.month>visibleCount?safe(monthLabel(month.month)):action(
        `month-${month.month}`,monthLabel(month.month),
        speciesMode ? {route:'species',listYear:stats.year,listMonth:month.month} : {month:month.month},
        'phase3-month-link')}</th>
        ${keys.map(([key])=>`<td>${month.month>visibleCount?'—':month[key] ?? month.methods[key]}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>
  </details>`;
}

function methodTotals(stats, methods, action) {
  return `<ul class="phase3-method-list" aria-label="${th("Totaal per waarnemingswijze")}">
    ${methods.map(([key,label])=>`<li>${action(`method-${key}`,`
      <span aria-hidden="true">${observationIcon(key)}</span><span>${th(label)}</span>
      <strong>${stats.fieldwork.methods[key]}</strong>`,{method:key},
      `phase3-method phase3-method--${key} phase3-method-link`)}</li>`).join('')}
  </ul>`;
}

function fieldworkMarkup(stats, action) {
  const { audioCount, notesCount, gpsCount, sourceReviewCount }=stats.fieldwork;
  const facts=[
    ['calendar','Dagen met waarnemingen',stats.activeDays,{group:'day',resultsFirst:true}],
    ['year','Maanden met waarnemingen',stats.activeMonths,{group:'month',resultsFirst:true}],
    ['pin','Waarnemingen met GPS',gpsCount,{route:'map',calendarYear:stats.year}],
    ['book','Waarnemingen met notities',notesCount,{filter:'notes',resultsFirst:true}],
    ['soundwave','Waarnemingen met eigen geluidsopname',audioCount,{filter:'audio',resultsFirst:true}],
    ['shield','Zelf gecontroleerde geluidssuggesties',sourceReviewCount,{filter:'reviewed',resultsFirst:true}],
  ];
  return `<section class="phase3-panel phase3-fieldwork">
    <div class="phase3-panel-head">${heading("binoculars","In het veld")}</div>
    <ul class="phase3-field-rows">${facts.map(([icon,label,count,target])=>`<li>${action(
      `field-${icon}`,`<span class="phase3-field-label">
        <span class="phase3-field-icon" aria-hidden="true">${appIcon(icon)}</span><span>${th(label)}</span>
      </span><strong>${numberLabel(count)}</strong><span class="phase3-field-arrow" aria-hidden="true">›</span>`,
      target,'phase3-field-link')}</li>`).join('')}</ul>
  </section>`;
}

function habitatChart(stats, action) {
  if(!stats.habitats.length) return ("<div class=\"phase3-empty-small\">" + th("Nog geen leefgebieden geregistreerd voor dit jaar.") + "</div>");
  const total=stats.habitatTotal||1;
  let offset=0;
  const segments=stats.habitats.map((item,i)=>{
    const value=(item.count/total)*100,from=offset;
    offset+=value;
    return PALETTE[i%PALETTE.length]+' '+from.toFixed(3)+'% '+offset.toFixed(3)+'%';
  });
  const list=stats.habitats.map((item,i)=>`<li>${action(`habitat-${i}`,
    `<span class="phase3-legend-dot" aria-hidden="true" style="background:${PALETTE[i%PALETTE.length]}"></span>
     <span>${th(item.name)}</span><strong>${numberLabel(item.count)}</strong>`,
    {habitat:item.name},'phase3-habitat-legend-item phase3-link-arrow')}</li>`).join('');
  return '<div class="phase3-habitats">' +
    '<div class="phase3-habitat-donut" role="img" aria-label="'+th('{count} waarnemingen met leefgebied', { count:stats.habitatTotal })+'" '+
      'style="background:conic-gradient('+segments.join(',')+')"><div><strong>'+numberLabel(stats.habitatTotal)+("</strong><small>" + th("met leefgebied") + "</small></div></div>")+
    '<ul class="phase3-habitat-legend">'+list+'</ul></div>';
}

function speciesThumb(speciesId) {
  const guide=GUIDE_IDS.has(speciesId)?guideThumbnail(speciesId) ?? guideCatalogueCover(speciesId):null;
  const label=guide?.type==='illustration'||guide?.license?.includes('Artlist')?'AI-illustratie':'Gidsfoto';
  return `<span class="mi-species-photo" data-mi-photo="${safe(speciesId)}" data-source="${th(guide?label:'Geen foto')}">
    ${guide?`<img alt="" decoding="async" loading="lazy" ${guideThumbAttributes(guide)}>`:appIcon('bird')}</span>`;
}

function topSpeciesMarkup(stats, action) {
  if (!stats.topSpecies.length) return '<div class="phase3-empty-small">'+(stats.registeredSpeciesCount
    ? th('Nog geen soorten op je jaarlijst. Geregistreerde suggesties en onzekere waarnemingen tellen niet mee.')
    : th('Nog geen soorten geregistreerd voor dit jaar.'))+'</div>';
  const peak=Math.max(1,stats.topSpecies[0].count);
  return '<ol class="phase3-top-species">'+stats.topSpecies.map((s,i)=>{
    const speciesId=s.key.slice(3);
    const valid=GUIDE_IDS.has(speciesId);
    const target=valid?{route:'species',speciesId,linkedDetail:true}:{speciesId};
    const name=recordedSpeciesName({speciesId,speciesName:s.name});
    const registrations={speciesId,filter:'counting',resultsFirst:true};
    return `<li class="mi-top-row">${action(`top-${i}`,`${speciesThumb(speciesId)}
      <span class="phase3-top-body"><span class="phase3-top-row"><strong>${safe(name)}</strong></span>
        <span class="mi-rank-value"><b>${safe(numberLabel(s.count))}</b><span class="phase3-top-track" aria-hidden="true">
        <span style="width:${(s.count/peak*100).toFixed(1)}%"></span></span></span></span>`,target,'phase3-top-link',`${name}: ${countLabel(s.count)}`)}
      <span class="mi-bird-actions">${valid?action(`top-guide-${i}`,`${appIcon('book')}${th('Soortkaart')}${arrow}`,target,'mi-mini-action'):''}
      ${action(`top-records-${i}`,`${appIcon('observations')}${th('Mijn waarnemingen')}${arrow}`,registrations,'mi-mini-action')}</span></li>`;
  }).join('')+'</ol>';
}

function discoveryMarkup(stats, items, action) {
  const discoveries=recentDiscoveries(items,stats.year);
  const fresh=discoveries.filter(item=>item.first);
  const visible=(fresh.length?fresh:discoveries).slice(0,3);
  const subset=(fresh.length?fresh:discoveries).map(item=>item.row.speciesId).filter(id=>GUIDE_IDS.has(id));
  const all=subset.length?action('discoveries-all',th('Bekijk alle')+arrow,{route:'species',listYear:stats.year,discoveryIds:subset},'mi-text-action'):'';
  const cards=visible.map(({row,first},i)=>{
    const {speciesId}=row;
    const target=GUIDE_IDS.has(speciesId)?{route:'species',speciesId,linkedDetail:true}:{speciesId};
    const name=recordedSpeciesName(row);
    return `<article class="mi-discovery-card">${action(`discovery-${i}`,speciesThumb(speciesId)+
      `<span class="mi-discovery-caption"><strong>${safe(name)}</strong><small>${th(first?'Voor het eerst':'Voor het eerst dit jaar')}</small>
        <small>${safe(fmtDay(row.date))}</small></span>`,target,'mi-discovery-link')}
      ${action(`discovery-records-${i}`,th('Mijn waarnemingen')+arrow,{speciesId,filter:'counting',resultsFirst:true},'mi-mini-action')}</article>`;
  }).join('');
  return `<section class="phase3-panel mi-discoveries"><div class="phase3-panel-head">${heading('star','Recente ontdekkingen')}${all}</div>
    <p class="phase3-panel-sub">${th(fresh.length?'Nieuwe soorten op je persoonlijke lijst':'Eerste meetellende waarnemingen van dit jaar')}</p>
    ${cards?`<div class="mi-discovery-grid">${cards}</div>`:`<div class="phase3-empty-small">${th('Nog geen nieuwe ontdekkingen.')}</div>`}</section>`;
}

async function loadInsightsPhoto(id, nodes, items, urls) {
  if(!nodes.some(node=>node.isConnected)) return;
  let photo=await getPreferredGuideCover(id);
  if(!photo) {
    const rows=items.filter(row=>row.speciesId===id && Array.isArray(row.photoIds));
    for(const row of rows) {
      const preferred=row.photoIds.includes(row.coverPhotoId)?row.coverPhotoId:null;
      const photoIds=[...new Set([preferred,...row.photoIds])].filter(key=>typeof key==='string');
      for(const key of photoIds) {
        const candidate=await getPhoto(key).catch(()=>null);
        if(candidate?.blob?.type?.startsWith('image/') && (candidate.sightingId===row.id ||
          !candidate.sightingId&&candidate.speciesId===id)) { photo=candidate; break; }
      }
      if(photo) break;
    }
  }
  if(!photo||!nodes.some(node=>node.isConnected)) return;
  const thumbnail=await makeEnvThumbnail(photo.blob,240).catch(()=>null);
  if(!thumbnail||!nodes.some(node=>node.isConnected)) return;
  const url=getPhotoUrl({blob:thumbnail});
  urls.add(url);
  for(const node of nodes) {
    node.dataset.source=t('Eigen foto');
    node.innerHTML=`<img src="${safe(url)}" alt="" loading="lazy" decoding="async">`;
  }
}

function watchInsightsPhotos(root, items, urls) {
  const bySpecies=new Map();
  for(const node of root.querySelectorAll('[data-mi-photo]')) {
    const id=node.dataset.miPhoto;
    if (!GUIDE_IDS.has(id)) continue;
    if(!bySpecies.has(id)) bySpecies.set(id,[]);
    bySpecies.get(id).push(node);
  }
  let queue=Promise.resolve();
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) {
      if(!entry.isIntersecting) continue;
      const id=entry.target.dataset.miPhoto;
      const nodes=bySpecies.get(id);
      if(!nodes) continue;
      bySpecies.delete(id);
      nodes.forEach(node=>observer.unobserve(node));
      queue=queue.then(()=>loadInsightsPhoto(id,nodes,items,urls)).catch(()=>{});
    }
  },{root:root.closest('#main-view'),rootMargin:'160px'});
  for(const nodes of bySpecies.values()) nodes.forEach(node=>observer.observe(node));
  return ()=>observer.disconnect();
}

const countLabel=count=>t(count === 1 ? '{count} waarneming' : '{count} waarnemingen', { count });

function milestones(stats, action) {
  const cards=[];
  if(stats.first) cards.push({icon:'first',title:'Eerste waarneming',text:fmtDay(stats.first.date),
    target:stats.first.id?{route:'sightings',sightingId:stats.first.id,linkedDetail:true}:{date:stats.first.date}});
  if(stats.topMonth) cards.push({icon:'year',title:'Actiefste maand',text:monthLabel(stats.topMonth.month)+' · '+countLabel(stats.topMonth.count),target:{month:stats.topMonth.month}});
  if(stats.mostActiveDay) cards.push({icon:'calendar',title:'Actiefste dag',text:fmtDay(stats.mostActiveDay.date)+' · '+countLabel(stats.mostActiveDay.count),target:{date:stats.mostActiveDay.date}});
  if(!cards.length) return ("<div class=\"phase3-empty-small\">" + th("Leg je eerste vogelwaarneming vast om persoonlijke mijlpalen te ontdekken.") + "</div>");
  return '<div class="phase3-achievement-grid">'+cards.map(c=>action(`moment-${c.icon}`,
    `<span aria-hidden="true">${appIcon(c.icon)}</span><span><strong>${th(c.title)}</strong><small>${safe(c.text)}</small></span>`,
    c.target,'phase3-achievement phase3-link-arrow')).join('')+'</div>';
}

export function renderInsights(el, { year: initialYear, chartMode, chartDiagram, segmentMonth, detailsOpen: initialDetailsOpen, onSearchSelect, rememberTarget } = {}) {
  let destroyed=false,items=[],year=initialYear??null,mode=chartMode==='species'?'species':'observations';
  let pickerMonth=segmentMonth??null,lastStats=null,lastMethods=[];
  let diagram=chartDiagram??storedDiagram(), disconnectPhotos;
  const destinations=new Map(),urls=new Set();
  const journalLabel=th('Birding Journal');
  el.classList.add('signature-screen','phase3-insights-screen','mi-indigo');
  el.innerHTML=`<header class="phase3-insights-hero mi-hero">
    <div class="mi-hero-image"><img src="${safe(assetUrl('assets/species/sp030.webp'))}" alt="${th('Pimpelmees')}" fetchpriority="high"></div>
    <div class="mi-hero-content"><span class="mi-brand"><img src="${safe(assetUrl('icons/aviandra-emblem.webp'))}" width="28" height="28" alt=""><span class="aviandra-wordmark">Aviandra</span></span>
      <h1>${th('Mijn Inzichten')}</h1><p>${th('Jouw ontdekkingstocht in beeld')}</p>
      <div class="mi-hero-controls"><select id="insightsYear" aria-label="${th('Selecteer statistiekjaar')}"></select>
        <button type="button" id="insightsToJournal" data-insights-action="journal-header" class="mi-hero-journal">${appIcon('book')}${journalLabel}</button></div>
      </div>
    <a class="mi-hero-credit" href="https://commons.wikimedia.org/wiki/File:Eurasian_Blue_Tit_2025_04_07.jpg" rel="noopener noreferrer" target="_blank"><span>Alexis Lours · CC BY 4.0</span></a>
    </header><div class="signature-content phase3-insights-content"><div id="insightsBody" aria-live="polite">
      <div class="signature-empty">${th('Inzichten worden berekend…')}</div></div></div>`;
  const select=el.querySelector('#insightsYear'),body=el.querySelector('#insightsBody');

  function draw() {
    if(destroyed) return;
    const stats=calculateInsights(items,year,{allowEmptyYear:true});
    year=stats.year;
    destinations.clear();
    disconnectPhotos?.();
    urls.forEach(revokePhotoUrl);
    urls.clear();
    const action=(key,label,{route='journal',...target},className,ariaLabel)=>
      (destinations.set(key,{route,...(route==='journal'?{year}:{}),...target}),
       `<button type="button" class="${className}" data-insights-action="${key}"${ariaLabel?` aria-label="${safe(ariaLabel)}"`:''}>${label}</button>`);
    destinations.set('journal-header',{route:'journal',year});
    const speciesMode=mode==='species';
    const visibleCount=chartMonthCount(stats);
    const methods=Object.entries(OBSERVATION_BREAKDOWN).filter(([key])=>key!=='unrecorded'||stats.fieldwork.methods.unrecorded);
    lastStats=stats; lastMethods=methods;
    const detailsOpen=body.querySelector('.phase3-month-detail')?.open??initialDetailsOpen;
    const destinationsByMonth=(month,key)=>{
      const id=`segment-${month.month}-${key}`;
      destinations.set(id,{route:'journal',year,month:month.month,method:key});
      return id;
    };
    const monthSpecies=month=>{
      const id=`month-${month.month}`;
      destinations.set(id,{route:'species',listYear:year,listMonth:month.month});
      return id;
    };
    const kpis=[
      ['bird',stats.speciesCount,'Soorten op jaarlijst',{route:'species',listYear:year}],
      ['observations',stats.total,'Waarnemingen',{}],
      ['pin',stats.locationsCount,'Locaties',{filter:'location'}],
      ['media',stats.fieldwork.mediaCount,'Met beeld of geluid',{filter:'media'}],
    ];
    body.innerHTML=`<div class="phase3-kpi-grid">${kpis.map(([icon,count,label,target])=>action(`overview-${icon}`,
      `<span class="mi-kpi-icon" aria-hidden="true">${appIcon(icon==='observations'?'binoculars':icon)}</span>
      <strong>${safe(numberLabel(count))}</strong><small>${th(label)}</small>${arrow}`,target,`phase3-kpi phase3-metric--${icon} phase3-kpi-link`,`${t(label)}: ${numberLabel(count)}`)).join('')}</div>`+
      (!stats.total?`<section class="phase3-insights-empty"><h3>${th('Jouw ontdekkingen beginnen hier')}</h3>
        <p>${th('Er zijn nog geen waarnemingen met een geldige datum in')} ${year}${th('. Voeg een vogelwaarneming toe om jouw inzichten op te bouwen.')}</p></section>`:'')+
      (stats.uncountedSpeciesCount?`<p class="phase3-count-note" id="insightsUncounted">${th(stats.uncountedSpeciesCount===1
        ?'1 soort is alleen geregistreerd als suggestie zonder eigen controle, ‘controle onbekend’ of ‘mogelijk’ en telt niet mee. Geregistreerde soorten in {year}: {total}.'
        :'{count} soorten zijn alleen geregistreerd als suggestie zonder eigen controle, ‘controle onbekend’ of ‘mogelijk’ en tellen niet mee. Geregistreerde soorten in {year}: {total}.',
        { count:stats.uncountedSpeciesCount,year,total:stats.registeredSpeciesCount })}</p>`:'')+
      `<section class="phase3-panel phase3-month-panel">
        <div class="phase3-panel-head">${heading('freq','Jaaroverzicht')}</div>
        <div class="phase3-segments" role="group" aria-label="${th('Kies gegevens voor de grafiek')}">
          <button type="button" data-chart-mode="observations" aria-pressed="${mode==='observations'}">${th('Waarnemingen')}</button>
          <button type="button" data-chart-mode="species" aria-pressed="${mode==='species'}">${th('Soorten')}</button></div>
        <div class="mi-chart-types" role="group" aria-label="${th('Kies grafiektype')}">
          <button type="button" data-chart-diagram="bar" aria-pressed="${diagram==='bar'}">${appIcon('freq')}${th('Staaf')}</button>
          <button type="button" data-chart-diagram="line" aria-pressed="${diagram==='line'}">${appIcon('flight')}${th('Lijn')}</button></div>
        <p class="phase3-panel-sub">${th(speciesMode?'Cumulatief aantal soorten op je jaarlijst':'Waarnemingen per maand, uitgesplitst naar waarnemingswijze')}</p>
        <div class="phase3-chart-wrap">${chartSvg(stats,speciesMode,diagram,methods,visibleCount,destinationsByMonth,monthSpecies)}</div>
        ${speciesMode?'':methodTotals(stats,methods,action)+segmentPicker(stats,methods,pickerMonth)}
        ${chartDetails(stats,speciesMode,methods,visibleCount,detailsOpen,action)}</section>
      <section class="phase3-panel mi-top-species"><div class="phase3-panel-head">${heading('star','Mijn meest waargenomen vogels')}</div>
        <p class="phase3-panel-sub">${th('Alleen soorten op je jaarlijst; aantal = meetellende waarnemingen.')}</p>
        ${topSpeciesMarkup(stats,action)}</section>
      ${discoveryMarkup(stats,items,action)}${fieldworkMarkup(stats,action)}
      <section class="phase3-panel"><div class="phase3-panel-head">${heading('leaf','Mijn leefgebieden')}</div>
        <p class="phase3-panel-sub">${th('Verdeling van de ingevulde leefgebieden bij je waarnemingen.')}</p>${habitatChart(stats,action)}</section>
      <section class="phase3-panel"><div class="phase3-panel-head">${heading('star','Bijzondere momenten')}</div>${milestones(stats,action)}</section>
      ${action('journal-footer',`${appIcon('book')}<strong>${th('Open mijn Birding Journal')}</strong>${arrow}`,{},'mi-journal-footer')}`+
      (stats.unknownDateCount?'<p class="phase3-data-note">'+stats.unknownDateCount+
        (stats.unknownDateCount===1?' waarneming zonder geldige datum ontbreekt':' waarnemingen zonder geldige datum ontbreken')+
        (' '+th('in de jaarcijfers.')+'</p>'):'');
    for(const node of body.querySelectorAll('.mi-species-photo img')) node.addEventListener('error',()=>{
      const frame=node.parentElement;
      if(!frame) return;
      frame.dataset.source=t('Geen foto');
      frame.innerHTML=appIcon('bird');
    },{once:true});
    hydrateGuideThumbnails(body);
    disconnectPhotos=watchInsightsPhotos(body,items,urls);
    body.querySelectorAll('[data-chart-mode]').forEach(btn=>{
      btn.classList.toggle('is-active',btn.dataset.chartMode===mode);
    });
  }

  const onChange=e=>{
    if(e.target.id==='insightsYear') { year=Number(e.target.value); pickerMonth=null; rememberTarget?.({year,segmentMonth:null}); draw(); }
    else if(e.target.id==='insightsSegmentMonth' && lastStats) {
      pickerMonth=Number(e.target.value);
      rememberTarget?.({segmentMonth:pickerMonth});
      const month=lastStats.months.find(m=>m.month===pickerMonth);
      if(month) body.querySelector('#insightsSegmentMethods').innerHTML=segmentButtons(month,lastMethods);
    }
  };
  const onToggle=e=>{
    if(e.target.matches('.phase3-month-detail')) rememberTarget?.({detailsOpen:e.target.open});
  };
  const onClick=e=>{
    const diagramToggle=e.target.closest('[data-chart-diagram]');
    if(diagramToggle) {
      const next=diagramToggle.dataset.chartDiagram;
      if(diagram!==next) {
        diagram=next;
        rememberDiagram(diagram);
        rememberTarget?.({chartDiagram:diagram});
        draw();
        body.querySelector(`[data-chart-diagram="${diagram}"]`)?.focus({preventScroll:true});
      }
      return;
    }
    const chart=e.target.closest('[data-chart-mode]');
    if(chart){
      if(chart.dataset.chartMode!==mode) {
        mode=chart.dataset.chartMode;
        rememberTarget?.({chartMode:mode});
        draw();
        body.querySelector(`[data-chart-mode="${mode}"]`)?.focus({preventScroll:true});
      }
      return;
    }
    const trigger=e.target.closest('[data-insights-action]');
    const key=trigger?.dataset.insightsAction;
    if(destinations.has(key)) {
      trigger.focus({preventScroll:true});
      const details=body.querySelector('.phase3-month-detail');
      rememberTarget?.({year,chartMode:mode,chartDiagram:diagram,segmentMonth:pickerMonth,detailsOpen:details?.open});
      onSearchSelect?.(destinations.get(key));
    }
  };
  el.addEventListener('change',onChange);
  el.addEventListener('click',onClick);
  el.addEventListener('toggle',onToggle,true);

  const ready=(async()=>{
    try {
      items=await Promise.resolve().then(()=>getSightingsSnapshot({strict:true}));
      if(destroyed) return;
      const initial=calculateInsights(items,year,{allowEmptyYear:true});
      year=initial.year;
      const years=[...new Set([...initial.years,initial.year,new Date().getFullYear()])].sort((a,b)=>b-a);
      select.innerHTML=years.map(y=>'<option value="'+y+'">'+y+'</option>').join('');
      select.value=String(initial.year);
      draw();
    } catch(_){
      if(!destroyed) body.innerHTML=("<div class=\"signature-empty\">" + th("Inzichten zijn niet beschikbaar. Je waarnemingen zijn niet gewijzigd.") + "</div>");
    }
  })();

  return {ready,cleanup:()=>{
    destroyed=true;
    disconnectPhotos?.();
    urls.forEach(revokePhotoUrl);
    urls.clear();
    el.removeEventListener('change',onChange);
    el.removeEventListener('click',onClick);
    el.removeEventListener('toggle',onToggle,true);
  }};
}
