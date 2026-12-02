/** F3-REV2-R25 (Kuifeend, Zilvermeeuw, Kleine Mantelmeeuw): registerstructuur, F2-30-hashes, audio, open eigenaarpoort. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';

const read = p => JSON.parse(readFileSync(new URL('../' + p, import.meta.url), 'utf8'));
const f3 = read('docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json');
const f2 = new Map(read('docs/fotokwaliteit/F2_30_BRON_EN_LIMIETEN.json').images.map(i => [i.image, i]));
const sha256 = p => createHash('sha256').update(readFileSync(new URL('..' + p, import.meta.url))).digest('hex');
const sr = f3.secondReview;
const R25 = ['sp092', 'sp094', 'sp095'];
const batch = sr.batches.find(b => b.round === 'F3-REV2-R25');
assert.deepEqual(batch.species, R25);
assert.equal(sr.counts.reexamined, sr.batches.reduce((n, b) => n + b.species.length, 0));
assert.ok(sr.counts.reexamined >= 75);
const reviewed = f3.records.map(r => r.F3.secondReview).filter(Boolean);
assert.equal(sr.counts.ownerDecisions, reviewed.filter(r => r.ownerDecision.status === 'DECIDED').length);
assert.equal(sr.counts.ownerGateOpen, reviewed.filter(r => r.ownerDecision.status !== 'DECIDED').length);
assert.equal(sr.counts.fullF3Pass, 0);
for (const id of R25) {
  const rec = f3.records.find(x => x.id === id);
  const r = rec.F3.secondReview;
  assert.equal(r.round, 'F3-REV2-R25'); assert.equal(r.fullPass, false); assert.equal(r.ownerDecision.status, 'OPEN');
  assert.ok(existsSync(new URL('../' + r.dossier, import.meta.url)));
  for (const k of ['vogelbescherming', 'sovon']) assert.match(r.sources[k].status, /^VERIFIED/);
  assert.match(r.sources.anwb.status, /^NOT TESTED/);
  assert.deepEqual(r.photos.map(p => p.path), rec.currentAssets.imageSlots.map(s => s.path));
  for (const p of r.photos) {
    assert.equal(p.sha256, sha256(p.path)); assert.equal(p.sha256, f2.get(p.path).sha256, p.path + ': gelijk aan F2-30');
    assert.match(p.blobSha, /^[0-9a-f]{40}$/);
    assert.equal(p.author, f2.get(p.path).registeredAuthor);
  }
  assert.ok(r.materialGaps.some(g => /doortrekker/.test(g)));
}
const duck = f3.records.find(x => x.id === 'sp092').F3.secondReview;
assert.equal(duck.audio.files.length, 1);
assert.equal(duck.audio.files[0].sha256, sha256(duck.audio.files[0].path));
assert.match(duck.audio.files[0].technical, /^VERIFIED/); assert.match(duck.audio.files[0].listening, /^NOT TESTED/);
for (const id of ['sp094', 'sp095']) assert.match(f3.records.find(x => x.id === id).F3.secondReview.audio.status, /^NOT TESTED/);
assert.match(duck.photos.find(p => p.path.endsWith('sp092-flight.webp')).quality, /watermerk/);
assert.ok(existsSync(new URL('./test_f3_rev2_r25_browser.py', import.meta.url)));
console.log('F3-REV2-R25 structuur PASS: 75/140, 10 foto-hashes gelijk aan F2-30, Kuifeend-opname technisch, meeuwen zonder opname, besluit open');
