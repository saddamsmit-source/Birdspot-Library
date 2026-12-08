import { t, th } from '../../services/locale.js';
import { getPhoto, isPersonalGuidePhoto } from '../../data/db.js';
import { appIcon } from '../../utils/icons.js';
import { escHtml } from '../../utils/html.js';
import { getPhotoUrl, revokePhotoUrl } from '../../utils/photoUrl.js';
import { photoInfoMarkup } from '../../utils/photoInfo.js';
import { guideHeroPhoto } from '../species/detailSections.js';
import { guideDisplaySource, guideImageSource } from '../species/guideViews.js';
import { getPreferredGuideCover } from '../species/personalGuide.js';

const SOURCE_LABELS = { own: 'Eigen foto', personal: 'Eigen soortfoto', guide: 'Gidsfoto', missing: 'Foto ontbreekt' };

export function isObservationPhoto(photo, sighting) {
  return Boolean(photo && !photo.placeId && !photo.personalSpecies && !isPersonalGuidePhoto(photo) &&
    (photo.blob?.type || photo.type || '').startsWith('image/') &&
    (photo.sightingId === sighting.id || !photo.sightingId && sighting.photoIds?.includes(photo.id)));
}

export function observationCoverMarkup(speciesId, { detail = false, badge = false } = {}) {
  const photo = guideHeroPhoto(speciesId);
  const source = photo && (detail ? guideDisplaySource(photo) : guideImageSource(photo));
  return `<span class="observation-cover" data-observation-cover data-cover-source="${source ? 'guide' : 'missing'}"${badge ? ' data-cover-badge' : ''}>
    <span class="observation-cover-fallback" aria-hidden="true">${appIcon('bird')}</span>
    ${source ? `<img alt="${detail ? th(photo.alt || '') : ''}" src="${escHtml(source)}"${detail ? '' : ' loading="lazy"'} decoding="async" data-guide-cover>` : ''}
    <span class="observation-tile__source">${badge ? appIcon('book') + appIcon('camera') : ''}
      <span class="observation-source-label${badge ? ' visually-hidden' : ''}">${th(SOURCE_LABELS[source ? 'guide' : 'missing'])}</span></span>
    ${detail ? photoInfoMarkup(photo) : ''}</span>`;
}

function setSource(frame, source) {
  frame.dataset.coverSource = source;
  frame.querySelector('.observation-source-label').textContent = t(SOURCE_LABELS[source]);
}

export function handleGuideCoverError(event) {
  if (!event.target.matches?.('[data-guide-cover]')) return;
  const frame = event.target.closest('[data-observation-cover]');
  if (!frame) return;
  event.target.remove();
  frame.querySelector('.photo-info')?.remove();
  setSource(frame, 'missing');
}

export async function paintObservationCover(frame, entries, urls, active) {
  if (!frame || !active()) return;
  const links = entries.flatMap(({ sighting, photos }) =>
    photos.filter(photo => isObservationPhoto(photo, sighting)).map(photo => ({ sighting, photo })));
  const preferred = ({ sighting, photo }) => photo.id === sighting.coverPhotoId;
  const display = async (photo, source) => {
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
    setSource(frame, source);
    urls.add(url);
    return true;
  };
  for (const { sighting, photo: candidate } of [...links.filter(preferred), ...links.filter(item => !preferred(item))]) {
    if (!active()) return;
    const photo = candidate.blob ? candidate : await getPhoto(candidate.id).catch(() => null);
    if (isObservationPhoto(photo, sighting) && await display(photo, 'own')) return;
  }
  const speciesId = entries[0]?.sighting.speciesId;
  if (!active() || !speciesId) return;
  await display(await getPreferredGuideCover(speciesId), 'personal');
}
