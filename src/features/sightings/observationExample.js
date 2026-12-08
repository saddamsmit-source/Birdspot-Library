export function isObservationExample(url = globalThis.location ? new URL(globalThis.location.href) : null) {
  if (!url) return false;
  const protectedPreview = /^birdspot-f2-24-private-preview-[a-z0-9]+-smittoe\.vercel\.app$/.test(url.hostname);
  return url.searchParams.get('voorbeeld') === 'waarnemingen' &&
    (protectedPreview || ['localhost', '127.0.0.1'].includes(url.hostname));
}

const examplePin = { id: 'example-waterkant', name: 'Voorbeeldplek · Waterkant', lat: 52.15, lon: 5.26 };
const manual = { observationMethod: 'seen', identificationSource: 'self', certainty: 'certain', count: 1, photoIds: [] };

// Render-only fixtures. No writes or reads of the owner's observations, places or media.
export const observationExample = {
  places: [examplePin],
  sightings: [
    { ...manual, id: 'example-ijsvogel', speciesId: 'sp075', date: '2026-12-05', time: '10:03', locationName: 'Voorbeeldplek · Oever' },
    { ...manual, id: 'example-putter', speciesId: 'sp037', date: '2026-12-04', time: '09:12', locationName: 'Voorbeeldplek · Park' },
    { ...manual, id: 'example-goudhaantje', speciesId: 'sp063', date: '2026-12-03', time: '11:20', locationName: 'Voorbeeldplek · Bos' },
    { ...manual, id: 'example-pimpelmees-pin', speciesId: 'sp030', date: '2026-12-02', time: '08:28',
      locationName: examplePin.name, placeId: examplePin.id, lat: examplePin.lat, lon: examplePin.lon },
    { ...manual, id: 'example-pimpelmees-sound', speciesId: 'sp030', date: '2026-12-01', time: '15:20',
      observationMethod: 'heard', identificationSource: 'birdnet', birdnetVerification: 'suggested', certainty: 'possible', count: null,
      birdIdHistory: { recording: { startedAt: '2026-12-01T14:20:00.000Z', duration: 12, analysis: 'complete',
        location: { status: 'gps', lat: 52.151, lon: 5.261, accuracyM: 18 } },
        moments: [{ start: 3, end: 6, score: .88 }] } },
  ],
};
