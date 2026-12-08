import { th } from '../../services/locale.js';
import { getMediaMetadata, sightingAudioType } from '../../data/db.js';
import { observedBySound, observedVisually, speciesTally } from './evidence.js';
import { attachSightingMedia } from '../../data/sightings.js';
import { privatePhoto } from '../../data/placeEnv.js';
import { openMediaPreview } from '../../utils/validateMedia.js';
import { checkSightingAudio } from '../../data/sightingAudio.js';
import { appIcon } from '../../utils/icons.js';
import { isObservationPhoto } from './observationCover.js';

export function uniqueObservations(sightings) {
  const seen = new Set();
  return sightings.filter(sighting => {
    if (typeof sighting?.id !== 'string' || seen.has(sighting.id)) return false;
    seen.add(sighting.id);
    return true;
  });
}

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

export function observationCounts(sightings, media) {
  const photos = new Set();
  let seen = 0;
  let heard = 0;
  for (const sighting of sightings) {
    if (observedVisually(sighting)) seen++;
    if (observedBySound(sighting)) heard++;
    for (const item of media?.get(sighting.id) ?? []) {
      if (isObservationPhoto(item, sighting)) photos.add(item.id);
    }
  }
  return { sightings: sightings.length, seen, heard, photos: photos.size };
}

export function observationTotals(sightings, media) {
  const rows = uniqueObservations(sightings);
  return {
    species: speciesTally(rows).counting.size,
    sightings: rows.length,
    photos: media ? observationCounts(rows, media).photos : '—',
  };
}

export function observationStatsMarkup(totals) {
  return `<section class="observation-stats" aria-label="${th("Mijn verzameling")}">
    <dl><div><dt>${appIcon('bird')}<span class="visually-hidden">${th("Unieke soorten")}</span></dt><dd id="observedSpeciesTotal">${totals.species}</dd></div>
    <div><dt>${appIcon('calendarCheck')}<span class="visually-hidden">${th("Waarnemingen")}</span></dt><dd id="observationTotal">${totals.sightings}</dd></div>
    <div><dt>${appIcon('camera')}<span class="visually-hidden">${th("Eigen foto’s")}</span></dt><dd id="observationPhotoTotal">${totals.photos}</dd></div></dl>
    <button type="button" class="observation-insights">${th("Mijn inzichten")} ${appIcon('arrowRight')}</button>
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
