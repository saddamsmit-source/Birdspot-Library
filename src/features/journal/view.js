import { localeId, recordedSpeciesName, t, th } from '../../services/locale.js';
/**
 * Aviandra Signature — Personal Birding Journal Phase 3
 * The user's existing sightings are the one source of truth.
 * All photo links are to IndexedDB media, never stock/AI imagery.
 */
import { appIcon, observationIcon } from '../../utils/icons.js';
import { getSightings } from '../../data/sightings.js';
import { getPhoto } from '../../data/db.js';
import { openDetailSheet } from '../sightings/detailSheet.js';
import { getPhotoUrl,revokePhotoUrl } from '../../utils/photoUrl.js';
import { escHtml } from '../../utils/html.js';
import { validDay, availableYears, summarizeFieldwork, FIELD_FILTERS, habitatLabel, hasLinkedFile } from '../insights/analytics.js';
import { OBSERVATION_BREAKDOWN, observationMethodKey, speciesTally } from '../sightings/evidence.js';

const safe=x=>escHtml(String(x??''));
const fmtDay=value=>{
  const day=validDay(value);
  return day?new Date(day+'T12:00:00').toLocaleDateString(localeId(),{
    day:'numeric',month:'long',year:'numeric',
  }):t('Datum niet ingevuld');
};
const fmtShort=value=>{
  const d=validDay(value);
  return d?new Date(d+'T12:00:00').toLocaleDateString(localeId(),{
    day:'numeric',month:'short',year:'numeric',
  }):t('Onbekend');
};

export function renderJournal(el, {
  year: initialYear, month, date, method, habitat, speciesId, filter, group, search: initialSearch = '', order: initialOrder, journalSightingId, resultsFirst = false, onSearchSelect, rememberTarget,
} = {}) {
  let destroyed=false;
  let items=[],year=Number.isInteger(initialYear)?String(initialYear):'all',search=initialSearch,order=initialOrder==='oldest'?'oldest':'newest',visible=18,generation=0;
  let selectedMonth=Number.isInteger(month)&&month>=1&&month<=12?month:null, selectedDay=validDay(date);
  let selectedMethod=Object.hasOwn(OBSERVATION_BREAKDOWN,method)?method:null;
  let selectedHabitat=typeof habitat==='string'&&habitat?habitat:null;
  let selectedSpecies=typeof speciesId==='string'&&speciesId?speciesId:null;
  let selectedFilter=Object.hasOwn(FIELD_FILTERS,filter)?filter:null;
  let groupBy=group==='month'?'month':'day';
  const urls=new Set();
  const BATCH=18;

  el.classList.add('signature-screen','signature-journal','phase3-journal-screen');
  el.classList.toggle('phase3-journal-results-first', resultsFirst);
  const overview='<div class="phase3-journal-intro">' +
    ("<h2>" + th("Mijn verhaal in de natuur") + "</h2>") +
    ("<p>" + th("Je waarnemingen, notities en foto’s op één plek.") + "</p></div>") +
    ("<div class=\"signature-milestones phase3-journal-milestones\" id=\"journalMilestones\" aria-label=\"" + th("Mijn mijlpalen") + "\"></div>") +
    '<section class="phase3-journal-methods" id="journalMethods" aria-labelledby="journalMethodsTitle" hidden>'+
      ("<h3 id=\"journalMethodsTitle\">" + th("Waarnemingswijze") + "</h3>")+
      ("<p class=\"phase3-panel-sub\" id=\"journalMethodsHint\">" + th("Tik op een wijze om alleen die waarnemingen te tonen.") + "</p>")+
      '<ul class="phase3-method-list" aria-describedby="journalMethodsHint"></ul></section>'+
    '<div class="phase3-journal-feature" id="journalFeature" hidden></div>';
  const results='<section class="phase3-journal-search-panel" aria-labelledby="journalResultsTitle">' +
    ("<div class=\"signature-section-head\"><h2 id=\"journalResultsTitle\" tabindex=\"-1\">" + th("Mijn waarnemingen") + "</h2>")+
      '<span id="journalResultsCount" class="signature-count" role="status"></span></div>' +
    '<div class="phase3-journal-selection" id="journalSelection" hidden>'+
      '<div><span id="journalSelectionKind" class="phase3-journal-selection-kind"></span>'+
        '<p id="journalSelectionLabel"></p></div>'+
      '<div class="phase3-journal-selection-actions">'+
        '<button type="button" id="journalClearMethod" class="phase3-filter-chip" hidden></button>'+
        ("<button type=\"button\" id=\"journalClearSelection\">" + th("Wis extra filters") + "</button></div></div>")+
    '<div class="phase3-journal-filters">' +
      ("<label>" + th("Zoeken") + ("<input id=\"journalSearch\" type=\"search\" placeholder=\"" + th("Vogel, locatie of notitie…") + "\" autocomplete=\"off\"></label>")) +
      ("<label>" + th("Jaar") + ("<select id=\"journalYear\" aria-label=\"" + th("Filter dagboek op jaar") + "\"><option value=\"all\">" + th("Alle jaren") + "</option></select></label>")) +
      ("<label>" + th("Groeperen") + "<select id=\"journalGrouping\"><option value=\"day\">" + th("Per dag") + "</option><option value=\"month\">" + th("Per maand") + "</option></select></label>")+
      ("<label>" + th("Volgorde") + "<select id=\"journalSort\" aria-label=\"" + th("Sorteer dagboek") + "\">") +
        ("<option value=\"newest\">" + th("Nieuwste eerst") + "</option><option value=\"oldest\">" + th("Oudste eerst") + "</option></select></label>") +
    '</div></section>' +
    '<div id="journalTimeline" class="signature-timeline phase3-journal-timeline" aria-live="polite">' +
      ("<div class=\"signature-empty\">" + th("Jouw dagboek wordt geladen…") + "</div></div>") +
    ("<button type=\"button\" class=\"signature-more\" id=\"journalMore\" hidden>" + th("Meer waarnemingen bekijken") + "</button>");
  el.innerHTML='<header class="signature-page-hero signature-page-hero--journal phase3-journal-hero">' +
    (resultsFirst ? '' : '<span class="signature-kicker">AVIANDRA / THE FIELD JOURNAL</span>') +
    ("<h1>" + th("Mijn Birding Journal") + "</h1>") +
    (resultsFirst ? '' :
      ("<p>" + th("Elke vogelwaarneming vertelt een stukje van jouw verhaal.") + "</p>") +
      '<div class="signature-orbit" aria-hidden="true"></div>') +
    ("<button type=\"button\" class=\"phase3-hero-link\" id=\"journalToInsights\">" + th("Ontdek mijn Inzichten ↗") + "</button></header>") +
    '<div class="signature-content phase3-journal-content">' +
      (resultsFirst ? results+overview : overview+results) +
    '</div>';

  const timeline=el.querySelector('#journalTimeline');
  const milestones=el.querySelector('#journalMilestones');
  const methodPanel=el.querySelector('#journalMethods');
  const feature=el.querySelector('#journalFeature');
  const count=el.querySelector('#journalResultsCount');
  const yearSelect=el.querySelector('#journalYear');
  const groupSelect=el.querySelector('#journalGrouping');
  const more=el.querySelector('#journalMore');
  const selection=el.querySelector('#journalSelection');
  groupSelect.value=groupBy;
  el.querySelector('#journalSearch').value=search;
  el.querySelector('#journalSort').value=order;

  function clearDate() {
    selectedMonth=null;
    selectedDay=null;
  }

  function rememberSelection() {
    rememberTarget?.({year:year==='all'?null:Number(year),month:selectedMonth,date:selectedDay,
      method:selectedMethod,habitat:selectedHabitat,speciesId:selectedSpecies,filter:selectedFilter,group:groupBy,search,order});
  }

  function releaseUrls() {
    urls.forEach(revokePhotoUrl);
    urls.clear();
  }

  // Compacte iconen voor gekoppelde eigen foto's en geluidsopnamen (bestaande velden photoIds en audioIds).
  function mediaIcons(s) {
    const icons=[];
    if(hasLinkedFile(s.photoIds)) icons.push('<span class="phase3-media-icon" data-own-media="photo">'+appIcon('camera')+("<span class=\"sr-only\">" + th("Met eigen foto") + "</span></span>"));
    if(hasLinkedFile(s.audioIds)||s.birdId?.recordingId) icons.push('<span class="phase3-media-icon" data-own-media="audio">'+appIcon('mic')+("<span class=\"sr-only\">" + th("Met eigen geluidsopname") + "</span></span>"));
    return icons.length?'<span class="phase3-media-icons">'+icons.join('')+'</span>':'';
  }

  function getFiltered({ignoreMethod=false}={}) {
    const method=ignoreMethod?null:selectedMethod;
    let result=items.filter(s=>{
      const day=validDay(s.date);
      return (year==='all'||day?.slice(0,4)===year)&&
        (!selectedMonth||Number(day?.slice(5,7))===selectedMonth)&&(!selectedDay||day===selectedDay)&&
        (!method||observationMethodKey(s)===method)&&(!selectedHabitat||habitatLabel(s)===selectedHabitat)&&
        (!selectedSpecies||s.speciesId===selectedSpecies)&&(!selectedFilter||FIELD_FILTERS[selectedFilter].matches(s));
    });
    const query=search.trim().toLocaleLowerCase('nl');
    if(query) result=result.filter(s=>
      [s.speciesName,recordedSpeciesName(s),s.locationName,s.notes,s.habitat].map(v=>String(v||''))
        .join(' ').toLocaleLowerCase('nl').includes(query));
    return [...result].sort((a,b)=>{
      const cmp=(validDay(a.date)||'').localeCompare(validDay(b.date)||'');
      if(cmp) return order==='newest'?-cmp:cmp;
      return String(a.time||'').localeCompare(String(b.time||''))*(order==='newest'?-1:1);
    });
  }

  function updateMilestones(filtered) {
    // UX-03R: 'Soorten op je lijst' volgt de centrale telregel; waarnemingen blijven ruw
    const species=speciesTally(filtered).counting;
    const places=new Set(filtered.map(s=>
      typeof s.locationName==='string'?s.locationName.trim().toLocaleLowerCase('nl'):'').filter(Boolean));
    const { mediaCount }=summarizeFieldwork(filtered);
    // Elke tegel opent een bestaande route: soortenlijst, resultaten, Kaart of het gefilterde Dagboek.
    milestones.innerHTML=[
      [species.size,'Soorten op je lijst','bird','species'],
      [filtered.length,'Waarnemingen','observations','results'],
      [places.size,'Locaties','pin','map'],
      [mediaCount,'Met beeld of geluid','media','media'],
    ].map(([number,label,icon,tile])=>
      '<button type="button" class="signature-milestone phase3-journal-milestone phase3-journal-tile phase3-metric--'+icon+'" '+
        'data-journal-tile="'+tile+'"'+(tile==='media'?' aria-pressed="'+(selectedFilter==='media')+'"':'')+'>'+
        '<span aria-hidden="true">'+appIcon(icon)+'</span>'+
        '<strong>'+number+'</strong><small>'+th(label)+'</small></button>').join('');
    // Tellingen per wijze over de selectie zonder het wijzefilter, zodat je kunt wisselen.
    const base=getFiltered({ignoreMethod:true});
    const { methods }=summarizeFieldwork(base);
    methodPanel.hidden=!base.length;
    methodPanel.querySelector('ul').innerHTML=Object.entries(OBSERVATION_BREAKDOWN)
      .filter(([key])=>key!=='unrecorded'||methods.unrecorded)
      .map(([key,label])=>`<li><button type="button" class="phase3-method phase3-method--${key} phase3-method-link phase3-journal-method"
        data-journal-method="${key}" aria-pressed="${selectedMethod===key}">
        <span aria-hidden="true">${observationIcon(key)}</span><span>${th(label)}</span>
        <strong>${methods[key]}</strong></button></li>`).join('');
  }

  function updateFeature(filtered) {
    const latest=order==='oldest'
      ? filtered.findLast(s=>validDay(s.date))
      : filtered.find(s=>validDay(s.date));
    feature.hidden=!latest;
    if(!latest){feature.innerHTML='';return;}
    feature.innerHTML=("<span class=\"signature-eyebrow\">" + th("Meest recente waarneming") + "</span>") +
      '<div class="phase3-journal-feature-body"><div><h3>'+safe(recordedSpeciesName(latest) || t('Onbekende soort'))+'</h3>' +
      '<p>'+safe(fmtShort(latest.date))+
        (latest.locationName?' · '+safe(latest.locationName):'')+'</p>'+
      (latest.notes?'<blockquote>'+safe(String(latest.notes).slice(0,220))+'</blockquote>':'')+
      '</div><span class="phase3-journal-feature-mark" aria-hidden="true">✦</span></div>'+
      '<button type="button" data-journal-id="'+safe(latest.id)+("\">" + th("Bekijk deze waarneming ↗") + "</button>");
  }

  async function loadThumbnails(batch,token) {
    // Only the visible batch; photos remain stored in the original IDB store.
    const previews=batch.filter(s=>Array.isArray(s.photoIds)&&s.photoIds.length);
    for (const item of previews) {
      if(destroyed||token!==generation) return;
      const target=[...timeline.querySelectorAll('[data-journal-photo]')]
        .find(x=>x.dataset.journalPhoto===item.id);
      if(!target || !target.isConnected) continue;
      try {
        let photo=null;
        for (const id of item.photoIds) {
          const candidate=await getPhoto(id);
          if(candidate?.blob instanceof Blob && (candidate.blob.type||candidate.type||'').startsWith('image/')){
            photo=candidate;break;
          }
        }
        if(destroyed||token!==generation||!target.isConnected) return;
        if(!photo)continue;
        const url=getPhotoUrl(photo);
        if(!url)continue;
        urls.add(url);
        const img=document.createElement('img');
        img.alt=t('Eigen foto bij {name}', { name:recordedSpeciesName(item) || t('vogelwaarneming') });
        img.loading='lazy';
        const release=()=>{revokePhotoUrl(url);urls.delete(url);};
        img.addEventListener('load',release,{once:true});
        img.addEventListener('error',release,{once:true});
        img.src=url;
        target.replaceChildren(img);
      } catch(_) {/* optional thumbnail cannot block the journal */ }
    }
  }

  function draw() {
    if(destroyed)return;
    generation++;
    releaseUrls();
    const filtered=getFiltered();
    const monthLabel=selectedMonth&&new Intl.DateTimeFormat(localeId(),{month:'long'}).format(new Date(2026,selectedMonth-1,1));
    const query=search.trim();
    const labels=[selectedDay&&fmtDay(selectedDay),monthLabel,t(OBSERVATION_BREAKDOWN[selectedMethod]),selectedHabitat,
      selectedSpecies&&recordedSpeciesName(items.find(s=>s.speciesId===selectedSpecies)),
      t(FIELD_FILTERS[selectedFilter]?.label),query&&t('Zoekterm ‘{query}’', { query })].filter(Boolean);
    selection.hidden=!labels.length && !(resultsFirst && year!=='all');
    selection.querySelector('#journalSelectionKind').textContent=labels.length?t("Actieve filters"):t("Geselecteerd jaar");
    selection.querySelector('#journalSelectionLabel').textContent=
      [...(year==='all'?[]:[year]),...labels].join(' · ');
    selection.querySelector('#journalClearSelection').hidden=!labels.length;
    const methodChip=selection.querySelector('#journalClearMethod');
    methodChip.hidden=!selectedMethod;
    if(selectedMethod){
      methodChip.innerHTML=`<span class="phase3-method--${selectedMethod}" aria-hidden="true">${observationIcon(selectedMethod)}</span>`+
        `<span>${th(OBSERVATION_BREAKDOWN[selectedMethod])}</span><span aria-hidden="true">×</span>`;
      methodChip.setAttribute('aria-label',t('Filter {method} wissen', { method:t(OBSERVATION_BREAKDOWN[selectedMethod]) }));
    }
    count.textContent=filtered.length+(filtered.length===1?t(" resultaat"):t(" resultaten"));
    updateMilestones(filtered);
    updateFeature(filtered);
    const shown=filtered.slice(0,visible);
    more.hidden=filtered.length<=shown.length;
    if(!shown.length){
      timeline.innerHTML='<div class="signature-empty"><span aria-hidden="true">✦</span>'+
        ("<h3>" + th("Geen waarnemingen gevonden") + "</h3>")+
        '<p>'+th(items.length?'Pas je filters aan om je eerdere vogelmomenten terug te vinden.':
          'Leg je eerste vogelwaarneming vast. Zo begint jouw persoonlijke veldboek.')+'</p></div>';
      return;
    }
    const byDay=new Map();
    for(const sighting of shown) {
      const day=validDay(sighting.date);
      const key=(groupBy==='month'?day?.slice(0,7):day)||'onbekend';
      if(!byDay.has(key))byDay.set(key,[]);
      byDay.get(key).push(sighting);
    }
    timeline.innerHTML=[...byDay].map(([date,rows])=>
      '<section class="signature-journal-day phase3-journal-day"><h3 class="signature-journal-date">'+safe(
        groupBy==='month'&&date!=='onbekend'
          ? new Date(date+'-01T12:00:00').toLocaleDateString(localeId(),{month:'long',year:'numeric'})
          : fmtDay(date))+'</h3>'+
        rows.map(s=>{
          const method=observationMethodKey(s);
          return '<button type="button" class="signature-journal-entry phase3-journal-entry" data-journal-id="'+safe(s.id)+'">'+
            '<span class="phase3-journal-photo" data-journal-photo="'+safe(s.id)+'" aria-hidden="true">✦</span>'+
            '<span class="signature-journal-copy"><strong>'+safe(recordedSpeciesName(s)||t('Onbekende soort'))+'</strong>'+
              '<small>'+safe(s.locationName||t('Locatie niet vastgelegd'))+
                (Number(s.count)>1?' · '+th('{count} vogels', { count:Number(s.count) }):'')+'</small>'+
              `<span class="phase3-entry-meta"><span class="phase3-method-badge phase3-method--${method}">
                ${observationIcon(method)}${th(OBSERVATION_BREAKDOWN[method])}</span>${mediaIcons(s)}</span>`+
              (s.notes?'<em>'+safe(String(s.notes).slice(0,140))+'</em>':'')+
            '</span><span class="signature-journal-arrow" aria-hidden="true">↗</span>'+
          '</button>';
        }).join('')+'</section>').join('');
    loadThumbnails(shown,generation);
  }

  const onInput=e=>{
    if(e.target.id==='journalSearch'){search=e.target.value;rememberSelection();visible=BATCH;draw();}
  };
  const onChange=e=>{
    if(e.target.id==='journalYear'){year=e.target.value;clearDate();rememberSelection();visible=BATCH;draw();}
    else if(e.target.id==='journalGrouping'){groupBy=e.target.value;rememberSelection();visible=BATCH;draw();}
    else if(e.target.id==='journalSort'){order=e.target.value;rememberSelection();visible=BATCH;draw();}
  };
  const onClick=e=>{
    if(e.target.closest('#journalToInsights')){
      onSearchSelect?.({route:'insights',year:year==='all'?null:Number(year)});return;
    }
    if(e.target.closest('#journalClearSelection')){
      clearDate();
      selectedMethod=selectedHabitat=selectedSpecies=selectedFilter=null;
      search='';
      el.querySelector('#journalSearch').value='';
      rememberSelection();visible=BATCH;draw();
      el.querySelector('#journalResultsTitle').focus({preventScroll:true});
      return;
    }
    const methodButton=e.target.closest('[data-journal-method]');
    if(methodButton){
      const key=methodButton.dataset.journalMethod;
      selectedMethod=selectedMethod===key?null:key;
      rememberSelection();visible=BATCH;draw();
      el.querySelector(`[data-journal-method="${key}"]`)?.focus({preventScroll:true});
      return;
    }
    if(e.target.closest('#journalClearMethod')){
      selectedMethod=null;
      rememberSelection();visible=BATCH;draw();
      el.querySelector('#journalResultsTitle').focus({preventScroll:true});
      return;
    }
    const tile=e.target.closest('[data-journal-tile]')?.dataset.journalTile;
    if(tile){
      const scopeYear=year==='all'?null:Number(year);
      if(tile==='species') onSearchSelect?.(scopeYear?{route:'species',listYear:scopeYear}:{route:'species',listAll:true});
      else if(tile==='map') onSearchSelect?.({route:'map',...(scopeYear?{calendarYear:scopeYear}:{})});
      else {
        if(tile==='media'){selectedFilter=selectedFilter==='media'?null:'media';rememberSelection();visible=BATCH;draw();}
        const title=el.querySelector('#journalResultsTitle');
        title.scrollIntoView({block:'start'});
        title.focus({preventScroll:true});
      }
      return;
    }
    if(e.target.closest('#journalMore')){visible+=BATCH;draw();return;}
    const target=e.target.closest('[data-journal-id]');
    if(!target)return;
    const record=items.find(s=>s.id===target.dataset.journalId);
    if(record) openSighting(record);
  };

  function openSighting(record) {
    return openDetailSheet(record,{
      isActive:()=>!destroyed,
      onClose:()=>rememberTarget?.({journalSightingId:null}),
      onNavigate:target=>{
        rememberTarget?.({journalSightingId:record.id});
        onSearchSelect?.(target);
      },
      onUpdated:()=>import('../../app.js').then(({navigate})=>navigate('journal',{force:true})),
      onDeleted:()=>import('../../app.js').then(({navigate})=>navigate('journal',{force:true})),
    });
  }
  el.addEventListener('input',onInput);
  el.addEventListener('change',onChange);
  el.addEventListener('click',onClick);

  const ready=(async()=>{
    try{
      const data=await getSightings();
      if(destroyed)return;
      items=Array.isArray(data)?data:[];
      const years=availableYears(items);
      if(year!=='all'&&!years.includes(Number(year))) years.unshift(Number(year));
      for(const y of years) {
        const opt=document.createElement('option');
        opt.value=String(y);opt.textContent=String(y);
        yearSelect.appendChild(opt);
      }
      yearSelect.value=year;
      draw();
      const selected=journalSightingId && items.find(item=>item?.id===journalSightingId);
      if(selected) await openSighting(selected);
    }catch(_){
      if(!destroyed)timeline.innerHTML=("<div class=\"signature-empty\">" + th("Dagboek niet beschikbaar. Je waarnemingen zijn niet gewijzigd.") + "</div>");
    }
  })();

  return {ready,cleanup:()=>{
    destroyed=true;generation++;
    el.removeEventListener('input',onInput);
    el.removeEventListener('change',onChange);
    el.removeEventListener('click',onClick);
    releaseUrls();
  }};
}
