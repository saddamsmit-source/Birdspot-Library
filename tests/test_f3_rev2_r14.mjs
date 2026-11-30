/** F3-REV2-R14 (Zwarte Roodstaart, Roodborsttapuit, Heggenmus): register-, vergelijkings- en audiogrenzen.
 * Structureel bewijs; geen bronrechten-, ornithologische of toesteltest-claim. */
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { SPECIES } from '../src/data/species.js';
import { GUIDE_AUDIO } from '../src/features/species/guideMedia.js';
import { recognitionPanel } from '../src/features/species/detailSections.js';

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const f3 = read('../docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json');
const byId = new Map(SPECIES.map(s => [s.id, s]));
const R14 = ['sp051', 'sp053', 'sp054'];
const sr = f3.secondReview;

// 1. Batch direct na R13 (besluit B vastgelegd in R13b), drie soorten, besluit open, teller consistent.
const batch = sr.batches.find(b => b.round === 'F3-REV2-R14');
assert.deepEqual(batch.species, R14);
assert.equal(sr.batches.find(b => b.round === 'F3-REV2-R13').ownerDecision.status, 'DECIDED');
const records = R14.map(id => f3.records.find(r => r.id === id).F3.secondReview);
for (const r of records) {
  assert.equal(r.round, 'F3-REV2-R14');
  assert.equal(r.status, 'PARTIALLY TESTED');
  assert.equal(r.fullPass, false, 'geen FULL PASS zonder volledig bewijs');
  assert.equal(r.ownerDecision.status, 'OPEN');
  assert.equal(r.ownerDecision.decision, null);
  assert.ok(existsSync(new URL('../' + r.dossier, import.meta.url)), 'dossier ontbreekt');
  assert.ok(r.materialGaps.length >= 3);
  assert.match(r.sources.anwb.status, /^NOT TESTED/);
  assert.match(r.sources.redList.status, /^VERIFIED/);
  for (const ph of r.photos) {
    assert.ok(existsSync(new URL('..' + ph.path, import.meta.url)), ph.path);
    assert.match(ph.rightsREV2, /^PARTIALLY TESTED/, 'zonder hercontrole van het origineel geen VERIFIED');
    assert.match(ph.sourceSha1, /^[0-9a-f]{40}$/);
  }
}
const reexamined = sr.batches.reduce((n, b) => n + b.species.length, 0);
assert.equal(sr.counts.reexamined, reexamined);
const reviewed = f3.records.map(r => r.F3.secondReview).filter(Boolean);
assert.equal(sr.counts.ownerGateOpen, reviewed.filter(r => r.ownerDecision?.status !== 'DECIDED').length);
assert.equal(sr.counts.ownerDecisions, reviewed.filter(r => r.ownerDecision?.status === 'DECIDED').length);
assert.equal(sr.counts.fullF3Pass, 0);

// 2. Rode Lijst en de drie voorgestelde datacorrecties: app nog ongewijzigd tot eigenaarakkoord.
for (const id of R14) assert.equal(byId.get(id).redList, null);
const zr = byId.get('sp051'), rbt = byId.get('sp053');
assert.equal(zr.months, 'mrt-nov', 'seizoensdata pas wijzigen na eigenaarakkoord');
assert.equal(zr.statusExtra, 'wintergast');
assert.match(records[0].text.statusAndHabitat, /^NOT VERIFIED/, 'tegenstrijdige seizoensdata als NOT VERIFIED geregistreerd');
assert.equal(rbt.category, 'standvogel', 'status pas wijzigen na eigenaarakkoord');
assert.match(records[1].text.statusAndHabitat, /^NOT VERIFIED/);
const juv = records[0].photos.find(p => p.path.endsWith('sp051-juv.webp'));
assert.match(juv.roleCheck, /^NOT VERIFIED/, 'twijfel over rol juveniel vastgelegd');
const similar = id => recognitionPanel(byId.get(id)).match(/<section class="sd-similar"[\s\S]*?<\/section>/)?.[0] || '';
assert.ok(!similar('sp051').includes('sp051-juv.webp'), 'twijfelachtige juveniel niet in een vergelijkingspaneel');

// 3. Vergelijkingen: negen fotoparen, elk met twee foto's, zichtbaar vanuit beide soorten; Paapje alleen tekst.
const photoPanels = (id, partner) => similar(id).replace(/<div class="kb-similar"[\s\S]*$/, '')
  .split('<div class="sd-cmp-panel"').slice(1).filter(p => p.includes(`data-compare-species="${partner}"`));
const PAIRS = [['sp051', 'sp178', 2], ['sp053', 'sp050', 3], ['sp054', 'sp050', 1], ['sp054', 'sp043', 1], ['sp054', 'sp044', 1], ['sp054', 'sp055', 1]];
let total = 0;
for (const [a, b, n] of PAIRS) {
  for (const [x, y] of [[a, b], [b, a]]) {
    const found = photoPanels(x, y);
    assert.equal(found.length, n, `${x}→${y}: ${found.length} panelen, verwacht ${n}`);
    for (const p of found) assert.equal((p.match(/<img /g) || []).length, 2, `${x}→${y}: paneel zonder fotopaar`);
  }
  total += n;
}
assert.equal(total, 9);
assert.equal(photoPanels('sp053', 'sp286').length, 0, 'Paapje alleen als tekst, geen half fotopaar');
assert.match(similar('sp053'), /data-compare-species="sp286"/, 'Paapje-tekstverwijzing blijft zichtbaar');

// 4. Geen vluchtrol zonder echte vrije vlucht; 5. geen audio zonder bronbewijs.
for (const r of records) for (const ph of r.photos) assert.doesNotMatch(ph.role, /^In vlucht/, ph.path);
for (const [i, id] of R14.entries()) {
  assert.ok(!GUIDE_AUDIO[id], id + ': geen gidsopname verwacht');
  assert.match(records[i].audio.status, /^OPEN/);
  assert.equal(records[i].audio.candidates.length, 0);
}
console.log('F3-REV2-R14 structuur PASS: register en teller consistent, drie datavoorstellen geregistreerd en app ongewijzigd, 9 fotoparen in beide richtingen, Paapje alleen tekst, geen onterechte vluchtrol of audio');
