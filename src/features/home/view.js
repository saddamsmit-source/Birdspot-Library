/**
 * Home / Dashboard — view
 * Home: zoeken en kernacties, uitgelichte vogel, je tellingen,
 * weer en zon, recente waarnemingen en hotspots.
 *
 * Externe deps (CDN, geladen via index.html):
 *   - SunCalc  → window.SunCalc
 *   - Open-Meteo REST API (geen key)
 */

import { appIcon } from '../../utils/icons.js';
import { getDB }                          from '../../data/db.js';
import { getSightings }                   from '../../data/sightings.js';
import { groupHotspots } from './hotspots.js';
import { ensureLeaflet } from '../map/view.js';
import { LAYERS } from '../map/centerPin.js';
import { escHtml } from '../../utils/html.js';
import { getPhotoUrl, revokePhotoUrl }    from '../../utils/photoUrl.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { initFeaturedBird } from './featuredCarousel.js';
import { bindAppSearch, searchMarkup } from '../search/index.js';
import { buildAmbientBackdrop,initAmbientBackdrop } from './ambientBackdrop.js';
import { windMarkup, weatherPlace, weatherPlaceMarkup, noLocationText } from './weatherFormat.js';
import { resolveLocation, setManualLocation } from '../../services/location.js';
import { openPinPicker } from '../sightings/pinPicker.js';
import { loadPlaces } from '../../data/places.js';
import { OBSERVATION_BREAKDOWN, observationMethodKey, speciesTally } from '../sightings/evidence.js';
import { availableYears, validDay } from '../insights/analytics.js';

// ── Constanten ─────────────────────────────────────────────
const MONTHLY_METHODS = Object.entries(OBSERVATION_BREAKDOWN);
// GPS-01: geen standaardstad meer (was Amsterdam). Weer en zon gebruiken één gedeelde locatiebepaling.
const WEATHER_TTL_MS = 15 * 60 * 1000;     // zelfde ± 1 km-cel binnen 15 min: geen nieuw weerverzoek
const RELOCATE_AFTER_MS = 10 * 60 * 1000;  // na hervatten van de app: locatie en weer opnieuw controleren
let weatherCache = null;                   // { key, at, data } — alleen in geheugen

// ── Hoofd-render ───────────────────────────────────────────
/**
 * renderHome retourneert een ready-belofte voor scrollherstel en een cleanup-functie.
 * app.js roept cleanup() aan vóór elke routewissel zodat:
 *   1. Alle openstaande blob-URL's worden vrijgegeven.
 *   2. Async-callbacks die nog lopen een stale-flag checken en stil stoppen.
 */
export function renderHome(el, { onSearchSelect, rememberTarget, moreOpen, monthsOpen, hotspotYear, chartScroll } = {}) {
  // Gedeelde destroyed-vlag: alle async functies checken deze vóór DOM-mutaties.
  const ctx = { destroyed: false, monthsOpen, hotspotYear, chartScroll, rememberTarget };

  el.innerHTML = buildSkeleton();
  const more = el.querySelector('#homeMoreFeatures');
  more.open = Boolean(moreOpen);
  more.addEventListener('toggle', () => rememberTarget?.({ moreOpen: more.open }));
  // New signature shortcuts use existing router; no parallel navigation state.
  const onSignatureClick = e => {
    const button = e.target.closest('[data-signature-route], [data-home-sighting], [data-home-hotspot-sighting], [data-featured-species], [data-home-month], [data-home-section]');
    if (!button) return;
    if (button.dataset.homeSection) {
      const section = el.querySelector('#' + button.dataset.homeSection);
      section.scrollIntoView({ block: 'start' });
      section.focus({ preventScroll: true });
      return;
    }
    if (button.hasAttribute('data-featured-species')) {
      onSearchSelect?.({ route: 'species', speciesId: button.dataset.featuredSpecies || undefined });
      return;
    }
    if (button.dataset.homeMonth) {
      const [year, month] = button.dataset.homeMonth.split('-').map(Number);
      rememberTarget?.({ chartScroll: el.querySelector('.chart-viewport').scrollLeft });
      onSearchSelect?.({ route: 'journal', year, month, resultsFirst: true });
      return;
    }
    const hotspotId = button.dataset.homeHotspotSighting;
    if (hotspotId) {
      onSearchSelect?.({ route: 'map', sightingId: hotspotId });
      return;
    }
    const sightingId = button.dataset.homeSighting;
    if (sightingId) {
      onSearchSelect?.({ route: 'sightings', sightingId });
      return;
    }
    onSearchSelect?.({
      route: button.dataset.signatureRoute,
      listAll: button.id === 'stat-species' ? true : undefined,
      resultsFirst: button.id === 'stat-total' ? true : undefined,
      showFavorites: button.hasAttribute('data-map-favorites') || undefined,
    });
  };
  el.addEventListener('click', onSignatureClick);
  // UX-03A: 'Waarnemen' opent dezelfde keuze als de centrale + (één route, geen tweede formulier).
  el.querySelector('#homeCoreObserve')?.addEventListener('click', () => document.getElementById('fab')?.click());
  const disposeSearch = bindAppSearch(el, onSearchSelect);
  const disposeFeatured = initFeaturedBird(el, ctx);
  const disposeHabitat = initAmbientBackdrop(el,ctx);
  loadStats(el, ctx);
  loadLocationCards(el, ctx);
  // GPS-01: bij hervatten na ≥ 10 min opnieuw locatie bepalen (geen tracking, geen achtergrondlocatie).
  const onResume = () => {
    if (document.visibilityState === 'visible' && !ctx.destroyed && Date.now() - (ctx.locationAt || 0) >= RELOCATE_AFTER_MS) {
      refreshLocationCards(el, ctx, { fresh: true });
    }
  };
  document.addEventListener('visibilitychange', onResume);
  const onLocationAction = event => {
    const action = event.target.closest('[data-location-action]')?.dataset.locationAction;
    if (!action || ctx.destroyed) return;
    openPinPicker({
      lat: ctx.location?.lat ?? null, lon: ctx.location?.lon ?? null,
      title: 'Kies een plek voor weer en zon', ariaLabel: 'Kies een plek voor weer en zon',
      intro: 'Gebruikt zolang je locatie niet beschikbaar is. Met GPS aan volgt Aviandra weer je actuele positie.',
      tip: 'Aviandra rondt de gekozen plek af op ongeveer 1 km. Je waarnemingen veranderen niet.',
      confirmLabel: 'Gebruik deze plek', showClear: false,
      onConfirm: ({ lat, lon }) => { if (setManualLocation(lat, lon) && !ctx.destroyed) refreshLocationCards(el, ctx); },
    });
  };
  el.addEventListener('click', onLocationAction);
  const ready = Promise.all([
    loadRecentSightings(el, ctx),
    loadMonthlyChart(el, ctx),
    loadHotspotsMap(el, ctx, onSearchSelect),
  ]);

  function cleanup() {
    ctx.destroyed = true;
    el.removeEventListener('click', onSignatureClick);
    el.removeEventListener('click', onLocationAction);
    document.removeEventListener('visibilitychange', onResume);
    disposeSearch();
    disposeFeatured();
    disposeHabitat();
    clearHotspotsMap(ctx);
    // Geef alle openstaande blob-URL's vrij (recent-thumbnails)
    _revokeRecentThumbUrls();
  }
  return { ready, cleanup };
}

// ── Skeleton ───────────────────────────────────────────────
function buildSkeleton() {
  return `
    <!-- App-header: logo + zoekbalk + avatar -->
    <header class="app-header">
      <div class="app-header__logo">
        <img class="app-header__logo-icon" src="${assetUrl('/icons/aviandra-emblem.svg')}" alt="" width="38" height="38">
        <span class="app-header__title aviandra-wordmark">Aviandra</span>
      </div>

      <button type="button" class="app-header__avatar" aria-label="Profiel" data-signature-route="profile">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
          <circle cx="12" cy="7" r="4"/>
        </svg>
      </button>
      ${searchMarkup()}
      <!-- UX-03A: de drie kernactiviteiten, met icoon én woord, via bestaande routes -->
      <nav class="home-core-actions" aria-label="Wat wil je doen?">
        <button type="button" class="home-core-action" data-signature-route="species">${appIcon('binoculars')}<span>Ontdekken</span></button>
        <button type="button" class="home-core-action home-core-action--primary" id="homeCoreObserve">${appIcon('eye')}<span>Waarnemen</span></button>
        <button type="button" class="home-core-action" data-signature-route="sightings">${appIcon('observations')}<span>Mijn collectie</span></button>
      </nav>
    </header>

    <section class="slideshow featured-birds" id="slideshow" aria-label="Foto van de dag">
      <div class="featured-birds__visual">
        <div class="featured-birds__media">
          <div class="featured-birds__fallback" id="featuredBirdFallback" aria-hidden="true"><span>✦</span></div>
          <img id="featuredBirdImage" class="featured-birds__photo" alt="" decoding="async">
        </div>
        <button type="button" id="featuredBirdZoom" aria-label="Vergroot foto"></button>
        <span class="field-photo-label">Gidsfoto</span>
        <div id="featuredBirdCredit" class="featured-photo-info"></div>
        <div class="featured-birds__identification">
          <p class="field-eyebrow">Foto van de dag</p>
          <span class="featured-birds__group" id="featuredBirdGroup"></span>
          <h2 id="featuredBirdName"></h2>
          <em id="featuredBirdLatin"></em>
        </div>
      </div>
      <div class="featured-birds__caption">
        <div class="field-featured-actions">
          <button type="button" class="field-action" data-featured-species><span data-featured-label>Bekijk soortkaart</span> <span aria-hidden="true">›</span></button>
          <details class="field-featured-notes">
            <summary>Veldkenmerken</summary>
            <div class="field-featured-notes__body">
              <div class="field-featured-fact">
                ${appIcon('eye', 'ui-icon field-featured-fact__icon')}
                <div><p id="featuredBirdWhere"></p></div>
              </div>
              <div class="field-featured-fact" hidden>
                ${appIcon('male', 'ui-icon field-featured-fact__icon')}
                <div><strong>Man en vrouw</strong><p id="featuredBirdSexes"></p></div>
              </div>
              <div class="field-featured-fact" hidden>
                ${appIcon('reed', 'ui-icon field-featured-fact__icon')}
                <div><strong>Waar zoeken?</strong><p id="featuredBirdHabitat"></p></div>
              </div>
              <div class="field-featured-fact" hidden>
                ${appIcon('map', 'ui-icon field-featured-fact__icon')}
                <div><strong>Waar in Nederland?</strong><p id="featuredBirdDistribution"></p></div>
              </div>
              <div class="field-featured-fact">
                ${appIcon('calendar', 'ui-icon field-featured-fact__icon')}
                <div><p id="featuredBirdPresence"></p></div>
              </div>
            </div>
          </details>
        </div>
      </div>
    </section>

    <div class="stats-row" id="statsRow">
      ${statTile('stat-species', 'Soorten', 'Jouw lijst', 'checklist', 'data-signature-route="species"')}
      ${statTile('stat-total', 'Waarnemingen', 'Jouw dagboek', 'notebook', 'data-signature-route="journal"')}
      ${statTile('stat-hotspot', 'Hotspots', 'Jouw plekken', 'compass', 'data-home-section="hotspotsSection" aria-controls="hotspotsSection"')}
    </div>

    <!-- Personal shortcuts between the totals and the weather. -->
    <details class="signature-home-intro signature-quick-access" id="homeMoreFeatures">
      <summary class="signature-quick-access__summary" aria-labelledby="homeMoreFeaturesTitle" aria-describedby="homeMoreFeaturesHint">
        <span class="signature-quick-access__icon" aria-hidden="true">${appIcon('binoculars')}</span>
        <span class="signature-quick-access__label">
          <span id="homeMoreFeaturesTitle">Meer ontdekken</span>
          <span id="homeMoreFeaturesHint">Dagboek · Inzichten · Filmstudio · Kaart</span>
        </span>
        <span class="signature-quick-access__chevron" aria-hidden="true"></span>
      </summary>
      <div class="signature-home-links signature-quick-access__links">
        <button data-signature-route="journal" class="signature-home-link" type="button">${appIcon('book')} Birding Journal <span aria-hidden="true">↗</span></button>
        <button data-signature-route="insights" class="signature-home-link" type="button">${appIcon('freq')} Mijn Inzichten <span aria-hidden="true">↗</span></button>
        <button data-signature-route="film" class="signature-home-link signature-home-link--film" type="button">${appIcon('film')} Wildlife Film Studio <span aria-hidden="true">↗</span></button>
        <button data-signature-route="map" class="signature-home-link" type="button">${appIcon('map')} Explorer Map <span aria-hidden="true">↗</span></button>
      </div>
    </details>

    <section class="home-weather" aria-labelledby="homeWeatherTitle">
      <h2 id="homeWeatherTitle">
        <button class="home-weather__jump" type="button" data-home-section="weatherSection" aria-controls="weatherSection">
          <svg class="ui-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M6 18h12a4 4 0 0 0 .7-7.9 6 6 0 0 0-11.4.6A3.7 3.7 0 0 0 6 18Z"/>
          </svg>
          <span>Weer &amp; gouden uur</span><span aria-hidden="true">›</span>
        </button>
      </h2>
      <p class="home-weather__location">${appIcon('pin')}<span id="homeWeatherLocation">Locatie bepalen…</span></p>
      <section class="dash-section" id="weatherSection" tabindex="-1" aria-labelledby="homeWeatherDetailsTitle">
        <div class="section-head">
          <span class="section-head__title" id="homeWeatherDetailsTitle">Weercondities</span>
        </div>
        <div class="dash-section__loading">
          <span class="spinner" aria-hidden="true"></span> Weer laden…
        </div>
      </section>
      <section class="dash-section" id="sunSection">
        <div class="section-head">
          <span class="section-head__title">Gouden uur</span>
        </div>
        <div class="dash-section__loading">
          <span class="spinner" aria-hidden="true"></span> Zonsinformatie laden…
        </div>
      </section>
    </section>

    <!-- Recente waarnemingen -->
    <section class="dash-section" id="recentSection">
      <div class="section-head">
        <span class="section-head__title">Mijn waarnemingen</span>
        <button class="section-head__link" id="allSightingsBtn" aria-label="Alle waarnemingen: zoeken en filteren" data-signature-route="sightings">
          Alle waarnemingen
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>
      </div>
      <div id="recentList" class="recent-list">
        <div class="dash-section__loading" style="padding:var(--space-16);background:var(--surface)">
          <span class="spinner" aria-hidden="true"></span>
        </div>
      </div>
    </section>

    <button class="home-media-link" id="stat-photos" type="button" data-signature-route="media" aria-label="Open Media">
      ${appIcon('media')} <span>Media</span> <span class="stat-tile__value">—</span><span aria-hidden="true">›</span>
    </button>

    <!-- 9:16 cinematic marsh, full lower dashboard background -->
    <section class="ambient-wetland" id="ambientWetland" aria-label="Rustige bewegende natuurachtergrond">
      ${buildAmbientBackdrop()}
      <div class="ambient-wetland__content">
    <!-- Maandgrafiek -->
    <section class="dash-section" id="monthlySection">
      <div class="section-head">
        <span class="section-head__title">Waarnemingen per maand</span>
      </div>
      <div class="dash-section__loading">
        <span class="spinner" aria-hidden="true"></span>
      </div>
    </section>

    <!-- Hotspots minimap -->
    <section class="dash-section" id="hotspotsSection" tabindex="-1" aria-labelledby="homeHotspotsTitle" style="padding-bottom:var(--space-16)">
      <div class="section-head">
        <span class="section-head__title" id="homeHotspotsTitle">Mijn hotspots</span>
      </div>
      <div class="dash-section__loading">
        <span class="spinner" aria-hidden="true"></span>
      </div>
    </section>
      </div>
      <button class="ambient-wetland__motion-toggle" id="ambientWetlandToggle"
        type="button" aria-pressed="false"
        aria-label="Pauzeer bewegende natuurachtergrond">Ⅱ</button>
    </section>
  `;
}


// ── Recente waarnemingen thumbnail-URLs ─────────────────────
// Bijhouden zodat cleanup() ze kan vrijgeven ook als load/error
// event al gevuurd was vóór de listener werd gekoppeld.
let _recentThumbUrls = [];

function _revokeRecentThumbUrls() {
  _recentThumbUrls.forEach(revokePhotoUrl);
  _recentThumbUrls = [];
}

// ══════════════════════════════════════════════════════════
// STATISTIEKEN
// ══════════════════════════════════════════════════════════
async function loadStats(el, ctx) {
  try {
    const sightings  = (await getSightings()).filter(Boolean);
    if (ctx.destroyed) return;
    // UX-03R: 'Soorten' = soorten op je lijst (centrale telregel), gelijk aan Profiel › Mijn lijsten
    const speciesSet = speciesTally(sightings).counting;
    const photoCount = sightings.reduce((n, s) => n + (s.photoIds?.length || 0), 0);

    setStatVal(el, 'stat-species', speciesSet.size);
    setStatVal(el, 'stat-total',   sightings.length);
    setStatVal(el, 'stat-photos',  photoCount);
  } catch (_) {
    if (ctx.destroyed) return;
    ['stat-species','stat-total','stat-photos']
      .forEach(id => setStatVal(el, id, '—'));
  }
}

function setStatVal(el, id, val) {
  const node = el.querySelector(`#${id} .stat-tile__value`);
  if (node) node.textContent = val;
}

// ══════════════════════════════════════════════════════════
// ZON / GOLDEN HOUR  (SunCalc.js)
// ══════════════════════════════════════════════════════════
function getSunCalc() {
  if (window.SunCalc) return Promise.resolve(window.SunCalc);
  const script = document.getElementById('sunCalcScript');
  if (!script) return Promise.resolve(null);
  return new Promise(resolve => {
    const finish = () => {
      clearTimeout(timer);
      script.removeEventListener('load', finish);
      script.removeEventListener('error', finish);
      resolve(window.SunCalc);
    };
    const timer = setTimeout(finish, 3500);
    script.addEventListener('load', finish);
    script.addEventListener('error', finish);
  });
}

async function loadSunInfo(el, ctx, located) {
  const section = el.querySelector('#sunSection');
  if (!section) return;

  const [location, SC] = await Promise.all([located, getSunCalc()]);
  if (ctx.destroyed) return;
  if (location.state === 'none') {
    section.querySelector('.dash-section__loading')?.replaceWith(Object.assign(document.createElement('div'), {
      className: 'dash-section__error sun-nolocation', textContent: 'Zonstijden volgen zodra je locatie bekend is (zie Weercondities).' }));
    return;
  }
  const { lat, lon } = location;
  let places = [];
  try { places = loadPlaces(); } catch (_) { /* plekken niet leesbaar: algemene omschrijving */ }
  const place = weatherPlace({ ...location, places });
  const now = new Date();

  if (!SC) {
    section.querySelector('.dash-section__loading').outerHTML =
      `<div class="dash-section__error">Zonsinformatie niet beschikbaar</div>`;
    return;
  }

  const times      = SC.getTimes(now, lat, lon);
  const sunrise    = times.sunrise;
  const sunset     = times.sunset;
  const ghMornEnd  = times.goldenHourEnd;
  const ghEveStart = times.goldenHour;

  const isGoldenNow = (now >= sunrise   && now <= ghMornEnd) ||
                      (now >= ghEveStart && now <= sunset);

  const loader = section.querySelector('.dash-section__loading');
  if (loader) {
    loader.outerHTML = `
      <div class="sun-card">
        <div class="sun-row">
          <div class="sun-item">
            <svg class="sun-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <circle cx="12" cy="12" r="5"/>
              <line x1="12" y1="1"  x2="12" y2="3"/>
              <line x1="12" y1="21" x2="12" y2="23"/>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
              <line x1="1" y1="12" x2="3" y2="12"/>
              <line x1="21" y1="12" x2="23" y2="12"/>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
            </svg>
            <div class="sun-label">Zonsopgang</div>
            <div class="sun-time">${fmtTime(sunrise)}</div>
            <div class="sun-sub golden">🌅 Golden t/m ${fmtTime(ghMornEnd)}</div>
          </div>
          <div class="sun-divider"></div>
          <div class="sun-item">
            <svg class="sun-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
            <div class="sun-label">Zonsondergang</div>
            <div class="sun-time">${fmtTime(sunset)}</div>
            <div class="sun-sub golden">🌇 Golden v.a. ${fmtTime(ghEveStart)}</div>
          </div>
        </div>
        ${isGoldenNow ? `<div class="golden-now">✨ Golden hour nu actief — perfecte lichtomstandigheden</div>` : ''}
        <div class="sun-location" data-location-kind="${escHtml(place.kind)}">📍 ${escHtml(place.text)}${place.kind === 'gps' ? '' : ` · ${escHtml(place.hint)}`}</div>
      </div>
    `;
  }
}

// ══════════════════════════════════════════════════════════
// WEER  (Open-Meteo, geen API key)
// ══════════════════════════════════════════════════════════
const WMO_CODES = {
  0:'Helder', 1:'Overwegend helder', 2:'Gedeeltelijk bewolkt', 3:'Bewolkt',
  45:'Mist', 48:'Rijpmist',
  51:'Lichte motregen', 53:'Matige motregen', 55:'Dichte motregen',
  56:'Lichte aanvriezende motregen', 57:'Dichte aanvriezende motregen',
  61:'Lichte regen', 63:'Matige regen', 65:'Zware regen',
  66:'Lichte ijsregen', 67:'Zware ijsregen',
  71:'Lichte sneeuw', 73:'Matige sneeuw', 75:'Zware sneeuw', 77:'Motsneeuw',
  80:'Lichte buien', 81:'Matige buien', 82:'Zware buien',
  85:'Lichte sneeuwbuien', 86:'Zware sneeuwbuien',
  95:'Onweer', 96:'Onweer met hagel', 99:'Zwaar onweer',
};

const WMO_ICON = {
  0:'☀️', 1:'🌤', 2:'⛅', 3:'☁️',
  45:'🌫', 48:'🌫',
  51:'🌦', 53:'🌦', 55:'🌧', 56:'🌧', 57:'🌧',
  61:'🌧', 63:'🌧', 65:'🌧',
  66:'🌧', 67:'🌧',
  71:'❄️', 73:'❄️', 75:'❄️', 77:'❄️',
  80:'🌦', 81:'🌧', 82:'🌧', 85:'❄️', 86:'❄️',
  95:'⛈', 96:'⛈', 99:'⛈',
};

const LOCATION_ACTIONS = `<div class="location-actions">
  <button type="button" class="location-action" data-location-action="pick">Kies zelf een plek</button></div>`;

async function loadWeather(el, ctx, located) {
  const section = el.querySelector('#weatherSection');
  if (!section) return;

  const loader = section.querySelector('.dash-section__loading');

  let location;
  try {
    location = await located;
    if (ctx.destroyed) return;
    if (location.state === 'none') {
      // GPS-01: geen weer voor een verzonnen plek; eerlijke reden en een handmatige keuze.
      if (loader) loader.outerHTML = `<div class="weather-card weather-card--nolocation" role="status">
        <p class="weather-nolocation" data-location-reason="${escHtml(location.reason || 'unavailable')}">${escHtml(noLocationText(location.reason))}</p>
        ${LOCATION_ACTIONS}</div>`;
      return;
    }
    const { lat, lon } = location;
    // ± 1 km-cel: binnen 15 min hetzelfde weer hergebruiken (minder verzoeken, minder batterij).
    const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
    let data = weatherCache?.key === key && Date.now() - weatherCache.at < WEATHER_TTL_MS ? weatherCache.data : null;
    if (!data) {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}` +
        `&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,relative_humidity_2m,is_day` +
        `&wind_speed_unit=ms&timezone=auto`;
      const res  = await fetch(url);
      if (!res.ok) throw new Error('Weerdata niet beschikbaar');
      data = await res.json();
      weatherCache = { key, at: Date.now(), data };
    }
    if (ctx.destroyed) return;
    const c    = data.current || {};
    const code = c.weather_code;
    // WEE-01: plaats zonder coördinaten (eigen plek binnen 3 km, anders "je huidige omgeving").
    let places = [];
    try { places = loadPlaces(); } catch (_) { /* plekken niet leesbaar: algemene omschrijving */ }
    const place = weatherPlace({ ...location, places });
    const degrees = value => Number.isFinite(Number(value)) && value !== null ? `${Math.round(value)}°C` : '—';
    const icon = (code === 0 || code === 1) && c.is_day === 0 ? '🌙' : WMO_ICON[code] || '🌡';
    const desc = WMO_CODES[code] || 'Onbekend';
    const [summary, ...tips] = weatherBirdTips(code, c.wind_speed_10m, c.is_day);

    if (loader) {
      loader.outerHTML = `
        <div class="weather-card">
          ${weatherPlaceMarkup(place)}
          <div class="weather-main">
            <span class="weather-icon" role="img" aria-label="${desc}">${icon}</span>
            <div>
              <div class="weather-temp">${degrees(c.temperature_2m)}</div>
              <div class="weather-desc">${desc}</div>
            </div>
            <div class="weather-feels">Voelt als ${degrees(c.apparent_temperature)}</div>
          </div>
          <div class="weather-meta">
            ${windMarkup(c.wind_speed_10m, c.wind_direction_10m)}
            ${Number.isFinite(Number(c.relative_humidity_2m)) && c.relative_humidity_2m !== null ? `<span>💧 ${Math.round(c.relative_humidity_2m)}%</span>` : ''}
          </div>
          <div class="weather-tip">
            <strong><span aria-hidden="true">${appIcon('bird')}</span>${summary}</strong>
            ${tips.length ? `<ul>${tips.map(tip => `<li>${tip}</li>`).join('')}</ul>` : ''}
          </div>
          ${place.kind === 'gps' ? '' : LOCATION_ACTIONS}
        </div>
      `;
    }
  } catch (_) {
    if (ctx.destroyed) return;
    if (loader) loader.outerHTML = `<div class="dash-section__error" role="status">Weer niet beschikbaar</div>
      ${location?.state === 'gps' ? '' : LOCATION_ACTIONS}`;
  }
}

function weatherBirdTips(code, wind, isDay) {
  if ([95, 96, 99].includes(code)) return ['Onweer · stel fotograferen uit', 'Schuil in een gebouw of gesloten auto.'];
  if ([56, 57, 66, 67].includes(code)) return ['Kans op gladheid · stel fotograferen uit.'];
  if (isDay === 0) return ['Donker · wacht op daglicht', 'Laat flitslicht uit bij wilde vogels.'];

  const windTip = 'Veel wind? Zoek beschutting en verkort de sluitertijd.';
  if (code === 0 || code === 1) return [
    'Helder licht · let op lichte veren',
    'Controleer het histogram op uitgebeten wit.',
    wind >= 6 ? windTip : 'Zacht ochtend- of avondlicht geeft minder harde schaduwen.',
  ];
  if (code === 2 || code === 3) return [
    'Bewolking dempt licht · Auto ISO',
    'Probeer 1/800 s op een zitplek of 1/2000 s in vlucht.',
    wind >= 6 ? windTip : 'Open het diafragma voor meer licht.',
  ];
  if (code === 45 || code === 48) return [
    'Mist · weinig contrast',
    'Gebruik een klein scherpstelpunt op kop of oog.',
    'Controleer of een lichte mistachtergrond te donker uitvalt.',
  ];
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return [
    'Regen of buien · fotografeer beschut',
    'Probeer 1/1000 s met Auto ISO bij een actieve vogel.',
    'Gebruik een zonnekap en bescherm camera en lens tegen regen.',
  ];
  if ([71, 73, 75, 77, 85, 86].includes(code)) return [
    'Sneeuw · let op de belichting',
    'Oogt sneeuw grijs? Probeer positieve belichtingscompensatie.',
    'Controleer daarna of er nog detail zit in de lichte delen.',
  ];
  return ['Controleer het licht ter plekke', 'Kies je sluitertijd op basis van de beweging van de vogel.'];
}

// ══════════════════════════════════════════════════════════
// RECENTE WAARNEMINGEN — met foto-thumbnail + badge
// ══════════════════════════════════════════════════════════
async function loadRecentSightings(el, ctx) {
  const listEl = el.querySelector('#recentList');
  if (!listEl) return;

  // Wis vorige thumbnail-URLs (bij hergebruik van dezelfde module-instantie)
  _revokeRecentThumbUrls();

  try {
    const all = (await getSightings()).filter(Boolean);
    if (ctx.destroyed) return;
    const recent = [...all]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 6);

    if (recent.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state" style="background:var(--surface);border-radius:var(--r-card);padding:var(--space-24)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4">
            <path d="M3 12 Q6 6 12 8 Q16 5 21 3 Q19 11 13 12 Q9 13 7 18Z"/>
          </svg>
          <p>Hier komen de vogels die je zelf hebt gezien of gehoord.</p>
        </div>
      `;
      return;
    }

    // Haal thumbnails asynchroon op per sighting
    const results = await Promise.all(recent.map(s => buildRecentItem(s)));
    if (ctx.destroyed) {
      // Geef alle gegenereerde blob-URLs vrij: we gaan ze niet in de DOM zetten
      results.forEach(r => {
        if (r.blobUrl) revokePhotoUrl(r.blobUrl);
      });
      return;
    }
    listEl.innerHTML = results.map(r => r.html).join('');

    // Registreer blob-URLs in de module-level tracker zodat cleanup() ze
    // altijd kan vrijgeven, ook als load/error al gevuurd was vóór koppeling.
    results.forEach(r => {
      if (r.blobUrl) _recentThumbUrls.push(r.blobUrl);
    });

    // Koppel deferred revoke aan elk img-element ná DOM-plaatsing.
    // Als load/error al gevuurd was (img reeds gecached), wordt de URL
    // toch vrijgegeven via _revokeRecentThumbUrls() in cleanup().
    listEl.querySelectorAll('.recent-item__thumb img').forEach(img => {
      const url = img.src;
      if (!url || !url.startsWith('blob:')) return;
      const revoke = () => {
        // Verwijder uit tracker zodat cleanup() hem niet dubbel intrekt
        const idx = _recentThumbUrls.indexOf(url);
        if (idx !== -1) _recentThumbUrls.splice(idx, 1);
        revokePhotoUrl(url);
      };
      img.addEventListener('load',  revoke, { once: true });
      img.addEventListener('error', revoke, { once: true });
    });

  } catch (_) {
    listEl.innerHTML = `<div class="dash-section__error" style="padding:var(--space-12);background:var(--surface);border-radius:var(--r-card)">Waarnemingen niet beschikbaar</div>`;
  }
}

async function buildRecentItem(s) {
  let thumbHtml = '';
  let blobUrl   = null; // bijhouden zodat caller het kan vrijgeven bij destroyed

  // Probeer eerste foto-thumbnail te laden
  // URL wordt NIET hier ingetrokken — dat doet de caller via DOM event listeners
  if (s.photoIds?.length) {
    try {
      const db = await getDB();
      const tx = db.transaction('photos', 'readonly');
      const photos = tx.objectStore('photos');
      for (const id of s.photoIds) {
        const photo = await txGet(photos, id);
        if (!(photo?.blob?.type || photo?.type || '').startsWith('image/')) continue;
        const url = getPhotoUrl(photo);
        if (!url) continue;
        blobUrl = url;
        thumbHtml = `<img src="${url}" alt="" loading="lazy" decoding="async">`;
        break;
      }
    } catch (_) {}
  }

  const thumbContent = thumbHtml
    ? thumbHtml
    : `<span class="bird-placeholder" aria-hidden="true">${appIcon('bird')}</span>`;

  const thumbClass = thumbHtml
    ? 'recent-item__thumb'
    : 'recent-item__thumb recent-item__thumb--empty';

  const badge = certBadge(s.certainty);

  const html = `
    <button type="button" class="recent-item" data-home-sighting="${escHtml(String(s.id))}">
      <span class="${thumbClass}">${thumbContent}</span>
      <span class="recent-item__body">
        <span class="recent-item__name">${escHtml(s.speciesName || 'Onbekend')}</span>
        <span class="recent-item__meta">
          ${fmtDate(s.date)}${s.locationName ? ` · ${escHtml(s.locationName)}` : ''}
        </span>
      </span>
      ${badge ? `<span class="recent-item__badge">${badge}</span>` : ''}
    </button>
  `;

  return { html, blobUrl };
}

function certBadge(certainty) {
  if (!certainty) return '';
  const map = {
    'zeker':        { cls: 'certain',  label: 'Zeker' },
    'waarschijnlijk':{ cls: 'probable', label: 'Waarschijnlijk' },
    'onzeker':      { cls: 'uncertain',label: 'Onzeker' },
  };
  const entry = map[certainty?.toLowerCase()];
  if (!entry) return '';

  const checkIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
  const warnIcon  = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;

  const icon = entry.cls === 'certain' ? checkIcon : warnIcon;
  return `<span class="certainty-badge certainty-badge--${entry.cls}">${icon}${entry.label}</span>`;
}

// ══════════════════════════════════════════════════════════
// MAANDGRAFIEK  (native SVG, geen Chart.js)
// ══════════════════════════════════════════════════════════
async function loadMonthlyChart(el, ctx) {
  const section = el.querySelector('#monthlySection');
  if (!section) return;
  const loader = section.querySelector('.dash-section__loading');

  try {
    const sightings = (await getSightings()).filter(Boolean);
    if (ctx.destroyed) return;

    // Bouw bucket: laatste 12 maanden
    const now    = new Date();
    const monthsByKey = new Map();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthsByKey.set(key, {
        key,
        label: d.toLocaleDateString('nl-NL', { month: 'short' }),
        name: d.toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' }),
        methods: { seen: 0, heard: 0, both: 0, unrecorded: 0 },
        count: 0,
      });
    }

    for (const s of sightings) {
      const key = validDay(s.date)?.slice(0, 7); // "YYYY-MM", gelijk aan het Dagboek
      const bucket = monthsByKey.get(key);
      if (!bucket) continue;
      const method = observationMethodKey(s);
      bucket.methods[method]++;
      bucket.count++;
    }

    const months = [...monthsByKey.values()];
    const maxCount = Math.max(...months.map(m => m.count));

    // Lege staat: geen sightings überhaupt, of alle buiten het 12-maands venster
    if (maxCount === 0) {
      const msg = sightings.length === 0
        ? 'Nog geen waarnemingen om te tonen'
        : 'Geen waarnemingen in de afgelopen 12 maanden';
      if (loader) loader.outerHTML = `<div class="chart-empty">${msg}</div>`;
      return;
    }

    const hasUnrecorded = months.some(month => month.methods.unrecorded);
    const methods = MONTHLY_METHODS.filter(([method]) => method !== 'unrecorded' || hasUnrecorded);

    // SVG-afmetingen — PAD_T = 14 geeft ruimte voor count-labels boven hoogste balk
    const W = 584, H = 155, PAD_L = 26, PAD_B = 20, PAD_T = 14, PAD_R = 8;
    const chartW = W - PAD_L - PAD_R;
    const chartH = H - PAD_B - PAD_T;
    const barW   = Math.floor(chartW / months.length);
    const barGap = Math.max(2, Math.floor(barW * 0.18));
    const barNet = barW - barGap;

    // Y-rasterlijnen (max 4)
    const gridSteps = Math.min(maxCount, 4);
    const gridLines = [];
    for (let g = 1; g <= gridSteps; g++) {
      const val = Math.round((maxCount / gridSteps) * g);
      const y   = PAD_T + chartH - Math.round((val / maxCount) * chartH);
      gridLines.push({ y, val });
    }

    const gridSvg = gridLines.map(gl =>
      `<line x1="${PAD_L}" y1="${gl.y}" x2="${W - PAD_R}" y2="${gl.y}" class="chart-grid"/>
       <text x="${PAD_L - 3}" y="${gl.y + 4}" class="chart-axis-y">${gl.val}</text>`
    ).join('');

    const barsSvg = months.map((m, i) => {
      const x      = PAD_L + i * barW;
      const barX   = x + barGap / 2;
      const barH   = m.count === 0 ? 2 : Math.max(3, Math.round((m.count / maxCount) * chartH));
      const y      = PAD_T + chartH - barH;
      const isLast = i === months.length - 1;
      const labelX = x + barW / 2;
      const block = `x="${barX}" y="${y}" width="${barNet}" height="${barH}" rx="2"`;
      let bottom = PAD_T + chartH;
      const segments = methods.filter(([method]) => m.methods[method]).map(([method]) => {
        const height = barH * m.methods[method] / m.count;
        bottom -= height;
        return `<rect x="${barX}" y="${bottom}" width="${barNet}" height="${height}"
                      class="chart-bar chart-method--${method}"/>`;
      }).join('');
      const label = methods.map(([method, title]) => `${title}: ${m.methods[method]}`).join(' · ');
      return `
        ${m.count
          ? `<clipPath id="home-month-bar-${i}"><rect ${block}/></clipPath>
             <g clip-path="url(#home-month-bar-${i})"><title>${m.name} · ${label}</title>${segments}</g>`
          : `<rect ${block} class="chart-bar--zero"/>`}
        ${(i % 2 === 0 || isLast) ? `<text x="${labelX}" y="${H - 4}" class="chart-axis-x">${m.label}</text>` : ''}
        ${m.count > 0 ? `<text x="${labelX}" y="${y - 3}" class="chart-value">${m.count}</text>` : ''}
      `;
    }).join('');

    const svg = `
      <svg class="monthly-chart" viewBox="0 0 ${W} ${H}"
           role="img" aria-label="Waarnemingen per maand">
        ${gridSvg}
        <line x1="${PAD_L}" y1="${PAD_T}" x2="${PAD_L}" y2="${PAD_T + chartH}" class="chart-axis-line"/>
        <line x1="${PAD_L}" y1="${PAD_T + chartH}" x2="${W - PAD_R}" y2="${PAD_T + chartH}" class="chart-axis-line"/>
        ${barsSvg}
      </svg>
    `;
    const left = PAD_L / W * 100;
    const right = (W - PAD_L - barW * months.length) / W * 100;
    const monthButtons = `<div class="chart-month-actions" role="group" aria-label="Open een maand in het Dagboek"
      style="inset-inline:${left}% ${right}%">${months.map(month => month.count
      ? `<button type="button" data-home-month="${month.key}" aria-label="Open ${month.name} in Dagboek, ${month.count} ${month.count === 1 ? 'waarneming' : 'waarnemingen'}"></button>`
      : '<span aria-hidden="true"></span>').join('')}</div>`;

    const legend = `<ul class="chart-key" aria-label="Waarnemingswijzen">${methods.map(([method, label]) =>
      `<li><span class="chart-key__swatch chart-method--${method}" aria-hidden="true"></span>${label}</li>`
    ).join('')}</ul>`;
    const counts = `<details class="chart-counts">
      <summary>Bekijk aantallen per maand</summary>
      <table aria-label="Aantallen per waarnemingswijze en maand">
        <thead><tr><th scope="col">Maand</th>${methods.map(([, label]) =>
          `<th scope="col">${label}</th>`).join('')}</tr></thead>
        <tbody>${[...months].reverse().map(month =>
          `<tr><th scope="row">${month.count
            ? `<button type="button" data-home-month="${month.key}" aria-label="Bekijk waarnemingen van ${month.name}">${month.name} <span aria-hidden="true">›</span></button>`
            : month.name}</th>${methods.map(([method]) =>
            `<td>${month.methods[method]}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </details>`;

    if (ctx.destroyed) return;
    if (loader) loader.outerHTML = `<div class="chart-wrap">
      <div class="chart-viewport"><div class="chart-plot" style="min-width:${W}px">${svg}${monthButtons}</div></div>${legend}
      <p class="chart-month-hint">Tik op een balk om die maand in je Dagboek te openen.</p>
      ${counts}
    </div>`;
    const viewport = section.querySelector('.chart-viewport');
    if (viewport) viewport.scrollLeft = ctx.chartScroll ?? viewport.scrollWidth;
    const details = section.querySelector('.chart-counts');
    if (details) {
      details.open = Boolean(ctx.monthsOpen);
      details.addEventListener('toggle', () => ctx.rememberTarget?.({ monthsOpen: details.open }));
    }

  } catch (_) {
    if (ctx.destroyed) return;
    if (loader) loader.outerHTML = `<div class="dash-section__error">Grafiek niet beschikbaar</div>`;
  }
}

// ══════════════════════════════════════════════════════════
// HOTSPOTS MINIMAP
// ══════════════════════════════════════════════════════════
function clearHotspotsMap(ctx) {
  ctx.hotspotObserver?.disconnect();
  clearTimeout(ctx.hotspotTimer);
  clearTimeout(ctx.hotspotResize);
  ctx.hotspotMap?.remove();
  ctx.hotspotMap = null;
}

function showHotspotPreview(section, ctx, points, onSearchSelect) {
  // The section is below Home's first screen; only fetch tiles once it is on screen.
  const preview = section.querySelector('#homeHotspotMap');
  const status = section.querySelector('#hotspotMapStatus');
  const showMap = async () => {
    if (ctx.destroyed || !preview?.isConnected) return;
    ctx.hotspotObserver?.disconnect();
    if (navigator.onLine === false) {
      status.textContent = 'Offline: je opgeslagen locaties staan hieronder. Kaarttegels vereisen internet.';
      return;
    }
    try {
      await Promise.race([
        ensureLeaflet(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('CDN timeout')), 6500)),
      ]);
      if (ctx.destroyed || !preview.isConnected) return;
      const L = window.L;
      const map = L.map(preview, {
        zoomControl: false, attributionControl: true,
        dragging: false, scrollWheelZoom: false, doubleClickZoom: false,
        boxZoom: false, touchZoom: false, keyboard: false, tap: false,
      });
      ctx.hotspotMap = map;
      const tiles = L.tileLayer(LAYERS.kaart.url, { ...LAYERS.kaart.options, maxZoom: 18 }).addTo(map);
      const hideNotice = () => {
        if (ctx.destroyed || !preview.isConnected) return;
        clearTimeout(ctx.hotspotTimer);
        status.hidden = true;
      };
      tiles.on('load', hideNotice);
      tiles.on('tileerror', () => {
        if (!ctx.destroyed && !status.hidden) {
          status.textContent = 'Kaarttegels niet bereikbaar; je locaties staan hieronder.';
        }
      });
      ctx.hotspotTimer = setTimeout(() => {
        if (!ctx.destroyed && !status.hidden) {
          status.textContent = 'Kaarttegels niet bereikbaar; je locaties staan hieronder.';
        }
      }, 7000);
      for (const point of points) {
        const marker = L.circleMarker([point.lat, point.lon], {
          radius: Math.min(16, 7 + Math.sqrt(point.count) * 2),
          color: '#ffffff', weight: 2, fillColor: point.favorite ? '#b17923' : '#078866', fillOpacity: 1,
        }).addTo(map);
        marker.bindTooltip(escHtml(point.name + ' · ' + point.count + ' waarneming' +
          (point.count === 1 ? '' : 'en')), { direction: 'top' });
        marker.on('click', () => {
          if (!ctx.destroyed && point.sightingId) {
            onSearchSelect?.({ route: 'map', sightingId: point.sightingId });
          }
        });
      }
      if (points.length === 1) map.setView([points[0].lat, points[0].lon], 15);
      else map.fitBounds(points.map(point => [point.lat, point.lon]), { padding: [26, 26], maxZoom: 15 });
      ctx.hotspotResize = setTimeout(() => {
        if (!ctx.destroyed && preview.isConnected) map.invalidateSize();
      }, 100);
    } catch (_) {
      if (ctx.destroyed || !preview.isConnected) return;
      ctx.hotspotMap?.remove();
      ctx.hotspotMap = null;
      status.textContent = 'De kaart kan nu niet laden; je opgeslagen locaties staan hieronder.';
    }
  };
  if ('IntersectionObserver' in window) {
    ctx.hotspotObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) showMap();
    }, { rootMargin: '250px' });
    ctx.hotspotObserver.observe(preview);
  } else showMap();
}

async function loadHotspotsMap(el, ctx, onSearchSelect) {
  const section = el.querySelector('#hotspotsSection');
  if (!section) return;
  const loader = section.querySelector('.dash-section__loading');

  try {
    const sightings = (await getSightings()).filter(Boolean);
    if (ctx.destroyed || !section.isConnected) return;
    const places = loadPlaces();
    const hasFavorites = places.some(place => place.favorite === true);
    const currentYear = new Date().getFullYear();
    const years = [...new Set([currentYear, ...availableYears(sightings)])].sort((a, b) => b - a);
    const yearSelect = section.querySelector('.section-head');
    yearSelect.insertAdjacentHTML('beforeend', `
      <label class="hotspot-year"><span class="sr-only">Jaar voor hotspots</span>
        <select id="hotspotYear">${years.map(year => `<option value="${year}">${year}</option>`).join('')}</select>
      </label>`);
    const select = yearSelect.querySelector('#hotspotYear');
    select.value = years.includes(ctx.hotspotYear) ? ctx.hotspotYear : currentYear;
    loader?.remove();
    section.insertAdjacentHTML('beforeend', '<div class="hotspot-wrap"></div>');
    const wrap = section.querySelector('.hotspot-wrap');

    const paint = () => {
      clearHotspotsMap(ctx);
      const year = select.value;
      const points = groupHotspots(sightings.filter(sighting => validDay(sighting.date)?.startsWith(year)), places);
      const eligible = hasFavorites ? points.filter(point => point.favorite) : points;
      const displayed = eligible.slice(0, 3);
      const locations = eligible.length;
      const observations = eligible.reduce((total, point) => total + point.count, 0);
      setStatVal(el, 'stat-hotspot', locations);
      wrap.dataset.hotspotCount = locations;
      const listing = displayed.map(point => {
        const species = point.speciesNames.slice(0, 2).join(' · ') || 'Vogelwaarneming';
        return `<button type="button" class="hotspot-place" data-home-hotspot-sighting="${escHtml(point.sightingId || '')}"
          aria-label="Open ${escHtml(point.name)} op de kaart, ${point.visits} ${point.visits === 1 ? 'bezoekdag' : 'bezoekdagen'}">
          <span class="hotspot-place__pin" aria-hidden="true">${appIcon(point.favorite ? 'star' : 'pin')}</span>
          <span class="hotspot-place__details"><strong>${escHtml(point.name)}</strong><small>${escHtml(species)}</small></span>
          <span class="hotspot-place__count" aria-hidden="true">${point.visits}<small>${point.visits === 1 ? 'dag' : 'dagen'}</small></span>
        </button>`;
      }).join('');
      const label = hasFavorites ? 'Favorieten met een bezoek' : 'Meest bezochte plekken';
      wrap.innerHTML = `
        ${displayed.length ? `<div id="homeHotspotMap" class="hotspot-map hotspot-map--live" role="region"
          aria-label="Overzichtskaart met ${displayed.length} plekken">
          <p class="hotspot-map-status" id="hotspotMapStatus" role="status">Kaart laden…</p>
        </div>
        <div class="hotspot-meta" aria-live="polite">
          <strong>${label}</strong>
          <span>${locations} locatie${locations === 1 ? '' : 's'} · ${observations} waarneming${observations === 1 ? '' : 'en'} met GPS</span>
        </div>
        <div class="hotspot-location-list" aria-label="${label}, op volgorde van bezoekdagen">${listing}</div>`
          : `<p class="hotspot-meta" aria-live="polite">${hasFavorites
            ? 'Geen bezoeken aan je favoriete plekken in dit jaar.'
            : 'Geen waarnemingen met GPS in dit jaar.'}</p>`}
        ${!hasFavorites && displayed.length ? '<p class="hotspot-more">Tik op de ster bij een kaartpin om een plek te bewaren.</p>' : ''}
        <button type="button" class="hotspot-open" data-signature-route="map" data-map-favorites>Alle favoriete plekken</button>
        <button type="button" class="hotspot-open" data-signature-route="map">Bekijk volledige kaart</button>
      `;
      if (displayed.length) showHotspotPreview(section, ctx, displayed, onSearchSelect);
    };
    select.addEventListener('change', () => {
      ctx.rememberTarget?.({ hotspotYear: Number(select.value) });
      paint();
    });
    paint();
  } catch (_) {
    if (ctx.destroyed) return;
    setStatVal(el, 'stat-hotspot', '—');
    if (loader?.isConnected) loader.outerHTML = '<div class="dash-section__error">Je hotspots konden niet worden geladen.</div>';
  }
}

// ══════════════════════════════════════════════════════════
// HELPERS
// ══════════════════════════════════════════════════════════
/** GPS-01: één gedeelde locatiebepaling voor zon en weer. */
function loadLocationCards(el, ctx, { fresh = false } = {}) {
  ctx.locationAt = Date.now();
  const status = el.querySelector('#homeWeatherLocation');
  status.textContent = 'Locatie bepalen…';
  const located = resolveLocation({ fresh }).then(location => {
    if (ctx.destroyed) return location;
    ctx.location = location;
    const place = weatherPlace(location);
    status.textContent = place ? `${place.text} · ${place.hint}` : 'Locatie niet beschikbaar';
    return location;
  });
  loadSunInfo(el, ctx, located);
  loadWeather(el, ctx, located);
}

function refreshLocationCards(el, ctx, options) {
  const loaders = { sunSection: 'Zonsinformatie laden…', weatherSection: 'Weer laden…' };
  for (const [id, text] of Object.entries(loaders)) {
    const section = el.querySelector('#' + id);
    if (!section) continue;
    [...section.children].filter(child => !child.classList.contains('section-head')).forEach(child => child.remove());
    section.insertAdjacentHTML('beforeend', `<div class="dash-section__loading"><span class="spinner" aria-hidden="true"></span> ${text}</div>`);
  }
  loadLocationCards(el, ctx, options);
}

function fmtTime(date) {
  if (!date || isNaN(date)) return '—';
  return date.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
}

function fmtDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
}

function txGet(store, key) {
  return new Promise((resolve, reject) => {
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror   = () => reject(req.error);
  });
}

// ── SVG icon helpers ───────────────────────────────────────
function statTile(id, label, description, icon, action) {
  return `
    <button class="stat-tile" id="${id}" type="button" ${action}>
      <span class="stat-tile__top">
        <span class="stat-tile__icon">${appIcon(icon)}</span>
        <span class="stat-tile__value">—</span>
      </span>
      <span class="stat-tile__label">${label}</span>
      <span class="stat-tile__description">${description}</span>
    </button>
  `;
}
