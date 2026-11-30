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

// 1. Batch direct na R14, drie soorten, besluit A met terugval B vastgelegd (R15-A), teller consistent.
const batch = sr.batches.find(b => b.round === 'F3-REV2-R15');
assert.deepEqual(batch.species, R15);
assert.equal(sr.batches.find(b => b.round === 'F3-REV2-R14').ownerDecision.status, 'DECIDED');
const records = R15.map(id => f3.records.find(r => r.id === id).F3.secondReview);
for (const r of records) {
  assert.equal(r.round, 'F3-REV2-R15');
  assert.equal(r.status, 'PARTIALLY TESTED');
  assert.equal(r.fullPass, false, 'geen FULL PASS zonder volledig bewijs');
  assert.equal(r.ownerDecision.status, 'DECIDED');
  assert.match(r.ownerDecision.decision, /^A met B als terugval/);
  assert.ok(r.r15a && r.ownerDecision.remainingOpen.length >= 3);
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
// R16b: Flight design.jpg gearchiveerd; beoordeling blijft in retiredMedia bewaard.
assert.ok(!records[1].photos.some(p => p.path.endsWith('sp056-flight.webp')), 'gearchiveerde foto niet meer als getoonde foto');
const tjfFlight = records[1].retiredMedia.find(p => p.path.endsWith('sp056-flight.webp'));
assert.match(tjfFlight.quality, /^NOT VERIFIED .*Commons-origineel/, 'kleurzweem zit in het origineel en is beoordeeld');
assert.match(tjfFlight.identity, /uploader noemt geen soort|noemt geen soort/);
assert.match(tjfFlight.identity, /^PARTIALLY TESTED/);

// 5. Audio: Winterkoning geen opname; Tjiftjaf en Fitis twee opnamen, eerlijk als niet gecontroleerd getoond.
assert.ok(!GUIDE_AUDIO.sp055);
assert.match(records[0].audio.status, /^OPEN/);
// R16b: Fitis-roep verborgen tot luistercontrole; zang blijft. Tjiftjaf ongewijzigd 2 opnamen.
assert.equal(GUIDE_AUDIO.sp057.length, 1);
assert.match(GUIDE_AUDIO.sp057[0].label, /Zang/);
assert.ok(records[2].audio.hiddenFiles.some(f => f.path.endsWith('sp057-call.mp3')));
for (const [i, id, n] of [[1, 'sp056', 2], [2, 'sp057', 1]]) {
  assert.equal(GUIDE_AUDIO[id].length, n);
  assert.equal(records[i].audio.files.length, n);
  for (const f of records[i].audio.files) assert.match(f.status, /^NOT TESTED/, 'automatische of bronlabelcontrole is nooit VERIFIED');
  assert.match(voicePanel(byId.get(id)), /nog niet onafhankelijk bevestigd/);
}
const roep = records[2].audio.hiddenFiles.find(f => f.path.endsWith('sp057-call.mp3'));
assert.match(roep.sourceLabelHistory.current, /Fitis/);
assert.match(roep.sourceLabelHistory.original, /ongedetermineerd/);
assert.match(roep.status, /^NOT TESTED/, 'luistercontrole blijft open');
assert.ok(records[2].materialGaps.some(g => /luistercontrole/.test(g) && /Roep verborgen/.test(g)));
// R15-A Winterkoning: kandidaat met maker, bron, licentie en luisterstatus; niet in de app.
const wk = records[0].audio.candidates[0];
assert.equal(wk.author, 'Alexis Lours');
assert.equal(wk.license, 'CC BY 4.0');
assert.match(wk.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:Eurasian_wren_2023_12_25_02\.webm$/);
assert.match(wk.listening, /^NOT TESTED/);
assert.match(wk.status, /niet in de app/);
assert.ok(!GUIDE_AUDIO.sp055, 'kandidaat niet in de gids zonder luistercontrole');
console.log('F3-REV2-R15 structuur PASS: register en teller consistent, status gelijk aan fragmenten, 5 fotoparen in beide richtingen, aandachtspunten (kleurzweem, roep op geslachtsnaam) vastgelegd, audiostatus eerlijk');
