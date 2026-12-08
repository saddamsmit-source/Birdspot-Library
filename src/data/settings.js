/**
 * Birdspot — kleine gebruikersinstellingen (K7).
 * Eén sleutel; onbekende velden blijven bewaard; ongeldige waarden vallen terug op de standaard.
 */
export const SETTINGS_KEY = 'birdspot-settings';
export const SETTINGS_SCHEMA = 1;
export const BACKUP_REMINDER_OPTIONS = Object.freeze([7, 30, 0]); // 0 = uit
// Ronde 2B: straal voor een bekende vogelspot (meter); zelfde opties als places.js.
export const PLACE_RADIUS_OPTIONS = Object.freeze([100, 250, 500]);
export const LANGUAGES = Object.freeze([
  { id: 'nl', locale: 'nl-NL', label: 'Nederlands', flag: 'nl' },
  { id: 'en', locale: 'en-GB', label: 'English', flag: 'gb' },
  { id: 'de', locale: 'de-DE', label: 'Deutsch', flag: 'de' },
]);
export const DEFAULT_LANGUAGE = LANGUAGES[0];
export const APPEARANCES = Object.freeze([
  { id: 'dark', label: 'Donker' }, { id: 'medium', label: 'Medium' }, { id: 'light', label: 'Licht' },
]);
const DEFAULTS = Object.freeze({ backupReminderDays: 30, placeRadiusM: 250 });
export const isProfileAvatar = value => typeof value === 'string' && value.length < 180000 &&
  /^data:image\/jpeg;base64,\/[A-Za-z0-9+/]+={0,2}$/.test(value);

export function loadSettings(storage = globalThis.localStorage) {
  let raw = {};
  try { raw = JSON.parse(storage.getItem(SETTINGS_KEY) || '{}') || {}; } catch (_) { raw = {}; }
  const out = { ...raw, schemaVersion: SETTINGS_SCHEMA };
  if (!BACKUP_REMINDER_OPTIONS.includes(out.backupReminderDays)) out.backupReminderDays = DEFAULTS.backupReminderDays;
  if (!PLACE_RADIUS_OPTIONS.includes(out.placeRadiusM)) out.placeRadiusM = DEFAULTS.placeRadiusM;
  if (!LANGUAGES.some(language => language.id === out.language)) out.language = DEFAULT_LANGUAGE.id;
  if (!APPEARANCES.some(appearance => appearance.id === out.appearance)) delete out.appearance;
  if (!isProfileAvatar(out.profileAvatar)) delete out.profileAvatar;
  return out;
}

export function saveSetting(key, value, storage = globalThis.localStorage) {
  const next = { ...loadSettings(storage), [key]: value };
  try { storage.setItem(SETTINGS_KEY, JSON.stringify(next)); } catch (_) { /* privé-modus: alleen deze sessie */ }
  return loadSettings(storage);
}
