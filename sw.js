/**
 * BIRDSPOT LIBRARY — Service Worker (Fase G)
 *
 * Strategie:
 * - app-shell (code/HTML/CSS/JS): network-first met ~3 s time-out (L-009)
 * - media (foto's in IDB): aparte cache, overleeft releases (L-052)
 * - update-notificatie via BroadcastChannel (L-011)
 * - één versiebron: APP_VERSION → APP_CACHE (L-027)
 *
 * Caches:
 *   birdspot-app-v{VERSION}  — code shell (per release vervangen)
 *   birdspot-media           — foto's/IDB-exports (permanent)
 */

const APP_VERSION = '1.27.222';
const APP_CACHE   = `birdspot-app-v${APP_VERSION}`;
const MEDIA_CACHE = 'birdspot-media';
const MODELS_CACHE = 'aviandra-models-v1';

// ── Scope-relatief in plaats van vast aan domeinroot ───────────────────────
// Deze SW moet zonder wijziging werken op elk pad waarop hij draait: lokaal
// op "/", maar ook op een GitHub Pages-projectpagina zoals
// "/Birdspot-Library/". SCOPE_PATH is het pad van de map waarin sw.js zelf
// staat; alle precache- en fetch-vergelijkingen gaan via dat pad, nooit via
// een vast "/..." (L-027: één bron, hier de locatie van de SW zelf).
const SCOPE_PATH = new URL('./', self.location).pathname;
const atScope = path => SCOPE_PATH + path;

// De offlinebasis is circa 12 MB. Houd ook ruimte vrij voor een tweede shell.
const UPDATE_RESERVE = 16 * 1024 * 1024;
const UPDATE_RESERVE_CACHE = 'birdspot-app-rollback-space';
const MEDIA_EVICTION_BATCH = 16;
const DOWNLOADABLE_MEDIA = ['assets/species/audio/', 'assets/showcase/', 'assets/species/illustrations/', 'assets/species/'].map(atScope);

// ── Bestanden die offline beschikbaar moeten zijn ──────────────────────────
// Suncalc wordt via CDN geladen; als het offline niet beschikbaar is,
// degradeert de app graceful (geen sunrise/sunset, rest werkt wel).
const PRECACHE_PATHS = [
  '',
  'index.html',
  'manifest.webmanifest',
  'icons/aviandra-launcher-192.png',
  'icons/aviandra-launcher-512.png',
  'icons/aviandra-launcher-maskable.png',
  'icons/aviandra-emblem.webp',
  'assets/fonts/aviandra-wordmark.woff',
  'assets/species/field-guide-media.json',
  'assets/species/credits.json',
  'assets/showcase/credits.json',

  // Stylesheets
  'styles/tokens.css',
  'styles/shell.css',
  'styles/dashboard.css',
  'styles/species.css',
  'styles/species-guide.css',
  'styles/guide-photo-gallery.css',
  'styles/sightings.css',
  'styles/sound-workspace.css',
  'styles/map.css',
  'styles/profile.css',
  'styles/aviandra-review.css',
  'icons/aviandra-profile-feather.svg',
  'styles/bird-id.css',
  'styles/observation-grid.css',
  'styles/manual-observation.css',
  'styles/signature.css',
  'styles/signature-phase2.css',
  'styles/signature-phase3.css',
  'styles/signature-phase4.css',
  'styles/observations-evidence.css',
  'styles/explorer-status-map.css',
  'styles/startup-splash.css',
  'styles/mobile-field-editorial.css',
  'styles/cinematic-wetland.css',
  'styles/map-explorer.css',
  'styles/field-experience.css',
  'styles/aviandra-home.css',
  'styles/photography.css',
  'assets/aviandra-intro-still.avif',
  'assets/photography/ijsvogel-home.webp',
  'assets/photography/ijsvogel-gids-rietwater.webp',
  'assets/photography/licht-weer.webp',
  'assets/photography/camera-instellingen.webp',
  'assets/photography/scherpstellen.webp',
  'assets/photography/vlucht-actie.webp',
  'assets/photography/compositie-omgeving.webp',
  'assets/photography/compositie-portret.webp',
  'assets/photography/compositie-leefgebied.webp',
  'assets/photography/in-het-veld.webp',
  'assets/photography/quiz-stilzittend.webp',
  'assets/photography/quiz-in-vlucht.webp',

  // Mijn Inzichten gebruikt deze twee gidsbeelden voor kop en dagboek, ook zonder netwerk.
  'assets/species/sp030.webp',
  'assets/species/sp102.webp',

  // Groepsnavigatie: houd covers beschikbaar wanneer optionele gidsmedia worden vrijgemaakt.
  'assets/species/group-covers/01-r02.webp',
  'assets/species/group-covers/02-r02.webp',
  'assets/species/group-covers/03-r02.webp',
  'assets/species/group-covers/04-r03.webp',
  'assets/species/group-covers/05-r01.webp',
  'assets/species/group-covers/06-r02.webp',
  'assets/species/group-covers/07-r02.webp',
  'assets/species/group-covers/08-r01.webp',
  'assets/species/group-covers/09-r03.webp',
  'assets/species/group-covers/10-r03.webp',
  'assets/species/group-covers/11-r02.webp',
  'assets/species/group-covers/12-r02.webp',
  'assets/species/group-covers/vagrants-r03.webp',

  // Vogel vinden
  'assets/identify/size-small.webp',
  'assets/identify/size-medium.webp',
  'assets/identify/size-large.webp',
  'assets/identify/size-veryLarge.webp',
  'assets/identify/legs-short.webp',
  'assets/identify/legs-medium.webp',
  'assets/identify/legs-long.webp',
  'assets/identify/legs-veryLong.webp',
  'assets/identify/bill-fine.webp',
  'assets/identify/bill-conical.webp',
  'assets/identify/bill-hooked.webp',
  'assets/identify/bill-long.webp',
  'assets/identify/habitat-woods.webp',
  'assets/identify/habitat-parksGardens.webp',
  'assets/identify/habitat-towns.webp',
  'assets/identify/habitat-farmland.webp',
  'assets/identify/habitat-freshwater.webp',
  'assets/identify/habitat-reedMarsh.webp',
  'assets/identify/habitat-coast.webp',
  'assets/identify/habitat-heathDunes.webp',
  'assets/identify/tailLength-short.webp',
  'assets/identify/tailLength-medium.webp',
  'assets/identify/tailLength-long.webp',
  'assets/identify/tailShape-straight.webp',
  'assets/identify/tailShape-rounded.webp',
  'assets/identify/tailShape-pointed.webp',
  'assets/identify/tailShape-forked.webp',
  'assets/identify/behavior-swims.webp',
  'assets/identify/behavior-wades.webp',
  'assets/identify/behavior-soars.webp',
  'assets/identify/behavior-dives.webp',
  'assets/identify/behavior-climbsTrunk.webp',
  'assets/identify/behavior-hovers.webp',
  'assets/identify/behavior-groundFeeds.webp',
  'assets/identify/behavior-aerialInsects.webp',

  // JS — app root
  'src/app.js',
  'src/services/navigation.js',
  'src/services/location.js',
  'src/services/fieldWeather.js',
  'src/services/startup-splash.js',

  // JS — features
  'src/features/home/view.js',
  'src/features/home/weatherFormat.js',
  'src/features/photography/settings.js',
  'src/features/photography/conditions.js',
  'src/features/photography/photos.js',
  'src/features/photography/view.js',
  'src/features/photography/learning.js',
  'src/features/home/hotspots.js',
  'src/features/search/index.js',
  'src/features/identify/view.js',
  'src/features/identify/match.js',
  'src/data/identificationTraits.js',
  'src/features/home/featuredCarousel.js',
  'src/features/home/ambientBackdrop.js',
  'src/features/home/specialBirds.js',
  'src/features/home/showcaseData.js',
  'src/features/species/view.js',
  'src/features/species/guideViews.js',
  'src/features/species/guideAudio.js',
  'src/features/species/blueTitPhotoTrial.js',
  'src/features/species/model3dEntry.js',
  'src/features/species/model3d.js',
  'src/features/species/model3dEgret.js',
  'src/features/species/model3dEgretShape.js',
  'src/features/species/model3dSoftware.js',
  'src/features/species/guideHeroSets.js',
  'src/features/species/guidePhotos.js',
  'src/features/species/guideComparisons.js',
  'src/features/species/guideMedia.js',
  'src/features/species/personalGuide.js',
  'src/features/species/speciesDetailTemplate.js',
  'src/features/species/guideRecognition.js',
  'src/features/species/guidePhotoGallery.js',
  'src/features/species/guidePhotoCompare.js',
  'src/features/species/guidePhotoThumbnails.js',
  'src/features/species/guidePhotoFeatures.js',
  'src/features/species/guideComparisonView.js',
  'src/features/species/guideMonthMap.js',
  'src/features/species/detailSections.js',
  'src/features/species/knowledgeSections.js',
  'src/features/sightings/view.js',
  'src/features/sightings/collection.js',
  'src/features/sightings/observationCover.js',
  'src/features/sightings/observationExample.js',
  'src/features/sightings/addSheet.js',
  'src/features/sightings/manualObservation.js',
  'src/features/sightings/sightingDraft.js',
  'src/features/sightings/choiceDialog.js',
  'src/features/sightings/sightingQuery.js',
  'src/features/sightings/quickAdd.js',
  'src/features/sightings/soundSession.js',
  'src/features/sightings/birdIdCapture.js',
  'src/features/sightings/birdIdReview.js',
  'src/features/sightings/birdIdView.js',
  'src/features/sightings/soundDraft.js',
  'src/features/sightings/soundShare.js',
  'src/features/sightings/soundTimeline.js',
  'src/features/sightings/soundSpectrogram.js',
  'src/features/sightings/soundPcmWorklet.js',
  'src/features/sightings/soundRecognition.js',
  'src/features/sightings/soundRecognitionWorker.js',
  'src/features/sightings/soundLabelIndex.js',
  'src/features/sightings/speciesPicker.js',
  'src/features/sightings/evidence.js',
  'src/features/sightings/pinPicker.js',
  'src/features/sightings/detailSheet.js',
  'src/features/map/view.js',
  'src/features/map/centerPin.js',
  'src/features/map/insights.js',
  'src/data/places.js',
  'src/data/placeEnv.js',
  'src/data/dataLock.js',
  'src/data/opJournal.js',
  'src/data/recoveryGate.js',
  'src/data/sightingAudio.js',
  'src/features/map/visualization.js',
  'src/features/profile/view.js',
  'src/features/profile/avatar.js',
  'src/features/profile/stats.js',
  'src/features/profile/exportCsv.js',
  'src/data/settings.js',
  'src/services/appearance.js',
  'src/services/locale.js',
  'src/features/profile/preferences.js',
  'src/i18n/messages.js',
  'src/i18n/extraMessages.js',
  'src/i18n/guideMessages.js',
  'src/i18n/speciesNames.js',
  'src/data/vagrants.js',
  'src/features/media/view.js',
  'src/features/journal/view.js',
  'src/features/insights/view.js',
  'src/features/insights/analytics.js',
  'src/features/film/view.js',
  'src/features/film/renderer.js',

  // JS — data
  'src/data/sightings.js',
  'src/data/birdId.js',
  'src/data/db.js',
  'src/data/species.js',
  'src/data/speciesLife.js',
  'src/data/speciesKnowledge.js',
  'src/data/speciesDistribution.js',
  'src/data/speciesMonthMaps.js',
  'src/data/speciesExtraMonthMaps.js',
  'src/data/seasons.js',

  // JS — storage
  'src/storage/backup.js',
  'src/storage/collections.js',

  // JS — services
  'src/services/sw-register.js',

  // JS — utils (voeg toe als ze bestaan)
  'src/utils/html.js',
  'src/utils/icons.js',
  'src/utils/photoInfo.js',
  'src/utils/photoViewer.js',
  'src/utils/photoUrl.js',
  'src/utils/assetUrl.js',
  'src/utils/validateMedia.js',
];
const guideThumbnailPaths = Array.from({length:30},(_,index) => `assets/species/mini/${index}.json`);
const PRECACHE_URLS = [...PRECACHE_PATHS, ...guideThumbnailPaths].map(atScope);
// Gidsdata bewaart root-relatieve paden ("/assets/species/..."); de app vraagt ze op via assetUrl()
// onder zijn eigen locatie. Precache onder dezelfde scope-sleutel, anders mist de cache onder een subpad.
const scopedAsset = path => (typeof path === 'string' && path.startsWith('/') ? atScope(path.slice(1)) : path);

// ── Install: precache atomair ──────────────────────────────────────────────
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // De offlinebasis moet compleet zijn voordat de nieuwe worker kan activeren.
    const recoveredSpace = await precacheAppShell();
    if (!recoveredSpace) {
      await Promise.all([precacheShowcase(), precacheGuidePhotos(), precacheFieldGuideMedia()]);
    }
    // Releasegate 1.27.0 (RU-02): een service worker van vóór 1.18.0 kent het 'apply-update'-bericht niet en
    // haalt zijn app-shell network-first via de HTTP-cache op. Laat de nieuwe versie dan direct actief worden,
    // anders kan die oude worker oude en nieuwe modules door elkaar serveren en start de app niet.
    if (await legacyWorkerActive()) {
      legacyUpgrade = true;
      await self.skipWaiting();
    }
  })());
});

const isQuotaExceeded = error => error?.name === 'QuotaExceededError' || /quota exceeded/i.test(error?.message ?? '');

function downloadableMediaTier(request) {
  const url = new URL(typeof request === 'string' ? request : request.url, self.location.origin);
  return url.origin === self.location.origin ? DOWNLOADABLE_MEDIA.findIndex(prefix => url.pathname.startsWith(prefix)) : -1;
}

async function downloadableMedia(cache) {
  // Ruim gidsaudio eerst op zodat reeds beschikbare gidsfoto's zo lang mogelijk blijven.
  const groups = DOWNLOADABLE_MEDIA.map(() => []);
  for (const request of await cache.keys()) {
    const tier = downloadableMediaTier(request);
    if (tier !== -1) groups[tier].push(request);
  }
  return groups.flat();
}

async function availableStorage() {
  try {
    const {quota, usage} = await self.navigator.storage.estimate();
    return Number.isFinite(quota) && Number.isFinite(usage) ? quota - usage : Infinity;
  } catch {
    return Infinity;
  }
}

async function reserveUpdateSpace() {
  // De geschatte ruimte kan groter zijn dan wat CacheStorage werkelijk accepteert.
  const probe = new Blob([new Uint8Array(UPDATE_RESERVE)]);
  const probePath = atScope('__aviandra_update_space__');
  const recovery = {};
  let cache;
  try {
    cache = await writeWithMediaRecovery(() => caches.open(UPDATE_RESERVE_CACHE), recovery);
    await writeWithMediaRecovery(() => cache.put(probePath, new Response(probe)), recovery);
  } finally {
    try {
      // Chromium houdt bytes van een verwijderde cache vast zolang er een Cache-handle is.
      await cache?.delete(probePath);
    } finally {
      await caches.delete(UPDATE_RESERVE_CACHE);
    }
  }
}

let updateSpaceCheck;

function prepareUpdateSpace() {
  if (!updateSpaceCheck) {
    updateSpaceCheck = reserveUpdateSpace()
      .then(() => true, error => {
        console.warn('[SW] Bijwerkruimte niet gereserveerd', error?.message);
        return false;
      })
      .finally(() => { updateSpaceCheck = undefined; });
  }
  return updateSpaceCheck;
}

async function writeWithMediaRecovery(write, recovery) {
  try {
    return await write();
  } catch (error) {
    if (!isQuotaExceeded(error)) throw error;
    if (!recovery.disposable) {
      recovery.media = await caches.open(MEDIA_CACHE);
      recovery.disposable = await downloadableMedia(recovery.media);
    }
    while (recovery.disposable.length) {
      const batch = recovery.disposable.splice(0, MEDIA_EVICTION_BATCH);
      await Promise.all(batch.map(request => recovery.media.delete(request)));
      recovery.reclaimed = true;
      try {
        return await write();
      } catch (retryError) {
        if (!isQuotaExceeded(retryError)) throw retryError;
      }
    }
    throw error;
  }
}

async function precacheAppShell() {
  const recovery = {};
  const cache = await writeWithMediaRecovery(() => caches.open(APP_CACHE), recovery);
  const batchSize = 16;
  for (let start = 0; start < PRECACHE_URLS.length; start += batchSize) {
    const responses = await Promise.all(PRECACHE_URLS.slice(start, start + batchSize).map(async url => {
      const response = await fetch(url, {cache:'reload', credentials:'same-origin', redirect:'manual'});
      if (!response.ok || response.redirected) {
        const status = response.type === 'opaqueredirect' ? 'redirect' : response.status;
        throw new Error('[SW] Offlinebasis ' + url + ': ' + status);
      }
      const mime = response.headers.get('Content-Type') || '';
      if (url !== atScope('') && url !== atScope('index.html') && /^text\/html\b/i.test(mime)) {
        throw new Error('[SW] Offlinebasis ' + url + ': HTML in plaats van een runtimebestand');
      }
      return {url, response};
    }));
    for (const {url, response} of responses) {
      await writeWithMediaRecovery(() => cache.put(url, response.clone()), recovery);
    }
  }
  return Boolean(recovery.reclaimed);
}

let legacyUpgrade = false;

async function legacyWorkerActive() {
  if (!self.registration.active) return false;
  const keys = await caches.keys();
  return keys.some(key => {
    const m = /^birdspot-app-v(\d+)\.(\d+)\./.exec(key);
    return key !== APP_CACHE && m && (Number(m[1]) < 1 || (Number(m[1]) === 1 && Number(m[2]) < 18));
  });
}

async function precacheGuidePhotos() {
  try {
    const media = await caches.open(MEDIA_CACHE);
    const credits = await (await fetch(atScope('assets/species/credits.json'), {cache:'no-cache'})).json();
    await Promise.allSettled(Object.values(credits).map(async photo => {
      const url = scopedAsset(photo.image);
      if (!(await media.match(url))) await media.add(url);
    }));
  } catch (err) { console.warn('[SW] gidsfoto’s niet vooraf geladen', err?.message); }
}

async function precacheFieldGuideMedia() {
  try {
    const media = await caches.open(MEDIA_CACHE);
    const data = await (await fetch(atScope('assets/species/field-guide-media.json'), {cache:'no-cache'})).json();
    const variants = [...Object.values(data.plumage).flatMap(cards => Object.values(cards)), ...Object.values(data.poses || {}).flat()];
    const illustrations = Object.values(data.illustrations || {}).filter(set => set.released).flatMap(set => set.photos);
    const urls = [
      ...variants.map(photo => photo.image),
      ...Object.values(data.audio).flat().map(clip => clip.audio),
      ...illustrations.flatMap(image => [image.preview, image.thumb]),
    ];
    await Promise.allSettled(urls.filter(Boolean).map(scopedAsset).map(async url => {
      if (!(await media.match(url))) await media.add(url);
    }));
  } catch (err) { console.warn('[SW] gidsmedia niet vooraf geladen', err?.message); }
}

async function precacheShowcase() {
  try {
    const media = await caches.open(MEDIA_CACHE);
    const credits = await (await fetch(atScope('assets/showcase/credits.json'), { cache: 'no-cache' })).json();
    await Promise.allSettled(Object.entries(credits).map(async ([id, credit]) => {
      const image = credit.image || `/assets/showcase/${id}.webp`;
      const url = atScope(image.slice(1));
      if (!(await media.match(url))) await media.add(url);
    }));
  } catch (err) {
    console.warn('[SW] diashowfoto\'s niet vooraf geladen', err?.message);
  }
}

// ── Gearchiveerde gidsmedia (F3-REV2-R16b, 1.27.81) ─────────────────────────
// MEDIA_CACHE overleeft releases. Media die uit de gids is gehaald blijft daardoor na een update
// offline opvraagbaar. Verwijder gericht alleen deze items; overige gidsmedia, Fitis-zang en
// persoonlijke opslag (IndexedDB, localStorage, eigen foto's) blijven onaangeroerd.
const RETIRED_MEDIA_PATHS = [
  'assets/species/plumage/sp056-flight.webp', // Tjiftjaf, Flight design.jpg: archief
  'assets/species/audio/sp057-call.mp3',      // Fitis-roep: verborgen tot luistercontrole
];

// Scope- én root-paden; een vergelijking op pathname negeert queryparameters vanzelf.
const RETIRED_MEDIA_PATHNAMES = new Set(RETIRED_MEDIA_PATHS.flatMap(path => [atScope(path), '/' + path]));
const isRetiredGuideMedia = url => RETIRED_MEDIA_PATHNAMES.has(url.pathname);

async function purgeRetiredGuideMedia() {
  try {
    // Alleen deze sleutels, ook met queryparameters (ignoreSearch), uit elke Aviandra-cache:
    // birdspot-media en de app-cache (waar de netwerk-eerst-route ze eerder kon wegschrijven).
    const names = (await caches.keys()).filter(name => name === MEDIA_CACHE || name.startsWith('birdspot-app-'));
    for (const name of names) {
      const cache = await caches.open(name);
      await Promise.all([...RETIRED_MEDIA_PATHNAMES].map(key => cache.delete(key, { ignoreSearch: true })));
    }
  } catch (err) { console.warn('[SW] gearchiveerde gidsmedia niet opgeruimd', err?.message); }
}

// 1.27.83: gearchiveerde gidsmedia nooit via een cache. Alleen het netwerk; offline 503. Zo kan een
// directe online aanvraag (ook met query, Range of als <img>/<audio>) het bestand niet terug in de cache zetten.
async function networkOnlyRetired(request) {
  try {
    return await fetch(request, { cache: 'no-store' });
  } catch (_) {
    return new Response('Gearchiveerde gidsmedia: niet offline beschikbaar', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
}

// ── Activate: verwijder verouderde code-caches ─────────────────────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(async keys => {
      const oldAppCaches = keys.filter(key => key !== APP_CACHE && key !== UPDATE_RESERVE_CACHE && key.startsWith('birdspot-app-'));
      for (const key of oldAppCaches) {
        // Verwijder alleen verouderde APP-caches; MEDIA_CACHE blijft altijd
        await caches.delete(key);
        console.info(`[SW] verouderde cache verwijderd: ${key}`);
      }
      await purgeRetiredGuideMedia();
      if (oldAppCaches.length || keys.includes(UPDATE_RESERVE_CACHE)) {
        await prepareUpdateSpace();
      }
      // Neem meteen beheer over alle open tabs
      await self.clients.claim();
      // Een pagina van vóór 1.18.0 toont zijn updatemelding op dit bericht.
      if (legacyUpgrade) {
        for (const client of await self.clients.matchAll({ type: 'window' })) {
          client.postMessage({ type: 'new-version', version: APP_VERSION });
        }
      }
    })
  );

});

async function reportVersion(port) {
  let offlineReady = false;
  try {
    const cache = await caches.open(APP_CACHE);
    const required = await Promise.all(PRECACHE_URLS.map(url => cache.match(url)));
    offlineReady = required.every(response => response?.ok);
  } catch (_) { /* opslag niet beschikbaar */ }
  port.postMessage({ type: 'version', version: APP_VERSION, offlineReady });
}

self.addEventListener('message', event => {
  if (event.data?.type === 'apply-update') {
    event.waitUntil(self.skipWaiting());
  }
  if (event.data?.type === 'get-version' && event.ports[0]) {
    event.waitUntil(reportVersion(event.ports[0]));
  }
  if (event.data?.type === 'prepare-update-space' && event.ports[0]) {
    event.waitUntil(prepareUpdateSpace().then(ready => event.ports[0].postMessage(ready)));
  }
});

// ── Fetch: network-first voor app-shell, media-first voor media ────────────
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // Sla niet-GET en externe verzoeken over (bijv. Leaflet CDN, OpenStreetMap tiles)
  if (request.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith(atScope('api/'))) return;
  // 3D laadt op aanvraag. Alleen expliciet bewaarde modellen zijn offline beschikbaar.
  const is3DEngine = url.pathname === atScope('src/vendor/three/aviandra-three.min.js');
  if (url.pathname.startsWith(atScope('assets/models3d/')) || is3DEngine) {
    event.respondWith(fetch(request).catch(async () =>
      await caches.match(request, { cacheName: MODELS_CACHE, ignoreSearch: is3DEngine }) || Response.error()
    ));
    return;
  }
  // De optionele intro mag byte-ranges rechtstreeks bij de host ophalen.
  if (url.pathname === atScope('assets/aviandra-intro.mp4')) return;

  // Gearchiveerde gidsmedia vóór alle cache-routes (audio, afbeelding, netwerk-eerst) afhandelen.
  if (isRetiredGuideMedia(url)) {
    event.respondWith(networkOnlyRetired(request));
    return;
  }

  if (url.pathname.startsWith(atScope('assets/species/audio/'))) {
    event.respondWith(guideAudioResponse(request));
    return;
  }

  // Het OS vraagt installatiegegevens los van de actieve app-shell op.
  if (url.pathname === atScope('manifest.webmanifest')) {
    event.respondWith(serveInstallManifest(request));
    return;
  }

  // Houd de actieve shell consistent tijdens een wachtende update.
  if (PRECACHE_URLS.includes(url.pathname)) {
    event.respondWith(serveAppShell(request, url.pathname));
    return;
  }

  // Media: afbeeldingen uit de app-eigen upload-flow → media-cache
  // (In deze app slaan we binaire foto's in IndexedDB op; blob-URLs
  //  worden niet via fetch geladen. Deze tak is een vangnet voor toekomstig
  //  gebruik of directe img src-verwijzingen.)
  if (url.pathname.startsWith(atScope('photos/')) ||
      request.destination === 'image') {
    event.respondWith(cacheFirstMedia(request));
    return;
  }

  // App-shell: network-first met 3 s time-out
  event.respondWith(networkFirstWithTimeout(request, 3000));
});

async function serveInstallManifest(request) {
  const cache = await caches.open(APP_CACHE);
  const path = atScope('manifest.webmanifest');
  try {
    const response = await fetch(request, { cache: 'no-cache', signal: AbortSignal.timeout(3000) });
    const mime = response.headers.get('Content-Type') || '';
    if (response.ok && !response.redirected && /^application\/(?:manifest\+)?json\b/i.test(mime)) {
      await cache.put(path, response.clone()).catch(() => {});
      return response;
    }
  } catch (_) { /* Gebruik het gecachete manifest als het netwerk wegvalt. */ }
  return await cache.match(path) || new Response('', { status: 503 });
}

async function serveAppShell(request, path) {
  const cache = await caches.open(APP_CACHE);
  const cached = await cache.match(path);
  return cached || networkFirstWithTimeout(request, 3000);
}

// ── Network-first met time-out ─────────────────────────────────────────────
async function networkFirstWithTimeout(request, timeoutMs) {
  const cache = await caches.open(APP_CACHE);

  try {
    const networkResponse = await Promise.race([
      fetch(request),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), timeoutMs)
      ),
    ]);

    if (networkResponse.ok) {
      // Update cache op de achtergrond
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;

  } catch (_) {
    // Netwerk te traag of offline → cache
    const cached = await cache.match(request);
    if (cached) return cached;

    // Geen cache: probeer index.html als fallback (SPA-navigatie)
    if (request.mode === 'navigate') {
      const indexCached = await cache.match(atScope('index.html'));
      if (indexCached) return indexCached;
    }

    // Geen fallback beschikbaar
    return new Response('Offline — geen cache beschikbaar', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}

// ── Cache-first voor media ─────────────────────────────────────────────────
async function cacheFirstMedia(request) {
  const cache  = await caches.open(MEDIA_CACHE);
  const cached = await cache.match(request) || await caches.match(request, {cacheName: APP_CACHE});
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok && (downloadableMediaTier(request) < 0 || await availableStorage() >= UPDATE_RESERVE)) {
      cache.put(request, response.clone()).catch(error => {
        if (!isQuotaExceeded(error)) console.warn('[SW] Mediabestand niet gecachet', error?.message);
      });
    }
    return response;
  } catch (_) {
    return new Response('Media niet beschikbaar offline', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}

async function guideAudioResponse(request) {
  // Cache de hele korte opname, zodat zoeken in de clip ook offline werkt.
  const response = await cacheFirstMedia(request.url);
  const range = request.headers.get('Range');
  if (!range || !response.ok) return response;
  const blob = await response.blob();
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  const start = match?.[1] ? Number(match[1]) : Math.max(0, blob.size - Number(match?.[2]));
  const end = match?.[1] && match[2] ? Math.min(blob.size - 1, Number(match[2])) : blob.size - 1;
  if (!match || start > end || start >= blob.size) {
    return new Response(null, {status:416, headers:{'Content-Range':`bytes */${blob.size}`}});
  }
  return new Response(blob.slice(start, end + 1, blob.type), {
    status:206,
    headers:{
      'Content-Type':blob.type,
      'Accept-Ranges':'bytes',
      'Content-Length':String(end - start + 1),
      'Content-Range':`bytes ${start}-${end}/${blob.size}`,
    },
  });
}
