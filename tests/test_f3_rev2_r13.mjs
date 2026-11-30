/** F3-REV2-R13 (Koperwiek, Grote Lijster, Roodborst): register-, vergelijkings- en audiogrenzen.
 * Structureel bewijs; geen bronrechten-, ornithologische of toesteltest-claim. */
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { SPECIES } from '../src/data/species.js';
import { GUIDE_AUDIO } from '../src/features/species/guideMedia.js';
import { recognitionPanel } from '../src/features/species/detailSections.js';

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const f3 = read('../docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json');
const byId = new Map(SPECIES.map(s => [s.id, s]));
const R13 = ['sp048', 'sp049', 'sp050'];
const sr = f3.secondReview;

// 1. Batch direct na R12 (besluit B), drie soorten, besluit B vastgelegd in R13b, teller consistent.
const batch = sr.batches.find(b => b.round === 'F3-REV2-R13');
assert.deepEqual(batch.species, R13);
assert.equal(sr.batches.find(b => b.round === 'F3-REV2-R12').ownerDecision.status, 'DECIDED');
const records = R13.map(id => f3.records.find(r => r.id === id).F3.secondReview);
for (const r of records) {
  assert.equal(r.round, 'F3-REV2-R13');
  assert.equal(r.status, 'PARTIALLY TESTED');
  assert.equal(r.fullPass, false, 'geen FULL PASS zonder volledig bewijs');
  assert.equal(r.ownerDecision.status, 'DECIDED');
  assert.match(r.ownerDecision.decision, /^B\b/);
  assert.ok(r.ownerDecision.remainingOpen.length >= 3, 'geregistreerde punten blijven zichtbaar');
  assert.ok(existsSync(new URL('../' + r.dossier, import.meta.url)), 'dossier ontbreekt');
  assert.ok(r.materialGaps.length >= 3);
  assert.match(r.sources.anwb.status, /^NOT TESTED/);
  assert.match(r.sources.redList.status, /^VERIFIED/, 'Rode Lijst tegen Staatscourant 2017 gelezen');
  for (const ph of r.photos) {
    assert.ok(existsSync(new URL('..' + ph.path, import.meta.url)), ph.path);
    assert.match(ph.rightsREV2, /^PARTIALLY TESTED/, 'zonder hercontrole van het origineel geen VERIFIED');
  }
}
const reexamined = sr.batches.reduce((n, b) => n + b.species.length, 0);
assert.equal(sr.counts.reexamined, reexamined);
const reviewed = f3.records.map(r => r.F3.secondReview).filter(Boolean);
assert.equal(sr.counts.ownerGateOpen, reviewed.filter(r => r.ownerDecision?.status !== 'DECIDED').length);
assert.equal(sr.counts.ownerDecisions, reviewed.filter(r => r.ownerDecision?.status === 'DECIDED').length);
assert.equal(sr.counts.fullF3Pass, 0);

// 2. Rode Lijst in de app gelijk aan Staatscourant 2017: alleen Grote Lijster (Kwetsbaar).
assert.equal(byId.get('sp049').redList, 'Kwetsbaar');
assert.equal(byId.get('sp048').redList, null);
assert.equal(byId.get('sp050').redList, null);

// 2b. R13b: Grote Lijster-bronbewijs; lengte uit twee uitgevers, spanwijdte en gewicht blijven open.
const gl = records[1];
assert.match(gl.sources.naturalis.status, /^VERIFIED/);
assert.match(gl.sources.vogelbescherming.status, /^VERIFIED/);
assert.match(gl.text.biometrics.length, /^VERIFIED/);
assert.match(gl.text.biometrics.wingspan, /^OPEN/);
assert.match(gl.text.biometrics.weight, /^OPEN/);
assert.equal(byId.get('sp049').size.length, 'ca. 27–28 cm');
assert.ok(records[2].ownerDecision.remainingOpen.some(x => /LK-ID/.test(x)), 'LK-ID Roodborst ↔ Heggenmus blijft open');

// 3. Vergelijkingen: acht fotoparen, elk met twee foto's, zichtbaar vanuit beide soorten.
const photoPanels = (id, partner) => (recognitionPanel(byId.get(id)).match(/<section class="sd-similar"[\s\S]*?<\/section>/)?.[0] || '')
  .replace(/<div class="kb-similar"[\s\S]*$/, '')
  .split('<div class="sd-cmp-panel"').slice(1).filter(p => p.includes(`data-compare-species="${partner}"`));
const PAIRS = [['sp048', 'sp047', 1], ['sp048', 'sp046', 1], ['sp049', 'sp046', 2], ['sp050', 'sp053', 3], ['sp050', 'sp054', 1]];
let total = 0;
for (const [a, b, n] of PAIRS) {
  for (const [x, y] of [[a, b], [b, a]]) {
    const found = photoPanels(x, y);
    assert.equal(found.length, n, `${x}→${y}: ${found.length} panelen, verwacht ${n}`);
    for (const p of found) assert.equal((p.match(/<img /g) || []).length, 2, `${x}→${y}: paneel zonder fotopaar`);
  }
  total += n;
}
assert.equal(total, 8);

// 4. Geen vluchtrol zonder echte vrije vlucht; opvliegfoto's blijven onder Overige.
for (const r of records) for (const ph of r.photos) assert.doesNotMatch(ph.role, /^In vlucht/, ph.path + ': geen vrije-vluchtrol');

// 5. Audio: geen gidsopname en geen kandidaat zonder bronbewijs.
for (const [i, id] of R13.entries()) {
  assert.ok(!GUIDE_AUDIO[id], id + ': geen gidsopname verwacht');
  assert.match(records[i].audio.status, /^OPEN/);
  assert.equal(records[i].audio.candidates.length, 0);
}
console.log('F3-REV2-R13 structuur PASS: register en teller consistent, Rode Lijst gelijk aan Staatscourant 2017, 8 fotoparen in beide richtingen, geen onterechte vluchtrol of audio');
