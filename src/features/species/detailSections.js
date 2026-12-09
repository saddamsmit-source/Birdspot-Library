import { guideCopy, localeId, speciesName, t, th } from '../../services/locale.js';
/**
 * Birdspot Library — soortdetail: tabbladen met iconen (H2–H4).
 * Pure render-functies (HTML-strings); geen DOM-toegang, geen opslag.
 *
 * Tabs: Herkenning · Leefwijze (seizoen, status, broeden, voedsel, gedrag, trek) · Waar · Mijn waarnemingen
 * Lege onderdelen worden niet getoond (Handbook D11); ontbrekende inhoud is zichtbaar ontbrekend.
 */
import { observedVisually, observedBySound, validPin, observationMethodKey, OBSERVATION_BREAKDOWN } from '../sightings/evidence.js';
import { CATEGORY_BADGES, SPECIES } from '../../data/species.js';
import { KNOWLEDGE_SOURCES } from '../../data/speciesKnowledge.js';
import { photoConditionsMarkup } from '../photography/conditions.js';
import { monthSet, MONTH_NAMES } from '../../data/seasons.js';
import { GUIDE_COMPARISONS } from './guideComparisons.js';
import { isRegularGuideBird, vagrantEvidence } from '../../data/vagrants.js';
import { GUIDE_PHOTOS } from './guidePhotos.js';
import { GUIDE_AUDIO, GUIDE_HEROES, GUIDE_ILLUSTRATIONS, GUIDE_PLUMAGE, GUIDE_POSES } from './guideMedia.js';
import { GUIDE_HERO_SETS, MAX_HERO_PHOTOS, releasedGuidePhotos } from './guideHeroSets.js';
import { photoInfoMarkup } from '../../utils/photoInfo.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { appIcon } from '../../utils/icons.js';
import { monthMapMarkup } from './guideMonthMap.js';
import { knowledgeFor, quickPanel, recognitionDetails, criticalDetails, lifeDetails, whereDetails, similarExtra, voiceDetails, guideFieldNotes } from './knowledgeSections.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function icon(name, cls = '') {
  return appIcon(name, cls ? `sd-icon ${cls}` : 'sd-icon');
}

const HABITAT = {
  bos: ['tree', 'Bos'], stedelijk: ['city', 'Stad en dorp'], agrarisch: ['field', 'Boerenland'], polder: ['polder', 'Polder'],
  heide: ['heath', 'Heide'], duinen: ['dune', 'Duinen'], kust: ['coast', 'Kust'], zee: ['wave', 'Zee'], wad: ['mudflat', 'Wad'],
  water: ['water', 'Open water en oevers'], moeras: ['marsh', 'Moeras'], rietland: ['reed', 'Rietland'],
  rivierengebied: ['river', 'Rivieren'], struweel: ['bush', 'Struweel'],
};
const FREQ = { 'algemeen': [5, 'Algemeen'], 'vrij-algemeen': [4, 'Vrij algemeen'], 'schaars': [3, 'Schaars'], 'zeldzaam': [2, 'Zeldzaam'], 'zeer-zeldzaam': [1, 'Zeer zeldzaam'] };
const BREEDING = { ja: 'Broedt hier', incidenteel: 'Broedt soms', verdwenen: 'Verdwenen als broedvogel', nee: 'Broedt niet in NL' };
const MONTH_LETTERS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

export const TABS = [
  ['herkenning', 'Herkenning', 'eye'],
  ['status', 'Leefwijze', 'lifestyle'],
  ['waar', 'Waar', 'pin'],
  ['mijn', 'Mijn waarnemingen', 'observations'],
];

export function tabBar(active = 'herkenning') {
  return ("<div class=\"sd-tabs\" role=\"tablist\" aria-label=\"" + th("Soortinformatie") + "\">") + TABS.map(([key, label, ic]) =>
    `<button type="button" role="tab" class="sd-tab${key === active ? ' is-active' : ''}" id="sdTab-${key}" data-sd-tab="${key}"
      aria-selected="${key === active}" aria-controls="sdPanel-${key}">${icon(ic)}<span>${th(label)}</span></button>`).join('') + '</div>';
}

function tile(ic, label, value, extra = '', method = '') {
  return `<div class="sd-tile"${method ? ` data-observation-method="${method}"` : ''}>${icon(ic)}<span class="sd-tile__label">${th(label)}</span><strong class="sd-tile__value">${value}</strong>${extra}</div>`;
}

const PLUMAGE = [
  ['adult_m', 'male', 'Mannetje'], ['adult_f', 'female', 'Vrouwtje'], ['juv', 'chick', 'Juveniel'],
  ['breeding', 'sun', 'Broedkleed', 'voorjaar en zomer'],
  ['winter', 'snow', 'Winterkleed', 'najaar en winter'],
  ['eclipse', 'feather', 'Eclipskleed', 'zomerrui'],
  ['jaarling', 'year', 'Jaarling'],
];
const speciesById = new Map(SPECIES.map(bird => [bird.id, bird]));

function plumagePhoto(id, kind) {
  if (!kind) return GUIDE_PHOTOS[id];
  const photo = GUIDE_PLUMAGE[id]?.[kind];
  return photo?.reuseGuidePhoto ? GUIDE_PHOTOS[id] : photo;
}

function mediaCredit(media) {
  const modifications = media.modifications?.startsWith('Resized') ? 'Verkleind zonder uitsnede' : media.modifications;
  const sourceLink = media.showSourceLink === false ? '' : ` · <a href="${esc(media.source)}" target="_blank" rel="noopener noreferrer">${th("Bron")}</a>`;
  return `<small class="sd-media-credit">${esc(media.author)} · <a href="${esc(media.licenseUrl)}" target="_blank" rel="noopener noreferrer">${esc(media.license)}</a>${sourceLink}${modifications ? ' · ' + th(modifications) : ''}</small>`;
}

function fieldPhoto(photo) {
  return `<div class="photo-info-frame"><button type="button" class="sd-field-photo" data-guide-image="${esc(assetUrl(photo.image))}" aria-label="${th('Vergroot foto: {label}', { label: t(photo.alt) })}">
    <img src="${esc(assetUrl(photo.image))}" alt="${th(photo.alt)}" loading="lazy">
  </button>${photoInfoMarkup(photo)}</div>`;
}

export function guideHeroPhoto(id) {
  const image = GUIDE_HEROES[id];
  if (!image) return GUIDE_PHOTOS[id];
  return [...(GUIDE_POSES[id] || []), ...Object.values(GUIDE_PLUMAGE[id] || {})]
    .find(photo => photo.image === image) || GUIDE_PHOTOS[id];
}

export const guideThumbnail = id => GUIDE_PHOTOS[id] || guideHeroPhoto(id);

export function guideCatalogueCover(id) {
  if (GUIDE_ILLUSTRATIONS[id]?.catalogueCover === true) return releasedGuidePhotos(id, GUIDE_ILLUSTRATIONS)[0];
}

/** FOT-02: hoofdfoto plus optionele extra hoofdfoto's (max. MAX_HERO_PHOTOS), alleen uit de eigen,
 * gecrediteerde gidsfoto's van deze soort; geen dubbele opnames. Label alleen uit vastgelegde rol. */
export function guideHeroPhotos(id, sets = GUIDE_HERO_SETS) {
  const hero = guideHeroPhoto(id);
  if (!hero) return [];
  const own = [...(GUIDE_POSES[id] || []), ...Object.values(GUIDE_PLUMAGE[id] || {}), GUIDE_PHOTOS[id]]
    .filter(photo => photo?.image && photo.author && photo.license);
  const out = [hero];
  for (const image of Array.isArray(sets[id]) ? sets[id] : []) {
    const photo = own.find(candidate => candidate.image === image);
    if (!photo || out.some(kept => kept.image === photo.image)) continue;
    out.push(photo);
    if (out.length === MAX_HERO_PHOTOS) break;
  }
  return out;
}

/** Display the curated hero first, followed by credited views of the same bird. */
export function guideOverviewPhotos(s, featured = []) {
  const sources = new Set();
  return [...featured, ...releasedGuidePhotos(s.id), ...guideHeroPhotos(s.id), ...guidePlumageGroups(s).flatMap(group => group.photos),
    ...(GUIDE_POSES[s.id] || []), GUIDE_PHOTOS[s.id]].filter(photo => {
    if (!photo?.image || !photo.author || !photo.license) return false;
    const keys = [photo.image, photo.source].filter(Boolean);
    if (keys.some(key => sources.has(key))) return false;
    keys.forEach(key => sources.add(key));
    return true;
  });
}

export function guideGalleryPhotos(bird) {
  return guideOverviewPhotos(bird, releasedGuidePhotos(bird.id, GUIDE_ILLUSTRATIONS));
}

const ROLE_LABELS = {adult_m: 'Mannetje', adult_f: 'Vrouwtje', juv: 'Juveniel'};
/** Rol voor de fotokijker, alleen uit vastgelegde velden (geslacht, leeftijd, vlucht, label). */
export function guidePhotoRole(photo) {
  const role = ROLE_LABELS[photoRole(photo)] || photo?.label || '';
  if (photo?.flight) return role && role !== 'In vlucht' ? `${role} · in vlucht` : 'In vlucht';
  return role;
}

export function guideGalleryRole(photo, index, speciesId) {
  const role = guideComparisonRole(photo,speciesId);
  if (!index && !role) return 'Portret';
  return guidePhotoRole(photo) || ROLE_LABELS[role] || 'Gidsfoto';
}

export function guideComparisonRole(photo,speciesId) {
  if (photo.flight) return /^(uit-rol|archief)/.test(photo.flightReview || '') ? null : 'flight';
  if (photo.image === GUIDE_PLUMAGE[speciesId]?.juv?.image) return 'juv';
  return photoRole(photo);
}

function photoRole(photo) {
  if (photo.age === 'juvenile') return 'juv';
  if (photo.sex === 'male') return 'adult_m';
  if (photo.sex === 'female') return 'adult_f';
}

export function guidePlumageGroups(s) {
  const {id} = s;
  const plumage = s.plumage || {};
  const poses = GUIDE_POSES[id] || [];
  const main = GUIDE_PHOTOS[id];
  const sharedAdult = Boolean(plumage.adult_m && !plumage.adult_f);
  const heroPhoto = guideHeroPhoto(id);
  const heroImage = heroPhoto?.image;
  const groups = PLUMAGE.flatMap(([key, icon, title, badge]) => {
    const shared = key === 'adult_m' && sharedAdult;
    const variant = plumagePhoto(id, key);
    const photos = poses.filter(photo => photoRole(photo) === key);
    if (main && photoRole(main) === key) photos.unshift(main);
    if (variant && (!shared || photoRole(variant) === key)) photos.unshift(variant);
    // The same local image can be both the hero, a pose and a reused plumage photo.
    // Keep only one copy within each gallery, without dropping distinct photos.
    // De hoofdfoto staat al bovenaan de kaart en komt niet nog eens in een kleedgalerij.
    const uniquePhotos = photos.filter((photo, index) =>
      photo.image !== heroImage && photos.findIndex(other => other.image === photo.image) === index);
    const text = shared ? null : plumage[key];
    const heroRef = !uniquePhotos.length && Boolean(heroPhoto) && photoRole(heroPhoto) === key;
    return uniquePhotos.length || text ? [{key, icon, title, text, badge, photos: uniquePhotos, heroRef}] : [];
  });
  if (sharedAdult) {
    const variant = plumagePhoto(id, 'adult_m');
    const adultPoses = [variant, ...poses.filter(photo => photo.age === 'adult')];
    const photos = adultPoses.filter((photo, index) => photo?.image && photo.image !== heroImage && !photoRole(photo) &&
      adultPoses.findIndex(candidate => candidate?.image === photo.image) === index);
    const similarSexes = s.similarSexes ?? s.guideReview?.similarSexes;
    const badge = similarSexes ? 'Man en vrouw lijken op elkaar' : '';
    const index = groups.findIndex(group => !['adult_m', 'adult_f'].includes(group.key));
    groups.splice(index < 0 ? groups.length : index, 0, {
      key: 'adult', icon: 'equal', title: 'Volwassen', text: plumage.adult_m, badge, photos,
      heroRef: !photos.length && Boolean(heroPhoto) && !photoRole(heroPhoto),
    });
  }
  return groups;
}

function plumageCard({key, icon: iconName, title, text, badge, photos, heroRef, flightRef}, compact = false) {
  const gallery = photos.map(photo => {
    const label = photo.label || (photo.flight ? 'In vlucht' : '');
    // Source-backed notes remain available in the single explicit details
    // control when cards are placed side-by-side, not lost or duplicated.
    return `<figure class="sd-plumage-photo">${fieldPhoto(photo)}${label ? `<figcaption>${th(label)}</figcaption>` : ''}${!compact && photo.note ? `<p>${guideCopy(photo.note)}</p>` : ''}</figure>`;
  });
  const notes = [];
  if (text) notes.push(`<p class="sd-plumage-description">${guideCopy(text)}</p>`);
  for (const photo of photos) {
    if (!photo.note) continue;
    const label = photo.label || (photo.flight ? 'In vlucht' : 'Foto');
    notes.push(`<p><b>${th(label)}:</b> ${guideCopy(photo.note)}</p>`);
  }
  const description = compact
    ? (notes.length ? `<details class="sd-plumage-more"><summary>${th("Kenmerken")}</summary><div>${notes.join('')}</div></details>` : '')
    : (text ? `<p class="sd-plumage-description">${guideCopy(text)}</p>` : '');
  // Only the visual two-role mode collapses long prose. All other cards and
  // flight cards retain their original readable notes and source information.
  const stock = (gallery.length ? `<div class="sd-plumage-gallery">${gallery.join('')}</div>` : '') +
    (heroRef ? ("<p class=\"sd-hero-ref\">" + th("Foto: de hoofdfoto bovenaan deze kaart.") + "</p>") : '') +
    (flightRef ? ("<p class=\"sd-hero-ref\" data-flight-ref>" + th("Foto: zie In vlucht hieronder.") + "</p>") : '');
  return `<div class="sd-plumage" data-plumage="${key}">${icon(iconName)}<div><strong>${th(title)}${badge ? `<span class="sd-badge">${th(badge)}</span>` : ''}</strong>${stock}${description}</div></div>`;
}

/** Foto's zonder vastgesteld geslacht/leeftijd (niet in een kleedgroep van guidePlumageGroups).
 * Gesplitst in neutrale stilstaande foto's (posesPanel) en neutrale vluchtfoto's (flightSection) —
 * Opdracht 3, 10-11-2026: vlucht staat altijd in de eigen sectie, nooit meer gemengd met "overige". */
function neutralPhotos(id, takePhoto) {
  const main = GUIDE_PHOTOS[id];
  const original = main && main !== guideHeroPhoto(id) ? [main] : [];
  return [...(GUIDE_POSES[id] || []), ...original].filter(photo => !photoRole(photo) && takePhoto(photo));
}

function posesPanel(photos) {
  if (!photos.length) return '';
  return `<section class="sd-poses" aria-label="${th("Overige herkenningsfoto’s")}"><h3 class="sd-h">${th("Overige herkenningsfoto’s")}</h3>` +
    '<div class="sd-compare-grid">' + photos.map(photo =>
      `<div class="sd-compare-card"><strong>${guideCopy(photo.label || 'Soortportret')}</strong>${fieldPhoto(photo)}${photo.note ? `<p>${guideCopy(photo.note)}</p>` : ''}</div>`
    ).join('') + '</div></section>';
}

/** Eén geconsolideerde "In vlucht"-sectie, altijd ná Juveniel en vóór de vergelijkingen (Opdracht 3,
 * 10-11-2026). Combineert vluchtfoto's die uit de kleed-/geslachtsgroepen zijn gehaald (met geslacht/
 * leeftijd-label uit die groep) met neutrale vluchtfoto's zonder vastgesteld geslacht (eigen, neutrale
 * kaart — geen geslacht verzinnen). Hergebruikt plumageCard voor dezelfde visuele taal als Verenkleed. */
function flightSection(entries) {
  const cards = entries.filter(entry => entry.photos.length)
    .map(entry => plumageCard(entry));
  if (!cards.length) return '';
  return `<section class="sd-flight" aria-label="${th("In vlucht")}"><h3 class="sd-h">${th("In vlucht")}</h3><div class="sd-plumage-list"${cards.length > 1 ? ' data-flight-layout="compare"' : ''}>${cards.join('')}</div></section>`;
}

export function comparisonPhoto(bird, inFlight) {
  if (bird.textOnly || bird.photoMissing) return null;
  const {id, plumage} = bird;
  const poses = GUIDE_POSES[id] || [];
  const portraits = [guideHeroPhoto(id), GUIDE_PHOTOS[id]];
  const variants = Object.values(GUIDE_PLUMAGE[id] || {});
  const airborneSources = new Set([...poses, ...portraits, ...variants].filter(photo => photo?.flight).map(photo => photo.source));
  const candidates = plumage
    ? [plumagePhoto(id, plumage), ...poses.filter(photo => photoRole(photo) === plumage),
      ...portraits.filter(photo => photo && photoRole(photo) === plumage),
      // F3-REV2-R02b: een expliciet gekozen gidsfoto zonder eigen geslachtsrol (bv. Buizerd: man en vrouw gelijk)
      // blijft bruikbaar naast een kleedsleutel. Achteraan, zodat bestaande keuzes ongewijzigd blijven; de
      // rolfilter hieronder sluit een foto met een afwijkende rol nog steeds uit.
      ...(bird.photo ? [...poses, ...portraits, ...variants].filter(photo => photo?.image === bird.photo && !photoRole(photo)) : [])]
    : inFlight ? [...poses, ...portraits, ...variants]
      : [...portraits, ...poses].filter(photo => photo && photoRole(photo) !== 'juv');
  return candidates.find(photo =>
    photo?.image && photo.author && photo.license && photo.source && Boolean(photo.flight) === inFlight &&
    (!bird.photo || photo.image === bird.photo) &&
    (inFlight || !airborneSources.has(photo.source)) &&
    !/^(uit-rol|archief)/.test(photo.flightReview || '') &&
    (!plumage || !photoRole(photo) || photoRole(photo) === plumage)) || null;
}

function comparisonImages(entry, focal, partner) {
  const flight = [comparisonPhoto(focal, true), comparisonPhoto(partner, true)];
  const resting = [comparisonPhoto(focal, false), comparisonPhoto(partner, false)];
  // One posture per panel. An explicitly flight-based comparison never falls back to a perched bird.
  const inFlight = Boolean(entry.flight || (!resting.every(Boolean) &&
    (flight.every(Boolean) || (!resting.some(Boolean) && flight.some(Boolean)))));
  const [ownPhoto, partnerPhoto] = inFlight ? flight : resting;
  const sameImage = ownPhoto && partnerPhoto &&
    (ownPhoto.image === partnerPhoto.image || ownPhoto.source === partnerPhoto.source);
  return { inFlight, ownPhoto, partnerPhoto: sameImage ? null : partnerPhoto };
}

function cmpPlumageTitle(entry, bird, photo, inFlight) {
  const species = speciesById.get(bird.id);
  const role = bird.plumage || (photo && photoRole(photo));
  const adult = role === 'adult_m' && !species.plumage?.adult_f && photoRole(photo || {}) !== 'adult_m';
  const fromPlumage = adult ? 'Volwassen' : PLUMAGE.find(([key]) => key === role)?.[2];
  if (inFlight) return fromPlumage ? `${fromPlumage} in vlucht` : 'In vlucht';
  if (fromPlumage) return fromPlumage;
  const suffix = entry.label?.split('·').pop()?.trim();
  return suffix ? suffix[0].toUpperCase() + suffix.slice(1) : 'Volwassen';
}

function splitMarks(text, max = 3) {
  return String(text || '').split(/(?<=[.!?])\s+/).map(part => part.trim()).filter(Boolean).slice(0, max);
}

/** Rijen met max. 3 kenmerken voor één focal/partner-paar. Handgeschreven `rows` gaan voor (geïndexeerd op de
 * positie van beide vogels in entry.birds); anders volgt de rijindeling de bestaande, al geverifieerde
 * marks-tekst van beide vogels (geen nieuwe feiten, alleen herordend). Bij 3+ vogels in één entry (bv. een
 * gezamenlijke vluchtvergelijking) tellen alleen de marks van het focal/partner-paar zelf mee. */
function cmpRows({entry, focal, partner}) {
  if (entry.rows) {
    const focalIndex = entry.birds.indexOf(focal), partnerIndex = entry.birds.indexOf(partner);
    return entry.rows.slice(0, 3).map(row => ({label: row.label, own: row.values[focalIndex], other: row.values[partnerIndex]}));
  }
  const own = splitMarks(focal.marks), other = splitMarks(partner.marks);
  const rows = [];
  for (let i = 0; i < Math.max(own.length, other.length) && rows.length < 3; i++) {
    if (!own[i] && !other[i]) continue;
    rows.push({label: '', own: own[i] || '', other: other[i] || ''});
  }
  return rows;
}

function comparisonEntries(id, otherId) {
  return GUIDE_COMPARISONS.filter(pair => pair.birds.some(bird => bird.id === id) &&
    pair.birds.some(bird => bird.id === otherId));
}

export function alignedComparisonRows(id, otherId, role) {
  const entries = comparisonEntries(id,otherId).filter(pair => !pair.pairHidden);
  const entry = entries.find(pair => {
    const subjects = pair.birds.filter(bird => bird.id === id || bird.id === otherId);
    if (role === 'flight') return pair.flight;
    if (pair.flight) return false;
    if (role === 'juv') return subjects.every(bird => bird.plumage === 'juv');
    return subjects.every(bird => !bird.plumage || bird.plumage === role);
  });
  if (!entry) return [];
  const [focal, partner] = [id, otherId].map(key => entry.birds.find(bird => bird.id === key));
  return cmpRows({entry, focal, partner});
}

function sourcedLookalikes(id) {
  return (knowledgeFor(id)?.similar || []).filter(({id:partner,why,sources}) =>
    partner !== id && speciesById.has(partner) && why?.trim() &&
    sources?.length && sources.every(source => KNOWLEDGE_SOURCES[source]?.url));
}

function recommendedLookalikes(id) {
  return sourcedLookalikes(id).filter(({why}) => !why.startsWith('Door de bron') && !why.includes('weinig verwarring'));
}

const reverseLookalikes = new Map();
for (const {id} of SPECIES) {
  for (const {id:other} of recommendedLookalikes(id)) {
    if (!reverseLookalikes.has(other)) reverseLookalikes.set(other,[]);
    reverseLookalikes.get(other).push(id);
  }
}

// For these reverse-only suggestions the cited comparisons distinguish the
// closest lookalike more precisely: blue-grey pigeons, falcons in flight and adult gulls.
const reverseLookalikeOrder = {
  sp001:['sp003','sp002'], // Stadsduif: Holenduif before Houtduif (broad white wing bar).
  sp226:['sp094','sp095'], // Geelpootmeeuw: adult Zilvermeeuw before Kleine Mantelmeeuw (mantle shade).
  sp260:['sp008','sp009'], // Smelleken: similar small falcon silhouette to Torenvalk.
  sp261:['sp009','sp008'], // Boomvalk: long pointed wings in flight, as in Slechtvalk.
};

// Prefer the species editor's ordered lookalikes, then reviewed field-guide
// comparisons and the reverse direction of a sourced comparison.
export function comparisonSuggestions(id) {
  const focal = speciesById.get(id);
  if (!focal || !isRegularGuideBird(focal)) return [];
  const ids = new Set(recommendedLookalikes(id).map(other => other.id));
  for (const pair of GUIDE_COMPARISONS) {
    if (pair.pairHidden || !pair.birds.some(bird => bird.id === id)) continue;
    for (const bird of pair.birds) if (bird.id !== id && speciesById.has(bird.id)) ids.add(bird.id);
  }
  const reverse = reverseLookalikes.get(id) || [];
  for (const other of reverseLookalikeOrder[id] || []) if (reverse.includes(other)) ids.add(other);
  for (const other of reverse) ids.add(other);
  return [...ids].filter(partner => {
    const candidate = speciesById.get(partner);
    if (!candidate || !isRegularGuideBird(candidate)) return false;
    const entries = comparisonEntries(id,partner);
    return !entries.length || entries.some(entry => !entry.pairHidden);
  });
}

export function comparisonEvidence(id, otherId) {
  const entries = comparisonEntries(id,otherId);
  const notes = [...new Set([sourcedLookalikes(id).find(other => other.id === otherId)?.why,
    sourcedLookalikes(otherId).find(other => other.id === id)?.why].filter(Boolean))];
  const pairings = entries.filter(entry => !entry.pairHidden).map(entry => {
    const focal = entry.birds.find(bird => bird.id === id);
    const partner = entry.birds.find(bird => bird.id === otherId);
    const images = comparisonImages(entry,focal,partner);
    const ownLabel = cmpPlumageTitle(entry,focal,images.ownPhoto,images.inFlight);
    const partnerLabel = cmpPlumageTitle(entry,partner,images.partnerPhoto,images.inFlight);
    return {...images, rows:cmpRows({entry,focal,partner}), tip:entry.tip, ownLabel, partnerLabel,
      label:entry.tabLabel || ownLabel};
  });
  return {
    pairings, notes,
    excludedFlight:entries.find(entry => entry.pairHidden && entry.flight),
  };
}

/** Vergelijkingen van één soort gegroepeerd per andere soort, rijkste groep eerst. Eén entry kan meerdere
 * paringen opleveren wanneer hij meer dan twee vogels bevat (bv. Sperwer/Havik/Torenvalk in vlucht). */
function groupComparisonsByPartner(id, comparisons) {
  const groups = new Map();
  for (const entry of comparisons) {
    const focal = entry.birds.find(bird => bird.id === id);
    if (!focal) continue;
    for (const partner of entry.birds) {
      if (partner.id === id) continue;
      const images = comparisonImages(entry, focal, partner);
      // De historische fotoreview bevat uitsluitend complete, vergelijkbare fotoparen.
      if (!images.ownPhoto || !images.partnerPhoto) continue;
      if (!groups.has(partner.id)) groups.set(partner.id, {partnerId: partner.id, pairings: []});
      groups.get(partner.id).pairings.push({entry, focal, partner, ...images});
    }
  }
  return [...groups.values()].sort((a, b) => b.pairings.length - a.pairings.length);
}

function speciesComparisonGroups(id) {
  const entries = GUIDE_COMPARISONS.filter(pair => !pair.pairHidden && pair.birds.some(bird => bird.id === id));
  return groupComparisonsByPartner(id,[...entries.filter(pair => !pair.flight),...entries.filter(pair => pair.flight)]);
}

function localizedWeight(value) {
  const weights = /^Man (.+?)([,;] )vrouw (.+)$/.exec(value);
  if (!weights) return value;
  const [, male, separator, female] = weights;
  return t('Man {male}{separator}vrouw {female}', { male, separator, female });
}

export function dimensionTiles(s) {
  const fields = [['length', 'ruler', 'Lengte'], ['wingspan', 'wingspan', 'Spanwijdte'], ['weight', 'weight', 'Gewicht']];
  return fields.filter(([key]) => s.size?.[key] && (!s.guideReview || s.guideReview.dimensions.includes(key)))
    .map(([key,iconName,label]) => {
      const value = s.size[key];
      return tile(iconName,label,esc(key === 'weight' ? localizedWeight(value) : value));
    }).join('');
}

function comparisonCard(id, group) {
  const {pairings} = group;
  const own = speciesName(speciesById.get(id));
  const partnerSpecies = speciesById.get(group.partnerId);
  const mark = (bird, text) => `<span class="sd-cmp-mark">${text ? `<span class="sr-only">${esc(bird)}: </span>${guideCopy(text)}` : ''}</span>`;
  const tabs = pairings.length > 1;
  const panels = pairings.map((pairing, i) => {
    const {entry, focal, partner, ownPhoto, partnerPhoto, inFlight} = pairing;
    const title = cmpPlumageTitle(entry, focal, ownPhoto, inFlight);
    const partnerTitle = cmpPlumageTitle(entry, partner, partnerPhoto, inFlight);
    const rows = cmpRows(pairing).map(row =>
      `<div class="sd-cmp-row">${row.label ? `<b>${guideCopy(row.label)}</b>` : ''}${mark(own, row.own)}${mark(speciesName(partnerSpecies), row.other)}</div>`
    ).join('');
    return `<div class="sd-cmp-panel" data-cmp-panel${inFlight ? ' data-cmp-flight' : ''}${i === 0 ? '' : ' hidden'}>
      <div class="sd-cmp-columns">
        <div class="sd-cmp-head">
          <div class="sd-cmp-who"><strong>${esc(own)}</strong><small>${th(title)}</small>${fieldPhoto(ownPhoto)}</div>
          <div class="sd-cmp-who"><strong>${esc(speciesName(partnerSpecies))}</strong><small>${th(partnerTitle)}</small>${fieldPhoto(partnerPhoto)}</div>
        </div>
        ${rows ? `<div class="sd-cmp-rows">${rows}</div>` : ''}
      </div>
      ${entry.tip ? `<p class="sd-cmp-tip">${th("Tip:")} ${guideCopy(entry.tip)}</p>` : ''}
      <div class="sd-cmp-foot">
        <button type="button" class="sd-compare-open" data-compare-species="${esc(partner.id)}">${th("Open")} ${esc(speciesName(partnerSpecies))}<span aria-hidden="true"> →</span></button>
      </div>
    </div>`;
  }).join('');
  const tabBar = tabs ? `<div class="sd-cmp-tabs" role="tablist">${pairings.map(({entry, focal, ownPhoto, inFlight}, i) => {
    const title = cmpPlumageTitle(entry, focal, ownPhoto, inFlight);
    const label = entry.tabLabel || (inFlight && title !== 'In vlucht' ? `In vlucht · ${title.replace(/ in vlucht$/, '')}` : title);
    return `<button type="button" class="sd-cmp-tab${i === 0 ? ' is-active' : ''}" data-cmp-tab aria-selected="${i === 0}">${guideCopy(label)}</button>`;
  }).join('')}</div>` : '';
  return `<div class="sd-cmp-card">${tabBar}${panels}</div>`;
}

function comparisonsSection(id, groups) {
  if (!groups.length) return '';
  const [primary, ...rest] = groups;
  const primaryCard = comparisonCard(id, primary);
  if (!rest.length) return primaryCard;
  const names = rest.map(group => speciesById.get(group.partnerId).nameNL);
  const moreCards = rest.map(group => comparisonCard(id, group)).join('');
  return primaryCard + `<details class="sd-cmp-more"><summary>${th("Nog")} ${rest.length} ${rest.length === 1 ? 'soort' : 'soorten'}: ${names.map(esc).join(' · ')}</summary>${moreCards}</details>`;
}

export function voiceText(voice) {
  return `<div class="sd-callout sd-voice">${icon('note')}<p>${guideCopy(voice)}</p></div>`;
}

export function voicePanel(s, voice, sourced = '') {
  const clips = GUIDE_AUDIO[s.id] || [];
  if (!voice && !clips.length && !sourced) return '';
  const title = ("<h3 class=\"sd-h\">" + th("Zang en roep") + "</h3>");
  const description = `<div class="sd-voice-text">${sourced || (voice ? voiceText(voice) : '')}</div>`;
  if (!clips.length) return title + description;
  const players = clips.map(clip => `<div class="sd-audio">
    <strong>${th(clip.label)}</strong>
    <audio controls preload="none" src="${esc(assetUrl(clip.audio))}" aria-label="${th('{clip} van {species}', { clip:t(clip.label), species:speciesName(s) })}"></audio>
    <p class="sd-audio-error" hidden role="status">${th("Deze opname is nu niet beschikbaar.")}</p>
  </div>`);
  // The visible player contains only the useful voice type. Original filenames,
  // author, license, source and editing notes remain in the canonical media registry.
  // F3-R12b (16-11-2026): eerlijke opnamestatus op het scherm zelf. Alleen een expliciet VERIFIED-oordeel geldt als
  // bevestigd; alle andere opnamen volgen de bronvermelding. Eén korte regel voor het hele blok, details per opname in
  // de bestaande informatie-uitklap (geen extra knoppen).
  const checked = clip => String(clip.verification || '').startsWith('VERIFIED');
  const state = clip => checked(clip) ? 'Bevestigd'
    : String(clip.verification || '').startsWith('PARTIALLY TESTED')
      ? 'Gedeeltelijk gecontroleerd: bron en geluidsanalyse passen; niet beluisterd of onafhankelijk bevestigd'
      : 'Niet gecontroleerd: soort en geluidstype volgen de bronvermelding';
  const status = clips.every(checked) ? ''
    : ("<p class=\"sd-audio-status\">" + th("Soort en geluidstype van deze opnamen zijn nog niet onafhankelijk bevestigd.") + "</p>");
  const credits = clips.map(clip => `<li><strong>${th(clip.label)}</strong><span class="sd-audio-state">${th('Status')}: ${th(state(clip))}</span>${mediaCredit(clip)}</li>`);
  return `${title}${status}${players.join('')}<details class="sd-audio-credits">
    <summary aria-label="${th("Informatie en bronvermelding bij deze geluidsopnamen")}"
      title="${th("Informatie over de opnamen")}"><span class="sd-audio-info-symbol" aria-hidden="true">i</span></summary>
    <div class="sd-audio-credits-content">
      <strong class="sd-audio-credits-title">${th("Opname-informatie en credits")}</strong>
      ${description}<ul>${credits.join('')}</ul>
    </div>
  </details>`;
}


/** Tab 1 — Herkenning: maten, kenmerken, verenkleed (incl. broed-, winter- en eclipskleed), zang en roep. */
function legacyRecognitionMedia(s) {
  const out = [];
  const displayed = new Set();
  const takePhoto = photo => {
    if (!photo) return false;
    const keys = [photo.image, photo.source].filter(Boolean);
    if (keys.some(key => displayed.has(key))) return false;
    keys.forEach(key => displayed.add(key));
    return true;
  };
  // Opdracht 3 (10-11-2026): vaste fotovolgorde. Verenkleed toont voortaan uitsluitend stilstaande
  // foto's per geslacht/leeftijd; elke vluchtfoto die daar vandaan komt gaat naar de nieuwe, altijd
  // aparte sectie "In vlucht" (ná Juveniel, vóór de vergelijkingen) — met behoud van het geslachts-/
  // leeftijdslabel uit de oorspronkelijke groep (geen geslacht verzinnen, geen foto dubbel tonen).
  const flightEntries = [];
  // Fotobaseline batch 1 (10-11-2026): als een kleedkaart na het verplaatsen van zijn vluchtfoto's
  // leeg is en de hoofdfoto dat kleed toont, verwijst de kaart naar de hoofdfoto (§6.B: referentie
  // in plaats van dezelfde opname opnieuw). Zelfde rolregel als guidePlumageGroups().
  const hero = guideHeroPhoto(s.id);
  takePhoto(hero);
  const heroShows = key => Boolean(hero) && (key === 'adult' ? !photoRole(hero) : photoRole(hero) === key);
  const groups = guidePlumageGroups(s).map(group => {
    const kept = group.photos.filter(takePhoto);
    const flightPhotos = kept.filter(photo => photo.flight);
    const restPhotos = kept.filter(photo => !photo.flight);
    if (flightPhotos.length) flightEntries.push({...group, photos: flightPhotos, heroRef: false});
    const heroRef = group.heroRef || (!restPhotos.length && heroShows(group.key));
    // FQA-01 (10-11-2026): een juveniel/vrouwtje dat alleen in vlucht is gefotografeerd staat één keer onder
    // In vlucht (met behoud van het label); de kleedkaart verwijst ernaar in plaats van de foto te herhalen.
    return {...group, photos: restPhotos, heroRef, flightRef: !heroRef && !restPhotos.length && flightPhotos.length > 0};
  });
  if (groups.length) {
    const card = (group, compact = false) => plumageCard(group, compact);
    // A side-by-side comparison is only useful with two different, actual
    // non-flight role photos. A hero reference or text-only placeholder must
    // not be mistaken for a second comparable image (e.g. sp017).
    const withPhotos = groups.filter(group => group.photos.length > 0);
    const compare = withPhotos.length >= 2;
    if (compare) {
      const withoutPhotos = groups.filter(group => !group.photos.length);
      out.push(("<h3 class=\"sd-h\">" + th("Verenkleed") + "</h3><div class=\"sd-plumage-list\" data-layout=\"compare\">") +
        withPhotos.map(group => card(group, true)).join('') + '</div>');
      // Text-only seasonal/age roles must not take up the same picture grid.
      // Keep every historical fieldmark and hero reference one tap away.
      if (withoutPhotos.length) out.push(`<details class="sd-plumage-other"><summary>${th("Andere kleden (")}${withoutPhotos.length})</summary><div class="sd-plumage-list">${withoutPhotos.map(group => card(group)).join('')}</div></details>`);
    } else {
      out.push(("<h3 class=\"sd-h\">" + th("Verenkleed") + "</h3><div class=\"sd-plumage-list\">") +
        groups.map(group => card(group)).join('') + '</div>');
    }

  }

  const neutral = neutralPhotos(s.id, takePhoto);
  const neutralFlight = neutral.filter(photo => photo.flight);
  const neutralRest = neutral.filter(photo => !photo.flight);
  if (neutralFlight.length) {
    flightEntries.push({key: 'neutral', icon: 'flight', title: 'In vlucht', text: null, badge: '', photos: neutralFlight, heroRef: false});
  }
  // Vaste slotvolgorde binnen In vlucht, gelijk aan Verenkleed: mannetje → volwassen → vrouwtje → juveniel → … → neutraal.
  const FLIGHT_SLOTS = ['adult_m', 'adult', 'adult_f', 'juv', 'breeding', 'winter', 'eclipse', 'jaarling', 'neutral'];
  const slotRank = key => (FLIGHT_SLOTS.includes(key) ? FLIGHT_SLOTS.indexOf(key) : FLIGHT_SLOTS.length - 1);
  flightEntries.sort((a, b) => slotRank(a.key) - slotRank(b.key));
  out.push(flightSection(flightEntries));
  out.push(posesPanel(neutralRest));
  return out.join('');
}

export function recognitionPanel(s, life = null, _personal = false, mediaMarkup) {
  const sourcedVoice = voiceDetails(s);
  const voice = voicePanel(s, sourcedVoice ? null : life?.voice, sourcedVoice);
  const sound = `<div id="sdVoice" class="sd-voice-section">${voice}</div>`;
  const descriptionPending = s.compact
    ? `<p class="sd-note">${icon('info')}${th("Zeldzame dwaalgast: een uitgebreide beschrijving volgt nog.")}</p>` : '';
  if (mediaMarkup !== undefined) {
    return `${mediaMarkup}${guideFieldNotes(s)}
      <details class="guide-recognition-voice"${voice ? '' : ' hidden'}><summary>${icon('play')}<span>${th("Zang en roep")}</span>${icon('chevronRight')}</summary>${sound}</details>
      ${descriptionPending}
      <div data-species-photo-conditions>${photoConditionsMarkup({ profile:{ speciesId:s.id, family:s.family } })}</div>
      <button type="button" class="sd-action species-photo-entry" data-photography-entry
        aria-labelledby="guidePhotoEntryLabel" aria-describedby="guidePhotoEntryHint">
        ${icon('camera')}<span><strong id="guidePhotoEntryLabel">${th("Vogelfotografie")}</strong>
        <small id="guidePhotoEntryHint">${th("Leer vogels fotograferen")}</small></span>${icon('chevronRight')}
      </button>`;
  }

  const out = [];
  const dimensions = dimensionTiles(s);
  if (dimensions) out.push('<div class="sd-tiles">' + dimensions + '</div>');
  if (knowledgeFor(s.id)) out.push(quickPanel(s));
  else if (s.fieldmarks) out.push(`<div class="sd-callout">${icon('eye')}<p>${guideCopy(s.fieldmarks)}</p></div>`);
  // The audit renderer still exposes the historic photo sections to the content checks.
  out.push(legacyRecognitionMedia(s));
  // pairHidden (F3-REV2-R01b): an unbalanced pair stays recorded without a comparison card.
  const comparisonGroups = speciesComparisonGroups(s.id);
  // FQA-03 (10-11-2026): één sectie "Lijkt op" met één kaart per gelijkende soort. Kleed- en vluchtvergelijking
  // van dezelfde soort staan als tabbladen in die ene kaart. De vergelijking mag gidsfoto's hergebruiken.
  const cardsHtml = comparisonsSection(s.id, comparisonGroups);
  const covered = new Set(comparisonGroups.map(group => group.partnerId));
  // R21: an explicitly source-reviewed text pair also works from a partner without
  // guide photos. It does not create a knowledge profile or an incomplete photo card.
  const fallback = GUIDE_COMPARISONS.filter(entry => entry.reciprocalText && entry.birds.some(b => b.id === s.id))
    .flatMap(entry => {
      const focal = entry.birds.find(b => b.id === s.id);
      return entry.birds.filter(b => b.id !== s.id).map(partner => ({
        id: partner.id,
        why: `${s.nameNL}: ${focal.marks} ${speciesById.get(partner.id).nameNL}: ${partner.marks}`,
      }));
    });
  const extra = similarExtra(s, covered, fallback);
  const critical = criticalDetails(s);
  const recognition = recognitionDetails(s);
  if (cardsHtml || extra || critical) {
    out.push(`<section class="sd-similar" aria-label="${th("Lijkt op")}"><h3 class="sd-h">${th("Lijkt op")}</h3>${cardsHtml}${extra}${critical}</section>`);
  }

  out.push(recognition,sound,descriptionPending);
  // Soort- en determinatiebronnen blijven in de interne datasets en audits, niet op de publiekskaart.
  return out.join('');
}

const MONTH_LEGEND = [
  ['zomergast', 'Zomergast'], ['wintergast', 'Wintergast'], ['standvogel', 'Standvogel'],
  ['trekvogel', 'Doortrekker'], ['zeldzaam', 'Schaarse gast / dwaalgast'], ['broed', 'Broedperiode'],
];

function presenceColorKind(category) {
  if (category === 'schaarsegast' || category === 'dwaalgast') return 'zeldzaam';
  return MONTH_LEGEND.some(([key]) => key !== 'broed' && key === category) ? category : 'overig';
}

/** De hoofdcategorie kleurt aanwezigheid; gedocumenteerde broedmaanden hebben een eigen markering. */
export function monthBar({months, category, breeding: breedingStatus}, breedingMonths) {
  const set = monthSet(months);
  const breeding = monthSet(breedingMonths);
  const kind = presenceColorKind(category);
  const label = t(CATEGORY_BADGES[category] || 'Overig');
  const monthName = i => localeId() === 'nl-NL' ? MONTH_NAMES[i]
    : new Intl.DateTimeFormat(localeId(), { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2020, i, 1)));
  const cells = MONTH_LETTERS.map((letter, i) => {
    const on = set.has(i);
    const breeds = breeding.has(i);
    const title = [monthName(i), on && t('gebruikelijke aanwezigheid'), breeds && t('broedperiode')].filter(Boolean).join(' · ');
    return `<span class="sd-month${on ? ' is-on' : ''}" title="${title}">${letter}</span>`;
  }).join('');
  const breedingStrip = breeding.size ? MONTH_LETTERS.map((_, i) =>
    `<span${breeding.has(i) ? ' class="is-breeding"' : ''}></span>`).join('') : '';
  const formatMonths = entries => [...entries].sort((a, b) => a - b).map(monthName).join(', ');
  const caption = months === 'jan-dec' ? t('Jaarrond in Nederland')
    : !set.size ? t('Geen vaste periode vastgesteld')
    : t('Gebruikelijke periode · {months}', { months: formatMonths(set) });
  let breedingLabel = '';
  if (breeding.size) {
    breedingLabel = t('Gebruikelijke broedperiode · {months}', { months: formatMonths(breeding) });
  } else if (breedingStatus === 'incidenteel') {
    breedingLabel = t('Incidentele broedgevallen in Nederland.');
  } else if (breedingStatus === 'ja') {
    breedingLabel = t('Broedmaanden volgen nog.');
  }
  const legend = kind === 'overig' ? [...MONTH_LEGEND, [kind, label]] : MONTH_LEGEND;
  return `<div class="sd-month-calendar">
      <div class="sd-months" data-month-kind="${kind}" role="img" aria-label="${esc([label, caption, breedingLabel].filter(Boolean).join('. '))}">${cells}</div>
      ${breedingStrip ? `<div class="sd-month-breeding" aria-hidden="true">${breedingStrip}</div>` : ''}
    </div>
    <div class="sd-month-captions">
      <p class="sd-caption">${esc(caption)}</p>
      ${breedingLabel ? `<p class="sd-caption">${esc(breedingLabel)}</p>` : ''}
    </div>
    <ul class="sd-month-legend" aria-label="${th("Kleuren maandbalk")}">
      ${legend.map(([key, name]) => `<li data-month-kind="${key}"><span aria-hidden="true"></span>${th(name)}</li>`).join('')}
    </ul>`;
}

/** Tab 2 — Leefwijze: seizoen, status, broeden, voedsel, gedrag en trek. `life` uit speciesLife.js (of null). */
export function statusPanel(s, life = null) {
  const out = [("<h3 class=\"sd-h\" id=\"guideSeason\">" + th("Wanneer in Nederland") + "</h3>"),
    '<div class="guide-life-calendar">' + monthBar(s, life?.breeding?.months) + '</div>'];
  const tiles = [];
  // statusLabel (canonieke status_tekst) beschrijft soorten die meer dan één extra rol hebben,
  // bijvoorbeeld "Broedvogel, doortrekker en wintergast"; de filtercategorie blijft ongewijzigd.
  const extra = s.statusLabel ? '' : s.statusExtra ? `<small>${th("ook")} ${th(CATEGORY_BADGES[s.statusExtra] || s.statusExtra).toLocaleLowerCase(localeId())}</small>` : '';
  tiles.push(tile('status', 'Status', th(s.statusLabel || CATEGORY_BADGES[s.category] || s.category), extra));
  const f = FREQ[s.frequency];
  if (f) {
    const meter = '<span class="sd-meter" aria-hidden="true">' + [1, 2, 3, 4, 5].map(n => `<i class="${n <= f[0] ? 'on' : ''}"></i>`).join('') + '</span>';
    tiles.push(tile('freq', 'Hoe vaak', th(f[1]), meter));
  }
  if (s.breeding) tiles.push(tile('nest', 'Broeden', th(BREEDING[s.breeding] || s.breeding)));
  if (s.redList) tiles.push(tile('shield', 'Rode Lijst', esc(s.redList), ("<small>" + th("broedvogels 2016") + "</small>")));
  out.push('<div class="sd-tiles sd-tiles--2">' + tiles.join('') + '</div>');
  if (!life) {
    out.push(`<p class="sd-note">${icon('info')}${th("Broeden, voedsel en trek voor deze soort volgen nog.")}</p>`);
    out.push(lifeDetails(s));
    return out.join('');
  }
  const b = life.breeding;
  if (b) {
    out.push(`<section class="guide-life-breeding"><h3 class="sd-h">${th("Broeden")}</h3><p class="sd-breeding-period">${guideCopy(b.period)}</p><div class="sd-tiles sd-tiles--2 sd-breed">` +
      tile('egg', 'Eieren', esc(b.eggs)) +
      tile('timer', 'Broedduur', esc(b.incubation)) +
      tile('chick', b.fledgingLabel || 'Jongen in nest', esc(b.fledging)) +
      tile('repeat', 'Broedsels per jaar', esc(b.broods)) + '</div>' +
      `<div class="sd-callout">${icon('nest')}<p>${esc(b.nest)}</p></div></section>`);
  }
  const rows = [['food', 'Voedsel', life.diet], ['lifestyle', 'Gedrag', life.behaviour], ['migrate', 'Trek', life.migration]]
    .filter(r => r[2]);
  if (rows.length) {
    out.push('<div class="sd-facts">' + rows.map(([ic, label, text]) =>
      `<div class="sd-fact">${icon(ic)}<div><strong>${th(label)}</strong><p>${guideCopy(text)}</p></div></div>`).join('') + '</div>');
  }
  out.push(lifeDetails(s));
  return out.join('');
}

/** Tab 3 — vaste gidsinhoud, onafhankelijk van het laden van eigen waarnemingen. */
export function wherePanel(s, guidePhoto) {
  const evidence = vagrantEvidence(s);
  const datedRecord = evidence?.lastAccepted && new Intl.DateTimeFormat(localeId(), {
    dateStyle: 'long', timeZone: 'UTC',
  }).format(new Date(evidence.lastAccepted));
  const cases = evidence ? `<p><a href="${esc(evidence.source)}" target="_blank" rel="noopener noreferrer">${th(
    evidence.count === 1 ? '1 aanvaard geval bij de CDNA' : '{count} aanvaarde gevallen bij de CDNA', { count: evidence.count },
  )}</a>${datedRecord ? ` · ${th('Laatste aanvaarde waarneming')} <a href="${esc(evidence.acceptedRecord)}"
    target="_blank" rel="noopener noreferrer">${esc(datedRecord)}</a>` : ''}</p>` : '';
  const habitats = (s.regions || []).filter(r => HABITAT[r]);
  const habitat = habitats.length ? '<div class="sd-habitats">' + habitats.map(r =>
    `<span class="sd-habitat">${icon(HABITAT[r][0])}${th(HABITAT[r][1])}</span>`).join('') + '</div>' :
    ("<p class=\"sd-note\">" + th("Leefgebied volgt nog.") + "</p>");
  return `${monthMapMarkup(s, guidePhoto)}
    <details class="guide-habitat"><summary id="guideHabitat">${icon('tree')}<span>${th("Leefgebied")}</span>${icon('chevronRight')}</summary>
      ${habitat}${s.distribution ? `<div class="sd-callout">${icon('map')}<p>${evidence ? th('Dwaalgast in Nederland') : guideCopy(s.distribution)}</p></div>` : ''}
      ${cases}
      ${whereDetails(s)}
    </details>
    <button type="button" class="sd-action" id="sdShowOnMap">${icon('pin')}<span>${th("Toon op de kaart")}</span>${icon('chevronRight')}</button>`;
}

export function wherePlaces(places) {
  const out = [];
  out.push(("<h3 class=\"sd-h\">" + th("Jouw plekken") + "</h3>"));
  if (places.length) {
    out.push('<ul class="sd-places">' + places.map(p => p.placeId
      ? `<li><button type="button" class="sd-place-link" data-place-id="${esc(p.placeId)}">${icon('pin')}<span>${esc(p.name)}</span><b>${p.count}×</b></button></li>`
      : `<li>${icon('pin')}<span>${esc(p.name)}</span><b>${p.count}×</b></li>`).join('') + '</ul>');
    out.push(`<button type="button" class="sd-action" id="sdShowOnMap">${icon('map')}${th("Toon op de kaart")}</button>`);
  } else {
    out.push(("<p class=\"sd-empty\">" + th("Nog geen eigen waarnemingen met een plek.") + "</p>"));
  }
  return out.join('');
}

/** Samenvatting van eigen waarnemingen (pure functie, testbaar).
 *  K5: plekken komen uit de vaste plekken (placeId); zonder plek telt de ingevulde locatienaam. */
export function sightingStats(sightings, placeList = []) {
  const dates = sightings.map(x => x.date).filter(Boolean).sort();
  const known = new Map(placeList.map(p => [p.id, p]));
  const byPlace = new Map();
  for (const x of sightings) {
    const place = known.get(x.placeId);
    const name = place ? place.name : ((x.locationName || '').trim() || (validPin(x.lat,x.lon)? Number(x.lat).toFixed(5)+', '+Number(x.lon).toFixed(5):''));
    if (!name) continue;
    const key = place ? 'p:' + place.id : 'n:' + name;
    const cur = byPlace.get(key) || { name, count: 0, placeId: place ? place.id : null };
    cur.count++;
    byPlace.set(key, cur);
  }
  return {
    count: sightings.length,
    seen: sightings.filter(observedVisually).length,
    heard: sightings.filter(observedBySound).length,
    unknown: sightings.filter(x=>!observedVisually(x)&&!observedBySound(x)).length,
    // Persoonlijke telling per waarnemingswijze (zelfde sleutels als Dagboek en Inzichten).
    methods: sightings.reduce((m, x) => (m[observationMethodKey(x)]++, m), { seen: 0, heard: 0, both: 0, unrecorded: 0 }),
    first: dates[0] || null,
    last: dates[dates.length - 1] || null,
    places: [...byPlace.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
  };
}

/** Tab 4 — Mijn waarnemingen: tegels; de lijst zelf wordt in #speciesDetailSightings gezet.
 *  Telling per waarnemingswijze: elke telling boven nul opent Dagboek met deze soort én die wijze. */
const MINE_METHOD_ICONS = { seen: 'eye', heard: 'heard', both: 'both', unrecorded: 'info' };
function methodTile(key, count) {
  const label = OBSERVATION_BREAKDOWN[key];
  const body = `${icon(MINE_METHOD_ICONS[key])}<span class="sd-tile__label">${th(label)}</span><strong class="sd-tile__value">${count}</strong>`;
  return count
    ? `<button type="button" class="sd-tile sd-tile--method-link" data-observation-method="${key}" data-mine-method="${key}" aria-label="${th('{method}: {count}, open in Dagboek', { method:t(label), count })}">${body}</button>`
    : `<div class="sd-tile sd-tile--method-empty" data-observation-method="${key}">${body}</div>`;
}
export function minePanel(stats, fmtDate) {
  if (!stats.count) return '';
  const methods = stats.methods || { seen: 0, heard: 0, both: 0, unrecorded: 0 };
  return '<div class="sd-tiles sd-tiles--2 sd-tiles--observations">' +
    tile('count', 'Waarnemingen', String(stats.count)) +
    tile('pin', 'Plekken', String(stats.places.length)) +
    (stats.first ? tile('first', 'Eerste', esc(fmtDate(stats.first))) : '') +
    (stats.last ? tile('last', 'Laatste', esc(fmtDate(stats.last))) : '') + '</div>' +
    ("<h4 class=\"sd-mine-methods-title\" id=\"sdMineMethodsTitle\">" + th("Per waarnemingswijze") + "</h4>") +
    '<div class="sd-tiles sd-tiles--3 sd-tiles--methods" role="group" aria-labelledby="sdMineMethodsTitle">' +
    ['seen', 'heard', 'both'].map(key => methodTile(key, methods[key])).join('') +
    (methods.unrecorded ? methodTile('unrecorded', methods.unrecorded) : '') + '</div>';
}
