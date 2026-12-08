import { t, th } from '../../services/locale.js';
import { loadPlaces } from '../../data/places.js';
import { fieldWeatherIsStale } from '../../services/fieldWeather.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { noLocationText, weatherPlace } from '../home/weatherFormat.js';
import { photoWeatherTip } from './settings.js';

export function photoWeatherLocation(location) {
  if (!location) return t('Locatie bepalen…');
  let places = [];
  try { places = loadPlaces(); } catch (_) { /* De locatieaanduiding werkt ook zonder opgeslagen plekken. */ }
  const place = weatherPlace({ ...location, places });
  return place ? [place.text, place.hint && t(place.hint)].filter(Boolean).join(' · ') : t(noLocationText(location.reason));
}

export function currentPhotoTip(weather, profile) {
  if (fieldWeatherIsStale(weather)) return { title: 'Weer verouderd', text: 'Kies het licht zelf of vernieuw de weergegevens.' };
  return photoWeatherTip(weather, profile);
}

export function photoConditionsMarkup({ weather, location, profile, weatherError = false } = {}) {
  const onSpecies = Boolean(profile);
  const { title, text, detail } = currentPhotoTip(weather, profile);
  return `<div class="photo-conditions${onSpecies ? ' photo-conditions--species' : ' weather-tip'}">
    <h3>${appIcon('camera')}${th("Fotograferen bij dit weer")}</h3>
    ${onSpecies ? `<p class="photo-conditions__place">${appIcon('pin')}<span>${escHtml(photoWeatherLocation(location))}</span></p>` : ''}
    ${onSpecies || !detail ? `<p class="photo-conditions__status${weatherError ? ' dash-section__error' : ''}"${weatherError ? ' role="status"' : ''}>
      ${onSpecies ? appIcon('cloud') : ''}<strong>${th(title)}</strong></p>` : ''}
    <ul>${detail && !onSpecies ? `<li>${th(detail)}</li>` : ''}<li ${onSpecies ? '' : 'id="homePhotoTip"'}>${th(text)}</li></ul>
  </div>`;
}
