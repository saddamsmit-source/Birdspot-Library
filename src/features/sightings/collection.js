import { getMediaMetadata, sightingAudioType } from '../../data/db.js';
import { speciesTally } from './evidence.js';
import { attachSightingMedia } from '../../data/sightings.js';
import { privatePhoto } from '../../data/placeEnv.js';
import { openMediaPreview } from '../../utils/validateMedia.js';
import { checkSightingAudio } from '../../data/sightingAudio.js';

/** Match both current links and older records that store the link on the media itself. */
export async function observationMedia(sightings) {
  const media = await getMediaMetadata({ sightingAudio: true });
  const byId = new Map(media.map(item => [item.id, item]));
  const bySighting = new Map();
  for (const item of media) {
    if (!item.sightingId) continue;
    if (!bySighting.has(item.sightingId)) bySighting.set(item.sightingId, []);
    bySighting.get(item.sightingId).push(item.id);
  }
  return new Map(sightings.map(sighting => {
    const ids = new Set([...(sighting.photoIds || []), ...(sighting.audioIds || []), ...(bySighting.get(sighting.id) || [])]);
    if (sighting.birdId?.recordingId) ids.add(sighting.birdId.recordingId);
    return [sighting.id, [...ids].map(id => byId.get(id)).filter(item =>
      item && (!item.sightingId || item.sightingId === sighting.id))];
  }));
}

export function observationTotals(sightings, media) {
  const photos = new Set();
  for (const items of media?.values() || []) {
    for (const item of items) if (item.type.startsWith('image/')) photos.add(item.id);
  }
  return { species: speciesTally(sightings).counting.size, sightings: sightings.length, photos: media ? photos.size : '—' };
}

export function observationStatsMarkup(totals) {
  return `<section class="observation-stats" aria-label="Mijn verzameling">
    <dl><div><dt>Soorten</dt><dd id="observedSpeciesTotal">${totals.species}</dd></div>
    <div><dt>Waarnemingen</dt><dd id="observationTotal">${totals.sightings}</dd></div>
    <div><dt>Foto’s</dt><dd id="observationPhotoTotal">${totals.photos}</dd></div></dl>
    <button type="button" class="observation-insights">Mijn Inzichten <span aria-hidden="true">→</span></button>
    </section>`;
}

export async function saveObservationAttachment(sightingId, file, kind) {
  if (kind !== 'audio' && !file.type.startsWith(kind + '/')) throw new Error('Bestandstype komt niet overeen');
  const blob = kind === 'audio' ? await checkSightingAudio(file, sightingAudioType(file)) : file;
  const preview = await openMediaPreview(blob, kind);
  URL.revokeObjectURL(preview);
  if (kind === 'image') {
    return attachSightingMedia(sightingId, { blob: await privatePhoto(file, 2400), filename: 'aviandra-waarneming.jpg' });
  }
  return attachSightingMedia(sightingId, { blob, filename: file.name });
}
