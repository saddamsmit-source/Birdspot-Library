/** F3-REV2-R17 (Grasmus, Braamsluiper, Goudhaantje): register-, vergelijkings- en audiogrenzen.
 * Structureel bewijs; geen bronrechten-, ornithologische of toesteltest-claim. */
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SPECIES } from '../src/data/species.js';
import { GUIDE_AUDIO } from '../src/features/species/guideMedia.js';
import { recognitionPanel } from '../src/features/species/detailSections.js';

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const f3 = read('../docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json');
const byId = new Map(SPECIES.map(s => [s.id, s]));
const R17 = ['sp061', 'sp062', 'sp063'];
const sr = f3.secondReview;
const blob = path => { const b = readFileSync(new URL('..' + path, import.meta.url)); return createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex'); };

// 1. Batch direct na R16b, drie soorten, besluit open, teller consistent.
const batch = sr.batches.find(b => b.round === 'F3-REV2-R17');
assert.deepEqual(batch.species, R17);
assert.equal(sr.batches.find(b => b.round === 'F3-REV2-R16').ownerDecision.status, 'DECIDED');
const records = R17.map(id => f3.records.find(r => r.id === id).F3.secondReview);
for (const [i, r] of records.entries()) {
  const ca = f3.records.find(x => x.id === R17[i]).currentAssets;
  assert.equal(r.round, 'F3-REV2-R17');
  assert.equal(r.status, 'PARTIALLY TESTED');
  assert.equal(r.fullPass, false, 'geen FULL PASS zonder volledig bewijs');
  assert.equal(r.ownerDecision.status, 'OPEN');
  assert.equal(r.ownerDecision.decision, null);
  assert.ok(existsSync(new URL('../' + r.dossier, import.meta.url)), 'dossier ontbreekt');
  assert.ok(r.materialGaps.length >= 3 && r.materialGaps.some(g => /bewijs nodig|Eigenaarbesluit/.test(g)));
  assert.match(r.sources.anwb.status, /^NOT TESTED/);
  assert.match(r.sources.redList.status, /^VERIFIED/);
  assert.deepEqual(r.photos.map(p => p.path), ca.imageSlots.map(s => s.path), 'foto\'s in slotvolgorde');
  for (const ph of r.photos) {
    assert.equal(ph.blobSha, blob(ph.path), ph.path + ' gewijzigd sinds R17-beoordeling');
    assert.match(ph.rightsREV2, /^PARTIALLY TESTED/, 'zonder hercontrole van het origineel geen VERIFIED');
    assert.doesNotMatch(ph.rightsREV2, /16-11-2026/, 'origcheck R17/R18 is van 17-11-2026');
  }
}
const reexamined = sr.batches.reduce((n, b) => n + b.species.length, 0);
assert.equal(sr.counts.reexamined, reexamined);
assert.ok(reexamined >= 51, 'R17 brengt de tweede ronde op ten minste 51');
const reviewed = f3.records.map(r => r.F3.secondReview).filter(Boolean);
assert.equal(sr.counts.ownerGateOpen, reviewed.filter(r => r.ownerDecision?.status !== 'DECIDED').length);
assert.equal(sr.counts.ownerDecisions, reviewed.filter(r => r.ownerDecision?.status === 'DECIDED').length);
assert.ok(R17.every(id => f3.records.find(r => r.id === id).F3.secondReview.ownerDecision.status === 'OPEN'), 'R17-besluit open');
assert.equal(sr.counts.fullF3Pass, 0);

// 2. Statusdata ongewijzigd en consistent met de vogellijst.
for (const id of R17) assert.equal(byId.get(id).redList, null);
assert.equal(byId.get('sp061').months, 'apr-sep');
assert.equal(byId.get('sp062').months, 'apr-sep');
assert.equal(byId.get('sp063').months, 'jan-dec');
assert.equal(byId.get('sp063').status, 'Standvogel, ook wintergast · jaarrond');

// 3. Vergelijkingen: vier fotoparen in beide richtingen; LK-039 zonder fotopaneel.
const similar = id => recognitionPanel(byId.get(id)).match(/<section class="sd-similar"[\s\S]*?<\/section>/)?.[0] || '';
const photoPanels = (id, partner) => similar(id).replace(/<div class="kb-similar"[\s\S]*$/, '')
  .split('<div class="sd-cmp-panel"').slice(1).filter(p => p.includes(`data-compare-species="${partner}"`));
for (const [a, b] of [['sp061', 'sp060'], ['sp061', 'sp062'], ['sp062', 'sp060'], ['sp063', 'sp064']]) {
  for (const [x, y] of [[a, b], [b, a]]) {
    const found = photoPanels(x, y);
    assert.equal(found.length, 1, `${x}→${y}: ${found.length} panelen, verwacht 1`);
    assert.equal((found[0].match(/<img /g) || []).length, 2, `${x}→${y}: paneel zonder fotopaar`);
  }
}
const lk39 = records[2].lookalikes.find(l => /LK-039/.test(l.pair));
assert.match(lk39.bothDirections, /^N\/A/);
assert.match(lk39.photoEquivalence, /^NOT TESTED/);

// 4. Vluchtfoto Goudhaantje: rol klopt, ondersoort open als eigenaarbesluit; 5. audio niet automatisch geverifieerd.
const flight = records[2].photos.find(p => p.path.endsWith('sp063-flight.webp'));
assert.match(flight.roleCheck, /^PARTIALLY TESTED .*Oost-Aziatische ondersoort/);
assert.match(flight.identity, /japonensis/);
assert.ok(records[2].materialGaps.some(g => /japonensis/.test(g) && /Eigenaarbesluit/.test(g)));
assert.match(recognitionPanel(byId.get('sp063')), /japonensis/, 'bijschrift noemt de ondersoort');
for (const id of ['sp061', 'sp062']) assert.ok(!GUIDE_AUDIO[id], id + ': geen gidsopname verwacht');
assert.match(records[0].audio.status, /^OPEN/);
assert.match(records[1].audio.status, /^OPEN/);
assert.deepEqual(GUIDE_AUDIO.sp063.map(a => a.audio), ['/assets/species/audio/sp063-call.mp3']);
assert.equal(records[2].audio.files.length, 1);
assert.equal(records[2].audio.files[0].blobSha, blob('/assets/species/audio/sp063-call.mp3'));
assert.match(records[2].audio.files[0].status, /^NOT TESTED/);
for (const r of records) assert.equal(r.audio.candidates.length, 0);
console.log('F3-REV2-R17 structuur PASS: register en teller consistent (R17 open), status ongewijzigd, 4 fotoparen in beide richtingen, LK-039 zonder paneel, vluchtfoto-ondersoort als besluit, audio niet automatisch geverifieerd');
