import { getDB, getPhoto, isSightingAudio, SIGHTING_AUDIO_KIND } from './db.js';
import { getSightingsSnapshot, migrateSighting, SCHEMA_VERSION, STORAGE_KEY } from './sightings.js';
import { finishOperation, markCommitted, prepareOperation, recoverOperations, withDataWrite } from './opJournal.js';
import { distanceM } from './places.js';
import { validPin } from '../features/sightings/evidence.js';
import { SOUND_WAV_NAME } from '../features/sightings/soundShare.js';

export const BIRD_ID_AREA_METERS = 150;
const MAX_ACCURACY_METERS = BIRD_ID_AREA_METERS / 2;
const LOCATION_STATES = ['gps', 'imprecise', 'denied', 'unknown'];
const ANALYSIS_STATES = ['complete', 'unavailable', 'partial'];

export const birdIdRecordingId = id => 'au_birdid_' + id;
export const isBirdIdRecording = media => isSightingAudio(media) && !!media.birdId;

export function recordingLocation({ coords, reason } = {}) {
  const { latitude: lat, longitude: lon, accuracy } = coords ?? {};
  if (!validPin(lat, lon)) {
    return { status: ['denied', 'permission', 'blocked'].includes(reason) ? 'denied' : 'unknown' };
  }
  const accuracyM = Number.isFinite(accuracy) && accuracy >= 0 ? accuracy : null;
  return { lat, lon, accuracyM, status: accuracyM !== null && accuracyM <= MAX_ACCURACY_METERS ? 'gps' : 'imprecise' };
}

export function validBirdIdRecording(info) {
  const point = info?.location;
  if (typeof info?.startedAt !== 'string' || !Number.isFinite(Date.parse(info.startedAt)) ||
      !Number.isFinite(info.duration) || info.duration <= 0 ||
      !ANALYSIS_STATES.includes(info.analysis) || !LOCATION_STATES.includes(point?.status)) return false;
  if (point.status === 'gps' || point.status === 'imprecise') {
    return Number.isFinite(point.lat) && Number.isFinite(point.lon) && validPin(point.lat, point.lon) &&
      (point.accuracyM === null || (Number.isFinite(point.accuracyM) && point.accuracyM >= 0)) &&
      point.status === recordingLocation({
        coords: { latitude: point.lat, longitude: point.lon, accuracy: point.accuracyM },
      }).status;
  }
  return point.lat == null && point.lon == null && point.accuracyM == null;
}

export function validBirdIdMoments(moments, duration) {
  return Array.isArray(moments) && moments.length > 0 && moments.every((moment, index) =>
    Number.isFinite(moment?.start) && Number.isFinite(moment.end) && Number.isFinite(moment.score) &&
    moment.start >= 0 && moment.end > moment.start && moment.end <= duration &&
    moment.score >= 0 && moment.score <= 1 && (index === 0 || moments[index - 1].end <= moment.start));
}

/** Separate model windows are different moments unless their time intervals overlap. */
export function mergeBirdIdMoment(moments, moment) {
  const ordered = [...moments, moment].sort((a, b) => a.start - b.start);
  const merged = [];
  for (const next of ordered) {
    const last = merged.at(-1);
    if (last && last.end > next.start) {
      last.end = Math.max(last.end, next.end);
      last.score = Math.max(last.score, next.score);
    } else merged.push({ ...next });
  }
  return merged;
}

/** A recording belongs to one fixed cluster with all points within 150 m of each other. */
export function groupBirdIdRecordings(recordings) {
  const groups = [];
  const ordered = [...recordings].sort((a, b) =>
    a.birdId.startedAt.localeCompare(b.birdId.startedAt) || a.id.localeCompare(b.id));
  for (const recording of ordered) {
    const point = recording.birdId.location;
    const id = point.status === 'gps' ? recording.id : point.status;
    let group = point.status === 'gps'
      ? groups.find(candidate => candidate.status === 'gps' && candidate.recordings.every(other => {
        const anchor = other.birdId.location;
        return distanceM(point.lat, point.lon, anchor.lat, anchor.lon) <= BIRD_ID_AREA_METERS;
      }))
      : groups.find(candidate => candidate.id === id);
    if (!group) {
      const label = {
        gps: `Gebied ${groups.filter(item => item.status === 'gps').length + 1}`,
        imprecise: 'GPS te onnauwkeurig',
        denied: 'Geen locatietoestemming',
        unknown: 'Locatie onbekend',
      }[point.status];
      group = { id, label, status: point.status, recordings: [] };
      groups.push(group);
    }
    group.recordings.push(recording);
  }
  return groups;
}

export async function listBirdIdRecordings() {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const recordings = [];
    // Read only the Bird ID prefix. Don't materialize other private media in this list.
    const range = IDBKeyRange.bound('au_birdid_', 'au_birdid_\uffff');
    const cursor = db.transaction('photos').objectStore('photos').openCursor(range);
    cursor.onerror = () => reject(cursor.error);
    cursor.onsuccess = () => {
      const entry = cursor.result;
      if (!entry) { resolve(recordings); return; }
      const { id, birdId, addedAt } = entry.value;
      if (isBirdIdRecording(entry.value) && validBirdIdRecording(birdId)) recordings.push({ id, birdId, addedAt });
      entry.continue();
    };
  });
}

/** The existing backup journal owns crash recovery for media + observation changes. */
async function commitWithSightings(store, media, operation) {
  const db = await getDB();
  const before = localStorage.getItem(STORAGE_KEY);
  const previous = before === null ? {} : JSON.parse(before);
  if (before !== null && !Array.isArray(previous?.sightings)) throw new Error('Waarnemingen konden niet worden gelezen');
  const after = JSON.stringify({ ...previous, schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), sightings: store });
  const keys = { [STORAGE_KEY]: { before, after } };
  const op = await prepareOperation(operation, keys);
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(['photos', 'opJournal'], 'readwrite');
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error ?? new Error('Opslag afgebroken'));
      try {
        if (localStorage.getItem(STORAGE_KEY) !== before) throw new Error('Waarnemingen zijn intussen gewijzigd');
        tx.objectStore('photos').add(media);
        markCommitted(tx, op, operation, keys);
        localStorage.setItem(STORAGE_KEY, after);
      } catch (error) {
        tx.abort();
        reject(error);
      }
    });
  } catch (error) {
    // Prepared operations restore the old storage, including when a tab closes during the write.
    await recoverOperations().catch(() => {});
    throw error;
  }
  await finishOperation(op).catch(() => {}); // A committed operation will be cleaned up on the next start/write.
}

export function saveBirdIdRecording({ sessionId, blob, startedAt, duration, location, analysis, detections }) {
  const id = birdIdRecordingId(sessionId);
  return withDataWrite(async () => {
    // Once committed this ID stays stable, even if a retry follows a lost UI response.
    if (isBirdIdRecording(await getPhoto(id))) return id;
    const birdId = { startedAt, duration, location, analysis };
    if (!blob?.size || !validBirdIdRecording(birdId)) throw new Error('De opname is onvolledig');
    const started = new Date(startedAt);
    const pad = number => String(number).padStart(2, '0');
    const date = `${started.getFullYear()}-${pad(started.getMonth() + 1)}-${pad(started.getDate())}`;
    const time = `${pad(started.getHours())}:${pad(started.getMinutes())}`;
    const stamp = new Date().toISOString();
    const sightings = detections.map(({ speciesId, speciesName, moments }) => {
      if (!validBirdIdMoments(moments, duration)) throw new Error('Detectiemoment is ongeldig');
      return migrateSighting({
        id: `${sessionId}-${speciesId}`, speciesId, speciesName, date, time,
        observationMethod: 'heard', identificationSource: 'birdnet', birdnetVerification: 'suggested',
        certainty: 'possible', count: null, soundSessionId: sessionId,
        soundSuggestion: { model: 'BirdNET+ V3.0', score: moments[0].score, second: moments[0].start },
        birdId: { recordingId: id, moments }, createdAt: stamp, updatedAt: stamp,
      });
    });
    await commitWithSightings([...getSightingsSnapshot(), ...sightings], {
      id, kind: SIGHTING_AUDIO_KIND, blob, type: 'audio/wav', filename: SOUND_WAV_NAME,
      sightingId: null, size: blob.size, birdId, addedAt: stamp,
    }, 'bird-id');
    return id;
  });
}

export function attachBirdIdPhoto(sightingId, blob) {
  return withDataWrite(async () => {
    const all = getSightingsSnapshot();
    const sighting = all.find(item => item.id === sightingId && item.birdId);
    if (!sighting) throw new Error('De waarneming is intussen gewijzigd');
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    sighting.photoIds = [...sighting.photoIds, id];
    sighting.updatedAt = now;
    await commitWithSightings(all, {
      id, blob, type: 'image/jpeg', filename: 'aviandra-waarneming.jpg',
      sightingId, speciesId: sighting.speciesId, addedAt: now,
    }, 'bird-id-photo');
    return id;
  });
}
