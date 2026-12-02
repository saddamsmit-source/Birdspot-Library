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
  if (r.ownerDecision.status !== 'DECIDED') assert.equal(r.ownerDecision.decision, null);
  assert.deepEqual(r.photos.map(p => p.path), rec.currentAssets.imageSlots.map(s => s.path));
  for (const p of r.photos) { assert.equal(p.blobSha, blob(p.path)); assert.match(p.rightsREV2, /^PARTIALLY TESTED/); }
}
console.log('F3-REV2-R20 structuur PASS: 60/140, drie soorten met open foto-, audio-, luister- en ANWB-bewijs');
