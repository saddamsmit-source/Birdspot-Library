import { localeId, speciesName, th, t } from '../../services/locale.js';
import { SPECIES } from '../../data/species.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { escHtml } from '../../utils/html.js';
import { appIcon, observationIcon } from '../../utils/icons.js';
import { centerPinMarkup, attachBaseLayers } from '../map/centerPin.js';
import { ensureLeaflet } from '../map/view.js';
import { guideThumbnail } from '../species/detailSections.js';
import { guidePicture } from '../species/guideViews.js';
import { OBSERVATION_METHODS, validPin } from './evidence.js';
import { searchPickerSpecies } from './speciesPicker.js';

const birds = new Map(SPECIES.map(bird => [bird.id, bird]));
const titles = ['Welke vogel?', 'Hoe waargenomen?', 'Datum en tijd', 'Locatie'];

export function observationBrand() {
  return `<div class="observation-brand"><img src="${assetUrl('icons/aviandra-emblem.webp')}" alt="" width="44" height="44">
    <span class="aviandra-wordmark">Aviandra</span></div>`;
}

export function manualObservationMarkup(title) {
  return `<div class="sheet manual-observation" role="dialog" aria-modal="true" aria-labelledby="addSightingTitle">
    <header class="manual-observation__header">
      ${observationBrand()}
      <div class="manual-observation__title">
        <h2 id="addSightingTitle" tabindex="-1">${escHtml(title)}</h2>
        <button id="addSheetCancel" type="button">${th("Annuleer")}</button>
      </div>
      <div class="manual-observation__progress" aria-hidden="true">${'<span></span>'.repeat(titles.length)}</div>
      <p class="manual-observation__step" id="manualStepLabel" aria-live="polite"></p>
    </header>
    <div class="sheet__content manual-observation__content" id="addSheetContent">
      <section data-manual-step="0">
        <h3 tabindex="-1">${th(titles[0])}</h3>
        <label class="manual-observation__search">
          ${appIcon('search')}<span class="visually-hidden">${th("Zoek soort")}</span>
          <input type="search" id="spPickerSearch" placeholder="${th("Zoek op vogelnaam")}" autocomplete="off" enterkeyhint="search">
        </label>
        <div id="spPickerList" class="manual-observation__birds"></div>
      </section>
      <section data-manual-step="1" hidden>
        <button type="button" class="manual-observation__summary" data-manual-go="0" data-manual-summary></button>
        <h3 tabindex="-1">${th(titles[1])}</h3>
        <div id="sightMethodGroup" class="manual-observation__methods">
          ${Object.entries(OBSERVATION_METHODS).map(([key, text]) => `<button type="button" data-observation-method="${key}" aria-pressed="false">
            ${observationIcon(key)}<span>${th(text)}</span></button>`).join('')}
        </div>
      </section>
      <section data-manual-step="2" hidden>
        <h3 tabindex="-1">${th(titles[2])}</h3>
        <button type="button" class="manual-observation__summary" data-manual-go="1" data-manual-summary></button>
        <div class="manual-observation__fields">
          <label class="manual-observation__field">${appIcon('calendar')}
            <span>${th("Datum")} <input id="sightDate" type="date" required></span>
          </label>
          <button type="button" class="manual-observation__today" id="sightDateToday">${th("Vandaag")}</button>
          <label class="manual-observation__field">${appIcon('status')}
            <span>${th("Tijd")} <small>${th("(optioneel)")}</small><input id="sightTime" type="time"></span>
          </label>
        </div>
      </section>
      <section data-manual-step="3" hidden>
        <h3 tabindex="-1">${th(titles[3])}</h3>
        <button type="button" class="manual-observation__summary" data-manual-go="1" data-manual-summary></button>
        <button type="button" class="manual-observation__date-summary" data-manual-go="2">${appIcon('calendar')}<span></span>${appIcon('chevronRight')}</button>
        <div class="manual-observation__fields">
          <button type="button" class="manual-observation__location-action" id="manualUseGps">${appIcon('compass')} ${th("Gebruik mijn locatie")} ${appIcon('chevronRight')}</button>
          <p id="manualGpsStatus" role="status" hidden></p>
          <div class="manual-observation__map">
            <div id="manualMap" aria-hidden="true"></div>
            ${centerPinMarkup('manualMapPin')}
            <p id="manualMapStatus" hidden>${th("Kaarttegels niet beschikbaar")}</p>
          </div>
          <button type="button" class="manual-observation__location-action" id="sightPinBtn">${appIcon('pin')}<span>${th("Kies pin op de kaart")}</span></button>
          <label class="manual-observation__field" id="manualPlacePicker" hidden>${appIcon('map')}
            <span>${th("Bestaande plek")} <select id="manualPlace"><option value="">${th("Kies een plek")}</option></select></span>
          </label>
          <label class="manual-observation__field" id="manualPlaceName" hidden>${appIcon('pin')}
            <span>${th("Pleknaam")} <input id="sightLocation" type="text" maxlength="80" autocomplete="off" placeholder="${th("Geef de plek een naam")}"></span>
          </label>
          <div class="manual-observation__coords" id="coordsHint"></div>
          <button type="button" class="manual-observation__text-button" id="sightClearPin" hidden>${th("Verwijder pin")}</button>
        </div>
      </section>
    </div>
    <footer class="manual-observation__footer" hidden>
      <button type="button" id="manualPrevious" class="manual-observation__text-button">${th("Vorige")}</button>
      <button type="button" id="manualNext" class="observation-gold" hidden>${th("Verder")}</button>
      <button type="button" id="addSheetSubmit" class="observation-gold" hidden>${th("Waarneming opslaan")}</button>
    </footer>
  </div>`;
}

export function bindManualObservation(overlay, { getState, today, getPlaces, onPlace, onPin, onClear, onGps, onName }) {
  const at = id => overlay.querySelector('#' + id);
  const content = at('addSheetContent');
  const search = at('spPickerSearch');
  const list = at('spPickerList');
  const date = at('sightDate');
  const time = at('sightTime');
  const name = at('sightLocation');
  const place = at('manualPlace');
  const gps = at('manualUseGps');
  const gpsStatus = at('manualGpsStatus');
  const preview = at('manualMap');
  const mapStatus = at('manualMapStatus');
  const steps = [...content.querySelectorAll('[data-manual-step]')];
  const footer = overlay.querySelector('footer');
  const progress = [...overlay.querySelectorAll('.manual-observation__progress span')];
  let step = 0;
  let map;
  let lastCenter;
  let mapLoading = false;
  let disposed = false;

  const resize = () => {
    const height = window.visualViewport?.height;
    if (height) overlay.style.setProperty('--manual-height', height + 'px');
  };
  window.visualViewport?.addEventListener('resize', resize);
  resize();

  function renderSearch() {
    const hits = searchPickerSpecies(search.value).sort((a, b) => speciesName(a).localeCompare(speciesName(b), localeId()));
    list.innerHTML = hits.length
      ? hits.map(bird => `<button type="button" class="species-row manual-observation__bird" data-id="${escHtml(bird.id)}">
          ${guidePicture(guideThumbnail(bird.id))}
          <span><strong class="species-row__name">${escHtml(speciesName(bird))}</strong><i class="species-row__sci">${escHtml(bird.nameSci)}</i></span>${appIcon('chevronRight')}
        </button>`).join('')
      : ("<p role=\"status\">" + th("Geen soort gevonden.") + "</p>");
  }

  async function renderMap() {
    if (step !== 3 || disposed) return;
    const { lat, lon } = getState();
    const hasPin = validPin(lat, lon);
    at('manualMapPin').hidden = !hasPin;
    if (map) {
      const centerKey = hasPin ? `${lat}:${lon}` : '';
      if (centerKey !== lastCenter) {
        map.setView(hasPin ? [lat, lon] : [51.85, 5.25], hasPin ? 16 : 8);
        lastCenter = centerKey;
      }
      map.invalidateSize();
      return;
    }
    if (mapLoading) return;
    mapLoading = true;
    try {
      await ensureLeaflet();
      if (step !== 3 || disposed) return;
      map = window.L.map(preview, {
        zoomControl: false, dragging: false, touchZoom: false, scrollWheelZoom: false,
        doubleClickZoom: false, boxZoom: false, keyboard: false, tapHold: false,
      });
      renderMap();
      attachBaseLayers(map, window.L, undefined, missing => { mapStatus.hidden = !missing; });
      map.eachLayer(layer => {
        layer.on('tileerror', () => { if (!preview.querySelector('.leaflet-tile-loaded')) mapStatus.hidden = false; });
        layer.on('tileload', () => { mapStatus.hidden = true; });
      });
    } catch (error) {
      if (!disposed) mapStatus.hidden = false;
    } finally { mapLoading = false; }
  }

  function renderLocation() {
    const state = getState();
    const places = getPlaces();
    const selected = places.find(item => item.id === state.placeId);
    place.innerHTML = ("<option value=\"\">" + th("Kies een plek") + "</option>") +
      places.map(item => `<option value="${escHtml(item.id)}">${escHtml(item.name)}</option>`).join('');
    place.value = selected?.id || '';
    at('manualPlacePicker').hidden = !places.length;
    const hasPin = validPin(state.lat, state.lon);
    at('manualPlaceName').hidden = !hasPin && !state.locationName;
    name.value = selected?.name ?? state.locationName ?? '';
    name.readOnly = Boolean(selected);
    at('sightPinBtn').querySelector('span').textContent = hasPin ? t("Verplaats pin") : t("Kies pin op de kaart");
    renderMap();
  }

  function go(index, focus = true) {
    const state = getState();
    step = index;
    steps.forEach((section, i) => { section.hidden = i !== index; });
    progress.forEach((bar, i) => bar.classList.toggle('is-filled', i <= index));
    at('manualStepLabel').textContent = t('Stap {step} van {total}', { step:index + 1, total:steps.length });
    footer.hidden = index === 0;
    at('manualNext').hidden = index !== 2;
    at('addSheetSubmit').hidden = index !== 3;
    const bird = birds.get(state.speciesId);
    const summary = steps[index].querySelector('[data-manual-summary]');
    if (summary && bird) {
      const method = index > 1 ? t(OBSERVATION_METHODS[state.observationMethod]) : '';
      summary.innerHTML = `${guidePicture(guideThumbnail(bird.id))}
        <strong>${escHtml([speciesName(bird), method].filter(Boolean).join(' · '))}</strong>${appIcon('chevronRight')}`;
    }
    for (const button of at('sightMethodGroup').querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.observationMethod === state.observationMethod));
    }
    if (index === 0) renderSearch();
    if (index === 2) {
      date.value = state.date ?? today();
      time.value = state.time || '';
    }
    if (index === 3) {
      const formatted = new Intl.DateTimeFormat(localeId(), { day: 'numeric', month: 'long' })
        .format(new Date(date.value + 'T12:00:00'));
      content.querySelector('.manual-observation__date-summary span').textContent = [formatted, state.time].filter(Boolean).join(' · ');
      renderLocation();
    }
    content.scrollTop = 0;
    if (focus) steps[index].querySelector('h3').focus({ preventScroll: true });
  }

  search.addEventListener('input', renderSearch);
  content.addEventListener('error', event => {
    if (event.target.matches('.guide-picture img')) event.target.remove();
  }, true);
  list.addEventListener('click', event => {
    const bird = birds.get(event.target.closest('button')?.dataset.id);
    if (!bird) return;
    Object.assign(getState(), { speciesId: bird.id, speciesName: bird.nameNL });
    go(1);
  });
  at('sightMethodGroup').addEventListener('click', event => {
    const key = event.target.closest('button')?.dataset.observationMethod;
    if (!key) return;
    const state = getState();
    state.observationMethod = key;
    if (key === 'seen' && ['merlin', 'birdnet'].includes(state.identificationSource)) state.identificationSource = 'self';
    go(2);
  });
  content.addEventListener('click', event => {
    const summary = event.target.closest('[data-manual-go]');
    if (summary) go(Number(summary.dataset.manualGo));
  });
  date.addEventListener('input', () => { getState().date = date.value; });
  time.addEventListener('input', () => { getState().time = time.value; });
  at('sightDateToday').addEventListener('click', () => { date.value = getState().date = today(); });
  at('manualNext').addEventListener('click', () => {
    if (date.reportValidity()) go(3);
  });
  at('manualPrevious').addEventListener('click', () => go(step - 1));
  name.addEventListener('input', () => {
    Object.assign(getState(), { locationName: name.value, autoLocationName: null });
    onName();
  });
  place.addEventListener('change', () => { if (place.value) onPlace(place.value); else renderLocation(); });
  for (const [control, action] of [[at('sightPinBtn'), onPin], [at('sightClearPin'), onClear]]) {
    control.addEventListener('click', () => {
      gpsStatus.hidden = true;
      action();
    });
  }
  place.addEventListener('change', () => { gpsStatus.hidden = true; });
  gps.addEventListener('click', async () => {
    gpsStatus.hidden = false;
    gpsStatus.textContent = t("Locatie zoeken…");
    gps.disabled = true;
    try {
      const result = await onGps();
      gpsStatus.textContent = result === 'ok' ? t("Huidige locatie gekozen.") :
        result === 'ignored' ? '' : t("Locatie niet beschikbaar. Kies handmatig een pin.");
      gpsStatus.hidden = !gpsStatus.textContent;
    } finally { gps.disabled = false; }
  });

  go(0, false);
  return {
    renderLocation,
    restoreDraft() { go(birds.has(getState().speciesId) ? 1 : 0); },
    showDate() { go(2); },
    dispose() {
      disposed = true;
      window.visualViewport?.removeEventListener('resize', resize);
      map?.remove();
    },
  };
}
