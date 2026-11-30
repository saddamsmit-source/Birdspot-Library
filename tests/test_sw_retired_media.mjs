/** Aviandra 1.27.82: de service worker ruimt precies de in R16b gearchiveerde gidsmedia op en precachet
 * gidsmedia onder scope-sleutels (subpad). Statisch bewijs; het browserbewijs staat in
 * tests/test_offline_retired_media.py. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const media = JSON.parse(readFileSync(new URL('../assets/species/field-guide-media.json', import.meta.url), 'utf8'));
const listed = [...sw.match(/const RETIRED_MEDIA_PATHS = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => '/' + m[1]);
assert.deepEqual(listed, ['/assets/species/plumage/sp056-flight.webp', '/assets/species/audio/sp057-call.mp3'], 'alleen de twee R16b-items');
assert.ok(media.retired.sp056.some(x => x.image === listed[0]) && media.retired.sp057.some(x => x.audio === listed[1]), 'beide staan in retired');
const live = JSON.stringify({ plumage: media.plumage, poses: media.poses, audio: media.audio, heroes: media.heroes });
for (const path of listed) assert.ok(!live.includes(path), path + ' mag niet meer in de gids staan');
assert.ok(live.includes('/assets/species/audio/sp057-song.mp3'), 'Fitis-zang blijft');
// Opschoning in activate, vóór clients.claim; alleen MEDIA_CACHE, alleen delete per sleutel (geen caches.delete van de mediacache).
const activate = sw.slice(sw.indexOf("self.addEventListener('activate'"), sw.indexOf('async function reportVersion'));
assert.ok(activate.indexOf('await purgeRetiredGuideMedia();') > 0 && activate.indexOf('await purgeRetiredGuideMedia();') < activate.indexOf('clients.claim()'));
const purge = sw.slice(sw.indexOf('async function purgeRetiredGuideMedia'), sw.indexOf("// ── Activate"));
assert.match(purge, /caches\.open\(MEDIA_CACHE\)/);
assert.match(purge, /media\.delete\(key/);
assert.doesNotMatch(purge, /caches\.delete|indexedDB|localStorage/);
assert.doesNotMatch(activate, /caches\.delete\(MEDIA_CACHE\)/);
// Subpad: gidsfoto's en gidsmedia onder de scope-sleutel.
assert.match(sw, /const scopedAsset = path =>/);
assert.match(sw, /const url = scopedAsset\(photo\.image\);/);
assert.match(sw, /urls\.filter\(Boolean\)\.map\(scopedAsset\)/);
assert.match(sw, /APP_VERSION = '1\.27\.(\d+)'/);
assert.ok(Number(sw.match(/APP_VERSION = '1\.27\.(\d+)'/)[1]) >= 82);
console.log('SW-RETIRED-MEDIA PASS: precies 2 R16b-items gericht uit birdspot-media in activate; geen andere opslag geraakt; gidsmedia onder scope-sleutel');
