import { guideCopy, speciesName, th, t } from '../../services/locale.js';
import { fieldWeatherIsStale, loadFieldWeather } from '../../services/fieldWeather.js';
import { FIELD_REFRESH_MS, resolveLocation, setManualLocation } from '../../services/location.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { openPinPicker } from '../sightings/pinPicker.js';
import { speciesById } from '../species/guideViews.js';
import { DISTANCES, LIGHT_CHOICES, MOTIONS, displayValue, photoLightLabel, photoSettings, photoWarning, weatherLight } from './settings.js';
import { CAMERA_THEME, adviceValues, mountQuiz, overviewMarkup, themeMarkup } from './learning.js';
import { currentPhotoTip, photoWeatherLocation } from './conditions.js';

const EMPTY_ADVICE = { shutter: '—', aperture: '—', iso: '—' };
let currentSession;

function photoSession(key) {
  if (!key || currentSession?.key !== key) {
    currentSession = {
      key: key || history.state?.birdspotEntry,
      level: 0,
      camera: { motion: 'perched', light: 'auto', distance: 'far' },
      hour: 'now',
      quiz: { step: 0, answers: {}, result: false },
    };
  }
  return currentSession;
}

function choices(group, options, selected) {
  return options.map(([key, label]) => `<button type="button" data-camera-choice="${group}"
    value="${key}" aria-pressed="${key === selected}">${th(label)}</button>`).join('');
}

function lightMarkup(cameraPage) {
  return `<section class="${cameraPage ? 'photography__card' : 'photography__light-overview'}" aria-labelledby="photoTodayTitle">
    <h2 id="photoTodayTitle" tabindex="-1">${th("Licht vandaag")}</h2>
    <div class="photography__choices photography__hours" role="group" aria-label="${th("Tijd")}" data-photo-hours>
      <button type="button" data-photo-hour="now" aria-pressed="true">${th('Nu')}</button>
    </div>
    <div class="photography__weather-tip" role="status">
      <p data-photo-period hidden></p>
      <p data-photo-weather-title></p>
      <p data-photography-tip></p>
    </div>
  </section>`;
}

function cameraMarkup(camera, species, cameraPage) {
  return `${lightMarkup(cameraPage)}
    <section aria-labelledby="photoCameraTitle" data-photo-settings>
      <div class="photography__card">
        <h2 id="photoCameraTitle">${th("Foto-instellingen")}</h2>
        <div class="photography__choices" role="group" aria-label="${th('Vogel')}">${choices('motion', MOTIONS, camera.motion)}</div>
        <div class="photography__settings" role="status">
          ${adviceValues(EMPTY_ADVICE)}
          <p data-photo-source hidden></p><p data-photo-tip hidden></p>
        </div>
      </div>
      <details class="photography__card photography__options photography__adjust" open>
        <summary>${th("Licht en afstand aanpassen")} ${appIcon('chevronDown')}</summary>
        <fieldset>
          <legend>${th("Licht")}</legend>
          <div class="photography__choices--light">${choices('light', LIGHT_CHOICES, camera.light)}</div>
        </fieldset>
        <fieldset>
          <legend>${th("Afstand")}</legend>
          <div class="photography__choices--light">${choices('distance', DISTANCES, camera.distance)}</div>
        </fieldset>
      </details>
    </section>
    <button type="button" class="photography__location" data-photo-location-pick aria-label="${th("Weerlocatie")}" aria-describedby="photoWeatherPlace">
      ${appIcon('pin')}<span><strong>${th("Weerlocatie")}</strong><small id="photoWeatherPlace" data-photo-location>${th("Locatie bepalen…")}</small></span>${appIcon('chevronRight')}
    </button>
    ${species?.photoTip ? `<section class="photography__card"><h2>${th('Fotografeer {species}', { species: speciesName(species) })}</h2><p>${guideCopy(species.photoTip)}</p></section>` : ''}`;
}

export function renderPhotography(el, { speciesId, photoKey, photoTheme, photoTab, photoReturn, rememberTarget, onSearchSelect } = {}) {
  const species = speciesById.get(speciesId);
  const profile = { speciesId: species?.id, family: species?.family };
  const session = photoSession(photoKey);
  const {camera} = session;
  const cameraPage = photoTheme === CAMERA_THEME;
  const overview = photoTheme == null;
  const tipsMarkup = (overview ? overviewMarkup(session.level) : themeMarkup(photoTheme,session.level)) +
    (overview || cameraPage ? cameraMarkup(camera,species,cameraPage) : '');

  el.innerHTML = `<article class="photography">
    <header class="photography__header">
      <button type="button" class="photography__back" aria-label="${th("Terug")}">${appIcon('chevronRight')}</button>
      <h1 tabindex="-1"${species ? ' aria-describedby="photoSpecies"' : ''}>${th("Vogelfotografie")}</h1>
      ${species ? `<span class="photography__species sr-only" id="photoSpecies">${escHtml(speciesName(species))}</span>` : ''}
    </header>
    <div class="photography__tabs" role="tablist" aria-label="${th("Vogelfotografie")}">
      <button type="button" role="tab" id="photoTipsTab" aria-controls="photoTipsPanel" aria-selected="true">${th("Tips & tricks")}</button>
      <button type="button" role="tab" id="photoQuizTab" aria-controls="photoQuizPanel" aria-selected="false" tabindex="-1">${th("Instellingenquiz")}</button>
    </div>
    <div id="photoTipsPanel" role="tabpanel" aria-labelledby="photoTipsTab">${tipsMarkup}</div>
    <div id="photoQuizPanel" role="tabpanel" aria-labelledby="photoQuizTab" hidden></div>
  </article>`;

  const by = selector => el.querySelector(selector);
  const tips = by('#photoTipsPanel');
  const quiz = by('#photoQuizPanel');
  const tabs = [by('#photoTipsTab'),by('#photoQuizTab')];
  const hours = by('[data-photo-hours]');
  const period = by('[data-photo-period]');
  const locationText = by('[data-photo-location]');
  let location;
  let weather;
  let refreshRevision = 0;
  let weatherCheckedAt = -Infinity;
  const events = new AbortController();
  const eventOptions = { signal: events.signal };

  function showTab(tab) {
    const inQuiz = tab === tabs[1];
    for (const button of tabs) {
      button.setAttribute('aria-selected',String(button === tab));
      button.tabIndex = button === tab ? 0 : -1;
    }
    tips.hidden = inQuiz;
    quiz.hidden = !inQuiz;
    rememberTarget?.({ photoKey: session.key, photoTab: inQuiz ? 'quiz' : 'tips' });
  }

  function openTheme(theme) {
    rememberTarget?.({photoReturn: quiz.hidden ? theme : 'quiz-lesson'});
    onSearchSelect?.({route:'photography',speciesId,photoKey:session.key,photoTheme:theme});
  }

  function renderAdvice() {
    if (!hours) return;
    const stale = fieldWeatherIsStale(weather);
    if (stale) session.hour = 'now';
    const forecast = stale ? null : weather?.photoHours?.find(item => item.time === session.hour);
    const conditions = forecast ?? (stale ? null : weather);
    const tip = currentPhotoTip(forecast ?? weather,profile);
    const warning = photoWarning(conditions?.weather_code);
    period.hidden = !forecast;
    period.textContent = forecast ? `${t('Verwachting')} · ${forecast.time.slice(11, 16)}` : '';
    by('[data-photo-weather-title]').textContent = t(tip.title);
    const summary = by('[data-photography-tip]');
    summary.textContent = t(tip.text);
    hours.querySelectorAll('button').forEach(button => {
      button.hidden = stale && button.dataset.photoHour !== 'now';
      button.setAttribute('aria-pressed',String(button.dataset.photoHour === session.hour));
    });

    const observedLight = weatherLight(conditions);
    const light = camera.light === 'auto' ? observedLight ?? 'overcast' : camera.light;
    const advice = warning ? EMPTY_ADVICE : photoSettings({ ...profile, ...camera, light, wind: conditions?.wind_speed_10m });
    tips.querySelectorAll('[data-camera-choice]').forEach(button =>
      button.setAttribute('aria-pressed',String(camera[button.dataset.cameraChoice] === button.value)));
    for (const key of Object.keys(EMPTY_ADVICE)) by(`[data-photo-${key}]`).textContent = t(displayValue(key,advice[key]));
    const source = by('[data-photo-source]');
    source.hidden = Boolean(warning);
    source.classList.toggle('sr-only',camera.light === 'auto' && Boolean(observedLight));
    source.textContent = camera.light !== 'auto' ? `${t(photoLightLabel(light))} · ${t('zelf gekozen')}`
      : observedLight ? `${t(photoLightLabel(light))} · ${t('automatisch')}` : t("Startadvies bij bewolking");
    const note = by('[data-photo-tip]');
    note.hidden = !warning;
    note.textContent = t(warning ? tip.text : advice.tip);
    if (location) {
      locationText.textContent = photoWeatherLocation(location);
      locationText.dataset.locationKind = location.state;
    }
  }

  async function refreshWeather({ fresh = false } = {}) {
    if (!hours) return;
    const revision = ++refreshRevision;
    weatherCheckedAt = Date.now();
    const nextLocation = await resolveLocation({fresh}).catch(() => ({state:'none',reason:'unavailable'}));
    const nextWeather = nextLocation.state === 'none' ? null : await loadFieldWeather(nextLocation).catch(() => null);
    if (events.signal.aborted || revision !== refreshRevision) return;
    location = nextLocation;
    weather = nextWeather;
    const times = weather?.photoHours ?? [];
    if (!times.some(item => item.time === session.hour)) session.hour = 'now';
    const focusedTime = hours.contains(document.activeElement) && document.activeElement.dataset.photoHour;
    const row = [{time:'now',label:t('Nu')}, ...times.map(({time}) => ({time,label:time.slice(11,16)}))];
    hours.replaceChildren(...row.map(({time,label}) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.photoHour = time;
      button.textContent = label;
      if (time !== 'now') button.setAttribute('aria-label',`${t('Verwachting')} ${label}`);
      return button;
    }));
    hours.classList.toggle('photography__hours--scroll',row.length > 3);
    if (focusedTime) ([...hours.children].find(button => button.dataset.photoHour === focusedTime) ?? hours.firstElementChild).focus({preventScroll:true});
    renderAdvice();
  }

  for (const tab of tabs) {
    tab.addEventListener('click',() => showTab(tab),eventOptions);
    tab.addEventListener('keydown',event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs[1] : tabs.find(button => button !== tab);
      showTab(next);
      next.focus();
    },eventOptions);
  }
  tips.addEventListener('click',event => {
    const level = event.target.closest('[data-photo-level]');
    const theme = event.target.closest('[data-photo-theme]');
    const time = event.target.closest('[data-photo-hour]');
    const choice = event.target.closest('[data-camera-choice]');
    if (theme) openTheme(Number(theme.value));
    if (time) session.hour = time.dataset.photoHour;
    if (choice) camera[choice.dataset.cameraChoice] = choice.value;
    if (time || choice) renderAdvice();
    if (level && session.level !== Number(level.value)) {
      session.level = Number(level.value);
      if (overview) tips.querySelectorAll('[data-photo-level]').forEach(button =>
        button.setAttribute('aria-pressed',String(button === level)));
      else {
        by('.photography__lesson').outerHTML = themeMarkup(photoTheme,session.level);
        tips.querySelector(`[data-photo-level][value="${session.level}"]`).focus({preventScroll:true});
      }
    }
  },eventOptions);
  by('[data-photo-location-pick]')?.addEventListener('click',() => openPinPicker({
    lat: location?.lat ?? null, lon: location?.lon ?? null,
    title: 'Kies een plek voor weer en zon', ariaLabel: 'Kies een plek voor weer en zon',
    intro: 'Gebruikt zolang je locatie niet beschikbaar is. Met GPS aan volgt Aviandra weer je actuele positie.',
    tip: 'Aviandra rondt de gekozen plek af op ongeveer 1 km. Je waarnemingen veranderen niet.',
    confirmLabel: 'Gebruik deze plek', showClear: false,
    onConfirm: ({ lat, lon }) => { if (setManualLocation(lat,lon) && !events.signal.aborted) refreshWeather(); },
  }),eventOptions);
  addEventListener('online',() => refreshWeather(),eventOptions);
  addEventListener('offline',renderAdvice,eventOptions);
  document.addEventListener('visibilitychange',() => {
    if (document.visibilityState === 'visible' && Date.now() - weatherCheckedAt >= FIELD_REFRESH_MS) refreshWeather({fresh:true});
  },eventOptions);
  by('.photography__back').addEventListener('click',() => history.back(),eventOptions);
  mountQuiz(quiz,{profile,state:session.quiz,openTheme,eventOptions});
  showTab(tabs[photoTab === 'quiz' ? 1 : 0]);
  const returnButton = tips.hidden && photoReturn === 'quiz-lesson' ? by('[data-quiz-lesson]')
    : overview && !tips.hidden && by(`[data-photo-theme][value="${photoReturn}"]`);
  (returnButton || (!tips.hidden && by('#photoLessonTitle')) || by('h1')).focus({preventScroll:true});
  renderAdvice();
  const ready = refreshWeather();
  return {ready,cleanup:() => events.abort()};
}
