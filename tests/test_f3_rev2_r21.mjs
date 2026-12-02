/** F3-REV2-R21 (Fuut, Meerkoet, Waterhoen): registerstructuur, hergebruik origcheck-r21/r22 en open eigenaarpoort. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';

const f3 = JSON.parse(readFileSync(new URL('../docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json', import.meta.url), 'utf8'));
const blob = path => { const b = readFileSync(new URL('..' + path, import.meta.url)); return createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex'); };
const sr = f3.secondReview;
const R21 = ['sp077', 'sp078', 'sp079'];
const batch = sr.batches.find(b => b.round === 'F3-REV2-R21');
assert.deepEqual(batch.species, R21);
assert.equal(sr.counts.reexamined, sr.batches.reduce((n, b) => n + b.species.length, 0));
assert.ok(sr.counts.reexamined >= 63);
assert.equal(sr.counts.fullF3Pass, 0);
const reviewed = f3.records.map(r => r.F3.secondReview).filter(Boolean);
assert.equal(sr.counts.ownerGateOpen, reviewed.filter(r => r.ownerDecision.status !== 'DECIDED').length);
for (const id of R21) {
  const rec = f3.records.find(x => x.id === id);
  const r = rec.F3.secondReview;
  assert.equal(r.round, 'F3-REV2-R21'); assert.equal(r.fullPass, false);
  assert.ok(existsSync(new URL('../' + r.dossier, import.meta.url)));
  for (const k of ['vogelbescherming', 'sovon']) assert.match(r.sources[k].status, /^VERIFIED/);
  assert.match(r.sources.anwb.status, /^NOT TESTED/);
  assert.match(r.audio.status, /^PARTIALLY TESTED/);
  assert.ok(r.audio.files.length >= 1 && r.audio.files.every(a => /^NOT TESTED/.test(a.listening) && a.author && a.license));
  assert.ok(r.materialGaps.some(g => /doortrekker/.test(g)), id + ': statusgat doortrekker vastgelegd');
  assert.deepEqual(r.photos.map(p => p.path), rec.currentAssets.imageSlots.map(s => s.path));
  for (const p of r.photos) {
    assert.equal(p.blobSha, blob(p.path));
    assert.ok(rec.F3.photoBlobSHAs.includes(p.blobSha), p.path + ': blob gelijk aan eerste ronde');
    assert.match(p.rightsEvidence, /origcheck-r2[12]/);
    assert.match(p.rightsREV2, /^PARTIALLY TESTED/);
  }
  assert.equal(r.ownerDecision.status, 'OPEN');
}
assert.match(f3.records.find(x => x.id === 'sp079').F3.secondReview.photos[2].quality, /watermerk/);
console.log('F3-REV2-R21 structuur PASS: 63/140, 9 foto-blobs gelijk, besluit open, geluid/luisteren en ANWB open');
