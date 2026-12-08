import { getDB, getPhoto, deletePhoto, isSightingAudio, SIGHTING_AUDIO_KIND } from './db.js';
import { commitSightingsAndMedia, getSightingsSnapshot, migrateSighting } from './sightings.js';
import { withDataWrite } from './opJournal.js';
import { distanceM } from './places.js';
import { countsForList, observedBySound, validPin, verificationStatus } from '../features/sightings/evidence.js';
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
export function validBirdIdHistory(history) {
  return validBirdIdRecording(history?.recording) && validBirdIdMoments(history.moments, history.recording.duration);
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

export async function birdIdRecordingInfo(sighting) {
  if (sighting.birdIdHistory) return sighting.birdIdHistory.recording;
  if (!sighting.birdId?.recordingId) return null;
  const record = await getPhoto(sighting.birdId.recordingId);
  return isBirdIdRecording(record) ? record.birdId : null;
}

export function labelBirdIdLocation(recording) {
  const point = recording?.location;
  if (point?.status === 'gps') return `Opnamepositie · ±${Math.round(point.accuracyM)} m`;
  if (point?.status === 'imprecise') return 'Opnamepositie te onnauwkeurig';
  return point?.status === 'denied' ? 'Geen locatietoestemming' : 'Opnamepositie onbekend';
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
    await commitSightingsAndMedia([...getSightingsSnapshot(), ...sightings], { add: {
      id, kind: SIGHTING_AUDIO_KIND, blob, type: 'audio/wav', filename: SOUND_WAV_NAME,
      sightingId: null, size: blob.size, birdId, addedAt: stamp,
    } }, 'bird-id');
    return id;
  });
}

/**
 * 1.27.183 (akkoordbeeld 06): afrondrijen van één opname. Bevat eigen bevestigde soorten én onbevestigde
 * Bird ID-suggesties, één rij per soort; registratie-ID en opname-ID blijven ongewijzigd.
 */
export function birdIdReviewRows(sightings, recordingId) {
  if (!recordingId) return [];
  const species = new Map();
  const rank = row => (row.observationMethod === 'both' ? 2 : 0) + (countsForList(row) ? 1 : 0);
  for (const row of sightings) {
    if (!row?.id || row.birdId?.recordingId !== recordingId || !observedBySound(row)) continue;
    if (!['birdnet-checked', 'birdnet-suggested'].includes(verificationStatus(row).key)) continue;
    // Older imports may have two rows for one species. Keep the strongest own confirmation.
    const kept = species.get(row.speciesId);
    if (!kept || rank(row) > rank(kept)) species.set(row.speciesId, row);
  }
  return [...species.values()];
}

/**
 * Eén opslagactie voor het afrondscherm: bevestigen en/of ook gezien per bestaande waarneming.
 * `selected`: [{ id, speciesId, confirm, seen }]. Ook gezien vereist een (gelijktijdige) bevestiging.
 * Alleen gewijzigde velden plus updatedAt; ID's, opnamekoppeling en momenten blijven gelijk.
 */
export function saveBirdIdReview(recordingId, selected) {
  return withDataWrite(async () => {
    if (!isBirdIdRecording(await getPhoto(recordingId))) throw new Error('Opname ontbreekt');
    const all = getSightingsSnapshot({ strict: true });
    const eligible = new Map(birdIdReviewRows(all, recordingId).map(row => [row.id, row]));
    const saved = new Set();
    const changes = new Map();
    for (const { id, speciesId, confirm, seen } of selected) {
      const current = eligible.get(id);
      if (!current || current.speciesId !== speciesId) continue;
      const confirmed = countsForList(current);
      if ((seen && !confirmed && !confirm) || (confirm && !confirmed && verificationStatus(current).key !== 'birdnet-suggested')) continue;
      const patch = {};
      if (confirm && !confirmed) Object.assign(patch, { certainty: 'certain', birdnetVerification: 'checked' });
      if (seen && current.observationMethod === 'heard') patch.observationMethod = 'both';
      if (Object.keys(patch).length) changes.set(current, patch);
      saved.add(id);
    }
    if (changes.size) {
      const now = new Date().toISOString();
      await commitSightingsAndMedia(all.map(row => changes.has(row)
        ? { ...row, ...changes.get(row), updatedAt: now } : row), {}, 'bird-id-review');
    }
    return saved;
  });
}

export function deleteBirdIdRecording(recordingId) {
  return withDataWrite(async () => {
    const record = await getPhoto(recordingId);
    if (!isBirdIdRecording(record)) return;
    const all = getSightingsSnapshot();
    const now = new Date().toISOString();
    const unlink = sightings => {
      let updated = false;
      for (const sighting of sightings) {
        if (sighting?.birdId?.recordingId !== recordingId) continue;
        sighting.birdIdHistory = { recording: record.birdId, moments: sighting.birdId.moments };
        delete sighting.birdId;
        sighting.updatedAt = now;
        updated = true;
      }
      return updated;
    };
    const { safetySightingChanges } = await import('../storage/backup.js');
    const relatedKeys = safetySightingChanges(unlink);
    if (!unlink(all) && !Object.keys(relatedKeys).length) {
      await deletePhoto(recordingId);
      return;
    }
    await commitSightingsAndMedia(all, { remove: recordingId, relatedKeys }, 'bird-id-delete');
  });
}
