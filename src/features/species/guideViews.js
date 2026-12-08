import { speciesName, th } from '../../services/locale.js';
import { SPECIES } from '../../data/species.js';
import { VAGRANT_GROUP } from '../../data/vagrants.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { countsForList, observedBySound, observedVisually } from '../sightings/evidence.js';

export const guideViews = ['A–Z', 'Groepen'];
export const speciesById = new Map(SPECIES.map(bird => [bird.id, bird]));
const preferences = 'birdspot-guide-view';
const layoutPreference = 'birdspot-guide-layout';
export const recentGuideKey = 'birdspot-guide-recent';
export const nl = new Intl.Collator('nl');

export function cycleGuideFocus(event, panel) {
  const nav = document.getElementById('app-nav');
  const visible = el => el.tabIndex >= 0 && el.getClientRects().length;
  const controls = [...panel.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select,summary,audio[controls],canvas[tabindex]')].filter(visible);
  const navigation = [...nav.querySelectorAll('button:not(:disabled)')].filter(visible);
  const first = controls[0], last = controls.at(-1), navFirst = navigation[0], navLast = navigation.at(-1);
  const pairs = event.shiftKey ? [[first,navLast],[navFirst,last]] : [[last,navFirst],[navLast,first]];
  const target = pairs.find(([from]) => document.activeElement === from)?.[1];
  if (target) { event.preventDefault(); target.focus(); }
}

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

export function preferredGuideLayout() {
  try { if (localStorage.getItem(layoutPreference) === 'grid') return 'grid'; } catch {}
  return 'list';
}

export function saveGuideLayout(layout) {
  try { localStorage.setItem(layoutPreference, layout); } catch {}
}

export function readRecentGuideIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(recentGuideKey));
    if (Array.isArray(ids)) return [...new Set(ids.filter(id => speciesById.has(id)))].slice(0, 3);
  } catch {}
  return [];
}

export function saveRecentGuideIds(ids) {
  try {
    if (ids.length) localStorage.setItem(recentGuideKey, JSON.stringify(ids));
    else localStorage.removeItem(recentGuideKey);
    return true;
  } catch {
    return false;
  }
}

export function collectionStats(sightings) {
  const result = new Map();
  for (const record of sightings) {
    const tally = result.get(record.speciesId) || { registered: 0, counting: 0, seen: 0, heard: 0 };
    tally.registered += 1;
    tally.counting += Number(countsForList(record));
    tally.seen += Number(observedVisually(record));
    tally.heard += Number(observedBySound(record));
    result.set(record.speciesId, tally);
  }
  return result;
}

// Navigation groups use the families supplied by the species catalogue.
export const guideGroups = [
  ['Eenden, ganzen en zwanen', 'Wilde Eend', ['Eenden', 'Ganzen', 'Zwanen']],
  ['Zeevogels, futen en duikers', 'Jan-van-gent', ['Aalscholvers', 'Alken', 'Duikers', 'Futen', 'Genten', 'Jagers', 'Meeuwen', 'Pelikanen', 'Sterns', 'Stormvogels']],
  ['Steltlopers', 'Scholekster', ['Grielen', 'Kluten', 'Plevieren', 'Renvogels en vorkstaartplevieren', 'Scholeksters', 'Snippen']],
  ['Reigers en moerasvogels', 'Blauwe Reiger', ["Flamingo's", 'Ibissen', 'Kraanvogels', 'Ooievaars', 'Rallen', 'Reigers']],
  ['Roofvogels en uilen', 'Buizerd', ['Echte uilen', 'Haviken', 'Kerkuilen', 'Valken']],
  ['Hoenders, duiven en papegaaien', 'Houtduif', ['Amerikaanse papegaaien', 'Duiven', 'Fazanten', 'Kaketoes', 'Papegaaien', 'Parelhoenders', 'Tandkwartels', 'Trappen', 'Zandhoenders']],
  ['Spechten, ijsvogels en meer', 'IJsvogel', ['Bijeneters', 'Hoppen', 'IJsvogels', 'Koekoeken', 'Scharrelaars', 'Spechten']],
  ['Lijsters, vliegenvangers en kwikstaarten', null, ['Heggenmus', 'Heggenmussen', 'Kwikstaarten', 'Lijsters', 'Piepers', 'Vliegenvangers', 'Waterspreeuwen']],
  ['Zangers, rietvogels en zwaluwen', null, ['Amerikaanse zangers', 'Baardmannetjes', 'Boszangers', 'Gierzwaluwen', 'Nachtzwaluwen', 'Rietvogels', "Vireo's", 'Zangers', 'Zwaluwen']],
  ['Mezen, goudhaantjes en boomvogels', 'Pimpelmees', ['Boomklevers', 'Boomkruipers', 'Buidelmezen', 'Goudhaantjes', 'Mezen', 'Rotskruipers', 'Staartmezen', 'Winterkoningen']],
  ['Vinken, gorzen en mussen', 'Putter', ['Amerikaanse gorzen', 'Gorzen', 'Kardinaalachtigen', 'Mussen', 'Vinken']],
  ['Kraaien, spreeuwen en overige zangvogels', 'Spreeuw', ['Klauwieren', 'Kraaien', 'Leeuweriken', 'Lijstergaaien', 'Pestvogels', 'Spotlijsters', 'Spreeuwen', 'Troepialen', 'Wielewalen']],
].map(([label, featured, families], index) => ({ id: String(index + 1), label, featured, families })).concat(VAGRANT_GROUP);

export const groupByFamily = new Map(guideGroups.flatMap(group => group.families.map(family => [family, group.id])));

export const guideImageSource = photo => assetUrl(photo.thumb || photo.thumbnail || photo.preview || photo.image);
export const guideDisplaySource = photo => assetUrl(photo.preview || photo.image);

export function compactSpeciesHead(bird, photo, titleId) {
  return `<div class="guide-compact-head">
    ${photo ? `<span class="guide-compact-photo">${guidePicture(photo)}</span>` : ''}
    <div><h3 id="${escHtml(titleId)}">${escHtml(speciesName(bird))}</h3><p lang="la">${escHtml(bird.nameSci)}</p></div>
  </div>`;
}

export function guidePicture(photo) {
  return `<span class="guide-picture">
    <span class="bird-placeholder">${appIcon('bird')}<span>${th("Foto ontbreekt")}</span></span>
    ${photo ? `<img alt="" src="${escHtml(guideImageSource(photo))}" loading="lazy" decoding="async">` : ''}
  </span>`;
}
