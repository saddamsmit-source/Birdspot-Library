import { localeId, recordedSpeciesName, th, t } from '../../services/locale.js';
/**
 * Kaart — Stap 6
 *
 * - Leaflet.js + MarkerCluster (CDN, online-only tot Stap 7)
 * - Elke waarneming = eigen pin (lat/lon aanwezig)
 * - Clustering bij uitzoomen
 * - Tik op pin → detail bottom sheet
 * - Waarnemingen zonder GPS worden genegeerd op de kaart
 * - Geen onnodige re-init bij terugkeren naar het scherm
 */

import { appIcon, observationIcon } from '../../utils/icons.js';
import { getSightings }    from '../../data/sightings.js';
import { SPECIES }         from '../../data/species.js';
import { SEASONS, SIGHTING_PERIODS } from '../../data/seasons.js';
import { openAddSheet } from '../sightings/addSheet.js';
import { openPinPicker } from '../sightings/pinPicker.js';
import { methodLabel, verificationStatus, validPin } from '../sightings/evidence.js';
import { placeStatus, MAP_STATUS, MAP_ORDER, statusForSighting, filteredSightings, statusCounts, statusCountLabel, clusterGradient } from './visualization.js';
import { escHtml } from '../../utils/html.js';
import { openPhotoViewer } from '../../utils/photoViewer.js';
import { ensurePlaces, loadPlaces, placeStats, renamePlace, setPlaceFavorite } from '../../data/places.js';
import { savePhoto, getMediaByPlace, getPhoto } from '../../data/db.js';
import { birdIdRecordingInfo, isBirdIdRecording, labelBirdIdLocation } from '../../data/birdId.js';
import { MEDIA_CHOICES, openMediaPreview } from '../../utils/validateMedia.js';
import { addEnvPhotos, getEnvPhotos, updateEnvCaption, deleteEnvPhoto, ensureEnvThumb, ENV_CAPTION_MAX, savePlaceMedia } from '../../data/placeEnv.js';
import { showToast } from '../../app.js';
import { requestPosition } from '../../services/location.js';
import { SEASON_COLORS, SEASON_ORDER, seasonCounts, monthHistogram, bestMonths, monthLabel, isNotable, cloudRadiusPx, applyLegendFilters } from './insights.js';
import { centerPinMarkup, attachBaseLayers, pinAccuracyM, accuracyLabel, coordLabel, MAX_PIN_ACCURACY_M, LAYERS } from './centerPin.js';

function localMonthLabel(index) {
  return localeId() === 'nl-NL' ? monthLabel(index) :
    new Intl.DateTimeFormat(localeId(), { month:'short', timeZone:'UTC' }).format(new Date(Date.UTC(2026,index,1)));
}

// Leaflet + MarkerCluster worden lazy geladen via <script> tags die we
// eenmalig in de <head> injecteren zodra de kaart-view voor het eerst
// gerenderd wordt. Na laden pas initialiseren.

const LEAFLET_VERSION   = '1.9.4';
const CLUSTER_VERSION   = '1.5.3';

let _leafletReady = false;  // true zodra L + MarkerCluster beschikbaar zijn
let _mapInstance  = null;   // L.map referentie (hergebruikt bij terugkeren)
let _clusterLayer = null;   // MarkerCluster laag

// ── Entry point ────────────────────────────────────────────────
export function renderMap(el, target = {}) {
  const year=Number.isInteger(target.calendarYear)&&target.calendarYear>=1900&&target.calendarYear<=2100
    ? String(target.calendarYear) : '';
  el.innerHTML = `
    <div class="map-screen signature-map-loading" id="mapScreen">
      <div id="leafletMap"></div>

      <!-- K1: één smalle balk; de kaart krijgt de rest van het scherm -->
      <header class="map-topbar">
        <label class="map-search" for="mapSpeciesSearch">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
          <input type="search" id="mapSpeciesSearch" list="mapSpeciesSuggestions"
            placeholder="${th("Vogel of plek")}" aria-label="${th("Zoek vogel of plek")}" autocomplete="off" aria-describedby="mapFilterFeedback"
            aria-controls="mapSearchResults">
        </label>
        <datalist id="mapSpeciesSuggestions"></datalist>
        <button type="button" class="map-icon-btn" id="mapFilterBtn" aria-label="${th("Filters")}" aria-expanded="false" aria-controls="mapFilterPanel">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>
          <span class="map-filter-dot" id="mapFilterDot" hidden></span>
        </button>
        <button type="button" class="map-icon-btn map-icon-btn--labeled" id="explorerSightingsBtn" data-action-tone="sightings" aria-label="${th("Mijn waarnemingen als lijst")}">
          ${appIcon('observations')}
          <span class="map-icon-btn__label" aria-hidden="true">${th("Lijst")}</span>
        </button>
        <button type="button" class="map-icon-btn" id="mapFavoritesBtn" data-action-tone="favorites" aria-label="${th("Favoriete plekken")}"
          aria-haspopup="dialog" aria-controls="mapFavoritesDialog" title="${th("Favoriete plekken")}" disabled>
          ${appIcon('star')}
        </button>
      </header>
      <div class="map-meta">
          <span class="map-toolbar__count" id="mapCount">${th("laden…")}</span>
        <div class="map-legend" role="group" aria-label="${th("Legenda en filter: kleur per waarneming")}">
          <button type="button" data-legend="seen" aria-pressed="false"><i class="map-legend__dot map-legend__dot--seen"></i>${th("Gezien")}</button>
          <button type="button" data-legend="heard" aria-pressed="false"><i class="map-legend__dot map-legend__dot--heard"></i>${th("Gehoord")}</button>
          <button type="button" data-legend="both" aria-pressed="false"><i class="map-legend__dot map-legend__dot--both"></i>${th("Beide")}</button>
        </div>
        <div class="map-legend map-legend--seasons" role="group" aria-label="${th("Legenda en filter: seizoen (wolken)")}">
          ${SEASON_ORDER.map(k=>`<button type="button" data-season="${k}" aria-pressed="false"><i class="map-legend__cloud" style="background:${SEASON_COLORS[k]}"></i>${th(SEASONS[k].label)}</button>`).join('')}
        </div>
      </div>

      <section class="map-search-results" id="mapSearchResults" aria-label="${th("Plekken bij je zoekopdracht")}" hidden></section>

      <section class="bird-map-filters" id="mapFilterPanel" aria-label="${th("Filter vogelwaarnemingen")}" hidden>
        <div class="bird-map-filter-head">
          <label class="bird-map-dropdown-label" for="mapStatusSelect">${th("Gezien of gehoord")}</label>
          <button type="button" id="mapClearFilters" hidden>${th("Wis filters")}</button>
        </div>
        <div class="bird-map-dropdown-wrap">
          <span id="mapStatusIndicator" class="bird-map-dropdown-dot bird-map-dot--all" aria-hidden="true"></span>
          <select id="mapStatusSelect" class="bird-map-dropdown"
            aria-label="${th("Filter op gezien, gehoord of Merlin Sound ID")}"
            aria-describedby="mapFilterFeedback">
            <option value="all">${th("Alle waarnemingen (0)")}</option>
            ${MAP_ORDER.map(key=>`<option value="${key}">${th(MAP_STATUS[key].label)} (0)</option>`).join('')}
          </select>
          <span class="bird-map-dropdown-chevron" aria-hidden="true">⌄</span>
        </div>
        <div class="map-extra-filters">
          <div class="map-period">
            <label for="mapPeriodSelect">${th("Periode")}</label>
            <select id="mapPeriodSelect">${SIGHTING_PERIODS.map(([value, label]) =>
              `<option value="${value}">${th(label)}</option>`).join('')}
              ${year?`<option value="${year}">${year}</option>`:''}</select>
          </div>
          <fieldset class="map-season-filter">
            <legend>${th("Seizoen")}</legend>
            <div class="map-season-options">${SEASON_ORDER.map(key =>
              `<button type="button" data-season-filter="${key}" aria-pressed="false">${th(SEASONS[key].label)}</button>`).join('')}</div>
          </fieldset>
          <label class="map-switch"><input type="checkbox" id="mapCloudsToggle" checked> ${th("Seizoenswolken tonen")}</label>
          <label class="map-switch"><input type="checkbox" id="mapNotableToggle"> <span>${th("★ Alleen bijzondere waarnemingen")}</span></label>
        </div>
        <p class="bird-map-filter-feedback" id="mapFilterFeedback" role="status" aria-live="polite">${th("Alle waarnemingen met een pin")}</p>
      </section>

      <div class="map-side-controls">
        <button type="button" class="map-icon-btn map-layer-btn" id="mapLayerBtn" aria-label="${th("Wissel kaart en luchtfoto")}" aria-pressed="false">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/></svg>
          <span id="mapLayerLabel">${th("Luchtfoto")}</span>
        </button>
        <button type="button" class="map-icon-btn map-locate-btn" id="mapLocateBtn" aria-label="${th("Centreer op mijn locatie")}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>
        </button>
      </div>
      <p class="map-location-status" id="mapLocationStatus" role="status" hidden></p>

      <button class="map-add-pin-btn" id="mapAddPinBtn" type="button" aria-pressed="false">${th("+ Pin waarneming")}</button>

      <dialog class="map-favorites" id="mapFavoritesDialog" aria-labelledby="mapFavoritesTitle">
        <header class="map-favorites__header">
          <h2 id="mapFavoritesTitle">${th("Favoriete plekken")}</h2>
          <form method="dialog"><button type="submit" class="place-action" autofocus>${th("Sluiten")}</button></form>
        </header>
        <div id="mapFavoritesBody"></div>
      </dialog>

      <!-- K2: vaste pin in het midden; schuif en zoom de kaart eronder -->
      ${centerPinMarkup()}
      <div class="map-pin-panel" id="mapPinPanel" role="region" aria-label="${th("Pin plaatsen")}" hidden>
        <p class="map-pin-panel__hint" id="mapPinHint">${th("Schuif en zoom de kaart tot de pin op de juiste plek staat.")}</p>
        <p class="map-pin-panel__coords"><span id="mapPinCoords">—</span> <b id="mapPinAccuracy"></b></p>
        <div class="map-pin-panel__actions">
          <button type="button" class="map-pin-cancel" id="mapPinCancel">${th("Annuleer")}</button>
          <button type="button" class="map-pin-confirm" id="mapPinConfirm" disabled>${th("Plaats hier")}</button>
        </div>
      </div>

      <div class="map-sheet-overlay" id="mapOverlay"></div>

      <div class="bottom-sheet" id="mapDetailSheet" role="dialog" aria-modal="true" aria-labelledby="mapSheetName" inert>
        <div class="map-sheet-controls">
          <button type="button" class="map-sheet-handle" id="mapSheetHandle" aria-label="${th("Klap pininformatie in")}"></button>
          <button type="button" class="map-sheet-dismiss" id="mapSheetDismiss" aria-label="${th("Sluit pininformatie")}">×</button>
        </div>
        <div class="sheet-header" id="mapSheetHeader">
          <div class="sheet-header__icon" id="mapSheetIcon" aria-hidden="true">${appIcon('bird')}</div>
          <div>
            <div class="sheet-header__name" id="mapSheetName">—</div>
            <div class="sheet-header__meta" id="mapSheetMeta">—</div>
          </div>
        </div>
        <div class="sheet-body" id="mapSheetBody"></div>
        <div class="sheet-footer">
          <button class="sheet-close-btn" id="mapSheetClose">${th("Sluiten")}</button>
        </div>
      </div>
    </div>`;

  el.querySelector("#explorerSightingsBtn")?.addEventListener("click", () => {
    const period=el.querySelector('#mapPeriodSelect')?.value;
    if (/^\d{4}$/.test(period)) target.onSearchSelect?.({route:'journal',year:Number(period),filter:'gps'});
    else import("../../app.js").then(({ navigate }) => navigate("sightings"));
  });

  const locateButton = el.querySelector('#mapLocateBtn');
  const locationStatus = el.querySelector('#mapLocationStatus');
  let userMarker = null;
  const drawUserMarker = (map, position) => {
    userMarker?.remove();
    userMarker = window.L.marker(position, {
      icon: window.L.divIcon({ className: 'map-current-location', iconSize: [18, 18] }),
      interactive: false,
      keyboard: false,
      title: 'Je huidige locatie',
    }).addTo(map);
  };
  locateButton.addEventListener('click', () => {
    findUserPosition(locateButton, locationStatus, ({ latitude, longitude }) => {
      const map = _mapInstance;
      if (!map) {
        showToast(t("Locatie gevonden. De kaartlaag is nu niet beschikbaar."), 'warn');
        return;
      }
      const position = [latitude, longitude];
      drawUserMarker(map, position);
      el.querySelector('.map-no-gps')?.remove();
      map.flyTo(position, 17, { duration: 1 });
      showToast(t("Locatie gevonden op de kaart."));
    });
  });

  // De kaart blijft functioneel bij traag/offline CDN; geen oneindige spinner.
  // Synchronisch cleanup-contract voor de bestaande router.
  let destroyed = false;
  const load = async () => {
    let leafletOk = false;
    try {
      await Promise.race([
        ensureLeaflet(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Map CDN timeout')), 6500)),
      ]);
      leafletOk = true;
    } catch (_) {
      // Graceful degradation: eigen locaties/empty states blijven toegankelijk.
    }
    if (destroyed || !el.isConnected) return;
    try {
      // K4: waarnemingen met een pin hangen aan een vaste plek (eenmalige, additieve migratie)
      try { await ensurePlaces(); } catch (_) { /* opslag vol: kaart werkt per waarneming */ }
      const sightings = await getSightings();
      const recordingSighting = target.recordingSightingId && sightings.find(s => s?.id === target.recordingSightingId);
      let recording = null;
      if (recordingSighting) recording = await birdIdRecordingInfo(recordingSighting).catch(() => null);
      else if (target.recordingId) {
        const item = await getPhoto(target.recordingId).catch(() => null);
        if (isBirdIdRecording(item)) recording = item.birdId;
      }
      if (destroyed || !el.isConnected) return;
      initMap(el, sightings, leafletOk, { ...target, year, recording, recordingSighting });
      const map = _mapInstance;
      if (map && !userMarker) requestPosition({ timeout: 15000, maximumAge: 60000 }).then(({ coords }) => {
        if (!destroyed && el.isConnected && _mapInstance === map && !userMarker && coords) {
          drawUserMarker(map, [coords.latitude, coords.longitude]);
        }
      });
    } finally {
      if (!destroyed && el.isConnected) {
        el.querySelector('#mapScreen')?.classList.remove('signature-map-loading');
      }
    }
  };
  load().catch(() => {
    if (!destroyed && el.isConnected) {
      el.querySelector('#mapScreen')?.classList.remove('signature-map-loading');
      const notice = document.createElement('p');
      notice.className = 'map-offline-notice';
      notice.textContent = t("Kaartgegevens konden niet geladen worden");
      el.querySelector('#leafletMap')?.appendChild(notice);
    }
  });

  return () => {
    destroyed = true;
    el.querySelector('#mapFavoritesDialog')?.close();
    if (el.querySelector('#mapDetailSheet.open')) el.querySelector('#mapSheetClose').click();
    if (_mapInstance) {
      _mapInstance.remove();
      _mapInstance = null;
      _clusterLayer = null;
    }
  };
}

// ── Leaflet lazy loader ────────────────────────────────────────
let _leafletLoadPromise = null;
// One shared loader for Explorer Map and the manual pin picker.
// A bare window.L is insufficient; MarkerCluster must also be present.
export function ensureLeaflet() {
  if(window.L?.markerClusterGroup) {
    _leafletReady=true;
    return Promise.resolve();
  }
  if(_leafletLoadPromise) return _leafletLoadPromise;

  function styleOnce(id,url) {
    if(document.getElementById(id)) return;
    const link=document.createElement('link');
    link.id=id;link.rel='stylesheet';link.href=url;
    document.head.appendChild(link);
  }
  function scriptOnce(id,url) {
    return new Promise((resolve,reject)=>{
      const existing=document.getElementById(id);
      if(existing?.dataset.loaded==='true') return resolve();
      const script=existing||document.createElement('script');
      function loaded() {
        script.dataset.loaded='true';
        resolve();
      }
      function failed() {
        script.remove();
        reject(new Error('Kaartbibliotheek kon niet worden geladen'));
      }
      script.addEventListener('load',loaded,{once:true});
      script.addEventListener('error',failed,{once:true});
      if(!existing) {
        script.id=id;script.src=url;document.head.appendChild(script);
      }
    });
  }
  styleOnce('leaflet-css','https://cdnjs.cloudflare.com/ajax/libs/leaflet/'+LEAFLET_VERSION+'/leaflet.min.css');
  styleOnce('cluster-css','https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/'+CLUSTER_VERSION+'/MarkerCluster.Default.css');
  _leafletLoadPromise=(async()=>{
    if(!window.L)await scriptOnce('birdspot-leaflet-js',
      'https://cdnjs.cloudflare.com/ajax/libs/leaflet/'+LEAFLET_VERSION+'/leaflet.min.js');
    if(!window.L)throw new Error('Leaflet niet beschikbaar');
    if(!window.L.markerClusterGroup)await scriptOnce('birdspot-cluster-js',
      'https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/'+CLUSTER_VERSION+'/leaflet.markercluster.min.js');
    if(!window.L.markerClusterGroup)throw new Error('MarkerCluster niet beschikbaar');
    _leafletReady=true;
  })().catch(error=>{
    _leafletReady=false;
    _leafletLoadPromise=null;
    throw error;
  });
  return _leafletLoadPromise;
}

// ── Kaart initialiseren ────────────────────────────────────────
export function getMapView(screen) {
  const center = _mapInstance?.getCenter?.();
  return {
    search: screen.querySelector('#mapSpeciesSearch')?.value,
    status: screen.querySelector('#mapStatusSelect')?.value,
    period: screen.querySelector('#mapPeriodSelect')?.value,
    center: center ? [center.lat, center.lng] : undefined,
    zoom: _mapInstance?.getZoom?.(),
  };
}

function initMap(screenEl, sightings, leafletOk, { placeId, sightingId, section, placeMediaId, mapView, year, speciesSearch: targetSearch, linkedDetail, showFavorites, onSearchSelect, rememberTarget, recording, recordingSighting }) {
  const mapEl = screenEl.querySelector('#leafletMap');
  if (!mapEl) return;

  // Verwijder vorige instantie als het scherm herlaadt
  if (_mapInstance) {
    _mapInstance.remove();
    _mapInstance  = null;
    _clusterLayer = null;
  }

  const geoSightings = sightings.filter(s => s && validPin(s.lat, s.lon));
  const speciesSearch = screenEl.querySelector('#mapSpeciesSearch');
  const clearFilters = screenEl.querySelector('#mapClearFilters');
  const feedback = screenEl.querySelector('#mapFilterFeedback');
  const countEl = screenEl.querySelector('#mapCount');
  const seasonButtons = screenEl.querySelectorAll('[data-season], [data-season-filter]');
  const seasonKey = button => button.dataset.season || button.dataset.seasonFilter;
  const filterState = {speciesSearch: mapView?.search ?? targetSearch ?? '', status: mapView?.status || 'all', legend:null,seasons:new Set(),notableOnly:false,period:mapView?.period||year||'all',clouds:true};
  screenEl.querySelector('#mapPeriodSelect').value=filterState.period;
  speciesSearch.value = filterState.speciesSearch;
  const speciesById=new Map(SPECIES.map(x=>[x.id,x]));
  const extraActive=()=>!!filterState.legend||filterState.seasons.size>0||filterState.notableOnly||filterState.period!=='all';
  let updateMapMarkers=()=>{};
  let showSearchResults=()=>{};
  // K5: plekken zijn doorzoekbaar op naam
  const places = loadPlaces().filter(place => place && validPin(place.lat, place.lon));
  const placeNames = new Map(places.map(place => [place.id, place.name]));

  // Only species with an actual geolocated observation appear as suggestions.
  const suggestions = screenEl.querySelector('#mapSpeciesSuggestions');
  const names=[...new Set([...geoSightings.map(recordedSpeciesName),...placeNames.values()].filter(n=>typeof n==='string'&&n.trim()))]
    .sort((a,b)=>a.localeCompare(b,localeId()));
  for(const name of names) {
    const option=document.createElement('option');option.value=name;suggestions.appendChild(option);
  }

  function applyFilters(){
    // K6: legenda (kleur/seizoen), bijzonder en periode bovenop zoeken en statusfilter
    const matches=applyLegendFilters(filteredSightings(geoSightings,filterState,SPECIES,placeNames),filterState,speciesById);
    const speciesMatches=filteredSightings(geoSightings,{speciesSearch:filterState.speciesSearch},SPECIES,placeNames);
    const periodMatches=applyLegendFilters(speciesMatches,{...filterState,legend:null},speciesById);
    const counts=statusCounts(periodMatches);
    const filtered=(filterState.status!=='all'||!!filterState.speciesSearch||extraActive());
    screenEl.querySelector('#mapScreen')?.classList.toggle('has-active-filters',filtered);
    clearFilters.hidden=!filtered;
    const dotEl=screenEl.querySelector('#mapFilterDot');
    if(dotEl)dotEl.hidden=filterState.status==='all'&&!extraActive();
    screenEl.querySelectorAll('[data-legend]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.legend===filterState.legend)));
    seasonButtons.forEach(b=>b.setAttribute('aria-pressed',String(filterState.seasons.has(seasonKey(b)))));
    screenEl.querySelector('.map-legend--seasons')?.toggleAttribute('hidden',!filterState.clouds);
    // One native dropdown avoids horizontal overflow on narrow phones.
    // Tel alleen waarnemingen binnen de zoekopdracht, periode en overige kaartfilters.
    const select=screenEl.querySelector('#mapStatusSelect');
    const dot=screenEl.querySelector('#mapStatusIndicator');
    select.value=filterState.status;
    dot.className='bird-map-dropdown-dot bird-map-dot--'+filterState.status;
    select.querySelector('option[value="all"]').textContent=t("Alle waarnemingen (")+periodMatches.length+')';
    const optionSymbols={seen:'●',merlin:'♫',both:'◉',heard:'♪',unknown:'?'};
    for(const key of MAP_ORDER){
      const option=select.querySelector('option[value="'+key+'"]');
      if(option)option.textContent=optionSymbols[key]+' '+t(MAP_STATUS[key].label)+' ('+counts[key]+')';
    }
    const number=matches.length,total=geoSightings.length;
    if(countEl)countEl.textContent=/^\d{4}$/.test(filterState.period)
      ? number+' '+(number===1?t("pin"):t("pins"))+' · '+filterState.period
      : filtered
      ? number+t(" van ")+total+t(" pins")
      : (total===sightings.length?total+' '+(total===1?t("pin"):t("pins")):total+t(" van ")+sightings.length+t(" pins"));
    feedback.textContent=filtered
      ? (number===0?t("Geen waarnemingen met pin voor deze filters"):
         number+' '+(number===1?t("waarneming"):t("waarnemingen"))+t(" op de kaart"))+
        (filterState.speciesSearch?' · '+filterState.speciesSearch:'')
      : total+' '+(total===1?t("waarneming met pin"):t("waarnemingen met pin"));
    updateMapMarkers(matches);
    showSearchResults(matches);
  }
  // Voorinvulling vanuit soortdetail ("Toon op de kaart"); eenmalig.
  try {
    const preset=sessionStorage.getItem('birdspot-map-species');
    if(preset){ sessionStorage.removeItem('birdspot-map-species'); speciesSearch.value=preset; filterState.speciesSearch=preset; }
  } catch(_) {}
  speciesSearch.addEventListener('input',e=>{
    filterState.speciesSearch=e.target.value.trim();applyFilters();
  });
  screenEl.querySelector('#mapStatusSelect').addEventListener('change',e=>{
    filterState.status=e.target.value;
    applyFilters();
  });
  // K6: klikbare legenda = filter (nogmaals tikken zet het filter uit)
  screenEl.querySelectorAll('[data-legend]').forEach(b=>b.addEventListener('click',()=>{
    filterState.legend=filterState.legend===b.dataset.legend?null:b.dataset.legend;applyFilters();
  }));
  seasonButtons.forEach(b=>b.addEventListener('click',()=>{
    const k=seasonKey(b);
    if(filterState.seasons.has(k))filterState.seasons.delete(k);else filterState.seasons.add(k);
    applyFilters();
  }));
  screenEl.querySelector('#mapCloudsToggle').addEventListener('change',e=>{filterState.clouds=e.target.checked;applyFilters();});
  screenEl.querySelector('#mapNotableToggle').addEventListener('change',e=>{filterState.notableOnly=e.target.checked;applyFilters();});
  screenEl.querySelector('#mapPeriodSelect').addEventListener('change',e=>{filterState.period=e.target.value;applyFilters();});
  clearFilters.addEventListener('click',()=>{
    filterState.legend=null;filterState.seasons.clear();filterState.notableOnly=false;filterState.period='all';
    screenEl.querySelector('#mapNotableToggle').checked=false;screenEl.querySelector('#mapPeriodSelect').value='all';
    filterState.speciesSearch='';filterState.status='all';speciesSearch.value='';
    applyFilters();speciesSearch.focus();
  });
  // Filterpaneel opent onder de balk en sluit bij tik op de kaart
  const filterBtn=screenEl.querySelector('#mapFilterBtn');
  const filterPanel=screenEl.querySelector('#mapFilterPanel');
  const setFilterOpen=open=>{
    filterPanel.hidden=!open;filterBtn.setAttribute('aria-expanded',String(open));
    if(open)screenEl.querySelector('#mapSearchResults').hidden=true;  // één paneel tegelijk
  };
  filterBtn.addEventListener('click',()=>setFilterOpen(filterPanel.hidden));
  mapEl.addEventListener('pointerdown',()=>setFilterOpen(false));

  // K4: één pin per plek met de zichtbare waarnemingen; records zelf worden nooit gewijzigd.
  const placeById = new Map(places.map(place => [place.id, place]));
  function groupByPlace(rows){
    const groups=new Map();
    for(const s of rows){
      const place=placeById.get(s.placeId)||{id:'s:'+s.id,name:s.locationName||recordedSpeciesName(s)||t('Waarneming'),lat:Number(s.lat),lon:Number(s.lon),loose:true};
      const g=groups.get(place.id)||{place,records:[]};
      g.records.push(s);groups.set(place.id,g);
    }
    return [...groups.values()];
  }
  const selectedSighting = sightingId && sightings.find(s => s?.id === sightingId);
  const selectedPin = selectedSighting && validPin(selectedSighting.lat, selectedSighting.lon) ? selectedSighting : null;
  const selectedSavedPlace = selectedSighting && placeById.get(selectedSighting.placeId);
  const wanted = selectedSighting
    ? selectedSavedPlace?.id ?? (selectedPin ? 's:' + selectedSighting.id : null)
    : placeId;
  const selectedPlace = wanted && (groupByPlace(geoSightings).find(group => group.place.id === wanted) ||
    (placeById.has(wanted) ? { place: placeById.get(wanted), records: [] } : null));
  const point = recording?.location;
  const recordingPoint = point?.status === 'gps' && validPin(point.lat, point.lon) ? point : null;
  if (recording) {
    const info = document.createElement('aside');
    info.className = 'map-recording-focus';
    info.id = 'mapRecordingFocus';
    const title = document.createElement('strong');
    title.textContent = labelBirdIdLocation(recording);
    info.append(title);
    if (recordingPoint) {
      const coords = document.createElement('small');
      coords.textContent = coordLabel(recordingPoint.lat, recordingPoint.lon);
      info.append(coords);
    }
    if (recordingSighting) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = t("Open waarneming");
      button.addEventListener('click', () => onSearchSelect?.({ route: 'sightings', sightingId: recordingSighting.id }));
      info.append(button);
    }
    mapEl.after(info);
  }
  if (section === 'mapFilterBtn') setFilterOpen(true);
  if (section) screenEl.querySelector('#' + section)?.focus({ preventScroll: true });

  // Lege state — altijd tonen als er geen GPS-waarnemingen zijn
  if (!geoSightings.length && !recordingPoint) showNoGpsState(screenEl);

  let map = null;
  let restoringView = Boolean(mapView);
  // K5: bij zoeken komen alle plekken met die vogel (of met die naam) naar voren
  const resultsEl=screenEl.querySelector('#mapSearchResults');
  const sheetActions = { onSearchSelect, rememberTarget };
  const linkedSheetActions = { ...sheetActions, linkedDetail, selectedSightingId: sightingId };
  const focusPlace=(place,records,mediaId,options=sheetActions)=>{
    const point = selectedPin && options.selectedSightingId === selectedPin.id ? selectedPin : place;
    map?.setView([Number(point.lat),Number(point.lon)],Math.max(map.getZoom(),16));
    openPlaceSheet(screenEl,place,records,map,mediaId,options);
  };
  const favoritesButton = screenEl.querySelector('#mapFavoritesBtn');
  const favoritesDialog = screenEl.querySelector('#mapFavoritesDialog');
  const favoritesBody = screenEl.querySelector('#mapFavoritesBody');
  const favoriteName = place => String(place.name ?? '').trim() || 'Locatie zonder naam';
  const openFavorites = () => {
    const favorites = loadPlaces().filter(place => place.favorite === true)
      .map(place => ({ id: place.id, name: favoriteName(place) }))
      .sort((a, b) => a.name.localeCompare(b.name, 'nl'));
    favoritesBody.innerHTML = favorites.length
      ? '<ul class="map-favorites__list">' + favorites.map(place =>
          '<li><button type="button" data-favorite-place="' + escHtml(place.id) + '">' +
          appIcon('star') + '<span>' + escHtml(place.name) + '</span><span aria-hidden="true">›</span></button></li>'
        ).join('') + '</ul>'
      : ("<p class=\"place-empty\">" + th("Open een pin en tik op de ster om die plek hier te bewaren.") + "</p>");
    favoritesDialog.showModal();
  };
  favoritesButton.disabled = false;
  favoritesButton.addEventListener('click', openFavorites);
  favoritesBody.addEventListener('click', event => {
    const button = event.target.closest('[data-favorite-place]');
    if (!button) return;
    const favoritePlace = loadPlaces().find(place => place.id === button.dataset.favoritePlace);
    if (!favoritePlace) { favoritesDialog.close(); return; }
    favoritesDialog.close();
    focusPlace({ ...favoritePlace, name: favoriteName(favoritePlace) }, [], undefined, {
      ...sheetActions, trigger: favoritesButton, linkedDetail: Boolean(showFavorites),
    });
  });
  showSearchResults=(matches)=>{
    if(!filterState.speciesSearch){resultsEl.hidden=true;resultsEl.innerHTML='';return;}
    const groups = groupByPlace(matches);
    const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('nl');
    if (filterState.status === 'all') {
      const shown = new Set(groups.map(group => group.place.id));
      for (const place of places) {
        if (!shown.has(place.id) && normalize(place.name || '').includes(normalize(filterState.speciesSearch))) {
          groups.push({ place, records: [] });
        }
      }
    }
    groups.sort((a,b)=>b.records.length-a.records.length||a.place.name.localeCompare(b.place.name,'nl'));
    if(!groups.length){
      resultsEl.innerHTML=("<p class=\"map-search-results__empty\">" + th("Geen plekken gevonden voor “"))+escHtml(filterState.speciesSearch)+'”.</p>';
      resultsEl.hidden=!screenEl.querySelector('#mapFilterPanel').hidden;return;
    }
    resultsEl.innerHTML='<h3>'+groups.length+' '+(groups.length===1?'plek':'plekken')+'</h3><ul>'+groups.slice(0,8).map(g=>{
      const species=[...new Set(g.records.map(recordedSpeciesName).filter(Boolean))];
      return '<li><button type="button" data-place="'+escHtml(g.place.id)+'">'+
        '<i class="map-legend__dot map-legend__dot--'+(placeStatus(g.records)==='merlin'?'heard':placeStatus(g.records))+'"></i>'+
        '<span><b>'+escHtml(g.place.name)+'</b><small>'+escHtml(species.length ? species.slice(0,3).join(', ')+(species.length>3?' +'+(species.length-3):'') : 'Nog geen waarnemingen')+'</small></span>'+
        '<em>'+g.records.length+'×</em></button></li>';
    }).join('')+'</ul>';
    resultsEl.hidden=!screenEl.querySelector('#mapFilterPanel').hidden;
    resultsEl.querySelectorAll('[data-place]').forEach(btn=>btn.addEventListener('click',()=>{
      const g=groups.find(x=>x.place.id===btn.dataset.place);
      if(!g)return;
      resultsEl.hidden=true;
      focusPlace(g.place,g.records);
    }));
    if (!map || restoringView) return;
    const pts=groups.map(g=>[Number(g.place.lat),Number(g.place.lon)]);
    if(pts.length===1)map.setView(pts[0],Math.max(map.getZoom(),14));
    else if(pts.length > 1 && map.fitBounds)map.fitBounds(pts,{padding:[60,60],maxZoom:15});
  };
  mapEl.addEventListener('pointerdown',()=>{resultsEl.hidden=true;});
  speciesSearch.addEventListener('focus',()=>{
    if (filterState.speciesSearch && filterPanel.hidden && resultsEl.children.length) resultsEl.hidden = false;
  });


  // Zonder Leaflet: geen kaart, wel teller + lege state + knop
  if (!leafletOk) {
    mapEl.classList.add('signature-map-offline');
    const notice = document.createElement('div');
    notice.className = 'map-offline-notice';
    notice.textContent = t("Kaart niet beschikbaar (offline)");
    mapEl.appendChild(notice);
    screenEl.querySelector('#mapAddPinBtn')?.addEventListener('click',()=>{
      openPinPicker({onConfirm:coords=>openAddSheet({initial:coords,
        onSaved:()=>import('../../app.js').then(({navigate})=>navigate('map',{force:true}))})});
    });
    applyFilters();
    if (selectedPlace) openPlaceSheet(screenEl, selectedPlace.place, selectedPlace.records, null, placeMediaId, linkedSheetActions);
    if (showFavorites) openFavorites();
    return;
  }

  // Bepaal beginpositie: gemiddelde van waarnemingen met GPS, anders NL centrum
  const initialPins=year?applyLegendFilters(geoSightings,{period:filterState.period}):geoSightings;
  const center = mapView?.center || (recordingPoint ? [recordingPoint.lat, recordingPoint.lon] : initialPins.length
    ? averageCenter(initialPins)
    : [52.15, 5.30]);
  const zoom = mapView?.zoom ?? (recordingPoint ? 16 : initialPins.length > 0 ? 8 : 7);

  map = window.L.map(mapEl, {
    center,
    zoom,
    maxZoom:            21,
    zoomControl:        false,   // knijpen/scrollen; geen knoppen die de kaart bedekken (K1)
    attributionControl: false,
  });
  _mapInstance = map;
  if (selectedPlace && selectedSighting && window.L.circleMarker) {
    const point = selectedPin ?? selectedPlace.place;
    window.L.circleMarker([Number(point.lat), Number(point.lon)], {
      radius: 9, color: '#17140d', fillColor: '#efcb7a', fillOpacity: 1, weight: 3,
      interactive: false, className: 'map-focused-sighting',
    }).addTo(map);
  }
  if (recordingPoint) {
    window.L.circleMarker([recordingPoint.lat, recordingPoint.lon], {
      radius: 11, color: '#794d95', fillColor: '#f1daff', fillOpacity: .8, weight: 3,
      dashArray: '4 3', interactive: false, className: 'map-recording-position',
    }).addTo(map);
  }

  // Kaart of luchtfoto (PDOK), keuze wordt onthouden
  const layerBtn = screenEl.querySelector('#mapLayerBtn');
  const tileNotice = document.createElement('p');
  tileNotice.className = 'map-offline-notice';
  tileNotice.id = 'mapTileNotice';
  tileNotice.textContent = t("Kaartachtergrond offline niet beschikbaar. Je eigen locaties blijven zichtbaar.");
  tileNotice.hidden = true;
  mapEl.after(tileNotice);
  const toggleLayer = attachBaseLayers(map, window.L, current => {
    layerBtn?.setAttribute('aria-pressed', String(current === 'luchtfoto'));
    const label = screenEl.querySelector('#mapLayerLabel');
    if (label) label.textContent = t(current === 'luchtfoto' ? LAYERS.kaart.label : LAYERS.luchtfoto.label);
  }, missing => { tileNotice.hidden = !missing; });
  layerBtn?.addEventListener('click', () => toggleLayer());

  // Attributie rechtsonder (compact)
  window.L.control.attribution({ position: 'bottomright', prefix: false })
    .addTo(map);

  // Cluster laag
  _clusterLayer = window.L.markerClusterGroup({
    maxClusterRadius: zoom => zoom < 8 ? 75 : zoom < 12 ? 52 : zoom < 16 ? 34 : 23,
    spiderfyOnMaxZoom: true,
    zoomToBoundsOnClick: true,
    showCoverageOnHover: false,
    iconCreateFunction:  makeClusterIcon,
  });

  function markerFor({place,records}){
    const status=placeStatus(records);
    const label=records.length===1?recordedSpeciesName(records[0]):place.name+' · '+t('{count} waarnemingen', { count:records.length });
    const marker=window.L.marker([Number(place.lat),Number(place.lon)],{
      icon:makeBirdIcon(null,status,label,records.length,records.some(r=>isNotable(r,speciesById))),
      title:label+' · '+t(MAP_STATUS[status].label),
      autoPanOnFocus: false,
    });
    marker.birdspotRecords=records;marker.birdspotRecord=records[0];marker.birdspotPlace=place;
    marker.on('click',()=>openPlaceSheet(screenEl,place,records,map,undefined,{...sheetActions,trigger:marker.getElement?.()}));
    return marker;
  }

  map.addLayer(_clusterLayer);
  // K6: seizoenswolken — per plek een zachte vlek per seizoen, groter bij meer waarnemingen
  let cloudLayer=window.L.layerGroup?window.L.layerGroup().addTo(map):null;
  const drawClouds=(groups)=>{
    if(!cloudLayer)return;
    cloudLayer.clearLayers();
    if(!filterState.clouds||!window.L.circleMarker)return;
    for(const {place,records} of groups){
      const counts=seasonCounts(records);
      for(const k of SEASON_ORDER){
        if(!counts[k]||(filterState.seasons.size&&!filterState.seasons.has(k)))continue;
        window.L.circleMarker([Number(place.lat),Number(place.lon)],{radius:cloudRadiusPx(counts[k]),stroke:false,
          fillColor:SEASON_COLORS[k],fillOpacity:.38,interactive:false,className:'season-cloud season-cloud--'+k}).addTo(cloudLayer);
      }
    }
  };
  updateMapMarkers=(matches)=>{
    const groups=groupByPlace(matches);
    _clusterLayer.clearLayers();
    _clusterLayer.addLayers(groups.map(markerFor));
    drawClouds(groups);
  };

  applyFilters();
  restoringView = false;

  // K5: van een soort of lijst direct naar een plek
  if (selectedPlace) focusPlace(selectedPlace.place, selectedPlace.records, placeMediaId, linkedSheetActions);
  else try{
    const wanted=sessionStorage.getItem('birdspot-map-place');
    if(wanted){
      sessionStorage.removeItem('birdspot-map-place');
      const g=groupByPlace(geoSightings).find(x=>x.place.id===wanted);
      if(g){resultsEl.hidden=true;focusPlace(g.place,g.records);}
    }
  }catch(_){}
  if (showFavorites) openFavorites();

  // K2: pin plaatsen met een vaste pin in het midden. Een gewone tik maakt nooit een waarneming.
  const addPinBtn = screenEl.querySelector('#mapAddPinBtn');
  const pinPanel = screenEl.querySelector('#mapPinPanel');
  const centerPin = screenEl.querySelector('#mapCenterPin');
  const pinCoords = screenEl.querySelector('#mapPinCoords');
  const pinAcc = screenEl.querySelector('#mapPinAccuracy');
  const pinHint = screenEl.querySelector('#mapPinHint');
  const pinConfirm = screenEl.querySelector('#mapPinConfirm');
  let placing = false;
  const updatePin = () => {
    if (!placing) return;
    const c = map.getCenter();
    const acc = pinAccuracyM(c.lat, map.getZoom());
    const ok = acc <= MAX_PIN_ACCURACY_M;
    pinCoords.textContent = coordLabel(c.lat, c.lng);
    pinAcc.textContent = accuracyLabel(acc);
    pinAcc.classList.toggle('is-ok', ok);
    pinConfirm.disabled = !ok;
    pinHint.textContent = ok
      ? t("Schuif en zoom tot de pin precies goed staat.")
      : t("Zoom verder in om nauwkeurig te pinnen.");
  };
  const setPlacing = on => {
    placing = on;
    screenEl.querySelector('#mapScreen')?.classList.toggle('is-pinning', on);
    centerPin.hidden = !on;
    pinPanel.hidden = !on;
    addPinBtn.hidden = on;
    addPinBtn.setAttribute('aria-pressed', String(on));
    if (on) { screenEl.querySelector('#mapFilterPanel').hidden = true; updatePin(); }
  };
  map.on('move', updatePin);
  map.on('zoomend', updatePin);
  addPinBtn?.addEventListener('click', () => setPlacing(true));
  screenEl.querySelector('#mapPinCancel')?.addEventListener('click', () => setPlacing(false));
  pinConfirm?.addEventListener('click', () => {
    const c = map.getCenter();
    const acc = pinAccuracyM(c.lat, map.getZoom());
    if (!validPin(c.lat, c.lng) || acc > MAX_PIN_ACCURACY_M) return;
    setPlacing(false);
    openAddSheet({ initial: { lat: c.lat, lon: c.lng, pinAccuracyM: acc },
      onSaved: () => import('../../app.js').then(({ navigate }) => navigate('map', { force: true })) });
  });
}

// ── K4: plekkaartje ───────────────────────────────────────────
const MEDIA_ACCEPT='image/*,video/*,audio/*';
function openPlaceSheet(screenEl, place, visibleRecords, map, mediaId, { trigger = document.activeElement, linkedDetail = false, onSearchSelect, rememberTarget, selectedSightingId }) {
  const sheet    = screenEl.querySelector('#mapDetailSheet');
  const overlay  = screenEl.querySelector('#mapOverlay');
  const closeBtn = screenEl.querySelector('#mapSheetClose');
  const body     = screenEl.querySelector('#mapSheetBody');
  closeBtn.onclick?.();
  sheet.toggleAttribute('data-route-detail', Boolean(linkedDetail));
  let closed = false;
  let closePhoto;
  const urls=[];
  const envUrls=[];
  let envDraw=0;
  let envItems=[];
  const reload=()=>import('../../app.js').then(({navigate})=>navigate('map',{force:true}));

  getSightings().then(sightings=>{
    if (closed || !sheet.isConnected) return;
    const all = sightings.filter(Boolean);
    const rows=place.loose?visibleRecords:all.filter(s=>s.placeId===place.id);
    const st=place.loose?null:placeStats(place,all);
    screenEl.querySelector('#mapSheetIcon').innerHTML='<svg viewBox="0 0 24 24" class="place-sheet__pin"><path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>';
    screenEl.querySelector('#mapSheetName').textContent=place.name;
    const selected = rows.find(row => row.id === selectedSightingId);
    const position = selected && validPin(selected.lat, selected.lon) ? selected : place;
    screenEl.querySelector('#mapSheetMeta').textContent=
      Number(position.lat).toFixed(6)+', '+Number(position.lon).toFixed(6)+(st?.last?t(" · laatst ")+fmtDate(st.last):'');

    // UX-03R: plekstatistiek is ruwe locatiegegevens (alle registraties, ook suggesties); daarom 'geregistreerd'
    const tile=(n,l)=>'<div class="place-stat"><strong>'+n+'</strong><span>'+l+'</span></div>';
    const sorted=[...rows].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
    body.innerHTML=
      (st?'<div class="place-stats">'+tile(st.species.length,st.species.length===1?'soort geregistreerd':'soorten geregistreerd')+
        tile(st.visits,st.visits===1?'bezoek':'bezoeken')+tile(st.sightings,st.sightings===1?'waarneming':'waarnemingen')+'</div>':'')+
      (place.loose?'':'<div class="place-actions">'+
        '<button type="button" class="place-action place-favorite" id="placeFavorite" aria-pressed="false">'+
        appIcon('star')+(th("Favoriete plek") + "</button>")+
        ("<button type=\"button\" class=\"place-action place-action--primary\" id=\"placeAddSighting\">" + th("+ Waarneming hier") + "</button>")+
        '<input type="file" id="placeMediaInput" accept="'+MEDIA_ACCEPT+'" multiple hidden>'+
        ("<button type=\"button\" class=\"place-action place-action--quiet\" id=\"placeRename\">" + th("Naam wijzigen") + "</button></div>")+
        '<details class="place-media-choices"><summary class="place-action" id="placeMediaAdd">'+appIcon('camera')+(" " + th("Media toevoegen") + "</summary>")+
        ("<p>" + th("Bij deze plek ·") + " ")+escHtml(place.name)+'</p><div>'+MEDIA_CHOICES.map(({ label, id, icon }) =>
          '<button type="button" class="place-action" data-place-media-kind="'+id+'">'+appIcon(icon)+' '+th(label)+'</button>').join('')+'</div></details>'+
        '<div class="place-rename" id="placeRenameRow" hidden><input type="text" id="placeRenameInput" maxlength="80" value="'+escHtml(place.name)+'" aria-label="'+th('Naam van de plek')+'">'+
        ("<button type=\"button\" id=\"placeRenameSave\">" + th("Bewaar") + "</button></div>"))+
      (st&&st.species.length?("<h4 class=\"place-h\">" + th("Geregistreerde soorten hier") + "</h4><div class=\"place-species\">")+st.species.map(sp=>
        '<button type="button" class="place-species__chip" data-species="'+escHtml(sp.speciesId||'')+'">'+escHtml(sp.name)+' <b>'+sp.count+'×</b></button>').join('')+'</div>':'')+
      (()=>{
        const hist=monthHistogram(rows),best=bestMonths(hist),max=Math.max(1,...hist);
        if(!best.length)return '';
        return ("<h4 class=\"place-h\">" + th("Beste maanden") + "</h4><div class=\"place-months\" role=\"img\" aria-label=\"Beste maanden: ")+best.map(localMonthLabel).join(', ')+'">'+
          hist.map((n,i)=>'<span class="place-month'+(best.includes(i)?' is-best':'')+'" title="'+localMonthLabel(i)+': '+n+'"><i style="height:'+Math.round(8+40*n/max)+'px"></i><b>'+localMonthLabel(i)[0].toUpperCase()+'</b></span>').join('')+
          ("</div><p class=\"place-months__caption\">" + th("Beste maanden:") + " ")+best.map(localMonthLabel).join(', ')+'</p>';
      })()+
      ("<h4 class=\"place-h\">" + th("Waarnemingen") + "</h4><ul class=\"place-sightings\">")+sorted.map(s=>{
        const status=statusForSighting(s);
        return '<li><button type="button" data-sighting="'+escHtml(s.id)+'">'+
          '<i class="map-legend__dot map-legend__dot--'+(status==='merlin'?'heard':status)+'"></i>'+
          // UX-03B: zelfde herkenningsstatus als lijst en detail (alleen als er iets te melden is)
          '<span><b>'+escHtml(recordedSpeciesName(s)||t('Onbekend'))+'</b><small>'+escHtml([fmtDate(s.date),t(methodLabel(s)),
            ...(()=>{const v=verificationStatus(s);return v.key==='self'||v.key==='unrecorded'?[]:[t(v.label)];})()].filter(Boolean).join(' · '))+'</small></span>'+
          '<em aria-hidden="true">›</em></button></li>';
      }).join('')+'</ul>'+
      (place.loose?'':("<h4 class=\"place-h\" id=\"placeEnvHeading\">" + th("Omgevingsfoto's") + " <small class=\"place-h__note\">" + th("privé · alleen op dit toestel") + "</small></h4>")+
        '<div class="place-env" id="placeEnv" role="group" aria-labelledby="placeEnvHeading">'+
          ("<div class=\"place-env__grid\" id=\"placeEnvGrid\"><p class=\"place-empty\">" + th("Nog geen omgevingsfoto's van deze plek.") + "</p></div>")+
          ("<button type=\"button\" class=\"place-action\" id=\"placeEnvAdd\">" + th("+ Omgevingsfoto") + "</button>")+
          '<input type="file" id="placeEnvInput" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden>'+
          '<p class="place-env__status" id="placeEnvStatus" role="status" aria-live="polite"></p>'+
          '<div class="place-env-detail" id="placeEnvDetail" hidden></div>'+
        '</div>'+
        ("<h4 class=\"place-h\">" + th("Media bij deze plek") + "</h4><div class=\"place-media\" id=\"placeMedia\"><p class=\"place-empty\">" + th("Nog geen foto's, video's of geluid.") + "</p></div>"));

    const leaveFor = target => {
      closeSheet();
      rememberTarget?.({ placeId: place.id, sightingId: null, placeMediaId: null, linkedDetail });
      onSearchSelect?.(target);
    };
    body.querySelectorAll('[data-species]').forEach(btn=>btn.addEventListener('click',()=>{
      if (btn.dataset.species) leaveFor({ route: 'species', speciesId: btn.dataset.species });
    }));
    body.querySelectorAll('[data-sighting]').forEach(btn=>btn.addEventListener('click',()=>{
      leaveFor({ route: 'sightings', sightingId: btn.dataset.sighting });
    }));
    if (selectedSightingId) {
      const active = body.querySelector(`[data-sighting="${CSS.escape(selectedSightingId)}"]`);
      active?.setAttribute('aria-current', 'true');
      active?.scrollIntoView({ block: 'nearest' });
    }
    if(place.loose)return;
    const favoriteButton = body.querySelector('#placeFavorite');
    const syncFavorite = value => favoriteButton.setAttribute('aria-pressed', String(value));
    syncFavorite(loadPlaces().find(item => item.id === place.id)?.favorite === true);
    favoriteButton.addEventListener('click', async () => {
      favoriteButton.disabled = true;
      try {
        const favorite = favoriteButton.getAttribute('aria-pressed') !== 'true';
        const saved = await setPlaceFavorite(place.id, favorite);
        if (!saved) throw new Error('Plek niet beschikbaar');
        syncFavorite(saved.favorite === true);
        showToast(favorite ? t("Plek toegevoegd aan favorieten.") : t("Plek verwijderd uit favorieten."));
      } catch (_) {
        showToast(t("Favoriete plek kon niet worden bijgewerkt."), 'error');
      } finally {
        favoriteButton.disabled = false;
      }
    });
    body.querySelector('#placeAddSighting').addEventListener('click',()=>{
      closeSheet();
      openAddSheet({initial:{lat:place.lat,lon:place.lon,placeId:place.id,locationName:place.name},onSaved:reload});
    });
    const renameRow=body.querySelector('#placeRenameRow');
    body.querySelector('#placeRename').addEventListener('click',()=>{renameRow.hidden=!renameRow.hidden;if(!renameRow.hidden)body.querySelector('#placeRenameInput').focus();});
    body.querySelector('#placeRenameSave').addEventListener('click',async()=>{
      try{
        const p=await renamePlace(place.id,body.querySelector('#placeRenameInput').value);
        if(p){place.name=p.name;screenEl.querySelector('#mapSheetName').textContent=p.name;renameRow.hidden=true;}
      }catch(_){window.__birdspot?.toast?.(t("Naam opslaan mislukt"),'error');}
    });
    const input = body.querySelector('#placeMediaInput');
    const mediaChoices = [...body.querySelectorAll('[data-place-media-kind]')];
    for (const button of mediaChoices) {
      const option = MEDIA_CHOICES.find(item => item.id === button.dataset.placeMediaKind);
      button.addEventListener('click', () => { input.accept = option.accept; input.click(); });
    }
    input.addEventListener('change', async () => {
      const files = [...input.files];
      input.value = '';
      if (!files.length) return;
      mediaChoices.forEach(button => { button.disabled = true; });
      const accepted = [];
      const rejected = [];
      try {
        for (const file of files) {
          const kind = file.type.split('/')[0];
          try {
            if (!['image', 'video', 'audio'].includes(kind)) throw new Error('Onbekend bestandstype');
            URL.revokeObjectURL(await openMediaPreview(file, kind));
            if (closed) return;
            accepted.push({
              id: 'pm_' + crypto.randomUUID(), blob: file, type: file.type,
              filename: file.name, speciesId: null, sightingId: null,
              placeId: place.id, addedAt: new Date().toISOString(),
            });
          } catch (_) { rejected.push(file.name); }
        }
        if (closed) return;
        if (accepted.length) await savePlaceMedia(place.id, accepted);
        if (rejected.length) showToast(t("Kan niet worden geopend: ") + rejected.join(', '), 'error');
        else if (accepted.length) showToast(t("Media bij de plek opgeslagen"), 'success');
        drawMedia();
      } catch (_) {
        showToast(t("Media bij de plek opslaan mislukt"), 'error');
      } finally {
        mediaChoices.forEach(button => { button.disabled = false; });
      }
    });
    drawMedia();
    bindEnv();
    drawEnv();
  });

  // ── Ronde 2B: privé-omgevingsfoto's (los van vogelfoto's en K4-plekmedia) ──
  const envStatus=text=>{const el=body.querySelector('#placeEnvStatus');if(el)el.textContent=text||'';};
  function bindEnv(){
    const input=body.querySelector('#placeEnvInput');
    const add=body.querySelector('#placeEnvAdd');
    add.addEventListener('click',()=>input.click());
    input.addEventListener('change',async()=>{
      const files=[...input.files];
      input.value='';
      if(!files.length)return; // annuleren in de bestandskiezer: niets veranderd
      add.disabled=true;
      envStatus('Omgevingsfoto opslaan…');
      try{
        const {added,rejected}=await addEnvPhotos(place.id,files);
        if(rejected.length)envStatus('Geen bruikbare foto: '+rejected.join(', '));
        else envStatus(added.length===1?'Omgevingsfoto opgeslagen op dit toestel.':added.length+' omgevingsfoto\'s opgeslagen op dit toestel.');
      }catch(error){
        const gone=error?.name==='PlaceGoneError';
        const pending=error?.name==='PlaceMigrationPendingError';
        envStatus(gone||pending?error.message:'Opslaan mislukt — er is niets gewijzigd.');
        showToast(gone?t("Plek bestaat niet meer — foto niet opgeslagen"):pending?t("Plekken worden nog bijgewerkt — foto niet opgeslagen"):t("Omgevingsfoto opslaan mislukt"),'error');
      }finally{
        add.disabled=false;
        if(!closed)drawEnv();
      }
    });
  }

  async function drawEnv(){
    const grid=body.querySelector('#placeEnvGrid');
    if(!grid)return;
    const token=++envDraw;
    let items=[];
    try{items=await getEnvPhotos(place.id);}catch(_){ if(token===envDraw)envStatus('Omgevingsfoto\'s laden mislukt.'); return; }
    if(token!==envDraw||closed||!grid.isConnected)return; // alleen de laatste tekening telt
    envItems=items;
    envUrls.splice(0).forEach(u=>URL.revokeObjectURL(u));
    if(!items.length){grid.innerHTML=("<p class=\"place-empty\">" + th("Nog geen omgevingsfoto's van deze plek.") + "</p>");return;}
    grid.innerHTML=items.map(m=>{
      const src=m.thumb instanceof Blob?m.thumb:m.blob;
      const url=src instanceof Blob?URL.createObjectURL(src):'';
      if(url)envUrls.push(url);
      const cap=String(m.caption||'');
      return '<button type="button" class="place-env__item" data-env-id="'+escHtml(m.id)+'" aria-label="Omgevingsfoto openen'+(cap?': '+escHtml(cap):'')+'">'+
        '<img src="'+url+'" alt="">'+(cap?'<span class="place-env__cap">'+escHtml(cap)+'</span>':'')+'</button>';
    }).join('');
    grid.querySelectorAll('[data-env-id]').forEach(btn=>btn.addEventListener('click',()=>openEnvDetail(btn.dataset.envId)));
    for(const m of items) if(!(m.thumb instanceof Blob)) ensureEnvThumb(m).catch(()=>{});
  }

  function envDetailOpen(){const d=body.querySelector('#placeEnvDetail');return !!d&&!d.hidden;}
  function closeEnvDetail(focusId){
    const d=body.querySelector('#placeEnvDetail');
    if(!d)return;
    closePhoto?.(false);
    d.hidden=true;d.innerHTML='';
    body.querySelector('#placeEnvGrid').hidden=false;
    body.querySelector('#placeEnvAdd').hidden=false;
    const back=focusId&&body.querySelector('[data-env-id="'+CSS.escape(focusId)+'"]');
    (back||body.querySelector('#placeEnvAdd'))?.focus({preventScroll:true});
  }
  function openEnvDetail(id){
    const m=envItems.find(x=>x.id===id);
    const d=body.querySelector('#placeEnvDetail');
    if(!m||!d)return;
    const url=m.blob instanceof Blob?URL.createObjectURL(m.blob):'';
    if(url)envUrls.push(url);
    d.innerHTML=
      ("<button type=\"button\" class=\"place-env-back\" id=\"placeEnvBack\">" + th("← Terug naar plek") + "</button>")+
      ("<button type=\"button\" class=\"place-env-detail__photo\" id=\"placeEnvZoom\" aria-label=\"" + th("Vergroot omgevingsfoto") + "\"><img src=\"")+url+'" alt="Omgevingsfoto van '+escHtml(place.name)+'"></button>'+
      ("<label class=\"place-env-detail__label\" for=\"placeEnvCaption\">" + th("Toelichting") + "</label>")+
      '<textarea id="placeEnvCaption" rows="3" maxlength="'+ENV_CAPTION_MAX+'" placeholder="Bijv. rietkraag links van het bankje">'+escHtml(m.caption||'')+'</textarea>'+
      '<div class="place-env-detail__actions">'+
        ("<button type=\"button\" class=\"place-action place-action--primary\" id=\"placeEnvCaptionSave\">" + th("Bewaar toelichting") + "</button>")+
        ("<button type=\"button\" class=\"place-action place-action--danger\" id=\"placeEnvDelete\">" + th("Verwijderen") + "</button>")+
      '</div>'+
      ("<div class=\"place-env-confirm\" id=\"placeEnvConfirm\" role=\"group\" aria-label=\"" + th("Verwijderen bevestigen") + "\" hidden>")+
        ("<p>" + th("Deze omgevingsfoto verwijderen? Dit kan niet ongedaan worden gemaakt.") + "</p>")+
        ("<button type=\"button\" class=\"place-action\" id=\"placeEnvDeleteCancel\">" + th("Annuleren") + "</button>")+
        ("<button type=\"button\" class=\"place-action place-action--danger\" id=\"placeEnvDeleteYes\">" + th("Ja, verwijderen") + "</button>")+
      '</div>';
    body.querySelector('#placeEnvGrid').hidden=true;
    body.querySelector('#placeEnvAdd').hidden=true;
    d.hidden=false;
    d.querySelector('#placeEnvBack').addEventListener('click',()=>closeEnvDetail(id));
    const zoom=d.querySelector('#placeEnvZoom');
    zoom.addEventListener('click',()=>{
      closePhoto?.(false);
      closePhoto=openPhotoViewer({url,alt:'Omgevingsfoto van '+place.name,trigger:zoom,label:'Omgevingsfoto bekijken',closeLabel:'Sluit omgevingsfoto',
        onClose:()=>{closePhoto=undefined;}});
    });
    d.querySelector('#placeEnvCaptionSave').addEventListener('click',async e=>{
      const btn=e.currentTarget;btn.disabled=true;
      try{
        const saved=await updateEnvCaption(id,d.querySelector('#placeEnvCaption').value);
        envStatus(saved?'Toelichting bewaard.':'Deze omgevingsfoto bestaat niet meer.');
        if(saved){const it=envItems.find(x=>x.id===id);if(it)it.caption=saved.caption;}
      }catch(_){envStatus('Toelichting opslaan mislukt — er is niets gewijzigd.');}
      finally{btn.disabled=false;}
    });
    const confirm=d.querySelector('#placeEnvConfirm');
    d.querySelector('#placeEnvDelete').addEventListener('click',()=>{confirm.hidden=false;d.querySelector('#placeEnvDeleteCancel').focus();});
    d.querySelector('#placeEnvDeleteCancel').addEventListener('click',()=>{confirm.hidden=true;d.querySelector('#placeEnvDelete').focus();});
    d.querySelector('#placeEnvDeleteYes').addEventListener('click',async e=>{
      e.currentTarget.disabled=true;
      try{
        await deleteEnvPhoto(id);
        envStatus('Omgevingsfoto verwijderd.');
        closeEnvDetail();
        drawEnv();
      }catch(_){
        e.currentTarget.disabled=false;
        envStatus('Verwijderen mislukt — de foto staat er nog.');
      }
    });
    d.querySelector('#placeEnvBack').focus({preventScroll:true});
  }

  async function drawMedia(){
    const box=body.querySelector('#placeMedia');
    if(!box)return;
    let items=[];
    try{items=await getMediaByPlace(place.id);}catch(_){}
    if (!items.length || closed || !box.isConnected) return;
    urls.splice(0).forEach(u=>URL.revokeObjectURL(u));
    box.innerHTML=items.sort((a,b)=>(b.addedAt||'').localeCompare(a.addedAt||'')).map(m=>{
      const type=String(m.type||m.blob?.type||'');
      const url=m.blob instanceof Blob?URL.createObjectURL(m.blob):'';
      if(url)urls.push(url);
      const name=escHtml(m.filename||'bestand');
      const mediaKey=' data-place-media-id="'+escHtml(m.id)+'"';
      if(type.startsWith('audio/'))return '<figure'+mediaKey+' class="place-media__audio"><figcaption>'+name+'</figcaption><audio controls preload="metadata" src="'+url+'"></audio></figure>';
      if(type.startsWith('video/'))return '<video'+mediaKey+' class="place-media__thumb" controls playsinline preload="metadata" src="'+url+'" aria-label="'+name+'"></video>';
      return '<button type="button"'+mediaKey+' class="place-media__photo" aria-label="Vergroot foto: '+name+'">'+
        '<img class="place-media__thumb" src="'+url+'" alt="'+name+'"></button>';
    }).join('');
    box.querySelectorAll('.place-media__photo').forEach(trigger => {
      trigger.addEventListener('click', () => {
        closePhoto?.(false);
        const image = trigger.querySelector('img');
        closePhoto = openPhotoViewer({
          url: image.src, alt: image.alt, trigger,
          onClose: () => { closePhoto = undefined; },
        });
      });
    });
    if (mediaId) {
      const selected = [...box.children].find(item => item.dataset.placeMediaId === mediaId);
      selected?.scrollIntoView({ block: 'center' });
      if (selected) {
        if (!selected.matches('button')) selected.tabIndex = -1;
        selected.focus({ preventScroll: true });
      }
    }
  }

  sheet.inert = false;
  sheet.classList.add('open');
  overlay.classList.add('visible');
  screenEl.querySelector('#mapSheetName').textContent = place.name;
  const dismiss = screenEl.querySelector('#mapSheetDismiss');
  dismiss.focus({ preventScroll: true });

  function onKey(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      if (closePhoto) return; // de fotoviewer sluit zichzelf eerst
      if (envDetailOpen()) { closeEnvDetail(); return; }
      closeSheet();
    }
    if (event.key !== 'Tab') return;
    const buttons = [...sheet.querySelectorAll('button:not([disabled]), input:not([hidden]), audio[controls], video[controls]')]
      .filter(element => element.getClientRects().length && element.tabIndex >= 0);
    if (!buttons.length) return;
    const boundary = event.shiftKey ? buttons[0] : buttons.at(-1);
    if (document.activeElement === boundary || !sheet.contains(document.activeElement)) {
      event.preventDefault();
      (event.shiftKey ? buttons.at(-1) : buttons[0]).focus();
    }
  }
  document.addEventListener('keydown', onKey);

  function closeSheet() {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey);
    closePhoto?.(false);
    sheet.inert = true;
    sheet.classList.remove('open');
    sheet.removeAttribute('data-route-detail');
    rememberTarget?.({ placeId: null, sightingId: null, placeMediaId: null, linkedDetail: false });
    overlay.classList.remove('visible');
    urls.splice(0).forEach(u=>URL.revokeObjectURL(u));
    envUrls.splice(0).forEach(u=>URL.revokeObjectURL(u));
    if (trigger?.isConnected && trigger !== document.body) trigger.focus({ preventScroll: true });
  }
  dismiss.onclick = closeSheet;
  screenEl.querySelector('#mapSheetHandle').onclick = closeSheet;
  closeBtn.onclick  = closeSheet;
  overlay.onclick   = closeSheet;
}

// ── Locatie ────────────────────────────────────────────────────
async function findUserPosition(btn, status, onLocated) {
  if (btn.getAttribute('aria-busy') === 'true') return;
  status.hidden = true;
  btn.classList.add('map-locate-btn--loading');
  btn.setAttribute('aria-busy', 'true');
  const { coords, reason } = await requestPosition({ timeout: 15000, maximumAge: 0 }, { ask: true });
  btn.classList.remove('map-locate-btn--loading');
  btn.removeAttribute('aria-busy');
  if (!btn.isConnected) return;
  if (coords) { onLocated(coords); return; }
  const messages = {
    denied: 'Locatie is geblokkeerd. Zet Locatie aan op je telefoon en geef Aviandra of je browser locatietoegang. Controleer ook de toestemming voor deze website.',
    blocked: 'Deze weergave kan je locatie niet gebruiken. Open Aviandra rechtstreeks in je browser.',
    unsupported: 'Deze browser geeft geen locatie door.',
    timeout: 'Locatie bepalen duurt te lang. Probeer het opnieuw.',
  };
  status.textContent = t(messages[reason] || 'Geen gps-signaal. Controleer of Locatie aanstaat en probeer het opnieuw.');
  status.hidden = false;
}

// ── Lege state (geen GPS) ──────────────────────────────────────
function showNoGpsState(screenEl) {
  const mapEl = screenEl.querySelector('#leafletMap');
  const notice = document.createElement('div');
  notice.className = 'map-no-gps';
  notice.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
      style="width:36px;height:36px;opacity:.4">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
      <circle cx="12" cy="10" r="3"/>
    </svg>
    <p>${th("Nog geen waarnemingen met een pin.")}<br>
    ${th("Tik op")} <b>${th("+ Pin waarneming")}</b> ${th("en schuif de kaart onder de pin.")}</p>`;
  mapEl.appendChild(notice);
}

// ── Helpers ────────────────────────────────────────────────────
function averageCenter(sightings) {
  const lat = sightings.reduce((s, x) => s + x.lat, 0) / sightings.length;
  const lon = sightings.reduce((s, x) => s + x.lon, 0) / sightings.length;
  return [lat, lon];
}

function fmtDate(iso) {
  if (!iso) return '';
  return new Date(iso + 'T12:00:00').toLocaleDateString(localeId(), {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

// K3: druppelpin in de kleur van gezien/gehoord/beide met een lijnicoon; punt = exacte plek.
const PIN_GLYPH={
  seen:observationIcon('seen'),
  heard:observationIcon('heard'),
  merlin:appIcon('soundwave'),
  both:observationIcon('both'),
  unknown:'<b>?</b>',
};
function makeBirdIcon(_emoji,status,speciesName,count=1,notable=false) {
  const style=MAP_STATUS[status]||MAP_STATUS.unknown;
  const description=escHtml([speciesName||t('Vogelwaarneming'),t(style.label),notable&&t('bijzondere waarneming')].filter(Boolean).join(' · '));
  return window.L.divIcon({
    html:'<div class="bird-pin bird-pin--status-'+status+(notable?' bird-pin--notable':'')+'" role="img" aria-label="'+description+'">'+
      '<svg class="bird-pin-shape" viewBox="0 0 30 40" aria-hidden="true"><path d="M15 1.5C7.5 1.5 1.5 7.4 1.5 14.7 1.5 24.6 15 38.5 15 38.5S28.5 24.6 28.5 14.7C28.5 7.4 22.5 1.5 15 1.5z"/></svg>'+
      '<span class="bird-pin-glyph" aria-hidden="true">'+(PIN_GLYPH[status]||PIN_GLYPH.unknown)+'</span>'+
      (count>1?'<span class="bird-pin-count" aria-hidden="true">'+count+'</span>':'')+
      (notable?'<span class="bird-pin-star" aria-hidden="true">★</span>':'')+'</div>',
    className:'',
    iconSize:[30,40],
    iconAnchor:[15,39],
  });
}

function makeClusterIcon(cluster) {
  const children=cluster.getAllChildMarkers();
  const records=children.flatMap(m=>m.birdspotRecords||(m.birdspotRecord?[m.birdspotRecord]:[]));
  const counts=statusCounts(records);
  const n=records.length;
  const label=th('{count} waarnemingen: {methods}', { count:n, methods:statusCountLabel(counts,t,localeId()) });
  const size=n<5?46:n<20?54:62;
  return window.L.divIcon({
    html:'<div class="bird-cluster-ring" role="img" aria-label="'+label+'" title="'+label+'"'+
      ' style="background:'+clusterGradient(counts)+'">'+
      '<div class="bird-cluster-core"><strong>'+n+'</strong></div></div>',
    className:'bird-cluster-wrapper',
    iconSize:[size,size],
    iconAnchor:[size/2,size/2],
  });
}
