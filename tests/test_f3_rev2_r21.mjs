/** F3-REV2-R21: besluit B, statussen, tekstvergelijking en behouden foto- en audiobewijs. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { SPECIES, matchesSpeciesStatus } from '../src/data/species.js';
import { GUIDE_COMPARISONS } from '../src/features/species/guideComparisons.js';

const f3 = JSON.parse(readFileSync(new URL('../docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json', import.meta.url), 'utf8'));
const blob = path => { const b = readFileSync(new URL('..' + path, import.meta.url)); return createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex'); };
const sr = f3.secondReview;
const R21 = ['sp077', 'sp078', 'sp079'];
const batch = sr.batches.find(b => b.round === 'F3-REV2-R21');
assert.deepEqual(batch.species, R21);
assert.equal(batch.ownerDecision.decision, 'B');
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
  assert.equal(r.ownerDecision.status, 'DECIDED');
  assert.equal(r.ownerDecision.decision, 'B');
  assert.ok(r.ownerDecision.remainingOpen.some(item => /luistercontrole/i.test(item)));
  const species = SPECIES.find(s => s.id === id);
  assert.equal(species.statusLabel, 'Standvogel, ook doortrekker en wintergast');
  for (const status of ['standvogel', 'trekvogel', 'wintergast']) {
    assert.ok(matchesSpeciesStatus(species, status), id + ': ' + status);
  }
}
assert.match(f3.records.find(x => x.id === 'sp079').F3.secondReview.photos[2].quality, /watermerk/);
const pair = GUIDE_COMPARISONS.filter(c => c.birds.some(b => b.id === 'sp079') && c.birds.some(b => b.id === 'sp201'));
assert.equal(pair.length, 1);
assert.ok(pair[0].reciprocalText && pair[0].birds.every(b => b.textOnly));
console.log('F3-REV2-R21 PASS: besluit B, drie soortstatussen, wederzijdse tekstvergelijking en 9 ongewijzigde foto’s');
