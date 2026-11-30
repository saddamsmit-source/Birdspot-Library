/** F3-REV2-R11 (Roodmus, Huismus, Ringmus): register-, vergelijkings- en audiogrenzen.
 * Structureel bewijs; geen bronrechten-, ornithologische of toesteltest-claim. */
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { SPECIES } from '../src/data/species.js';
import { GUIDE_AUDIO } from '../src/features/species/guideMedia.js';
import { recognitionPanel } from '../src/features/species/detailSections.js';

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const f3 = read('../docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json');
const byId = new Map(SPECIES.map(s => [s.id, s]));
const R11 = ['sp042', 'sp043', 'sp044'];
const sr = f3.secondReview;

// 1. Volgorde en batch: direct na R10, drie soorten, besluit B vastgelegd (R11b), teller consistent.
const batch = sr.batches.find(b => b.round === 'F3-REV2-R11');
assert.deepEqual(batch.species, R11);
assert.equal(sr.batches.find(b => b.round === 'F3-REV2-R10').ownerDecision.status, 'DECIDED');
const records = R11.map(id => f3.records.find(r => r.id === id).F3.secondReview);
for (const r of records) {
  assert.equal(r.round, 'F3-REV2-R11');
  assert.equal(r.fullPass, false, 'geen FULL PASS zonder volledig bewijs');
  assert.equal(r.ownerDecision.status, 'DECIDED');
  assert.match(r.ownerDecision.decision, /^B\b/);
  assert.ok(r.ownerDecision.remainingOpen.length >= 2, 'geparkeerde punten blijven zichtbaar');
  assert.match(r.status, /^PARTIALLY TESTED/, 'R11 blijft PARTIALLY TESTED');
  assert.ok(existsSync(new URL('../' + r.dossier, import.meta.url)), 'dossier ontbreekt');
  assert.ok(r.materialGaps.length >= 1);
  assert.match(r.sources.anwb.status, /^NOT TESTED/);
  for (const ph of r.photos) assert.ok(existsSync(new URL('..' + ph.path, import.meta.url)), ph.path);
}
// R11b: overgenomen QA heeft een bron; Roodmus-rechten VERIFIED alleen met origineel-SHA-1.
const rood = records[0].photos[0];
assert.equal(rood.sourceSha1, 'dca500456e4c38a218e7527842cfde596ad83d19');
assert.equal(rood.qaSource.by, 'ChatGPT');
assert.match(rood.rightsREV2, /^VERIFIED \(ChatGPT-QA/);
const thumb = batch.datasetWideChecks.find(c => c.id === 'THUMB-HERO-39');
assert.match(thumb.status, /^OPEN/, 'THUMB-HERO blijft afzonderlijk open punt');
assert.equal(thumb.species.length, 39);
const reexamined = sr.batches.reduce((n, b) => n + b.species.length, 0);
assert.equal(sr.counts.reexamined, reexamined);
const reviewed = sr.batches.flatMap(b => b.species).map(id => f3.records.find(r => r.id === id).F3.secondReview);
assert.equal(sr.counts.ownerGateOpen, reviewed.filter(r => r.ownerDecision?.status !== 'DECIDED').length);
assert.equal(sr.counts.ownerDecisions, reviewed.filter(r => r.ownerDecision?.status === 'DECIDED').length);
assert.equal(sr.counts.fullF3Pass, 0);

// 2. Vergelijkingen: Huismus ↔ Ringmus vier panelen in beide richtingen; Roodmus ↔ Grauwe Gors verborgen.
// Alleen fotopanelen: de tekstlijst 'kb-similar' (Open soort →) telt niet als fotopaar.
const panels = (id, partner) => (recognitionPanel(byId.get(id)).match(/<section class="sd-similar"[\s\S]*?<\/section>/)?.[0] || '')
  .replace(/<div class="kb-similar"[\s\S]*$/, '')
  .split('<div class="sd-cmp-panel"').slice(1).filter(p => p.includes(`data-compare-species="${partner}"`));
assert.equal(panels('sp043', 'sp044').length, 4);
assert.equal(panels('sp044', 'sp043').length, 4);
assert.equal(panels('sp042', 'sp039').length, 1);
assert.equal(panels('sp042', 'sp119').length, 0, 'onvolledig fotopaar Roodmus–Grauwe Gors moet verborgen blijven');
assert.match(recognitionPanel(byId.get('sp042')), /kleine Grauwe Gors/, 'tekstwaarschuwing Grauwe Gors blijft zichtbaar');
assert.ok(!recognitionPanel(byId.get('sp042')).includes('sp042-flight.webp'), 'gearchiveerde Roodmus-vluchtfoto blijft onzichtbaar');

// 3. Audio: alleen Huismus heeft een gidsopname en die is niet als bevestigd gemarkeerd.
assert.ok(!GUIDE_AUDIO.sp042 && !GUIDE_AUDIO.sp044);
assert.equal(GUIDE_AUDIO.sp043.length, 1);
assert.ok(!String(GUIDE_AUDIO.sp043[0].verification).startsWith('VERIFIED'));
assert.match(recognitionPanel(byId.get('sp043')), /nog niet onafhankelijk bevestigd/);
console.log('F3-REV2-R11 structuur PASS: register en teller consistent, 4+4 Huismus–Ringmus-panelen, verborgen Grauwe Gors-paar, audiostatus eerlijk');
