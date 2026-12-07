import { DEFAULT_LANGUAGE, LANGUAGES, loadSettings, saveSetting } from '../data/settings.js';
import { MESSAGES } from '../i18n/messages.js';
import { SPECIES_NAMES_DE } from '../i18n/speciesNames.js';
import { escHtml } from '../utils/html.js';

let language = LANGUAGES.find(item => item.id === loadSettings().language) ?? DEFAULT_LANGUAGE;
export const activeLanguage = () => language;
export const localeId = () => language.locale;

export function t(source, fields) {
  const row = MESSAGES.get(source);
  const translation = row?.[language.id] ?? source;
  return fields ? translation.replace(/\{(\w+)\}/g, (token, key) => fields[key] ?? token) : translation;
}

export const th = (source, fields) => escHtml(t(source, fields));

export function speciesName(bird) {
  if (!bird) return '';
  if (language.id === 'de') return SPECIES_NAMES_DE[bird.id] || bird.nameSci;
  if (language.id === 'en') return bird.id === 'sp493' ? bird.nameSci : bird.nameEN || bird.nameSci;
  return bird.nameNL;
}

export function speciesNames(bird) {
  return [bird.nameNL, bird.nameEN, bird.nameSci, SPECIES_NAMES_DE[bird.id]].filter(Boolean);
}

function applyLanguage() {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = language.id;
  for (const element of document.querySelectorAll('[data-ui-text]')) element.textContent = t(element.dataset.uiText);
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
