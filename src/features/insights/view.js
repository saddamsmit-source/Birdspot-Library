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
const heading=(icon,label)=>`<h2>${appIcon(icon)}${th(label)}</h2>`;
const arrow=appIcon('chevronRight','mi-chevron');
const emptyNote=(icon,label,params)=>`<p class="phase3-empty-small">${appIcon(icon)}<span>${th(label,params)}</span></p>`;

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
const fmtDay=(day, month='long')=>{
  if(!day) return '—';
  const date=new Date(day+'T12:00:00');
  return Number.isNaN(date.getTime())?'—':date.toLocaleDateString(localeId(),{day:'numeric',month,year:'numeric'});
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
  const bottom=127, plot=102, width=420;
  const plotStart=Math.max(33,numberLabel(ceiling).length*8+9);
  const column=(width-2-plotStart)/12;
  const bar=column*.65;
  const xAt=i=>plotStart+(i+.5)*column;
  const yAt=value=>bottom-(value/ceiling)*plot;
  const series=speciesMode?[['species','Soorten op jaarlijst']]:methods;
  const dataFor=(m,key)=>key==='species'?m.uniqueSpecies:m.methods[key];
  const tone=key=>key==='species'?'phase3-chart-bar--teal':`chart-method--${key}`;
  const dataAction=(month,key)=>speciesMode?monthAction(month):segmentAction(month,key);
  const guides=Array.from({length:Math.round(ceiling/step)+1},(_,i)=>i*step).map(value=>{
    const y=yAt(value);
    return `<line x1="${plotStart}" y1="${y}" x2="${width-2}" y2="${y}" class="phase3-chart-grid"/>
      <text x="${plotStart-5}" y="${y+4}" text-anchor="end" class="phase3-chart-grid-label">${safe(numberLabel(value))}</text>`;
  }).join('');
  const lineSeries=diagram==='line'?series.map(([key])=>{
    const points=stats.months.slice(0,visibleCount).map((month,i)=>`${xAt(i)},${yAt(dataFor(month,key))}`);
    return {points:points.join(' '),style:tone(key)};
  }):[];
  const lines=lineSeries.map(({points,style})=>
    `<polyline points="${points}" class="mi-line-border ${style}"/>`).join('')+
    lineSeries.map(({points,style})=>`<polyline points="${points}" class="mi-line ${style}"/>`).join('');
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
        rx="${stack===values[i]?2:0}" class="phase3-chart-bar phase3-chart-segment ${tone(key)}"
        data-method="${key}" data-insights-action="${dataAction(month,key)}"/>`;
    }).join('');
    return `<g class="phase3-bar-group" data-month="${month.month}">
      ${i<visibleCount?`<title>${safe(summary)}</title>`:''}${mark}
      <text x="${x}" y="146" text-anchor="middle" class="phase3-chart-label">${safe(monthLabel(month.month))}</text></g>`;
  }).join('');
  return `<svg class="phase3-chart-svg" viewBox="0 0 ${width} 153" role="img" aria-label="${th(speciesMode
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
    <summary><span class="mi-month-summary"><span class="mi-kpi-icon">${appIcon('calendar')}</span>
      <span>${th("Bekijk aantallen per maand")}</span>${arrow}</span></summary>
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
  return `<ul class="phase3-method-list mi-method-totals" aria-label="${th("Totaal per waarnemingswijze")}">
    ${methods.map(([key,label])=>`<li>${action(`method-${key}`,`
      <span aria-hidden="true">${observationIcon(key)}</span><span>${th(label)}</span>
      <strong>${stats.fieldwork.methods[key]}</strong>`,{method:key},
        `phase3-method phase3-method--${key} phase3-method-link`)}</li>`).join('')}
  </ul>`;
}

function fieldworkMarkup(stats, action) {
  const { audioCount, notesCount, gpsCount, sourceReviewCount }=stats.fieldwork;
  const facts=[
    ['calendar','calendar','Actieve dagen','Dagen met waarnemingen',stats.activeDays,{group:'day',resultsFirst:true}],
    ['year','calendarCheck','Actieve maanden','Maanden met waarnemingen',stats.activeMonths,{group:'month',resultsFirst:true}],
    ['pin','pin','Met GPS','Waarnemingen met GPS',gpsCount,{route:'map',calendarYear:stats.year}],
    ['book','notebook','Met notities','Waarnemingen met notities',notesCount,{filter:'notes',resultsFirst:true}],
    ['soundwave','soundwave','Eigen geluidsopnamen','Waarnemingen met eigen geluidsopname',audioCount,{filter:'audio',resultsFirst:true}],
    ['shield','check','Zelf gecontroleerde geluidssuggesties','Zelf gecontroleerde geluidssuggesties',sourceReviewCount,{filter:'reviewed',resultsFirst:true}],
  ];
  return `<section class="phase3-panel phase3-fieldwork">
    <div class="phase3-panel-head">${heading("binoculars","In het veld")}</div>
    <ul class="phase3-field-rows">${facts.map(([key,icon,label,definition,count,target])=>`<li>${action(
      `field-${key}`,`<span class="phase3-field-icon">${appIcon(icon)}</span>
      <span class="phase3-field-label">${th(label)}</span><strong>${numberLabel(count)}</strong>
      ${appIcon('chevronRight','mi-chevron phase3-field-arrow')}`,
      target,'phase3-field-link',`${t(label)}: ${numberLabel(count)}${label!==definition?` · ${t(definition)}`:''}`)}</li>`).join('')}</ul>
    <details class="mi-field-definitions"><summary>${th('Hoe wordt dit geteld?')}</summary>
      <dl>${facts.filter(([, ,label,definition])=>label!==definition).map(([, ,label,definition])=>
        `<div><dt>${th(label)}</dt><dd>${th(definition)}</dd></div>`).join('')}</dl></details>
  </section>`;
}

function habitatChart(stats, action) {
  if(!stats.habitats.length) return emptyNote('leaf','Nog geen leefgebieden geregistreerd voor dit jaar.');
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
      'style="background:conic-gradient('+segments.join(',')+')"><div>'+appIcon('tree')+'<strong>'+numberLabel(stats.habitatTotal)+("</strong><small>" + th("waarnemingen") + "</small></div></div>")+
    '<ul class="phase3-habitat-legend">'+list+'</ul></div>';
}

function insightsGuidePhotos(speciesId) {
  if(!GUIDE_IDS.has(speciesId)) return [];
  return [guideThumbnail(speciesId),guideCatalogueCover(speciesId)].filter(photo=>photo?.image);
}

const guideSource=photo=>photo.aiGenerated||photo.type==='illustration'||photo.license?.includes('Artlist')?'AI-illustratie':'Gidsfoto';
const missingPhoto=()=>`${appIcon('bird')}<span class="mi-missing-photo">${th('Geen foto')}</span>`;

function speciesThumb(speciesId, showSource=false) {
  const [guide]=insightsGuidePhotos(speciesId);
  const label=guide?guideSource(guide):'Geen foto';
  const source=th(label);
  const sourceVisible=guide&&(showSource||label==='AI-illustratie');
  const sourceId=showSource?'':` id="mi-rank-photo-${safe(speciesId)}"`;
  return `<span class="mi-species-photo" data-mi-photo="${safe(speciesId)}" data-source="${source}"${showSource?' data-show-source':''}>
    ${guide?`<img alt="" decoding="async" loading="lazy" ${guideThumbAttributes(guide)}>`:missingPhoto()}
    <span class="mi-photo-source"${sourceId}${sourceVisible?'':' hidden'}>${source}</span></span>`;
}

function topSpeciesMarkup(stats, action) {
  if (!stats.topSpecies.length) return stats.registeredSpeciesCount
    ? emptyNote('bird','Geen meetellende soorten in {year}',{year:stats.year})
    : emptyNote('bird','Nog geen soorten geregistreerd voor dit jaar.');
  const peak=Math.max(1,stats.topSpecies[0].count);
  return '<ol class="phase3-top-species">'+stats.topSpecies.map((s,i)=>{
    const speciesId=s.key.slice(3);
    const valid=GUIDE_IDS.has(speciesId);
    const name=recordedSpeciesName({speciesId,speciesName:s.name});
    const registrations={speciesId,filter:'counting',resultsFirst:true};
    const target=valid?{route:'species',speciesId,linkedDetail:true,returnToEntry:true}:registrations;
    const label=valid?'Soortkaart':'Mijn waarnemingen';
    return `<li class="mi-top-row">${action(`top-${i}`,`${speciesThumb(speciesId)}
      <span class="phase3-top-body"><span class="phase3-top-row"><strong>${safe(name)}</strong></span>
        <span class="mi-rank-value"><b>${safe(numberLabel(s.count))}</b><span class="phase3-top-track" aria-hidden="true">
        <span style="width:${(s.count/peak*100).toFixed(1)}%"></span></span></span></span>
        <span class="mi-guide-action">${appIcon(valid?'book':'observations')}<span>${th(label)}</span>${arrow}</span>`,
        target,'phase3-top-link',`${t(label)}: ${name}, ${countLabel(s.count)}`)}
      ${valid?action(`top-records-${i}`,`${appIcon('freq')}<span>${th('Mijn waarnemingen')}</span>${arrow}`,registrations,
        'mi-mini-action mi-top-records',`${t('Mijn waarnemingen')}: ${name}`):''}</li>`;
  }).join('')+'</ol>';
}

function discoveryMarkup(stats, items, action) {
  const discoveries=recentDiscoveries(items,stats.year);
  const subset=discoveries.map(item=>item.row.speciesId).filter(id=>GUIDE_IDS.has(id));
  const all=subset.length?action('discoveries-all',th('Bekijk alle')+arrow,{route:'species',listYear:stats.year,discoveryIds:subset},'mi-text-action'):'';
  const cards=discoveries.slice(0,3).map(({row,first},i)=>{
    const {speciesId}=row;
    const guide=GUIDE_IDS.has(speciesId);
    const records={speciesId,filter:'counting',resultsFirst:true};
    const target=guide?{route:'species',speciesId,linkedDetail:true,returnToEntry:true}:records;
    const name=recordedSpeciesName(row);
    return `<article class="mi-discovery-card">${action(`discovery-${i}`,speciesThumb(speciesId,true)+
      `<span class="mi-discovery-caption"><strong>${safe(name)}</strong>
        <small class="mi-discovery-kind">${appIcon('star')}${th(first?'Voor het eerst':'Voor het eerst dit jaar')}</small>
        <small class="mi-discovery-date">${appIcon('calendar')}${safe(fmtDay(row.date,'short'))}</small>
        <span class="mi-discovery-destination">${appIcon(guide?'book':'observations')}<span>${th(guide?'Soortkaart':'Mijn waarnemingen')}</span></span></span>`,target,'mi-discovery-link')}
      ${guide?action(`discovery-records-${i}`,appIcon('observations')+`<span>${th('Mijn waarnemingen')}</span>`,records,'mi-mini-action',`${t('Mijn waarnemingen')}: ${name}`):''}</article>`;
  }).join('');
  return `<section class="phase3-panel mi-discoveries"><div class="phase3-panel-head">${heading('compass','Recente ontdekkingen')}${all}</div>
    ${cards?`<p class="phase3-panel-sub">${th('Eerste meetellende waarnemingen van dit jaar')}</p>
      <div class="mi-discovery-grid">${cards}</div>`:emptyNote('compass','Nog geen nieuwe ontdekkingen.')}</section>`;
}

function setPhotoSource(node,label) {
  const source=node.querySelector('.mi-photo-source');
  node.dataset.source=t(label);
  source.textContent=t(label);
  source.hidden=label==='Geen foto'||!node.hasAttribute('data-show-source')&&label!=='AI-illustratie';
  const button=source.id&&node.closest('button');
  if(button) {
    if(source.hidden) button.removeAttribute('aria-describedby');
    else button.setAttribute('aria-describedby',source.id);
  }
}

function showPhotoSource(node,label,content) {
  const source=node.querySelector('.mi-photo-source');
  node.innerHTML=content;
  node.append(source);
  setPhotoSource(node,label);
}

function bindGuidePhotoFallback(frame) {
  const image=frame.querySelector('img');
  if(!image) return;
  const photos=insightsGuidePhotos(frame.dataset.miPhoto);
  setPhotoSource(frame,guideSource(photos[0]));
  const candidates=photos.flatMap(photo=>
    [photo.thumb,photo.thumbnail,photo.preview,photo.image].filter(Boolean).map(path=>({path:assetUrl(path),label:guideSource(photo)})));
  const attempted=new Set();
  const onError=()=>{
    if(image.parentElement!==frame) return;
    attempted.add(image.getAttribute('src'));
    const next=candidates.find(({path})=>!attempted.has(path));
    if(!next) {
      showPhotoSource(frame,'Geen foto',missingPhoto());
      return;
    }
    setPhotoSource(frame,next.label);
    image.src=next.path;
  };
  image.addEventListener('error',onError);
  if(image.hasAttribute('src')&&image.complete&&!image.naturalWidth) onError();
}

function sharpenDiscoveryPhoto(node, guidePhotos) {
  const image=node.querySelector('img');
  const source=node.dataset.source;
  const guide=guidePhotos.find(photo=>t(guideSource(photo))===source);
  if(!image||!guide) return;
  const preview=new Image();
  preview.src=assetUrl(guide.preview||guide.image);
  if(preview.src===image.src) return;
  // Keep the already available miniature until the same-source preview decodes.
  preview.decode().then(()=>{
    if(image.isConnected && node.dataset.source===source) image.src=preview.src;
  }).catch(()=>{});
}

async function loadInsightsPhoto(id, nodes, items, urls) {
  if(!nodes.some(node=>node.isConnected)) return;
  const preferredCover=await getPreferredGuideCover(id);
  const resize=photo=>makeEnvThumbnail(photo.blob,240).catch(()=>null);
  let thumbnail=preferredCover?await resize(preferredCover):null;
  if(!thumbnail) {
    const rows=items.filter(row=>row.speciesId===id && Array.isArray(row.photoIds));
    for(const row of rows) {
      const preferred=row.photoIds.includes(row.coverPhotoId)?row.coverPhotoId:null;
      const photoIds=[...new Set([preferred,...row.photoIds])].filter(key=>typeof key==='string');
      for(const key of photoIds) {
        const candidate=await getPhoto(key).catch(()=>null);
        if(candidate?.blob?.type?.startsWith('image/') && (!candidate.speciesId||candidate.speciesId===id) &&
          (candidate.sightingId===row.id || !candidate.sightingId&&candidate.speciesId===id)) {
          thumbnail=await resize(candidate);
          if(thumbnail) break;
        }
      }
      if(thumbnail) break;
    }
  }
  const visibleNodes=nodes.filter(node=>node.isConnected);
  if(!visibleNodes.length) return;
  if(!thumbnail) {
    const guidePhotos=insightsGuidePhotos(id);
    visibleNodes.filter(node=>node.hasAttribute('data-show-source'))
      .forEach(node=>sharpenDiscoveryPhoto(node,guidePhotos));
    return;
  }
  const url=getPhotoUrl({blob:thumbnail});
  urls.add(url);
  for(const node of visibleNodes) {
    showPhotoSource(node,'Eigen foto',`<img src="${safe(url)}" alt="" loading="lazy" decoding="async">`);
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
  if(stats.first) cards.push({icon:'first',title:'Eerste waarneming',description:'Dit kalenderjaar',text:fmtDay(stats.first.date,'short'),
    target:stats.first.id?{route:'sightings',sightingId:stats.first.id,linkedDetail:true}:{date:stats.first.date}});
  if(stats.topMonth) cards.push({icon:'year',title:'Actiefste maand',description:'Maand met de meeste waarnemingen',
    text:monthLabel(stats.topMonth.month)+' '+stats.year+' ('+numberLabel(stats.topMonth.count)+')',target:{month:stats.topMonth.month}});
  if(stats.mostActiveDay) cards.push({icon:'calendar',title:'Actiefste dag',description:'Dag met de meeste waarnemingen',
    text:fmtDay(stats.mostActiveDay.date,'short')+' ('+numberLabel(stats.mostActiveDay.count)+')',target:{date:stats.mostActiveDay.date}});
  if(!cards.length) return emptyNote('star','Nog geen mijlpalen in dit jaar.');
  return '<div class="phase3-achievement-grid">'+cards.map(c=>action(`moment-${c.icon}`,
    `<span class="mi-moment-icon" aria-hidden="true">${appIcon(c.icon)}</span>
      <span class="mi-moment-copy"><strong>${th(c.title)}</strong><span>${th(c.description)}</span></span>
      <small>${safe(c.text)}</small>${arrow}`,
    c.target,'phase3-achievement phase3-link-arrow')).join('')+'</div>';
}

function journalFooter(action) {
  const image=assetUrl('assets/species/sp102.webp');
  return `<div class="mi-journal-finale">${action('journal-footer',
    `<img class="mi-journal-photo" src="${safe(image)}" alt="" decoding="async" loading="lazy">
      ${appIcon('book')}<strong>${th('Open mijn Birding Journal')}</strong>${arrow}`,{},'mi-journal-footer')}
    <a class="mi-journal-credit" href="https://commons.wikimedia.org/wiki/File:Tringa_totanus_-_Common_Redshank,_Mersin_2016-12-11_02-4.jpg"
      rel="noopener noreferrer" target="_blank">Zeynel Cebeci · CC BY-SA 4.0</a></div>`;
}

export function renderInsights(el, { year: initialYear, chartMode, chartDiagram, segmentMonth, detailsOpen: initialDetailsOpen, onSearchSelect, rememberTarget, onAddObservation } = {}) {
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
      <div class="mi-hero-controls"><select id="insightsYear" aria-label="${th('Selecteer statistiekjaar')}" disabled></select>
        <button type="button" id="insightsToJournal" data-insights-action="journal-header" class="mi-hero-journal">${appIcon('book')}${journalLabel}</button></div>
      </div>
    <a class="mi-hero-credit" href="https://commons.wikimedia.org/wiki/File:Eurasian_Blue_Tit_2025_04_07.jpg" rel="noopener noreferrer" target="_blank"><span>Alexis Lours · CC BY 4.0</span></a>
    </header><div class="signature-content phase3-insights-content">
      <p class="mi-offline" role="status" hidden>${appIcon('phone')}${th('Offline · lokale gegevens')}</p>
      <div id="insightsBody"><div class="mi-state" role="status">${th('Inzichten worden berekend…')}</div></div></div>`;
  const select=el.querySelector('#insightsYear'),body=el.querySelector('#insightsBody');
  const offlineStatus=el.querySelector('.mi-offline');
  const updateOnlineStatus=()=>{ offlineStatus.hidden=navigator.onLine; };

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
    const hasChartData=speciesMode?stats.speciesCount>0:stats.total>0;
    const emptyYearLabel=speciesMode&&stats.total?'Geen meetellende soorten in {year}':'Geen waarnemingen in {year}';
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
      ['bird','bird',stats.speciesCount,'Soorten op jaarlijst',{route:'species',listYear:year}],
      ['observations','binoculars',stats.total,'Waarnemingen',{}],
      ['pin','pin',stats.locationsCount,'Locaties',{filter:'location'}],
      ['media','camera',stats.fieldwork.mediaCount,'Met beeld of geluid',{filter:'media'}],
    ];
    body.innerHTML=`<div class="phase3-kpi-grid">${kpis.map(([key,icon,count,label,target])=>action(`overview-${key}`,
      `<span class="mi-kpi-icon">${appIcon(icon)}</span>
      <strong>${safe(numberLabel(count))}</strong><small>${th(label)}</small>${arrow}`,target,`phase3-kpi phase3-metric--${key} phase3-kpi-link`,`${t(label)}: ${numberLabel(count)}`)).join('')}</div>`+
      (!items.length?`<section class="phase3-insights-empty"><span class="mi-kpi-icon">${appIcon('binoculars')}</span>
        <div><h2>${th('Jouw ontdekkingen beginnen hier')}</h2><p>${th('Voeg je eerste vogelwaarneming toe.')}</p>
        <button type="button" class="mi-add-observation">${th('Waarneming toevoegen')}${arrow}</button></div></section>`:'')+
      (!stats.total&&stats.datedCount?`<p class="mi-year-note">${th('Kies een ander jaar om eerdere waarnemingen te zien.')}</p>`:'')+
      (stats.uncountedSpeciesCount?`<p class="phase3-count-note" id="insightsUncounted">${th(stats.uncountedSpeciesCount===1
        ?'1 soort is alleen geregistreerd als suggestie zonder eigen controle, ‘controle onbekend’ of ‘mogelijk’ en telt niet mee. Geregistreerde soorten in {year}: {total}.'
        :'{count} soorten zijn alleen geregistreerd als suggestie zonder eigen controle, ‘controle onbekend’ of ‘mogelijk’ en tellen niet mee. Geregistreerde soorten in {year}: {total}.',
        { count:stats.uncountedSpeciesCount,year,total:stats.registeredSpeciesCount })}</p>`:'')+
      `<section class="phase3-panel phase3-month-panel">
        <div class="phase3-panel-head">${heading('freq','Jaaroverzicht')}</div>
        <div class="mi-chart-controls"><div class="phase3-segments" role="group" aria-label="${th('Kies gegevens voor de grafiek')}">
          <button type="button" data-chart-mode="observations" aria-pressed="${mode==='observations'}">${th('Waarnemingen')}</button>
          <button type="button" data-chart-mode="species" aria-pressed="${mode==='species'}">${th('Soorten')}</button></div>
        <div class="mi-chart-types" role="group" aria-label="${th('Kies grafiektype')}">
          <button type="button" data-chart-diagram="bar" aria-pressed="${diagram==='bar'}">${appIcon('freq')}${th('Staaf')}</button>
          <button type="button" data-chart-diagram="line" aria-pressed="${diagram==='line'}">${appIcon('chartLine')}${th('Lijn')}</button></div></div>
        ${hasChartData?`<p class="phase3-panel-sub">${th(speciesMode?'Cumulatief aantal soorten op je jaarlijst':'Waarnemingen per maand, uitgesplitst naar waarnemingswijze')}</p>
          <div class="phase3-chart-wrap">${chartSvg(stats,speciesMode,diagram,methods,visibleCount,destinationsByMonth,monthSpecies)}</div>`
          :emptyNote('freq',emptyYearLabel,{year})}
        ${speciesMode?'':methodTotals(stats,methods,action)+segmentPicker(stats,methods,pickerMonth)}
        ${chartDetails(stats,speciesMode,methods,visibleCount,detailsOpen,action)}</section>
      <section class="phase3-panel mi-top-species"><div class="phase3-panel-head">${heading('list','Mijn meest waargenomen vogels')}</div>
        ${stats.topSpecies.length?`<p class="phase3-panel-sub">${th('Meetellende waarnemingen')}</p>`:''}
        ${topSpeciesMarkup(stats,action)}</section>
      ${discoveryMarkup(stats,items,action)}${fieldworkMarkup(stats,action)}
      <section class="phase3-panel mi-habitat-panel"><div class="phase3-panel-head">${heading('leaf','Mijn leefgebieden')}</div>
        ${stats.habitatTotal?`<p class="phase3-panel-sub">${th('Met ingevuld leefgebied')}</p>`:''}
        ${habitatChart(stats,action)}</section>
      <section class="phase3-panel"><div class="phase3-panel-head">${heading('star','Bijzondere momenten')}</div>${milestones(stats,action)}</section>
      ${journalFooter(action)}`+
      (stats.unknownDateCount?'<p class="phase3-data-note">'+stats.unknownDateCount+
        (stats.unknownDateCount===1?' waarneming zonder geldige datum ontbreekt':' waarnemingen zonder geldige datum ontbreken')+
        (' '+th('in de jaarcijfers.')+'</p>'):'');
    body.querySelectorAll('[data-mi-photo]').forEach(bindGuidePhotoFallback);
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
    if(e.target.closest('.mi-add-observation')) {
      onAddObservation?.();
      return;
    }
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
      select.disabled=false;
      draw();
      updateOnlineStatus();
      window.addEventListener('online',updateOnlineStatus);
      window.addEventListener('offline',updateOnlineStatus);
    } catch(_){
      if(!destroyed) body.innerHTML=`<div class="mi-state" role="alert">${appIcon('info')}${th('Inzichten zijn niet beschikbaar. Je waarnemingen zijn niet gewijzigd.')}</div>`;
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
    window.removeEventListener('online',updateOnlineStatus);
    window.removeEventListener('offline',updateOnlineStatus);
  }};
}
