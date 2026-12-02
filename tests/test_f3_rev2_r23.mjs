/** F3-REV2-R23: uitgevoerd besluit B, herleidbare foto-uitsnede en behouden luistergrenzen. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { SPECIES, matchesSpeciesStatus } from '../src/data/species.js';
import { GUIDE_COMPARISONS } from '../src/features/species/guideComparisons.js';

const f3 = JSON.parse(readFileSync(new URL('../docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json', import.meta.url), 'utf8'));
const bytes = p => readFileSync(new URL('..' + p, import.meta.url));
const blob = p => { const b = bytes(p); return createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex'); };
const sr = f3.secondReview;
const R23 = ['sp084', 'sp085', 'sp086'];
const batch = sr.batches.find(b => b.round === 'F3-REV2-R23');
assert.deepEqual(batch.species, R23);
assert.equal(batch.ownerDecision.decision, 'B');
assert.equal(sr.counts.reexamined, sr.batches.reduce((n, b) => n + b.species.length, 0));
assert.ok(sr.counts.reexamined >= 69);
const reviewed = f3.records.map(r => r.F3.secondReview).filter(Boolean);
assert.equal(sr.counts.ownerDecisions, reviewed.filter(r => r.ownerDecision.status === 'DECIDED').length);
assert.equal(sr.counts.ownerGateOpen, reviewed.filter(r => r.ownerDecision.status !== 'DECIDED').length);
assert.equal(sr.counts.fullF3Pass, 0);
for (const id of R23) {
  const rec = f3.records.find(x => x.id === id);
  const r = rec.F3.secondReview;
  assert.equal(r.round, 'F3-REV2-R23');
  assert.equal(r.fullPass, false);
  assert.equal(r.ownerDecision.status, 'DECIDED');
  assert.equal(r.ownerDecision.decision, 'B');
  assert.ok(existsSync(new URL('../' + r.dossier, import.meta.url)));
  for (const k of ['vogelbescherming', 'sovon']) assert.match(r.sources[k].status, /^VERIFIED/);
  assert.match(r.sources.anwb.status, /^NOT TESTED/);
  assert.deepEqual(r.photos.map(p => p.path), rec.currentAssets.imageSlots.map(s => s.path));
  for (const p of r.photos) {
    assert.equal(p.blobSha, blob(p.path));
    const sourceBlob = p.derivedFrom ? blob(p.derivedFrom.path) : p.blobSha;
    if (p.derivedFrom) {
      assert.equal(id, 'sp084');
      assert.equal(sourceBlob, p.derivedFrom.blobSha);
      assert.deepEqual(p.derivedFrom.crop, { left: 305, top: 150, width: 1000, height: 820 });
    }
    assert.ok(rec.F3.photoBlobSHAs.includes(sourceBlob), p.path + ': bronblob gelijk aan eerste ronde');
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
const [heron, nightHeron, goose] = R23.map(id => SPECIES.find(s => s.id === id));
assert.equal(heron.months, 'mrt-sep');
const credits = JSON.parse(bytes('/assets/species/credits.json'));
assert.equal(credits.sp084.image, '/assets/showcase/sp084-portrait-crop.webp');
assert.equal(credits.sp084.author, 'Bernard Gagnon');
assert.equal(credits.sp084.license, 'CC BY-SA 4.0');
assert.match(credits.sp084.modifications, /uitgesneden/);
assert.equal(nightHeron.statusLabel, 'Zomergast, enkele tientallen overwinteren');
assert.match(nightHeron.plumage.juv, /gelige snavel/);
assert.ok(matchesSpeciesStatus(nightHeron, 'wintergast'));
assert.equal(goose.statusLabel, 'Standvogel, ook doortrekker en wintergast');
assert.ok(matchesSpeciesStatus(goose, 'trekvogel'));
for (const [first, second] of [['sp085', 'sp243'], ['sp086', 'sp123']]) {
  const entries = GUIDE_COMPARISONS.filter(pair => pair.birds.some(bird => bird.id === first) && pair.birds.some(bird => bird.id === second));
  assert.equal(entries.length, 1);
  assert.ok(entries[0].reciprocalText && entries[0].birds.every(bird => bird.textOnly));
}
console.log('F3-REV2-R23 PASS: besluit B, bronherleidbare foto-uitsnede, seizoensdata en twee wederzijdse vergelijkingen.');
