import { guideCopy, t, th } from '../../services/locale.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { guideHeroPhoto, guidePlumageGroups } from './detailSections.js';
import { GUIDE_ILLUSTRATIONS, GUIDE_PLUMAGE } from './guideMedia.js';
import { guideThumbAttributes } from './guidePhotoThumbnails.js';

const ROLES = {
  adult_m: ['Mannetje', 'male'], adult: ['Volwassen', 'bird'], adult_f: ['Vrouwtje', 'female'],
  juv: ['Juveniel', 'chick'], jaarling: ['Jaarling', 'year'], breeding: ['Broedkleed', 'sun'],
  winter: ['Winterkleed', 'snow'], eclipse: ['Eclipskleed', 'feather'],
  flight: ['In vlucht', 'flight'], habitat: ['In habitat', 'tree'], other: ['Overige herkenningsfoto’s', 'media'],
};

export const photoComparisonRoles = ['adult_m', 'adult_f', 'juv', 'flight'];
export const guidePhotoRoles = [...photoComparisonRoles, 'habitat'];
export const guidePhotoRoleName = role => ROLES[role]?.[0];

export function localizedPhotoLabel(source) {
  const full = t(source);
  return full !== source ? full : source.split(' · ').map(part => t(part)).join(' · ');
}

export function enlargeHeroLabel(label, index, count) {
  const role = localizedPhotoLabel(label);
  return count > 1 ? t('Vergroot hoofdfoto · {role} · {index} van {count}', { role, index, count })
    : t('Vergroot hoofdfoto · {role}', { role });
}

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
  // Only an explicit habitat annotation establishes this role. A visible background is insufficient.
  if (photo.habitat || /^in habitat$/i.test(photo.view || '')) keys.add('habitat');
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

function galleryOrder({photo, galleryRole}) {
  if (photo.aiGenerated) return -1;
  return galleryRole ? guidePhotoRoles.indexOf(galleryRole) : guidePhotoRoles.length;
}

// Every gallery item and every disclosure refer to these same rows and photo descriptions.
export function guideRecognition(bird, photos, trial = false) {
  const groups = guidePlumageGroups(bird);
  const hero = guideHeroPhoto(bird.id);
  const rows = new Map(groups.map(({key, title, icon, text, badge}) => [key, {key,title,icon,text,badge,photos:[]}]));
  function rowFor(key) {
    if (!rows.has(key)) {
      const [title, icon] = ROLES[key];
      rows.set(key, {key,title,icon,photos:[]});
    }
    return rows.get(key);
  }
  const entries = photos.map((photo, index) => {
    if (photo.aiGenerated) {
      // Approved illustration roles link back to the same gallery item.
      // Photo comparisons continue to use their existing real guide photos.
      const roles = (photo.illustrationRoles || []).filter(role => guidePhotoRoles.includes(role));
      const key = roles[0] || '';
      return {
        photo, id: photo.image, index, label: photo.view, key, roles,
        row: key ? rowFor(key) : {icon:'media'},
        description: photo.note || photo.alt || '',
      };
    }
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
    const galleryRole = keys.has('flight') ? 'flight' : keys.has('habitat') ? 'habitat' : guidePhotoRoles.find(role => keys.has(role));
    return {photo,id:photo.image,index,label,key,row,description,galleryRole,roles:[...keys]};
  });
  if (!trial && entries.length > 1) {
    const [heroEntry,...rest] = entries;
    const approvedOrder = GUIDE_ILLUSTRATIONS[bird.id]?.galleryOrder;
    const orderedImages = Array.isArray(approvedOrder) && approvedOrder[0] === heroEntry.id ? approvedOrder : [];
    const ranks = new Map(orderedImages.map((path, index) => [path, index]));
    const rank = entry => ranks.get(entry.id) ?? (ranks.size + 1 + galleryOrder(entry));
    rest.sort((a,b) => rank(a) - rank(b));
    entries.splice(0,entries.length,heroEntry,...rest);
  }
  entries.forEach((entry,index) => {
    entry.index = index;
    for (const role of entry.roles) rowFor(role).photos.push(entry);
  });
  return { entries, rows: Object.keys(ROLES).filter(key => rows.has(key)).map(key => rows.get(key)) };
}

// Keep variant details available without widening the short labels in the filmstrip.
export function guidePhotoDetails(entry) {
  const {photo,label} = entry;
  const details = [photo.label,photo.plumage,photo.view,photo.pose,photo.angle,
    typeof photo.habitat === 'string' ? photo.habitat : null,photo.alt];
  return [...new Set(details.filter(value => typeof value === 'string' && value !== label)
    .map(localizedPhotoLabel))];
}

export function recognitionNote(entry) {
  const provisional = entry.photo.flightReview?.startsWith('voorwaardelijk') || /^voorlopig/i.test(entry.description);
  const source = (provisional ? entry.photo.alt : entry.description) || entry.row.text;
  const text = t(source || '');
  const short = text?.length > 160 ? text.match(/^.+?[.!?](?=\s|$)/)?.[0] || text : text;
  return {title:entry.label, icon:entry.row.icon, text:short || '', general:!entry.description && Boolean(text), key:entry.key};
}

export function guideRecognitionNote() {
  return `<section class="guide-photo-note" aria-labelledby="guideGalleryLabel" hidden>
    <span class="guide-photo-note-icon" aria-hidden="true"></span><div>
      <div class="guide-photo-note-copy" aria-live="polite" aria-atomic="true">
        <h3 id="guideGalleryLabel"></h3><span data-guide-photo-scope hidden></span><p data-guide-photo-description hidden></p>
      </div>
      <button type="button" class="guide-photo-link" data-guide-photo-more hidden><span>${th("Meer kenmerken")}</span>${appIcon('chevronRight')}</button>
    </div></section>`;
}

function photoLinks(row) {
  return row.photos.map(entry => {
    const shown = recognitionNote(entry).text;
    const description = t(entry.description);
    const additional = entry.key !== row.key ? '' :
      description.startsWith(shown) ? description.slice(shown.length).trim() : description;
    return `<div class="guide-recognition-view">${additional ? `<p>${escHtml(additional)}</p>` : ''}
      <button type="button" class="guide-photo-link" data-guide-gallery-return="${entry.index}"
        aria-label="${th('Naar foto {index} · {role}', { index: entry.index + 1, role: localizedPhotoLabel(entry.label) })}">
        ${appIcon('camera')}<span>${escHtml(localizedPhotoLabel(entry.label))} ${th("· Naar foto")}</span>${appIcon('chevronRight')}
      </button></div>`;
  }).join('');
}

export function guideRecognitionRows({rows}) {
  const block = rows.length ? `<section class="guide-recognition" aria-labelledby="guidePlumageHeading">
    <h3 class="sd-h" id="guidePlumageHeading">${th("Verenkleed en vlucht")}</h3>
    <div class="guide-recognition-rows">${rows.map(row => `<details class="guide-recognition-row" data-recognition-row="${row.key}" id="guidePlumage-${row.key}">
      <summary>${appIcon(row.icon)}<span><strong>${th(row.title)}</strong>${row.badge ? `<small>${th(row.badge)}</small>` : ''}</span>${appIcon('chevronRight')}</summary>
      <div class="guide-recognition-content">
        ${row.text ? `<p class="guide-recognition-description">${guideCopy(row.text)}</p>` : ''}
        ${photoLinks(row)}
        ${row.photos.length ? '' : ("<small>" + th("Gidsfoto ontbreekt") + "</small>")}
      </div></details>`).join('')}</div></section>` : '';
  return block;
}

export function galleryPhotoMarkup({photo, index, label, key, roles}) {
  return `<button type="button" class="guide-gallery-thumb" data-gallery-index="${index}" data-recognition-role="${key}"
    data-recognition-roles="${roles.join(' ')}" data-gallery-image="${escHtml(assetUrl(photo.image))}"
    aria-label="${th('Foto {index} · {role}', { index:index+1, role:localizedPhotoLabel(label) })}" aria-pressed="${index === 0}">
    <span class="guide-gallery-picture"><img alt="${photo.alt ? th(photo.alt) : escHtml(localizedPhotoLabel(label))}" ${guideThumbAttributes(photo)} loading="lazy" decoding="async"><span hidden>${th("Foto ontbreekt")}</span></span>
    <span class="guide-gallery-role">${escHtml(localizedPhotoLabel(label))}</span>
  </button>`;
}
