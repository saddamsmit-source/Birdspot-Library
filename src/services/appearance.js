import { loadSettings, saveSetting, APPEARANCES } from '../data/settings.js';

let appearance = loadSettings().appearance;

export function activeAppearance() {
  return appearance || (globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}

export function applyAppearance() {
  document.documentElement.dataset.theme = appearance ?? '';
}

export function selectAppearance(value) {
  if (!APPEARANCES.some(item => item.id === value)) return;
  if (appearance === value) return;
  appearance = value;
  saveSetting('appearance', value);
  applyAppearance();
}

if (typeof document !== 'undefined') applyAppearance();
