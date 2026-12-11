import { speciesName, speciesNames, t, th } from '../../services/locale.js';
import { SPECIES } from '../../data/species.js';
import { VAGRANT_GROUP } from '../../data/vagrants.js';
import { getSightingsSnapshot } from '../../data/sightings.js';
import { loadPlaces } from '../../data/places.js';
import { getMediaMetadata } from '../../data/db.js';
import { getCollectionIds } from '../../storage/collections.js';
import { appIcon } from '../../utils/icons.js';
import { CAMERA_THEME } from '../photography/learning.js';
import { validPin } from '../sightings/evidence.js';
// UX-02A: dezelfde normalisatie en zoektermen als de lijst Mijn waarnemingen (één zoeklogica).
import { normalizeSearch, sightingTerms } from '../sightings/sightingQuery.js';

const shortcuts = [
  ['Home', 'Dashboard en recente waarnemingen', { route: 'home' }, 'start overzicht dashboard', 'home'],
  ['Soorten', 'Vogelgids en soortenfilters', { route: 'species' }, 'vogel herkennen vogelgids bibliotheek soort familie seizoen gebied', 'bird'],
  ['Kaart', 'Je plekken en waarnemingen op de kaart', { route: 'map' }, 'kaarten explorer map locatie gps hotspots', 'map'],
  ['Waarneming toevoegen', 'Open het invoerformulier', { route: 'add' }, 'nieuw registreren gezien gehoord gps merlin geluid', 'plus'],
  ['Waarnemingen', 'Bekijk je geregistreerde vogels', { route: 'sightings' }, 'mijn waarnemingen observatie meldingen lijst bewerken', 'book'],
  ['Media Studio', 'Bekijk je foto’s en video’s', { route: 'media' }, 'wildlife media foto fotos video collectie', 'film'],
  ['Vogelfotografie', 'Leer vogels fotograferen', { route: 'photography' }, 'fotografie vogelfotografie bird photography fotograferen fototips', 'camera'],
  ['Tips & tricks', 'Lessen voor vogelfotografie', { route: 'photography', photoTab: 'tips' }, 'tips tricks fotografie technieken tips en tricks', 'camera'],
  ['Camera-instellingen', 'Startadvies voor je camera', { route: 'photography', photoTheme: CAMERA_THEME, section: 'photoCameraTitle' }, 'camera instellingen foto foto-instellingen sluitertijd iso diafragma belichting lens exposure shutter aperture', 'camera'],
  ['Oefenquiz', 'Oefen met camera-instellingen en compositie', { route: 'photography', photoTab: 'exercise' }, 'quiz fotografie oefenen compositie', 'checklist'],
  ['Sneladvies', 'Startadvies voor je camera', { route: 'photography', photoTab: 'advice' }, 'instellingenquiz instellingen quiz fotografie fotoadvies', 'camera'],
  ['Meer ontdekken', 'Open het snelmenu op Home', { route: 'home', section: 'homeMoreFeatures', moreOpen: true }, 'meer ontdekken snelmenu', 'binoculars'],
  ['Vogel vinden', 'Zoek op zichtbare kenmerken', { route: 'identify' }, 'determinatie kleur snavel gedrag kenmerken', 'binoculars'],
  ['Dagboek', 'Je waarnemingen in een tijdlijn', { route: 'journal' }, 'birding journal logboek tijdlijn notities', 'book'],
  ['Mijn inzichten', 'Statistieken over je waarnemingen', { route: 'insights' }, 'inzichten analyse statistieken grafieken soorten mijlpalen', 'freq'],
  ['Filmstudio', 'Maak een film met je beelden', { route: 'film' }, 'wildlife film studio video montage storyboard export', 'film'],
  ['Profiel', 'Jouw bibliotheek en instellingen', { route: 'profile' }, 'account profiel instellingen bibliotheek', 'profile'],
  ['Instellingen', 'Open je appvoorkeuren', { route: 'profile', section: 'settingsHeading', profilePane: 'settings' }, 'appvoorkeuren standaard kaartlaag back-upherinnering bekende plekken', 'filter'],
  ['Back-up & herstel', 'Open Mijn gegevens in Profiel', { route: 'profile', section: 'backupHeading' }, 'backup back-up back-up en herstel export import zip herstellen terugzetten bewaren', 'repeat'],
  ['Kaartfilters', 'Filter op gezien, gehoord en Merlin Sound ID', { route: 'map', section: 'mapFilterBtn' }, 'kaart filter filters merlin sound id gezien gehoord', 'filter'],
  ['Kaartlaag en luchtfoto', 'Wissel tussen kaart en luchtfoto', { route: 'map', section: 'mapLayerBtn' }, 'kaartlaag luchtfoto satelliet kaartlaag kaart lagen', 'map'],
  ['Mijn locatie op de kaart', 'Centreer de kaart op je locatie', { route: 'map', section: 'mapLocateBtn' }, 'gps mijn locatie positie locatie bepalen centreren', 'pin'],
  ['Pin waarneming', 'Open de kaart bij de knop voor een pin', { route: 'map', section: 'mapAddPinBtn' }, 'pin plaatsen vaste plek kaart coördinaten gps', 'pin'],
  ['Favorieten', 'Open de bewaarde soorten in de vogelgids', { route: 'species', guideState: { favorites: true } }, 'sterren opgeslagen soorten bewaart bewaarde vogels', 'heart'],
  ['Gouden uur', 'Bekijk licht rond zonsopkomst en zonsondergang', { route: 'home', section: 'sunSection', weatherOpen: true }, 'zon gouden uur golden hour zonsopkomst zonsondergang fotografie', 'sun'],
  ['Weercondities', 'Bekijk het weer op het dashboard', { route: 'home', section: 'weatherSection', weatherOpen: true }, 'weer wind temperatuur neerslag', 'cloud'],
  ['Waarnemingen per maand', 'Bekijk de maandgrafiek op Home', { route: 'home', section: 'monthlySection', monthsOpen: true }, 'maand grafiek trend waarnemingen', 'calendar'],
  [VAGRANT_GROUP.label, 'Dwaalgasten in Nederland', { route: 'species', guideState: { view: 'Groepen', group: VAGRANT_GROUP.id } }, 'dwaalgasten vagrants irrgäste', 'bird'],
];
const speciesById = new Map(SPECIES.map(species => [species.id, species]));
const normalize = normalizeSearch;

function entry(title, detail, target, ...terms) {
  return { title, detail, target, names: [normalize(title)], haystack: normalize([title, detail, ...terms].join(' ')) };
}

const searchFunctions = () => shortcuts.map(([title, detail, target, terms, icon]) =>
  ({ ...entry(t(title), t(detail), target, title, detail, terms), icon }));
const searchBirds = () => SPECIES.map(species => {
  const names = speciesNames(species);
  return {
    ...entry(speciesName(species), species.nameSci, { route: 'species', speciesId: species.id },
      ...names, species.family, t(species.family), ...(species.regions ?? [])),
    names: names.map(normalize),
  };
});

const cameraTerms = new Set(['foto', 'fotografie', 'vogelfotografie', 'camera', 'instellingen', 'sluitertijd',
  'iso', 'diafragma', 'belichting', 'lens', 'photography', 'settings', 'shutter', 'aperture', 'exposure',
  'kamera', 'kameraeinstellungen', 'verschlusszeit', 'verschlusstaste', 'belichtungszeit', 'belichtung', 'blende', 'objektiv']);
const connectingWords = new Set(['van', 'voor', 'de', 'het', 'met', 'for', 'the', 'speed', 'fur', 'von', 'der', 'den', 'die', 'das']);

function speciesCameraEntry(query, birds) {
  if (!query.split(' ').some(word => cameraTerms.has(word))) return null;
  let match;
  for (const item of birds) {
    for (const name of item.names) {
      if (!name || name.length <= (match?.name.length || 0) || !(` ${query} `).includes(` ${name} `)) continue;
      const remainder = (` ${query} `).replace(` ${name} `, ' ').trim().split(' ');
      if (remainder.some(word => cameraTerms.has(word)) &&
          remainder.every(word => cameraTerms.has(word) || connectingWords.has(word))) match = { item, name };
    }
  }
  if (!match) return null;
  const { item } = match;
  return { ...entry(t('Foto-instellingen · {name}', { name: item.title }), t('Vogelfotografie'), {
    route: 'photography', speciesId: item.target.speciesId, photoTheme: CAMERA_THEME, section: 'photoCameraTitle',
  }), icon: 'camera', names: [query], haystack: query };
}

function rank(entry, query) {
  if (entry.names.includes(query)) return 0;
  if (entry.names.some(name => name.startsWith(query))) return 1;
  if (entry.names.some(name => name.includes(query))) return 2;
  return 3;
}

function localEntries(sightings, places) {
  const placesById = new Map(places.filter(place => typeof place?.id === 'string').map(place => [place.id, place]));
  const mapEntries = new Map();
  for (const place of placesById.values()) {
    if (!validPin(place.lat, place.lon)) continue;
    mapEntries.set(place.id, { title: place.name, target: { route: 'map', placeId: place.id }, terms: [place.lat, place.lon] });
  }
  const observations = [];
  const observationsById = new Map();
  const observationsByMedia = new Map();
  for (const sighting of sightings) {
    if (typeof sighting?.id !== 'string') continue;
    const { id, speciesId, speciesName: storedName, locationName, date, lat, lon, placeId } = sighting;
    const species = speciesById.get(speciesId);
    const placeName = placesById.get(placeId)?.name || locationName;
    const name = storedName || speciesName(species) || t('Onbekende soort');
    const terms = sightingTerms(sighting, { species, placeName: placesById.get(placeId)?.name || '' });
    if (species) terms.push(...speciesNames(species));
    if (!sighting.speciesName && !species) terms[0] = name;
    const detail = [placeName, date].filter(Boolean).join(' · ');
    observations.push(entry(name, detail || t('Mijn waarneming'), { route: 'sightings', sightingId: id }, ...terms));
    const related = { id, name, placeName, terms };
    observationsById.set(id, related);
    for (const mediaId of [...(sighting.photoIds ?? []), ...(sighting.audioIds ?? []), sighting.birdId?.recordingId]) {
      if (mediaId) observationsByMedia.set(mediaId, related);
    }
    if (!validPin(lat, lon)) continue;
    const key = mapEntries.has(placeId) ? placeId : `s:${id}`;
    if (!mapEntries.has(key)) mapEntries.set(key, {
      title: placeName || name, target: { route: 'map', sightingId: id }, terms: [lat, lon],
    });
    mapEntries.get(key).terms.push(name, species?.nameSci, locationName);
  }
  return {
    places: [...mapEntries.values()].map(({ title, target, terms }) => entry(title, t('Open op de kaart'), target, ...terms)),
    observations,
    observationsById,
    observationsByMedia,
    placesById,
  };
}

function mediaEntries(files, local) {
  const favorites = getCollectionIds('media');
  const film = getCollectionIds('film');
  return files.flatMap(file => {
    const place = local.placesById.get(file.placeId);
    const sighting = local.observationsById.get(file.sightingId) || local.observationsByMedia.get(file.id);
    const species = speciesById.get(file.speciesId);
    const kind = file.type.startsWith('audio/') ? 'Geluid' : file.type.startsWith('video/') ? 'Video' : 'Foto';
    let target = { route: 'media', mediaId: file.id };
    if (file.birdId) target = { route: 'sightings', viewTab: 'sound', recordingId: file.id, section: 'birdIdRecent' };
    else if (place) target = { route: 'map', placeId: place.id, placeMediaId: file.id };
    else if (kind === 'Geluid') {
      if (!sighting && !species) return [];
      if (sighting) target = { route: 'sightings', sightingId: sighting.id };
      else target = { route: 'species', speciesId: species.id, detailTab: 'mijn' };
    }
    return [entry(file.filename || t('{media} van {owner}', {
      media: t(kind), owner: sighting?.name || speciesName(species) || place?.name || t('Mijn collectie'),
    }), [t(kind), sighting?.name || speciesName(species), place?.name || sighting?.placeName].filter(Boolean).join(' · '),
      target, file.addedAt, species?.nameSci, ...(sighting?.terms ?? []),
      favorites.has(file.id) ? 'favoriet' : '', film.has(file.id) ? 'filmselectie' : '')];
  });
}

const GROUP_LIMIT = 6;
const QUICK_COUNT = 7;
const groupLabels = ['Functies', 'Vogelsoorten', 'Kaart en plekken', 'Waarnemingen', 'Media'];

export function searchTriggerMarkup() {
  return `<button class="app-header__search app-search-trigger" id="homeSearchTrigger" type="button" aria-haspopup="dialog">
      ${appIcon('search')}<span>${th("Zoeken")}</span>
    </button>`;
}

export function searchMarkup() {
  return `<dialog class="app-search-dialog" id="appSearchDialog" aria-labelledby="appSearchTitle">
      <div class="app-search-head">
        <div class="app-search-heading"><h1 id="appSearchTitle">${th("Zoeken")}</h1>
          <button class="app-search-close" type="button" aria-label="${th("Zoeken sluiten")}">${appIcon('close')}</button>
        </div>
        <form class="app-search-form" role="search">
          ${appIcon('search')}
          <label class="visually-hidden" for="homeSearch">${th("Zoek in Aviandra")}</label>
          <input type="search" id="homeSearch" placeholder="${th("Soort, plek, functie…")}" autocomplete="off"
            enterkeyhint="search" maxlength="160" autofocus>
          <button class="app-search-clear" type="button" aria-label="${th("Wis zoekterm")}" hidden>${appIcon('close')}</button>
        </form>
      </div>
      <div class="app-search-content">
        <p class="app-search-status" role="status"></p>
        <div class="app-search-results"></div>
      </div>
    </dialog>`;
}

export function bindAppSearch(root, onSelect) {
  const dialog = root.querySelector('#appSearchDialog');
  const trigger = root.querySelector('#homeSearchTrigger');
  const input = dialog.querySelector('#homeSearch');
  const form = dialog.querySelector('form');
  const clear = dialog.querySelector('.app-search-clear');
  const status = dialog.querySelector('[role="status"]');
  const results = dialog.querySelector('.app-search-results');
  let groups = [];
  let firstMatch;
  let session = 0;
  let mediaStatus = '';
  const expanded = new Set();
  const viewport = window.visualViewport;
  function fitViewport() {
    if (!viewport) return;
    dialog.style.setProperty('--search-height', viewport.height + 'px');
    dialog.style.setProperty('--search-top', viewport.offsetTop + 'px');
  }
  function stopFitting() {
    viewport?.removeEventListener('resize', fitViewport);
    viewport?.removeEventListener('scroll', fitViewport);
  }

  function draw(focusGroup) {
    const query = normalize(input.value);
    const tokens = query.split(' ');
    const specific = query ? speciesCameraEntry(query, groups[1]) : null;
    const list = query ? [specific ? [specific, ...groups[0]] : groups[0], ...groups.slice(1)]
      : [groups[0].slice(0, QUICK_COUNT)];
    firstMatch = undefined;
    clear.hidden = input.value.length === 0;
    status.classList.toggle('visually-hidden', !query);
    const focusKey = document.activeElement?.dataset?.searchFocus;
    const fragment = document.createDocumentFragment();
    let count = 0;
    let nextFocus;
    const matchedGroups = list.map((entries, index) => {
      const matches = query ? entries.filter(item => tokens.every(token => item.haystack.includes(token)))
        .sort((a, b) => rank(a, query) - rank(b, query)) : entries;
      return { index, matches };
    }).filter(({ matches }) => matches.length > 0);
    if (query) {
      matchedGroups.sort((a, b) => rank(a.matches[0], query) - rank(b.matches[0], query));
      firstMatch = matchedGroups[0]?.matches[0];
    }
    for (const { index, matches } of matchedGroups) {
      count += matches.length;
      const section = document.createElement('section');
      const heading = document.createElement('h2');
      heading.textContent = query ? t(groupLabels[index]) : t('Snel naar');
      section.append(heading);
      const stack = document.createElement('div');
      stack.className = 'app-search-stack';
      section.append(stack);
      const shown = !query || expanded.has(index) ? matches : matches.slice(0, GROUP_LIMIT);
      for (const [position, item] of shown.entries()) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'app-search-result';
        button.dataset.searchFocus = index + ':' + position;
        const title = document.createElement('strong');
        title.textContent = item.title;
        const copy = document.createElement('span');
        copy.append(title);
        if (query) {
          const detail = document.createElement('small');
          detail.textContent = item.detail;
          copy.append(detail);
        }
        button.innerHTML = appIcon(item.icon || ['search', 'bird', 'pin', 'book', 'media'][index]);
        button.append(copy);
        button.insertAdjacentHTML('beforeend', appIcon('chevronRight'));
        button.addEventListener('click', () => select(item));
        if (focusGroup === undefined ? focusKey === button.dataset.searchFocus :
          index === focusGroup && position === GROUP_LIMIT) nextFocus = button;
        stack.append(button);
      }
      if (shown.length < matches.length) {
        const more = document.createElement('button');
        more.type = 'button';
        more.className = 'app-search-more';
        more.dataset.searchFocus = index + ':more';
        if (focusGroup === undefined && focusKey === more.dataset.searchFocus) nextFocus = more;
        more.textContent = t('Meer {group} ({count})', { group: t(groupLabels[index]).toLowerCase(), count: matches.length - shown.length });
        more.addEventListener('click', () => { expanded.add(index); draw(index); });
        section.append(more);
      }
      fragment.append(section);
    }
    results.replaceChildren(fragment);
    nextFocus?.focus();
    const summary = query ? (count ? t(count === 1 ? '{count} resultaat' : '{count} resultaten', { count })
      : t('Geen resultaten. Probeer een andere zoekterm.')) : '';
    status.textContent = [summary, query && mediaStatus].filter(Boolean).join(' ');
  }

  trigger.addEventListener('click', async () => {
    const id = ++session;
    const local = localEntries(getSightingsSnapshot(), loadPlaces());
    groups = [searchFunctions(), searchBirds(), local.places, local.observations, []];
    input.value = '';
    expanded.clear();
    mediaStatus = t('Media worden geladen…');
    dialog.showModal();
    fitViewport();
    viewport?.addEventListener('resize', fitViewport);
    viewport?.addEventListener('scroll', fitViewport);
    input.focus();
    draw();
    try {
      const files = await getMediaMetadata({ sightingAudio: true });
      if (id !== session || !dialog.open) return;
      groups[4] = mediaEntries(files, local);
      mediaStatus = '';
    } catch {
      if (id !== session || !dialog.open) return;
      mediaStatus = t('Media zoeken is tijdelijk niet beschikbaar.');
    }
    draw();
  });
  function dismiss() {
    stopFitting();
    dialog.close();
    trigger.focus({ preventScroll: true });
  }
  function select(item) {
    dismiss();
    onSelect?.(item.target.speciesId && item.target.route === 'species' ? { ...item.target, returnToEntry: true } : item.target);
  }

  clear.addEventListener('click', () => {
    input.value = '';
    expanded.clear();
    draw();
    input.focus();
  });
  dialog.querySelector('.app-search-close').addEventListener('click', dismiss);
  dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); dismiss(); }
  });
  input.addEventListener('input', () => { expanded.clear(); draw(); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (firstMatch) select(firstMatch);
  });

  return () => {
    session++;
    stopFitting();
    if (dialog.open) dialog.close();
  };
}
