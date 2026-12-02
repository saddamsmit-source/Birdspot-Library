/** F3-REV2-R22 (Blauwe Reiger, Kleine en Grote Zilverreiger): eigenaarbesluit B uitgevoerd. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';

const read = p => JSON.parse(readFileSync(new URL('../' + p, import.meta.url), 'utf8'));
const f3 = read('docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json');
const sr = f3.secondReview;
const R22 = ['sp081', 'sp082', 'sp083'];
const batch = sr.batches.find(b => b.round === 'F3-REV2-R22');
assert.deepEqual(batch.species, R22);
assert.equal(batch.ownerDecision.decision, 'B');
assert.equal(sr.counts.reexamined, sr.batches.reduce((n, b) => n + b.species.length, 0));
const reviewed = f3.records.map(r => r.F3.secondReview).filter(Boolean);
assert.equal(sr.counts.ownerDecisions, reviewed.filter(r => r.ownerDecision.status === 'DECIDED').length);
assert.equal(sr.counts.ownerGateOpen, reviewed.filter(r => r.ownerDecision.status !== 'DECIDED').length);
assert.equal(sr.counts.fullF3Pass, 0);
for (const id of R22) {
  const rec = f3.records.find(x => x.id === id);
  const r = rec.F3.secondReview;
  assert.equal(r.round, 'F3-REV2-R22'); assert.equal(r.fullPass, false);
  assert.ok(existsSync(new URL('../' + r.dossier, import.meta.url)));
  assert.equal(r.ownerDecision.status, 'DECIDED'); assert.equal(r.ownerDecision.decision, 'B');
  assert.ok(r.executed.length >= 1);
  assert.ok(r.ownerDecision.remainingOpen.some(x => /luistercontrole/.test(x)));
  assert.ok(r.ownerDecision.remainingOpen.some(x => /ANWB/.test(x)));
  assert.deepEqual(r.photos.map(p => p.path), rec.currentAssets.imageSlots.map(s => s.path));
}
assert.ok(f3.records.find(x => x.id === 'sp083').F3.secondReview.ownerDecision.remainingOpen.some(x => /juvenielenfoto/i.test(x)));
assert.ok(f3.records.find(x => x.id === 'sp082').F3.secondReview.ownerDecision.remainingOpen.some(x => /leeftijd/i.test(x)));

const { SPECIES, matchesSpeciesStatus } = await import('../src/data/species.js');
const by = new Map(SPECIES.map(s => [s.id, s]));
for (const id of R22) {
  const s = by.get(id);
  assert.equal(s.statusLabel, 'Standvogel, ook doortrekker en wintergast', id);
  for (const cat of ['standvogel', 'trekvogel', 'wintergast']) assert.ok(matchesSpeciesStatus(s, cat), id + ' onder ' + cat);
}
const media = read('assets/species/field-guide-media.json');
const credits = read('assets/species/credits.json');
const portrait = media.plumage.sp082.adult_m;
assert.equal(credits.sp082.image, '/assets/species/plumage/sp082-portrait.webp', 'Kleine Zilverreiger: Sharp-portret is lijstfoto');
assert.equal(credits.sp082.image, media.heroes.sp082);
for (const k of ['author', 'license', 'licenseUrl', 'source', 'file']) assert.equal(credits.sp082[k], portrait[k], 'portretcredit ' + k);
assert.equal(credits.sp082.author, 'Charles J. Sharp');
const flight = media.poses.sp082.find(p => p.image === '/assets/species/sp082.webp');
assert.ok(flight && flight.flight === true, 'vluchtbeeld blijft in de vluchtrol');
assert.equal(flight.author, 'Hobbyfotowiki'); assert.equal(flight.license, 'CC0');
const blob = p => { const b = readFileSync(new URL('..' + p, import.meta.url)); return createHash('sha1').update(b).digest('hex'); };
assert.equal(blob(credits.sp082.image), credits.sp082.sha1, 'portretbestand gelijk aan vastgelegde SHA-1');

const { GUIDE_COMPARISONS } = await import('../src/features/species/guideComparisons.js');
const cmp = GUIDE_COMPARISONS.find(c => c.reciprocalText && c.birds.some(b => b.id === 'sp083') && c.birds.some(b => b.id === 'sp172'));
assert.ok(cmp, 'Grote Zilverreiger ↔ Lepelaar');
assert.ok(cmp.birds.every(b => b.textOnly));
assert.match(cmp.rows.map(r => r.values.join(' ')).join(' '), /dolk.*lepel.*ingetrokken.*Gestrekt/is);
console.log('F3-REV2-R22 PASS: besluit B uitgevoerd (drie statusfilters, Sharp-lijstfoto met credits, vluchtfoto behouden, Grote Zilverreiger ↔ Lepelaar); 66/140, 63 besluiten, 3 open');
