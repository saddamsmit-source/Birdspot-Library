/** F3-REV2-R12 (Merel, Zanglijster, Kramsvogel): register-, vergelijkings- en audiogrenzen.
 * Structureel bewijs; geen bronrechten-, ornithologische of toesteltest-claim. */
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { SPECIES } from '../src/data/species.js';
import { GUIDE_AUDIO } from '../src/features/species/guideMedia.js';
import { GUIDE_COMPARISONS } from '../src/features/species/guideComparisons.js';
import { recognitionPanel } from '../src/features/species/detailSections.js';
import { KNOWLEDGE } from '../src/data/speciesKnowledge.js';

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const f3 = read('../docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json');
const byId = new Map(SPECIES.map(s => [s.id, s]));
const R12 = ['sp045', 'sp046', 'sp047'];
const sr = f3.secondReview;

// 1. Batch direct na R11 (besluit B), drie soorten, besluit B vastgelegd in R12b, teller consistent.
const batch = sr.batches.find(b => b.round === 'F3-REV2-R12');
assert.deepEqual(batch.species, R12);
assert.equal(sr.batches.find(b => b.round === 'F3-REV2-R11').ownerDecision.status, 'DECIDED');
const records = R12.map(id => f3.records.find(r => r.id === id).F3.secondReview);
for (const r of records) {
  assert.equal(r.round, 'F3-REV2-R12');
  assert.equal(r.status, 'PARTIALLY TESTED');
  assert.equal(r.fullPass, false, 'geen FULL PASS zonder volledig bewijs');
  assert.equal(r.ownerDecision.status, 'DECIDED');
  assert.match(r.ownerDecision.decision, /^B\b/);
  assert.ok(r.ownerDecision.remainingOpen.length >= 2, 'geregistreerde punten blijven zichtbaar');
  assert.ok(existsSync(new URL('../' + r.dossier, import.meta.url)), 'dossier ontbreekt');
  assert.ok(r.materialGaps.length >= 2);
  assert.match(r.sources.anwb.status, /^NOT TESTED/);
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

// 2. Vergelijkingen: tien fotoparen, elk met twee foto's, zichtbaar vanuit beide soorten.
const photoPanels = (id, partner) => (recognitionPanel(byId.get(id)).match(/<section class="sd-similar"[\s\S]*?<\/section>/)?.[0] || '')
  .replace(/<div class="kb-similar"[\s\S]*$/, '')
  .split('<div class="sd-cmp-panel"').slice(1).filter(p => p.includes(`data-compare-species="${partner}"`));
const PAIRS = [['sp045', 'sp046', 2], ['sp045', 'sp112', 1], ['sp046', 'sp047', 3], ['sp046', 'sp049', 2], ['sp046', 'sp048', 1], ['sp047', 'sp048', 1]];
let total = 0;
for (const [a, b, n] of PAIRS) {
  for (const [x, y] of [[a, b], [b, a]]) {
    const found = photoPanels(x, y);
    assert.equal(found.length, n, `${x}→${y}: ${found.length} panelen, verwacht ${n}`);
    for (const p of found) assert.equal((p.match(/<img /g) || []).length, 2, `${x}→${y}: paneel zonder fotopaar`);
  }
  total += n;
}
assert.equal(total, 10);

// 3. R12b: staarttekst Kramsvogel gecorrigeerd in beide weergaven (vluchtpaneel en gegenereerde soorttekst).
const kram = GUIDE_COMPARISONS.find(c => c.label === 'Zanglijster en Kramsvogel · in vlucht').birds.find(b => b.id === 'sp047');
assert.match(kram.marks, /lange, zwartachtige staart/);
const kb = KNOWLEDGE.sp047.critical.find(c => /stuit/.test(c.this));
assert.match(kb.this, /grijze stuit tegen een zwartachtige staart/);
assert.ok(kb.sources.includes('DKH_KRAM_1978'), 'bron voor staarttekst');
const html = recognitionPanel(byId.get('sp047')) + recognitionPanel(byId.get('sp046'));
assert.doesNotMatch(html, /donker uiteinde/, 'oude staarttekst nergens meer zichtbaar');
const ver = readFileSync(new URL('../sw.js', import.meta.url), 'utf8').match(/const APP_VERSION = '1\.27\.(\d+)';/);
assert.ok(ver && Number(ver[1]) >= 79, 'staarttekst vanaf 1.27.79');
assert.match(records[2].sources.redList.status, /^VERIFIED/);

// 4. Audio: Merel twee niet-geverifieerde gidsopnamen; Zanglijster en Kramsvogel geen opname en geen kandidaat.
assert.equal(GUIDE_AUDIO.sp045.length, 2);
assert.ok(GUIDE_AUDIO.sp045.every(a => !/^VERIFIED/.test(a.verification || '')), 'Merel-audio niet als geverifieerd tonen');
assert.equal(records[0].audio.files.length, 2);
for (const i of [1, 2]) {
  assert.ok(!GUIDE_AUDIO[R12[i]], R12[i] + ': geen gidsopname verwacht');
  assert.match(records[i].audio.status, /^OPEN/);
  assert.equal(records[i].audio.candidates.length, 0, 'geen kandidaten zonder bronbewijs');
}
console.log('F3-REV2-R12 structuur PASS: register en teller consistent, 10 fotoparen in beide richtingen, staarttekst gecorrigeerd (R12b), audiostatus eerlijk');
