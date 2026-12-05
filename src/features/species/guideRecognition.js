import { assetUrl } from '../../utils/assetUrl.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { guideHeroPhoto, guidePlumageGroups } from './detailSections.js';
import { GUIDE_PLUMAGE } from './guideMedia.js';
import { personalGuideSlot } from './personalGuide.js';

const ROLES = {
  adult_m: ['Mannetje', 'male'], adult: ['Volwassen', 'bird'], adult_f: ['Vrouwtje', 'female'],
  juv: ['Juveniel', 'chick'], jaarling: ['Jaarling', 'year'], breeding: ['Broedkleed', 'sun'],
  winter: ['Winterkleed', 'snow'], eclipse: ['Eclipskleed', 'feather'],
  flight: ['In vlucht', 'flight'], other: ['Overige herkenningsfoto’s', 'media'],
};

const isSamePhoto = (a,b) => a.image === b.image || Boolean(a.source && a.source === b.source);

function verifiedRoles(photo, speciesId, groups) {
  const keys = new Set();
  if (photo.sex === 'male') keys.add('adult_m');
  if (photo.sex === 'female') keys.add('adult_f');
  if (photo.age === 'juvenile') keys.add('juv');
  if (photo.age === 'yearling') keys.add('jaarling');
  if (['breeding','winter','eclipse'].includes(photo.plumage)) keys.add(photo.plumage);
  for (const [key, variant] of Object.entries(GUIDE_PLUMAGE[speciesId] || {})) {
    if (!ROLES[key] || variant.reuseGuidePhoto || !isSamePhoto(variant,photo)) continue;
    // The curated role applies when the source explicitly assigns a sex-specific group.
    // In species with a shared adult description, adult_m is also used for neutral media.
    if ((key === 'adult_m' || key === 'adult_f') && (photo.sex || !groups.some(group => group.key === key))) continue;
    keys.add(key);
  }
  if (!keys.has('adult_m') && !keys.has('adult_f') &&
      (photo.age === 'adult' || groups.some(group => group.key === 'adult' && group.photos.some(view => isSamePhoto(view,photo))))) {
    keys.add('adult');
  }
  if (photo.flight && !/^(uit-rol|archief)/.test(photo.flightReview || '')) keys.add('flight');
  return keys;
}

function photoLabel(photo, index, keys, trial) {
  if (trial && photo.label) return photo.label;
  const roles = Object.keys(ROLES).filter(key => keys.has(key) && key !== 'other');
  const labels = roles.map(key => key === 'flight' && roles.length > 1 ? 'in vlucht' : ROLES[key][0]);
  if (photo.view && (!roles.length || roles.every(key => key === 'adult'))) return photo.view;
  if (labels.length === 1 && photo.label?.startsWith(labels[0])) return photo.label;
  if (labels.length) return labels.join(' · ');
  return photo.label || (index === 0 ? 'Portret' : 'Gidsfoto');
}

// Every gallery item and every disclosure refer to these same rows and photo descriptions.
export function guideRecognition(bird, photos, trial = false) {
  const groups = guidePlumageGroups(bird);
  const hero = guideHeroPhoto(bird.id);
  const rows = new Map(groups.map(({key, title, icon, text, badge}) => [key, {key,title,icon,text,badge,photos:[],slots:new Map([[key,title]])}]));
  function rowFor(key) {
    if (!rows.has(key)) {
      const [title, icon] = ROLES[key];
      rows.set(key, {key,title,icon,photos:[],slots:new Map()});
    }
    return rows.get(key);
  }
  const entries = photos.map((photo, index) => {
    const keys = verifiedRoles(photo,bird.id,groups);
    const label = photoLabel(photo,index,keys,trial);
    // The existing adult entry can point to the standard photo without assigning it a sex.
    const distinctRole = ['adult_m','adult_f','juv','jaarling'].some(role => keys.has(role));
    if (!distinctRole && hero && isSamePhoto(hero,photo) &&
        groups.some(g => g.key === 'adult' && (g.heroRef || g.photos.every(view => view.flight)))) keys.add('adult');
    if (!keys.size) keys.add('other');
    const key = keys.has('flight') ? 'flight' : [...keys].find(role => rows.has(role)) || [...keys][0];
    const row = rowFor(key);
    const description = photo.note || photo.alt || '';
    const entry = {photo,index,label,key,row,description,roles:[...keys]};
    for (const role of keys) rowFor(role).photos.push(entry);
    if (key === 'flight') {
      const flightGroup = groups.find(g => g.photos.some(view => isSamePhoto(view,photo)));
      const slot = flightGroup ? `flight-${flightGroup.key}` : 'flight-neutral';
      const title = flightGroup ? `${flightGroup.title} · in vlucht` : 'In vlucht';
      row.slots.set(slot,title);
    }
    return entry;
  });
  const personal = new Map();
  if (!groups.length) for (const key of ['adult','juv']) personal.set(key,ROLES[key][0]);
  if (!rows.has('flight')) personal.set('flight-neutral','In vlucht');
  return {entries, rows:Object.keys(ROLES).filter(key => rows.has(key)).map(key => rows.get(key)), personal};
}

export function recognitionNote(entry) {
  const provisional = entry.photo.flightReview?.startsWith('voorwaardelijk') || /^voorlopig/i.test(entry.description);
  const text = (provisional ? entry.photo.alt : entry.description) || entry.row.text;
  const short = text?.length > 160 ? text.match(/^.+?[.!?](?=\s|$)/)?.[0] || text : text;
  return {title:entry.label, icon:entry.row.icon, text:short || '', general:!entry.description && Boolean(text), key:entry.key};
}

export function guideRecognitionNote() {
  return `<section class="guide-photo-note" aria-labelledby="guideGalleryLabel" hidden>
    <span class="guide-photo-note-icon" aria-hidden="true"></span><div>
      <div class="guide-photo-note-copy" aria-live="polite" aria-atomic="true">
        <h3 id="guideGalleryLabel"></h3><span data-guide-photo-scope hidden></span><p data-guide-photo-description hidden></p>
      </div>
      <button type="button" class="guide-photo-link" data-guide-photo-more hidden><span>Meer kenmerken</span>${appIcon('chevronRight')}</button>
    </div></section>`;
}

function photoLinks(row) {
  return row.photos.map(entry => {
    const shown = recognitionNote(entry).text;
    const additional = entry.key !== row.key ? '' :
      entry.description.startsWith(shown) ? entry.description.slice(shown.length).trim() : entry.description;
    return `<div class="guide-recognition-view">${additional ? `<p>${escHtml(additional)}</p>` : ''}
      <button type="button" class="guide-photo-link" data-guide-gallery-return="${entry.index}"
        aria-label="Naar foto ${entry.index + 1} · ${escHtml(entry.label)}">
        ${appIcon('camera')}<span>${escHtml(entry.label)} · Naar foto</span>${appIcon('chevronRight')}
      </button></div>`;
  }).join('');
}

export function guideRecognitionRows({rows, personal}) {
  const block = rows.length ? `<section class="guide-recognition" aria-labelledby="guidePlumageHeading">
    <h3 class="sd-h" id="guidePlumageHeading">Verenkleed en vlucht</h3>
    <div class="guide-recognition-rows">${rows.map(row => `<details class="guide-recognition-row" data-recognition-row="${row.key}" id="guidePlumage-${row.key}">
      <summary>${appIcon(row.icon)}<span><strong>${escHtml(row.title)}</strong>${row.badge ? `<small>${escHtml(row.badge)}</small>` : ''}</span>${appIcon('chevronRight')}</summary>
      <div class="guide-recognition-content">
        ${row.text ? `<p class="guide-recognition-description">${escHtml(row.text)}</p>` : ''}
        ${photoLinks(row)}
        ${[...row.slots].map(([key,title]) => personalGuideSlot(key,title)).join('')}
      </div></details>`).join('')}</div></section>` : '';
  const privateSlots = personal.size ? `<details class="guide-recognition-personal"><summary>Eigen gidsfoto’s</summary><div>
    ${[...personal].map(([key,title]) => `<div><strong>${escHtml(title)}</strong>${personalGuideSlot(key,title)}</div>`).join('')}</div></details>` : '';
  return block + privateSlots;
}

export function galleryPhotoMarkup({photo, index, label, key, roles}, src) {
  return `<button type="button" class="guide-gallery-thumb" data-gallery-index="${index}" data-recognition-role="${key}"
    data-recognition-roles="${roles.join(' ')}" data-gallery-image="${escHtml(assetUrl(photo.image))}"
    aria-label="Foto ${index + 1} · ${escHtml(label)}" aria-pressed="${index === 0}">
    <span class="guide-gallery-picture"><img alt="${escHtml(photo.alt || label)}" src="${escHtml(src)}" loading="lazy" decoding="async"><span hidden>Foto ontbreekt</span></span>
    <span class="guide-gallery-role">${escHtml(label)}</span>
  </button>`;
}
