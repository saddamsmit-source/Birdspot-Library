/** F3-REV2-R24 (Wilde Eend, Slobeend, Wintertaling): eigenaarbesluit B uitgevoerd. */
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = p => JSON.parse(readFileSync(new URL('../' + p, import.meta.url), 'utf8'));
const f3 = read('docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json');
const sr = f3.secondReview;
const R24 = ['sp089', 'sp090', 'sp091'];
const batch = sr.batches.find(b => b.round === 'F3-REV2-R24');
assert.deepEqual(batch.species, R24);
assert.equal(batch.ownerDecision.decision, 'B');
assert.equal(sr.counts.reexamined, sr.batches.reduce((n, b) => n + b.species.length, 0));
const reviewed = f3.records.map(r => r.F3.secondReview).filter(Boolean);
assert.equal(sr.counts.ownerDecisions, reviewed.filter(r => r.ownerDecision.status === 'DECIDED').length);
assert.equal(sr.counts.ownerGateOpen, reviewed.filter(r => r.ownerDecision.status !== 'DECIDED').length);
assert.equal(sr.counts.fullF3Pass, 0);
for (const id of R24) {
  const rec = f3.records.find(x => x.id === id);
  const r = rec.F3.secondReview;
  assert.equal(r.round, 'F3-REV2-R24'); assert.equal(r.fullPass, false);
  assert.ok(existsSync(new URL('../' + r.dossier, import.meta.url)));
  assert.equal(r.ownerDecision.decision, 'B');
  assert.ok(r.executed.length >= 1);
  assert.ok(r.ownerDecision.remainingOpen.some(x => /luistercontrole/.test(x)));
  assert.ok(r.ownerDecision.remainingOpen.some(x => /ANWB/.test(x)));
}

const { SPECIES, matchesSpeciesStatus } = await import('../src/data/species.js');
const by = new Map(SPECIES.map(s => [s.id, s]));
const labels = { sp089: 'Standvogel, ook doortrekker en wintergast', sp090: 'Standvogel, ook doortrekker en wintergast', sp091: 'Wintergast, ook standvogel en doortrekker' };
for (const id of R24) {
  const s = by.get(id);
  assert.equal(s.statusLabel, labels[id]);
  for (const cat of ['standvogel', 'trekvogel', 'wintergast']) assert.ok(matchesSpeciesStatus(s, cat), id + ' onder ' + cat);
}
assert.equal(by.get('sp091').category, 'wintergast', 'primaire status Wintertaling behouden');
assert.equal(by.get('sp089').category, 'standvogel');

const media = read('assets/species/field-guide-media.json');
const credits = read('assets/species/credits.json');
assert.equal(credits.sp091.image, media.heroes.sp091, 'Wintertaling: Sharp-portret is lijstfoto');
assert.equal(credits.sp091.author, 'Charles J. Sharp');
const heroPose = media.poses.sp091.find(p => p.image === credits.sp091.image);
for (const k of ['author', 'license', 'licenseUrl', 'source', 'file', 'sha1']) assert.equal(credits.sp091[k], heroPose[k], 'portretcredit ' + k);
const group = media.poses.sp091.find(p => p.image === '/assets/species/sp091.webp');
assert.ok(group && group.flight === false && !group.sex && !group.age, 'groepsbeeld bij Overige');
assert.match(group.author, /gailhampshire/); assert.equal(group.license, 'CC BY 2.0');

const { GUIDE_COMPARISONS } = await import('../src/features/species/guideComparisons.js');
const tw = GUIDE_COMPARISONS.find(c => c.reciprocalText && c.birds.some(b => b.id === 'sp091') && c.birds.some(b => b.id === 'sp089'));
assert.ok(tw && tw.birds.every(b => b.textOnly));
assert.deepEqual(tw.rows.map(r => r.label), ['Formaat', 'Vleugelspiegel']);
const flight = GUIDE_COMPARISONS.find(c => c.flight && c.birds.some(b => b.id === 'sp089') && c.birds.some(b => b.id === 'sp090'));
assert.equal(flight.label, 'Wilde Eend en Slobeend · mannetjes in vlucht');
assert.match(flight.tip, /niet vastgesteld/);
console.log('F3-REV2-R24 PASS: besluit B uitgevoerd (doortrekker bij drie eenden, Sharp-lijstfoto Wintertaling, groepsbeeld bij Overige, Wintertaling ↔ Wilde Eend, vluchtpaar hernoemd); ' + sr.counts.reexamined + '/140, ' + sr.counts.ownerDecisions + ' besluiten, ' + sr.counts.ownerGateOpen + ' open');
