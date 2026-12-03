/** F3-REV2-R26 (Stormmeeuw, Kokmeeuw, Scholekster): registerstructuur, F2-31-hashes, biometrie tegen het register, open eigenaarpoort. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';

const read = p => JSON.parse(readFileSync(new URL('../' + p, import.meta.url), 'utf8'));
const f3 = read('docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json');
const f2 = new Map(read('docs/fotokwaliteit/F2_31_BRON_EN_LIMIETEN.json').images.map(i => [i.image, i]));
const sha256 = p => createHash('sha256').update(readFileSync(new URL('..' + p, import.meta.url))).digest('hex');
const sr = f3.secondReview;
const R26 = ['sp096', 'sp097', 'sp098'];
const batch = sr.batches.find(b => b.round === 'F3-REV2-R26');
assert.deepEqual(batch.species, R26);
assert.equal(sr.counts.reexamined, sr.batches.reduce((n, b) => n + b.species.length, 0));
assert.ok(sr.counts.reexamined >= 78);
const reviewed = f3.records.map(r => r.F3.secondReview).filter(Boolean);
assert.equal(sr.counts.ownerDecisions, reviewed.filter(r => r.ownerDecision.status === 'DECIDED').length);
assert.equal(sr.counts.ownerGateOpen, reviewed.filter(r => r.ownerDecision.status !== 'DECIDED').length);
assert.equal(sr.counts.fullF3Pass, 0);
for (const id of R26) {
  const rec = f3.records.find(x => x.id === id);
  const r = rec.F3.secondReview;
  assert.equal(r.round, 'F3-REV2-R26'); assert.equal(r.fullPass, false); assert.equal(r.ownerDecision.status, 'OPEN');
  assert.ok(existsSync(new URL('../' + r.dossier, import.meta.url)));
  for (const k of ['vogelbescherming', 'sovon']) assert.match(r.sources[k].status, /^VERIFIED/);
  assert.match(r.sources.anwb.status, /^NOT TESTED/);
  assert.match(r.audio.status, /^NOT TESTED/); assert.equal(r.audio.files.length, 0);
  assert.deepEqual(r.photos.map(p => p.path), rec.currentAssets.imageSlots.map(s => s.path));
  for (const p of r.photos) {
    assert.equal(p.sha256, sha256(p.path)); assert.equal(p.sha256, f2.get(p.path).sha256, p.path + ': gelijk aan F2-31');
    assert.equal(p.author, f2.get(p.path).registeredAuthor);
    if (!f2.get(p.path).originalPageRead) assert.match(p.rightsREV2, /NIET gelezen/);
  }
  assert.ok(r.materialGaps.some(g => /doortrekker/.test(g)));
}
// Biometrie: bestaande registerwaarden niet als lacune aanmerken.
const k = read('tools/kennisbaseline/knowledge.json'); const K = k.species || k;
assert.ok(K.sp096.basis.biometrics[0].excluded.some(x => x.source === 'VB_STORM'));
assert.ok(!f3.records.find(x => x.id === 'sp096').F3.secondReview.materialGaps.some(g => /lengte/i.test(g)));
assert.ok(K.sp098.discrepancies.some(x => x.field === 'spanwijdte'));
assert.ok(f3.records.find(x => x.id === 'sp098').F3.secondReview.materialGaps.some(g => /bestaande discrepantie/.test(g)));
assert.ok(existsSync(new URL('./test_f3_rev2_r26_browser.py', import.meta.url)));
console.log('F3-REV2-R26 structuur PASS: ' + sr.counts.reexamined + '/140, 8 foto-hashes gelijk aan F2-31, biometrie tegen register, geen opnamen, besluit open');
