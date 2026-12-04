import { loadPlaces } from '../../data/places.js';
import { loadFieldWeather } from '../../services/fieldWeather.js';
import { FIELD_REFRESH_MS, resolveLocation, setManualLocation } from '../../services/location.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { noLocationText, weatherPlace } from '../home/weatherFormat.js';
import { openPinPicker } from '../sightings/pinPicker.js';
import { speciesById } from '../species/guideViews.js';
import { DISTANCES, LIGHT_CHOICES, MOTIONS, displayValue, photoLightLabel, photoSettings, photoWarning, photoWeatherTip, weatherLight } from './settings.js';
import { mountLearning, learningMarkup } from './learning.js';

const BIRD_IMAGE = 'assets/aviandra-intro-still.avif';
const EMPTY_ADVICE = { shutter: '—', aperture: '—', iso: '—' };

function choices(group, options, selected) {
  return options.map(([key, label]) => `<button type="button" data-camera-choice="${group}"
    value="${key}" aria-pressed="${key === selected}">${label}</button>`).join('');
}

function weatherLabel(location, weather) {
  let places = [];
  try { places = loadPlaces(); } catch (_) { /* A generic label works without saved places. */ }
  const place = weatherPlace({ ...location, places });
  if (!place) return noLocationText(location.reason);
  const source = weather
    ? (navigator.onLine ? 'Open-Meteo' : 'Laatst geladen weer')
    : 'Weer niet beschikbaar';
  return [place.text, place.hint, source].filter(Boolean).join(' · ');
}

export function renderPhotography(el, { speciesId } = {}) {
  const species = speciesById.get(speciesId);
  const profile = { speciesId: species?.id, family: species?.family };
  const camera = { motion: 'perched', light: 'auto', distance: 'far' };

  el.innerHTML = `<article class="photography">
    <header class="photography__header">
      <button type="button" class="photography__back" aria-label="Terug">${appIcon('chevronRight')}</button>
      <h1 tabindex="-1">Vogelfotografie</h1>
    </header>
    ${species ? `<p class="photography__species">${appIcon('bird')} <strong>${escHtml(species.nameNL)}</strong></p>` : ''}
    <div class="photography__tabs" role="tablist" aria-label="Vogelfotografie">
      <button type="button" role="tab" id="photoTipsTab" aria-controls="photoTipsPanel" aria-selected="true">Tips &amp; tricks</button>
      <button type="button" role="tab" id="photoQuizTab" aria-controls="photoQuizPanel" aria-selected="false" tabindex="-1">Instellingenquiz</button>
    </div>
    <div id="photoTipsPanel" role="tabpanel" aria-labelledby="photoTipsTab">
      <img class="photography__hero" src="${assetUrl(BIRD_IMAGE)}" width="720" height="1280" alt="IJsvogel op een tak boven water">
      <section class="photography__card" aria-labelledby="photoTodayTitle">
        <h2 id="photoTodayTitle">Licht vandaag</h2>
        <div class="photography__choices photography__hours" role="group" aria-label="Tijd" data-photo-hours>
          <button type="button" data-photo-hour="now" aria-pressed="true">Nu</button>
        </div>
        <div class="photography__weather-tip" role="status">
          <p data-photo-period hidden></p>
          <strong data-photo-weather-title></strong>
          <p data-photography-tip></p>
        </div>
      </section>
      <section class="photography__card" aria-labelledby="photoCameraTitle" data-photo-settings>
        <h2 id="photoCameraTitle">Foto-instellingen</h2>
        <div class="photography__choices" role="group" aria-label="Vogel">${choices('motion', MOTIONS, camera.motion)}</div>
        <div class="photography__settings" role="status">
          <dl class="photography__values">
            <div><dt>Sluitertijd</dt><dd data-photo-shutter></dd></div>
            <div><dt>Diafragma</dt><dd data-photo-aperture></dd></div>
            <div><dt>ISO</dt><dd data-photo-iso></dd></div>
          </dl>
          <p data-photo-source></p>
          <p data-photo-tip></p>
        </div>
        <details class="photography__options">
          <summary>Licht en afstand aanpassen ${appIcon('chevronDown')}</summary>
          <fieldset>
            <legend>Licht</legend>
            <div class="photography__choices photography__choices--light">${choices('light', LIGHT_CHOICES, camera.light)}</div>
          </fieldset>
          <fieldset>
            <legend>Afstand</legend>
            <div class="photography__choices">${choices('distance', DISTANCES, camera.distance)}</div>
          </fieldset>
        </details>
      </section>
      <section class="photography__card photography__location" aria-labelledby="photoLocationTitle">
        <h2 id="photoLocationTitle">${appIcon('pin')} Weerlocatie</h2>
        <p data-photo-location>Locatie bepalen…</p>
        <button type="button" class="photography__action" data-photo-location-pick hidden>Kies zelf een plek</button>
      </section>
      ${species?.photoTip ? `<section class="photography__card">
        <h2>Fotografeer ${escHtml(species.nameNL)}</h2><p>${escHtml(species.photoTip)}</p>
      </section>` : ''}
      ${learningMarkup()}
    </div>
    <div id="photoQuizPanel" role="tabpanel" aria-labelledby="photoQuizTab" hidden></div>
  </article>`;

  const by = selector => el.querySelector(selector);
  const hours = by('[data-photo-hours]');
  const period = by('[data-photo-period]');
  const locationText = by('[data-photo-location]');
  const locationButton = by('[data-photo-location-pick]');
  const inputs = [...el.querySelectorAll('[data-camera-choice]')];
  const output = {
    shutter: by('[data-photo-shutter]'), aperture: by('[data-photo-aperture]'), iso: by('[data-photo-iso]'),
  };
  let location = null;
  let weather = null;
  let hour = 'now';
  let refreshRevision = 0;
  let weatherCheckedAt;
  const events = new AbortController();
  const eventOptions = { signal: events.signal };

  function renderAdvice() {
    const forecast = weather?.photoHours?.find(item => item.time === hour);
    const conditions = forecast ?? weather;
    const tip = photoWeatherTip(conditions);
    period.hidden = !forecast;
    period.textContent = forecast ? `Verwachting · ${forecast.time.slice(11, 16)}` : '';
    by('[data-photo-weather-title]').textContent = tip.title;
    by('[data-photography-tip]').textContent = tip.text;
    hours.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.photoHour === hour)));
    inputs.forEach(button => button.setAttribute('aria-pressed', String(camera[button.dataset.cameraChoice] === button.value)));

    const observedLight = weatherLight(conditions);
    const light = camera.light === 'auto' ? observedLight ?? 'overcast' : camera.light;
    const warning = photoWarning(conditions?.weather_code);
    const advice = warning ? EMPTY_ADVICE : photoSettings({ ...profile, ...camera, light, wind: conditions?.wind_speed_10m });
    const source = camera.light !== 'auto' ? `${photoLightLabel(light)} · zelf gekozen`
      : observedLight ? `${photoLightLabel(light)} · automatisch` : 'Startadvies bij bewolking';
    by('[data-photo-source]').textContent = warning ? '' : source;
    by('[data-photo-tip]').textContent = warning ? tip.text : advice.tip;
    for (const [key, node] of Object.entries(output)) node.textContent = displayValue(key, advice[key]);
    if (location) {
      locationText.textContent = weatherLabel(location, weather);
      locationText.dataset.locationKind = location.state;
      locationButton.hidden = location.state === 'gps';
    }
  }

  async function refreshWeather({ fresh = false } = {}) {
    const revision = ++refreshRevision;
    weatherCheckedAt = Date.now();
    const nextLocation = await resolveLocation({ fresh });
    const nextWeather = nextLocation.state === 'none' ? null : await loadFieldWeather(nextLocation).catch(() => null);
    if (events.signal.aborted || revision !== refreshRevision) return;
    location = nextLocation;
    weather = nextWeather;
    const nextHours = weather?.photoHours ?? [];
    if (!nextHours.some(item => item.time === hour)) hour = 'now';
    const focusedTime = hours.contains(document.activeElement) && document.activeElement.dataset.photoHour;
    const row = [{ time: 'now', label: 'Nu' }, ...nextHours.map(item => ({ time: item.time, label: item.time.slice(11, 16) }))];
    hours.replaceChildren(...row.map(({ time, label }) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.photoHour = time;
      button.textContent = label;
      if (time !== 'now') button.setAttribute('aria-label', `Verwachting ${label}`);
      return button;
    }));
    hours.classList.toggle('photography__hours--scroll', row.length > 3);
    if (focusedTime) ([...hours.children].find(button => button.dataset.photoHour === focusedTime) ?? hours.firstElementChild).focus({ preventScroll: true });
    renderAdvice();
  }

  el.addEventListener('click', event => {
    const time = event.target.closest('[data-photo-hour]');
    const choice = event.target.closest('[data-camera-choice]');
    if (time) hour = time.dataset.photoHour;
    if (choice) camera[choice.dataset.cameraChoice] = choice.value;
    if (time || choice) renderAdvice();
  }, eventOptions);
  locationButton.addEventListener('click', () => openPinPicker({
    lat: location?.lat ?? null, lon: location?.lon ?? null,
    title: 'Kies een plek voor weer en zon', ariaLabel: 'Kies een plek voor weer en zon',
    intro: 'Gebruikt zolang je locatie niet beschikbaar is. Met GPS aan volgt Aviandra weer je actuele positie.',
    tip: 'Aviandra rondt de gekozen plek af op ongeveer 1 km. Je waarnemingen veranderen niet.',
    confirmLabel: 'Gebruik deze plek', showClear: false,
    onConfirm: ({ lat, lon }) => { if (setManualLocation(lat, lon) && !events.signal.aborted) refreshWeather(); },
  }), eventOptions);
  addEventListener('online', () => refreshWeather(), eventOptions);
  addEventListener('offline', renderAdvice, eventOptions);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - weatherCheckedAt >= FIELD_REFRESH_MS) refreshWeather({ fresh: true });
  }, eventOptions);
  by('.photography__back').addEventListener('click', () => history.back(), eventOptions);
  mountLearning(el, { profile, picture: assetUrl(BIRD_IMAGE), eventOptions });
  by('h1').focus({ preventScroll: true });
  renderAdvice();
  const ready = refreshWeather();
  return { ready, cleanup: () => events.abort() };
}
