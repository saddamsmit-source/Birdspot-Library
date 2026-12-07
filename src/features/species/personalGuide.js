import { getPhoto } from '../../data/db.js';

// Older personal covers can still appear in the user's own observation cards.
export function personalGuidePhotoId(speciesId, slot) {
  return `guide-${speciesId}-${slot}`;
}

function isSlotPhoto(record, speciesId, slot) {
  return record?.id === personalGuidePhotoId(speciesId, slot) &&
    record.speciesId === speciesId && record.blob instanceof Blob &&
    record.blob.type === 'image/jpeg' && !record.sightingId;
}

export async function getPreferredGuideCover(speciesId) {
  const record = await getPhoto(personalGuidePhotoId(speciesId, 'hero')).catch(() => null);
  return isSlotPhoto(record, speciesId, 'hero') && record.guideCoverFirst === true ? record : null;
}
