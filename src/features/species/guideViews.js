import { SPECIES } from '../../data/species.js';
import { countsForList, observedBySound, observedVisually } from '../sightings/evidence.js';

export const guideViews = ['A–Z', 'Groepen', 'Silhouet', 'Historie'];
export const speciesById = new Map(SPECIES.map(bird => [bird.id, bird]));
const preferences = 'birdspot-guide-view';
const history = 'birdspot-guide-history';
export const nl = new Intl.Collator('nl');

export function preferredView() {
  try {
    const view = localStorage.getItem(preferences);
    if (guideViews.includes(view)) return view;
  } catch {}
  return guideViews[0];
}

export function saveGuideView(view) {
  try { localStorage.setItem(preferences, view); } catch {}
}

export function recentlyViewed() {
  try {
    const data = JSON.parse(localStorage.getItem(history) || '[]');
    return Array.isArray(data) ? [...new Set(data.filter(id => speciesById.has(id)))].slice(0, 40) : [];
  } catch { return []; }
}

export function markViewed(id) {
  try { localStorage.setItem(history, JSON.stringify([id, ...recentlyViewed().filter(other => other !== id)].slice(0, 40))); } catch {}
}

export function collectionStats(sightings) {
  const result = new Map();
  for (const record of sightings) {
    if (!countsForList(record)) continue;
    const tally = result.get(record.speciesId) || { seen: 0, heard: 0 };
    tally.seen += Number(observedVisually(record));
    tally.heard += Number(observedBySound(record));
    result.set(record.speciesId, tally);
  }
  return result;
}

// Broad search cues based on habitual body shape in the listed families. These
// are overlapping field-search cues, not a second taxonomy or an identification.
const forms = [
  ['zang', 'Compact op een tak', ['Mezen', 'Staartmezen', 'Goudhaantjes', 'Mussen', 'Vinken', 'Gorzen', 'Zangers', 'Lijsters', 'Kwikstaarten', 'Winterkoningen', 'Boomklevers', 'Boomkruipers', 'Heggenmussen', 'Vliegenvangers', 'Boszangers', 'Spreeuwen'], 'M6 38 24 28Q24 14 42 17Q48 6 59 10L63 15 73 18 63 21Q61 37 43 40L38 48 34 48 37 40 27 38 10 43Z'],
  ['water', 'Drijvend op het water', ['Eenden', 'Ganzen', 'Zwanen', 'Futen', 'Duikers', 'Aalscholvers'], 'M5 35 15 31Q25 23 43 29Q49 22 50 15Q52 4 63 8L68 12 78 14 78 18 64 19Q63 43 43 44 14 46 5 35Z'],
  ['stelten', 'Lange poten en snavel', ['Reigers', 'Ooievaars', 'Ibissen', 'Kraanvogels', 'Kluten', 'Snippen', 'Plevieren', 'Scholeksters', 'Grielen'], 'M9 34 18 24Q30 19 42 24L48 14Q46 6 55 5L61 8 79 11 61 14Q58 21 55 31L42 36 42 53 49 55 37 55 36 38 31 39 29 54 22 54 25 38Z'],
  ['roof', 'Brede vleugels, haaksnavel', ['Haviken', 'Valken', 'Echte uilen', 'Kerkuilen', 'Visarenden'], 'M4 13Q18 7 31 19L37 24Q40 13 48 17L54 21 50 27Q61 13 78 11 72 27 61 34L49 36 52 49 39 47 29 49 33 37Q14 36 6 24Z'],
  ['stam', 'Rechtop tegen een stam', ['Spechten', 'Boomklevers', 'Boomkruipers'], 'M32 54 37 36Q32 24 42 16L45 9Q48 4 55 8L57 11 70 13 58 16Q57 37 45 42L39 52Z'],
  ['vlucht', 'Spitse vleugels in vlucht', ['Zwaluwen', 'Gierzwaluwen', 'Sterns', 'Meeuwen'], 'M2 5Q25 10 37 25L45 24Q64 9 80 7L61 27 51 31 58 46 43 38 29 46 35 32Q19 22 2 5Z'],
];
const families = new Set(SPECIES.map(bird => bird.family));
export const silhouettes = [
  ...forms.map(([id, label, keys, path]) => ({ id, label, families: new Set(keys.filter(key => families.has(key))), path })),
  { id: 'overig', label: 'Overige vormen', families: new Set([...families].filter(family => !forms.some(([, , keys]) => keys.includes(family)))), path: null },
];
