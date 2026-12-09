/**
 * AVIANDRA — App bootstrap & router
 * src/app.js
 *
 * Verantwoordelijk voor:
 * - Routes registreren
 * - Navigatie aansturen
 * - FAB zichtbaarheid
 * - Schermen lazy-laden
 */

import { installNavigation, recordRoute } from './services/navigation.js';

import { renderHome }       from './features/home/view.js';
import { renderSpecies }    from './features/species/view.js';
import { speciesById } from './features/species/guideViews.js';
import { renderSightings }  from './features/sightings/view.js';
import { renderMap, getMapView }        from './features/map/view.js';
import { renderProfile }    from './features/profile/view.js';
import { renderMedia }      from './features/media/view.js';
import { renderJournal }    from './features/journal/view.js';
import { renderInsights }   from './features/insights/view.js';
import { renderFilmStudio } from './features/film/view.js';
import { renderIdentify } from './features/identify/view.js';
import { renderPhotography } from './features/photography/view.js';
import { openAddSheet }     from './features/sightings/addSheet.js';
import { openQuickAdd }      from './features/sightings/quickAdd.js';
import { holdTabPresence, withDataLock } from './data/dataLock.js';
import { recoverOperations, hasPendingMarker } from './data/opJournal.js';
import { initPlaces }        from './data/places.js';
import { startLocation }     from './services/location.js';
import { OBSERVATION_METHOD_COLORS } from './features/sightings/evidence.js';
import { drawAccountButton } from './features/profile/avatar.js';
import { isObservationExample, observationExample } from './features/sightings/observationExample.js';
import { appIcon } from './utils/icons.js';
import { t, th } from './services/locale.js';

const startupUrl = new URL(location.href);
const example = isObservationExample(startupUrl) ? observationExample : null;

for (const [method, color] of Object.entries(OBSERVATION_METHOD_COLORS)) {
  document.documentElement.style.setProperty('--method-' + method, color);
}

// Herstel 2B (import met oude tabbladstand): elk open Aviandra-tabblad meldt zich aan.
if (!example) holdTabPresence();

// ── Routes ────────────────────────────────────────────────
const ROUTES = {
  home:      { render: renderHome,      fab: true  },
  species:   { render: renderSpecies,   fab: true  },
  sightings: { render: renderSightings, fab: true  },
  map:       { render: renderMap,       fab: true  },
  profile:   { render: renderProfile,   fab: true  },
  media:     { render: renderMedia,     fab: true  },
  journal:   { render: renderJournal,   fab: true  },
  insights:  { render: renderInsights,  fab: true  },
  film:      { render: renderFilmStudio, fab: true  },
  photography: { render: renderPhotography, fab: true },
  identify:  { render: renderIdentify,  fab: true  },
};

let currentRoute  = null;
let currentEntry;
let currentDepth = 0;
let currentTarget = {};
const routeViews = new Map();
let currentCleanup = null; // cleanup-functie van het huidige scherm (bijv. renderHome)
const backBar = document.getElementById('appBackBar');
const backButton = document.getElementById('appBack');
const observationTitle = document.getElementById('appObservationTitle');
const observationTitleText = document.getElementById('appObservationTitleText');
const speciesBrand = document.getElementById('appSpeciesBrand');
const accountButton = document.getElementById('appAccountButton');
const refreshTargets = {
  species: ['speciesId', 'detailReturn'],
  sightings: ['sightingId', 'speciesId'],
  map: ['placeId', 'sightingId', 'placeMediaId', 'recordingId', 'recordingSightingId'],
  media: ['mediaId'],
};

// ── Navigeer naar een route (force=true herlaadt ook het huidige scherm) ──────
export function navigate(route, { force = false, history: addHistory = true, target } = {}) {
  if (!ROUTES[route]) return;
  if (example && route !== 'sightings') {
    const url = new URL(location.href);
    url.searchParams.delete('voorbeeld');
    recordRoute(route, false, undefined, target);
    history.replaceState(history.state, '', url);
    location.reload();
    return;
  }
  const direct = Boolean(target && Object.keys(target).length);
  if (route === currentRoute && !force && !direct) return;
  const main = document.getElementById('main-view');
  const previousRoute = currentRoute;
  if (currentEntry) {
    routeViews.set(currentEntry, {
      scrollTop: main.scrollTop,
      mapView: previousRoute === 'map' ? getMapView(main) : undefined,
      insightAction: previousRoute === 'insights' ? document.activeElement?.dataset.insightsAction : undefined,
      profileFocus: previousRoute === 'profile' && document.activeElement?.id,
      searchFocus: previousRoute === 'home' && document.activeElement?.id === 'homeSearchTrigger',
      returningFromPhotography: previousRoute === 'home' && route === 'photography',
    });
  }
  // Een hertekening na bewerken leest de lijstfilters opnieuw en opent geen oude detailvensters.
  if (previousRoute===route && addHistory && force && !direct && refreshTargets[route]) {
    target={...currentTarget};
    for (const key of [...refreshTargets[route], 'linkedDetail', 'section']) delete target[key];
    recordRoute(route,true,currentEntry,target,currentDepth);
  }
  if (addHistory && previousRoute && (route !== previousRoute || direct)) recordRoute(route, false, undefined, target);
  currentEntry = history.state?.birdspotEntry;
  currentDepth = history.state?.birdspotDepth ?? 0;
  currentTarget = target ?? history.state?.birdspotTarget ?? {};
  target = currentTarget;
  backBar.append(accountButton);
  backBar.dataset.activeRoute = route;
  backBar.hidden = route !== 'sightings' && route !== 'species' && (currentDepth <= 0 || route === 'home' || route === 'photography' || route === 'profile' || route === 'identify');
  backButton.hidden = route !== 'sightings' && currentDepth <= 0 && !example;
  backButton.querySelector('.app-backbar__icon').innerHTML = route === 'sightings' || route === 'species' ? appIcon('arrowLeft') : '‹';
  observationTitle.hidden = route !== 'sightings';
  speciesBrand.hidden = route !== 'species';
  observationTitleText.textContent = t('Mijn waarnemingen');
  accountButton.hidden = route === 'profile';
  const saved = routeViews.get(currentEntry);
  if (saved?.mapView && route === 'map' && !direct) target = { ...target, mapView: saved.mapView };
  currentRoute = route;

  // Roep cleanup van het vorige scherm aan vóór we de DOM wissen.
  // Dit stopt timers, geeft blob-URL's vrij en zet destroyed=true zodat
  // lopende async-callbacks stil stoppen zonder het nieuwe scherm te raken.
  if (currentCleanup) {
    currentCleanup();
    currentCleanup = null;
  }

  // Scherm wisselen
  main.innerHTML = '';
  const screen = document.createElement('div');
  screen.className = 'screen active';
  screen.id = `screen-${route}`;
  main.appendChild(screen);
  let result;
  const screenEntry = currentEntry;
  const rememberTarget = next => {
    if (!screen.isConnected || currentEntry !== screenEntry || history.state?.birdspotEntry !== screenEntry) return;
    currentTarget = { ...currentTarget, ...next };
    recordRoute(route, true, currentEntry, currentTarget);
  };
  const setObservationTitle = (title, focus = false) => {
    if (!screen.isConnected) return;
    observationTitleText.textContent = title;
    if (focus) observationTitle.focus({ preventScroll: true });
  };
  const onLanguageChange = () => {
    rememberTarget({ profileLanguageOpen: true });
    navigate(route, { force: true, history: false });
  };
  try { result = ROUTES[route].render(screen, { ...target, example, rememberTarget, setObservationTitle,
    onSearchSelect: selectSearchResult, onLanguageChange }); }
  catch (error) {
    console.error('[Aviandra] Scherm openen mislukt:', route, error);
    screen.innerHTML = ("<section class=\"route-recovery\"><h1>" + th("Dit scherm kon niet worden geopend") + "</h1><p>" + th("Je gegevens zijn niet verwijderd. Probeer het scherm opnieuw te openen.") + "</p><button type=\"button\">" + th("Opnieuw proberen") + "</button></section>");
    screen.querySelector('button').addEventListener('click',()=>navigate(route,{force:true,history:false}));
  }
  // Sla cleanup-functie op als de render er één retourneert (bijv. renderHome)
  if (typeof result === 'function') currentCleanup = result;
  else if (typeof result?.cleanup === 'function') currentCleanup = result.cleanup;

  screen.querySelector('[data-account-slot]')?.replaceWith(accountButton);
  if (!example) drawAccountButton();

  // Navigatie-state
  document.querySelectorAll('.nav-item').forEach(btn => {
    const active = btn.dataset.route === route || (route === 'identify' && btn.dataset.route === 'home');
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-current', active ? 'page' : 'false');
  });

  // FAB
  const fab = document.getElementById('fab');
  if (fab) fab.hidden = !ROUTES[route].fab;

  // Scroll naar top
  const restoreTop = direct ? 0 : saved?.scrollTop || 0;
  const ready = result?.ready ?? result;
  main.scrollTo({ top: restoreTop, behavior: 'instant' });
  // UX-02B: schermen die asynchroon opbouwen (Mijn waarnemingen) krijgen de bewaarde scrollpositie
  // pas terug als de inhoud er staat; anders zou de browser hem op 0 afkappen.
  if (restoreTop > 0 && ready && typeof ready.then === 'function') {
    ready.then(() => {
      if (screen.isConnected && currentRoute === route && main.scrollTop < restoreTop) main.scrollTo({ top: restoreTop, behavior: 'instant' });
    }).catch(() => {});
  }
  if (target.section && route !== 'map' && (direct || !saved)) {
    Promise.resolve(ready).then(() => {
      if (screen.isConnected) focusSection(screen, target.section);
    }).catch(() => showToast(t("Dit onderdeel kon niet worden geopend."), 'error'));
  }
  if (!addHistory && saved?.insightAction && route === 'insights') {
    Promise.resolve(ready).then(() => {
      if (screen.isConnected) {
        screen.querySelector(`[data-insights-action="${CSS.escape(saved.insightAction)}"]`)?.focus({ preventScroll: true });
      }
    }).catch(() => {});
  }
  if (!addHistory && saved?.profileFocus && route === 'profile') {
    Promise.resolve(ready).then(() => {
      if (screen.isConnected) screen.querySelector('#' + CSS.escape(saved.profileFocus))?.focus({ preventScroll: true });
    }).catch(() => {});
  }
  if (!addHistory && saved?.searchFocus && route === 'home') {
    screen.querySelector('#homeSearchTrigger')?.focus({ preventScroll: true });
  } else if (!addHistory && saved?.returningFromPhotography && route === 'home') {
    screen.querySelector('.home-phototip')?.focus({ preventScroll: true });
  }
}

function focusSection(screen, id) {
  const section = screen.querySelector('#' + id);
  if (!section) return;
  for (let ancestor = section.parentElement; ancestor && ancestor !== screen; ancestor = ancestor.parentElement) {
    if (ancestor.matches('details')) ancestor.open = true;
  }
  if (!section.matches('button, input, a[href], select')) section.tabIndex = -1;
  section.scrollIntoView({ block: 'center' });
  section.focus({ preventScroll: true });
}

function selectSearchResult({ route, ...target }) {
  if (route === 'add') {
    // Dedicated shortcuts open the existing form directly; only the central + offers a choice.
    openObservationForm();
    return;
  }
  const scope=Object.fromEntries(Object.entries(target).filter(([,value])=>value!==undefined&&value!==null));
  if ((route==='species'&&scope.speciesId)||(route==='sightings'&&scope.sightingId)||
      (route==='map'&&(scope.placeId||scope.sightingId||scope.placeMediaId))) scope.linkedDetail=true;
  navigate(route, { target: scope });
}

// ── Navigatie-klikken ─────────────────────────────────────
backButton.addEventListener('click', () => {
  if (currentRoute === 'sightings' && !currentDepth) navigate('home');
  else history.back();
});
accountButton.addEventListener('click', () => navigate('profile'));
document.getElementById('app-nav').addEventListener('click', e => {
  const btn = e.target.closest('.nav-item');
  if (!btn) return;
  if (btn.dataset.route === 'sightings' && currentRoute === 'sightings' &&
      (currentTarget.viewTab === 'sound' || currentTarget.collectionGroup)) {
    navigate('sightings', { target: { viewTab: 'all' } });
  } else navigate(btn.dataset.route);
});

// ── Centrale formule: een opslagroute, ongeacht gekozen ingang ─────
function openObservationForm(initial = {}, wizard = false) {
  openAddSheet({
    initial,
    wizard,
    onSaved: saved => {
      if (wizard) {
        navigate('sightings', { target: { viewTab: 'all', sightingId: saved.id } });
        return;
      }
      if (currentRoute === 'home') navigate('home', { force: true });
      else if (currentTarget.viewTab === 'sound') navigate('sightings', { target: { viewTab: 'all' } });
      else navigate('sightings', { force: true });
    },
  });
}

// ── De centrale + biedt de twee herkenbare keuzes ──────────
document.getElementById('fab').addEventListener('click', () => {
  if (example) { navigate('home'); return; }
  openQuickAdd({
    onChoose: initial => openObservationForm(initial, true),
    onBirdIdSaved: recordingId => navigate('sightings', { target: { viewTab: 'sound', recordingId } }),
    onSoundSaved: sightings => {
      if (!sightings.length) {
        navigate('species', { force: true });
        showToast(t("Eigen opname bij Mijn soortgeluiden bewaard"), 'success');
        return;
      }
      navigate('map', { force: true, target: { sightingId: sightings[0].id } });
      const count = sightings.length;
      showToast(count === 1 ? t("Waarneming gepind") : `${count} waarnemingen gepind`, 'success');
    },
  });
});

// ── Toast utility ─────────────────────────────────────────
// UX-03C: één meldingslaag met een toon. Kleur is nooit het enige signaal: elke toon heeft
// een eigen teken en een fout wordt als 'alert' voorgelezen. Succesgroen alleen na een bewezen geslaagde actie.
// showToast(msg) · showToast(msg, 6000) · showToast(msg, 'error') · showToast(msg, 'warn', 6000)
let toastTimer = null;
const TOAST_TONES = { info: 2800, success: 2800, warn: 5000, error: 6000 };
export function showToast(msg, opt, maybeDuration) {
  const tone = typeof opt === 'string' && opt in TOAST_TONES ? opt : 'info';
  const duration = typeof opt === 'number' ? opt : (maybeDuration || TOAST_TONES[tone]);
  let toast = document.querySelector('.toast:not(.app-update)');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.setAttribute('role', tone === 'error' ? 'alert' : 'status');
  toast.setAttribute('aria-live', tone === 'error' ? 'assertive' : 'polite');
  toast.dataset.tone = tone;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), duration);
}
// Profiel en kaart riepen window.__birdspot.toast aan, maar die bestond niet: een mislukte plekhernoeming
// op de kaart bleef daardoor stil. Nu één gedeelde laag.
window.__birdspot = Object.assign(window.__birdspot || {}, { toast: showToast });

// ── Start ─────────────────────────────────────────────────
const initialRoute = installNavigation({navigate,current:()=>currentRoute,currentEntry:()=>currentEntry,currentTarget:()=>currentTarget,currentDepth:()=>currentDepth,toast:showToast});
if (example) {
  document.getElementById('birdspotSplashSkip')?.click();
  document.getElementById('birdspotSplash')?.remove();
  document.getElementById('main-view').blur();
  observationTitle.insertAdjacentHTML('beforeend', ("<small class=\"observation-example-note\">" + th("Voorbeeldgegevens") + "</small>"));
  if (initialRoute !== 'sightings') recordRoute('sightings', true);
  navigate('sightings', { history: false });
} else await startApp(initialRoute);
document.getElementById('app').removeAttribute('data-starting');
document.getElementById('main-view').removeAttribute('aria-busy');
window.dispatchEvent(new Event('birdspot:ready'));

async function startApp(initialRoute) {
  // Ronde 2B-afronding: plekken uit IndexedDB laden (en migreren) vóór de eerste weergave.
  // Hangt de database (bijv. een oudere versie in een ander tabblad blokkeert de upgrade), dan na
  // 1,5 s toch starten; schrijven wacht dan op IndexedDB en verliest niets.
  addEventListener('birdspot-db-blocked', () => showToast(t("Sluit andere Aviandra-tabbladen om de update af te ronden"), 'warn', 6000));
  // Herstelronde 2B (P1): een import of Terugzetten die door een weggevallen tabblad niet afkwam, eerst
  // afronden (terug- of doorrollen) onder de datalock — dus na een lopende bewerking in een ander tabblad.
  // Staat de markering, dan wacht de app daar volledig op vóór hij gegevens gebruikt of wijzigt.
  const recovery = withDataLock(() => recoverOperations()).catch(error => {
    console.error('[journaal] herstel', error);
    showToast(t("Een onderbroken herstelactie kon niet worden afgerond. Herlaad Aviandra."), 'error', 8000);
  });
  // Een schrijver die op een halve herstelstand stuitte (favorieten e.d.): melden en het herstel afronden.
  let recoveryNotice = null;
  addEventListener('birdspot-recovery-pending', () => {
    showToast(t("Een onderbroken herstelactie wordt eerst afgerond. Er is niets gewijzigd; probeer het zo opnieuw."), 'warn', 6000);
    recoveryNotice ??= withDataLock(() => recoverOperations()).catch(error => console.error('[journaal] herstel', error)).finally(() => { recoveryNotice = null; });
  });
  if (hasPendingMarker()) await recovery;
  else await Promise.race([recovery, new Promise(resolve => setTimeout(resolve, 1500))]);
  await Promise.race([initPlaces().catch(error => console.error('[places] init', error)), new Promise(resolve => setTimeout(resolve, 1500))]);
  startLocation();
  const sharedSpecies = startupUrl.searchParams.get('soort');
  if (speciesById.has(sharedSpecies)) {
    startupUrl.searchParams.delete('soort');
    history.replaceState(history.state,'',startupUrl);
    const target = { speciesId: sharedSpecies, linkedDetail: true };
    recordRoute('species',initialRoute === 'species',undefined,target);
    navigate('species',{history:false,target});
  } else if (startupUrl.searchParams.get('proef') === 'ijsvogel-3d') {
    startupUrl.searchParams.delete('proef');
    history.replaceState(history.state, '', startupUrl);
    const target = { speciesId: 'sp075', linkedDetail: true };
    recordRoute('species', initialRoute === 'species', undefined, target);
    navigate('species', { history: false, target });
  } else {
    const photoTab = startupUrl.searchParams.get('photoTab');
    const themeParam = startupUrl.searchParams.get('photoTheme');
    const photoTheme = /^[0-5]$/.test(themeParam ?? '') ? Number(themeParam) : undefined;
    if (photoTheme !== undefined || ['tips','quiz','exercise','advice'].includes(photoTab)) {
      const photoLesson = startupUrl.searchParams.get('photoLesson');
      for (const key of ['photoTab','photoTheme','photoLesson']) startupUrl.searchParams.delete(key);
      history.replaceState(history.state,'',startupUrl);
      const target = {photoTab,photoTheme,photoLesson};
      recordRoute('photography',initialRoute === 'photography',undefined,target);
      navigate('photography',{history:false,target});
    } else navigate(ROUTES[initialRoute] ? initialRoute : 'home',{history:false});
  }
}
