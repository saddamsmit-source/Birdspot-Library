import { DEFAULT_LANGUAGE, LANGUAGES, loadSettings, saveSetting } from '../data/settings.js';
import { SPECIES } from '../data/species.js';
import { MESSAGES } from '../i18n/messages.js';
import { EXTRA_MESSAGES } from '../i18n/extraMessages.js';
import { GUIDE_MESSAGES } from '../i18n/guideMessages.js';
import { SPECIES_NAMES_DE } from '../i18n/speciesNames.js';
import { escHtml } from '../utils/html.js';
import { isObservationExample } from '../features/sightings/observationExample.js';

const initialLanguage = isObservationExample() ? DEFAULT_LANGUAGE.id : loadSettings().language;
let language = LANGUAGES.find(item => item.id === initialLanguage) ?? DEFAULT_LANGUAGE;
export const activeLanguage = () => language;
export const localeId = () => language.locale;

function translationFor(source) {
  return MESSAGES.get(source)?.[language.id] ??
    EXTRA_MESSAGES.get(source)?.[language.id] ??
    GUIDE_MESSAGES.get(source)?.[language.id];
}

export function t(source, fields) {
  const translation = translationFor(source) ?? source;
  return fields ? translation.replace(/\{(\w+)\}/g, (token, key) => fields[key] ?? token) : translation;
}

export const th = (source, fields) => escHtml(t(source, fields));

export function guideCopy(source) {
  if (!source) return '';
  const copy = th(source).replaceAll("'", '&#39;');
  return language.id === 'nl' || translationFor(source) ? copy : `<span lang="nl">${copy}</span>`;
}

export function speciesName(bird) {
  if (!bird) return '';
  if (language.id === 'de') return SPECIES_NAMES_DE[bird.id] || bird.nameSci;
  if (language.id === 'en') return bird.id === 'sp493' ? bird.nameSci : bird.nameEN || bird.nameSci;
  return bird.nameNL;
}

export function speciesNames(bird) {
  return [bird.nameNL, bird.nameEN, bird.nameSci, SPECIES_NAMES_DE[bird.id]].filter(Boolean);
}

const speciesById = new Map(SPECIES.map(bird => [bird.id, bird]));

export function recordedSpeciesName(record) {
  return speciesName(speciesById.get(record?.speciesId)) || record?.speciesName || '';
}

function applyLanguage() {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = language.id;
  for (const element of document.querySelectorAll('[data-ui-text]')) {
    const text = t(element.dataset.uiText);
    const splitAt = element.hasAttribute('data-ui-lines') ? text.indexOf(' ') : -1;
    if (splitAt < 0) element.textContent = text;
    else element.replaceChildren(text.slice(0, splitAt), document.createElement('br'), text.slice(splitAt + 1));
  }
  for (const element of document.querySelectorAll('[data-ui-label]')) element.setAttribute('aria-label', t(element.dataset.uiLabel));
}

export function selectLanguage(id) {
  const next = LANGUAGES.find(item => item.id === id);
  if (!next) return;
  language = next;
  saveSetting('language', id);
  applyLanguage();
}

if (typeof document !== 'undefined') applyLanguage();
