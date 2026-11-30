/** F3-REV2-R15 (Winterkoning, Tjiftjaf, Fitis): register-, vergelijkings- en audiogrenzen.
 * Structureel bewijs; geen bronrechten-, ornithologische of toesteltest-claim. */
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { SPECIES } from '../src/data/species.js';
import { GUIDE_AUDIO } from '../src/features/species/guideMedia.js';
import { recognitionPanel, voicePanel } from '../src/features/species/detailSections.js';

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const f3 = read('../docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json');
const byId = new Map(SPECIES.map(s => [s.id, s]));
const R15 = ['sp055', 'sp056', 'sp057'];
const sr = f3.secondReview;

// 1. Batch direct na R14 (besluit B uitgevoerd in R14b), drie soorten, besluit open, teller consistent.
const batch = sr.batches.find(b => b.round === 'F3-REV2-R15');
assert.deepEqual(batch.species, R15);
assert.equal(sr.batches.find(b => b.round === 'F3-REV2-R14').ownerDecision.status, 'DECIDED');
const records = R15.map(id => f3.records.find(r => r.id === id).F3.secondReview);
for (const r of records) {
  assert.equal(r.round, 'F3-REV2-R15');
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

// 2. Statusdata in de app gelijk aan wat de fragmenten dragen; geen Rode Lijst-status.
for (const id of R15) assert.equal(byId.get(id).redList, null);
assert.equal(byId.get('sp055').status, 'Standvogel · jaarrond');
assert.equal(byId.get('sp056').status, 'Zomergast, ook wintergast · jaarrond');
assert.equal(byId.get('sp057').months, 'mrt-sep');

// 3. Vergelijkingen: vijf fotoparen, elk met twee foto's, zichtbaar vanuit beide soorten.
const similar = id => recognitionPanel(byId.get(id)).match(/<section class="sd-similar"[\s\S]*?<\/section>/)?.[0] || '';
const photoPanels = (id, partner) => similar(id).replace(/<div class="kb-similar"[\s\S]*$/, '')
  .split('<div class="sd-cmp-panel"').slice(1).filter(p => p.includes(`data-compare-species="${partner}"`));
const PAIRS = [['sp055', 'sp054', 1], ['sp055', 'sp066', 1], ['sp056', 'sp057', 1], ['sp056', 'sp058', 1], ['sp057', 'sp058', 1]];
let total = 0;
for (const [a, b, n] of PAIRS) {
  for (const [x, y] of [[a, b], [b, a]]) {
    const found = photoPanels(x, y);
    assert.equal(found.length, n, `${x}→${y}: ${found.length} panelen, verwacht ${n}`);
    for (const p of found) assert.equal((p.match(/<img /g) || []).length, 2, `${x}→${y}: paneel zonder fotopaar`);
  }
  total += n;
}
assert.equal(total, 5);

// 4. Geen vluchtrol zonder echte vrije vlucht; aandachtspunten vastgelegd.
for (const r of records) for (const ph of r.photos) assert.doesNotMatch(ph.role, /^In vlucht/, ph.path);
const tjfFlight = records[1].photos.find(p => p.path.endsWith('sp056-flight.webp'));
assert.match(tjfFlight.quality, /^PARTIALLY TESTED .*kleurzweem/);
assert.match(tjfFlight.identity, /^PARTIALLY TESTED/);

// 5. Audio: Winterkoning geen opname; Tjiftjaf en Fitis twee opnamen, eerlijk als niet gecontroleerd getoond.
assert.ok(!GUIDE_AUDIO.sp055);
assert.match(records[0].audio.status, /^OPEN/);
for (const [i, id] of [[1, 'sp056'], [2, 'sp057']]) {
  assert.equal(GUIDE_AUDIO[id].length, 2);
  assert.equal(records[i].audio.files.length, 2);
  for (const f of records[i].audio.files) assert.match(f.status, /^NOT TESTED/, 'automatische of bronlabelcontrole is nooit VERIFIED');
  assert.match(voicePanel(byId.get(id)), /nog niet onafhankelijk bevestigd/);
}
assert.ok(records[2].materialGaps.some(g => /OsloPhylloscopus/.test(g)), 'roep met alleen geslachtsnaam als open punt');
console.log('F3-REV2-R15 structuur PASS: register en teller consistent, status gelijk aan fragmenten, 5 fotoparen in beide richtingen, aandachtspunten (kleurzweem, roep op geslachtsnaam) vastgelegd, audiostatus eerlijk');
