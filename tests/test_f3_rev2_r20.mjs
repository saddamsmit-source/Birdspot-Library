/** F3-REV2-R20 (Veldleeuwerik, Graspieper, IJsvogel): registerstructuur en open eigenaarpoort. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';

const f3 = JSON.parse(readFileSync(new URL('../docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json', import.meta.url), 'utf8'));
const blob = path => { const b = readFileSync(new URL('..' + path, import.meta.url)); return createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex'); };
const sr = f3.secondReview;
const R20 = ['sp070', 'sp072', 'sp075'];
const batch = sr.batches.find(b => b.round === 'F3-REV2-R20');
assert.deepEqual(batch.species, R20);
assert.equal(sr.counts.reexamined, sr.batches.reduce((n, b) => n + b.species.length, 0));
assert.ok(sr.counts.reexamined >= 60);
assert.equal(sr.counts.fullF3Pass, 0);
for (const id of R20) {
  const rec = f3.records.find(x => x.id === id);
  const r = rec.F3.secondReview;
  assert.equal(r.round, 'F3-REV2-R20'); assert.equal(r.fullPass, false);
  assert.ok(existsSync(new URL('../' + r.dossier, import.meta.url)));
  assert.match(r.sources.vogelbescherming.status, /^VERIFIED/);
  assert.match(r.sources.anwb.status, /^NOT TESTED/);
  assert.match(r.audio.status, /^NOT TESTED/, 'geen lokale opname: audio- en luisterbewijs open');
  assert.ok(r.materialGaps.length >= 3);
  assert.deepEqual(r.photos.map(p => p.path), rec.currentAssets.imageSlots.map(s => s.path));
  for (const p of r.photos) { assert.equal(p.blobSha, blob(p.path)); assert.match(p.rightsREV2, /^PARTIALLY TESTED/); }
}
const { SPECIES, matchesSpeciesStatus } = await import('../src/data/species.js');
const by = new Map(SPECIES.map(s => [s.id, s]));
for (const id of ['sp070', 'sp072']) {
  const s = by.get(id);
  assert.equal(s.statusLabel, 'Standvogel, ook doortrekker en wintergast');
  assert.ok(matchesSpeciesStatus(s, 'trekvogel') && matchesSpeciesStatus(s, 'wintergast') && matchesSpeciesStatus(s, 'standvogel'));
}
assert.match(by.get('sp070').distribution, /95% afgenomen/);
assert.equal(by.get('sp075').frequency, 'schaars');
const media = JSON.parse(readFileSync(new URL('../assets/species/field-guide-media.json', import.meta.url), 'utf8'));
const credits = JSON.parse(readFileSync(new URL('../assets/species/credits.json', import.meta.url), 'utf8'));
assert.equal(credits.sp075.image, media.heroes.sp075, 'IJsvogel: hoofdfoto is ook lijstfoto');
const trepte = media.poses.sp075.find(p => p.image === '/assets/showcase/sp075.webp');
assert.equal(trepte.sex, undefined); assert.match(trepte.label, /^Volwassen/);
const { GUIDE_COMPARISONS } = await import('../src/features/species/guideComparisons.js');
for (const [a, b] of [['sp070', 'sp267'], ['sp070', 'sp291'], ['sp072', 'sp074'], ['sp072', 'sp294']])
  assert.ok(GUIDE_COMPARISONS.some(c => c.reciprocalText && c.birds.some(x => x.id === a) && c.birds.some(x => x.id === b)), a + ' ↔ ' + b);
for (const id of R20) {
  const r = f3.records.find(x => x.id === id).F3.secondReview;
  assert.equal(r.ownerDecision.decision, 'B');
  assert.ok(r.ownerDecision.remainingOpen.some(x => /luistercontrole/.test(x)), id + ': geluid en luisteren open');
}
console.log('F3-REV2-R20 PASS: besluit B uitgevoerd (status, trend, frequentie, lijstfoto, vier vergelijkingen); geluid, luisteren en ANWB open');
