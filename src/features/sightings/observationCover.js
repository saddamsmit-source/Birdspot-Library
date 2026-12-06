import { getPhoto, isPersonalGuidePhoto } from '../../data/db.js';
import { appIcon } from '../../utils/icons.js';
import { escHtml } from '../../utils/html.js';
import { getPhotoUrl, revokePhotoUrl } from '../../utils/photoUrl.js';
import { photoInfoMarkup } from '../../utils/photoInfo.js';
import { guideHeroPhoto } from '../species/detailSections.js';
import { guideDisplaySource, guideImageSource } from '../species/guideViews.js';
import { getPreferredGuideCover } from '../species/personalGuide.js';

export function isObservationPhoto(photo, sighting) {
  return Boolean(photo && !photo.placeId && !photo.personalSpecies && !isPersonalGuidePhoto(photo) &&
    (photo.blob?.type || photo.type || '').startsWith('image/') &&
    (photo.sightingId === sighting.id || !photo.sightingId && sighting.photoIds?.includes(photo.id)));
}

export function observationCoverMarkup(speciesId, { detail = false } = {}) {
  const photo = guideHeroPhoto(speciesId);
  const source = photo && (detail ? guideDisplaySource(photo) : guideImageSource(photo));
  return `<span class="observation-cover" data-observation-cover>
    <span class="observation-cover-fallback" aria-hidden="true">${appIcon('bird')}</span>
    ${source ? `<img alt="${detail ? escHtml(photo.alt || '') : ''}" src="${escHtml(source)}"${detail ? '' : ' loading="lazy"'} decoding="async" data-guide-cover>` : ''}
    <span class="observation-tile__source">${source ? 'Gidsfoto' : 'Foto ontbreekt'}</span>
    ${detail ? photoInfoMarkup(photo) : ''}</span>`;
}

export function handleGuideCoverError(event) {
  if (!event.target.matches?.('[data-guide-cover]')) return;
  const frame = event.target.closest('[data-observation-cover]');
  if (!frame) return;
  event.target.remove();
  frame.querySelector('.photo-info')?.remove();
  frame.querySelector('.observation-tile__source').textContent = 'Foto ontbreekt';
}

export async function paintObservationCover(frame, sighting, photos, urls, active) {
  if (!frame || !active()) return;
  const links = photos.filter(photo => isObservationPhoto(photo, sighting));
  const explicit = links.find(photo => photo.id === sighting.coverPhotoId);
  const display = async (photo, label) => {
    if (!active()) return false;
    const url = getPhotoUrl(photo);
    if (!url) return false;
    const img = document.createElement('img');
    img.src = url;
    img.alt = '';
    try { await img.decode(); } catch (_) { revokePhotoUrl(url); return false; }
    if (!active()) { revokePhotoUrl(url); return false; }
    const ratio = img.naturalWidth / img.naturalHeight;
    if (ratio < 1.16 || ratio > 1.85) img.classList.add('is-personal');
    const previous = frame.querySelector('img');
    if (previous) previous.replaceWith(img);
    else frame.prepend(img);
    frame.querySelector('.photo-info')?.remove();
    frame.querySelector('.observation-tile__source').textContent = label;
    urls.add(url);
    return true;
  };
  for (const candidate of explicit ? [explicit, ...links.filter(item => item !== explicit)] : links) {
    if (!active()) return;
    const photo = candidate.blob ? candidate : await getPhoto(candidate.id).catch(() => null);
    if (isObservationPhoto(photo, sighting) && await display(photo, 'Eigen foto')) return;
  }
  if (!active() || !sighting.speciesId) return;
  await display(await getPreferredGuideCover(sighting.speciesId), 'Eigen soortfoto');
}
