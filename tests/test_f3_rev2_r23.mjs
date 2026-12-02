/** F3-REV2-R23 (Purperreiger, Kwak, Grauwe Gans): registerstructuur, archief- versus eigen bewijs, open eigenaarpoort. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';

const f3 = JSON.parse(readFileSync(new URL('../docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json', import.meta.url), 'utf8'));
const bytes = p => readFileSync(new URL('..' + p, import.meta.url));
const blob = p => { const b = bytes(p); return createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex'); };
const sr = f3.secondReview;
const R23 = ['sp084', 'sp085', 'sp086'];
const batch = sr.batches.find(b => b.round === 'F3-REV2-R23');
assert.deepEqual(batch.species, R23);
assert.equal(sr.counts.reexamined, sr.batches.reduce((n, b) => n + b.species.length, 0));
assert.ok(sr.counts.reexamined >= 69);
const reviewed = f3.records.map(r => r.F3.secondReview).filter(Boolean);
assert.equal(sr.counts.ownerDecisions, reviewed.filter(r => r.ownerDecision.status === 'DECIDED').length);
assert.equal(sr.counts.ownerGateOpen, reviewed.filter(r => r.ownerDecision.status !== 'DECIDED').length);
assert.equal(sr.counts.fullF3Pass, 0);
for (const id of R23) {
  const rec = f3.records.find(x => x.id === id);
  const r = rec.F3.secondReview;
  assert.equal(r.round, 'F3-REV2-R23'); assert.equal(r.fullPass, false); assert.equal(r.ownerDecision.status, 'OPEN');
  assert.ok(existsSync(new URL('../' + r.dossier, import.meta.url)));
  for (const k of ['vogelbescherming', 'sovon']) assert.match(r.sources[k].status, /^VERIFIED/);
  assert.match(r.sources.anwb.status, /^NOT TESTED/);
  assert.deepEqual(r.photos.map(p => p.path), rec.currentAssets.imageSlots.map(s => s.path));
  for (const p of r.photos) {
    assert.equal(p.blobSha, blob(p.path));
    assert.ok(rec.F3.photoBlobSHAs.includes(p.blobSha), p.path + ': blob gelijk aan eerste ronde');
    assert.match(p.rightsEvidence, /origcheck-r2[234]/, 'archiefbewijs benoemd');
  }
  assert.equal(r.audio.files.length, 2);
  for (const a of r.audio.files) {
    assert.equal(createHash('sha256').update(bytes(a.path)).digest('hex'), a.sha256);
    assert.match(a.technical, /^VERIFIED/); assert.match(a.listening, /^NOT TESTED/);
  }
  assert.ok(r.materialGaps.length >= 3);
}
assert.ok(existsSync(new URL('./test_f3_rev2_r23_browser.py', import.meta.url)));
console.log('F3-REV2-R23 structuur PASS: 69/140, 9 foto-blobs gelijk, 6 opnamen technisch vastgelegd, luisteren en ANWB open, besluit open');
