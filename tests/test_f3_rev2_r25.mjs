/** F3-REV2-R25 (Kuifeend, Zilvermeeuw, Kleine Mantelmeeuw): registerstructuur, F2-30-hashes, audio en eigenaarbesluit C+ (3-12-2026). */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';

const read = p => JSON.parse(readFileSync(new URL('../' + p, import.meta.url), 'utf8'));
const f3 = read('docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json');
const f2 = new Map(read('docs/fotokwaliteit/F2_30_BRON_EN_LIMIETEN.json').images.map(i => [i.image, i]));
const sha256 = p => createHash('sha256').update(readFileSync(new URL('..' + p, import.meta.url))).digest('hex');
const sr = f3.secondReview;
const R25 = ['sp092', 'sp094', 'sp095'];
const batch = sr.batches.find(b => b.round === 'F3-REV2-R25');
assert.deepEqual(batch.species, R25);
assert.equal(sr.counts.reexamined, sr.batches.reduce((n, b) => n + b.species.length, 0));
assert.ok(sr.counts.reexamined >= 75);
const reviewed = f3.records.map(r => r.F3.secondReview).filter(Boolean);
assert.equal(sr.counts.ownerDecisions, reviewed.filter(r => r.ownerDecision.status === 'DECIDED').length);
assert.equal(sr.counts.ownerGateOpen, reviewed.filter(r => r.ownerDecision.status !== 'DECIDED').length);
assert.equal(sr.counts.fullF3Pass, 0);
for (const id of R25) {
  const rec = f3.records.find(x => x.id === id);
  const r = rec.F3.secondReview;
  assert.equal(r.round, 'F3-REV2-R25'); assert.equal(r.fullPass, false); assert.equal(r.ownerDecision.status, 'DECIDED'); assert.equal(r.ownerDecision.decision, 'C+');
  assert.ok(r.executed.length >= 2 && r.ownerDecision.remainingOpen.some(x => /BLOCKED/.test(x)), id + ': media BLOCKED als open punt');
  assert.ok(existsSync(new URL('../' + r.dossier, import.meta.url)));
  for (const k of ['vogelbescherming', 'sovon']) assert.match(r.sources[k].status, /^VERIFIED/);
  assert.match(r.sources.anwb.status, /^NOT TESTED/);
  assert.deepEqual(r.photos.map(p => p.path), rec.currentAssets.imageSlots.map(s => s.path));
  for (const p of r.photos) {
    assert.equal(p.sha256, sha256(p.path)); assert.equal(p.sha256, f2.get(p.path).sha256, p.path + ': gelijk aan F2-30');
    assert.match(p.blobSha, /^[0-9a-f]{40}$/);
    assert.equal(p.author, f2.get(p.path).registeredAuthor);
  }
  assert.ok(r.materialGaps.some(g => /doortrekker/.test(g)));
}
const duck = f3.records.find(x => x.id === 'sp092').F3.secondReview;
assert.equal(duck.audio.files.length, 1);
assert.equal(duck.audio.files[0].sha256, sha256(duck.audio.files[0].path));
assert.match(duck.audio.files[0].technical, /^VERIFIED/); assert.match(duck.audio.files[0].listening, /^NOT TESTED/);
for (const id of ['sp094', 'sp095']) assert.match(f3.records.find(x => x.id === id).F3.secondReview.audio.status, /^NOT TESTED/);
assert.match(duck.photos.find(p => p.path.endsWith('sp092-flight.webp')).quality, /watermerk/);
assert.ok(existsSync(new URL('./test_f3_rev2_r25_browser.py', import.meta.url)));

// Besluit C+ uitgevoerd
const { SPECIES, matchesSpeciesStatus } = await import('../src/data/species.js');
const by = new Map(SPECIES.map(s => [s.id, s]));
for (const [id, label, cat] of [['sp092', 'Standvogel, ook doortrekker en wintergast', 'standvogel'], ['sp094', 'Standvogel, ook doortrekker en wintergast', 'standvogel'], ['sp095', 'Zomergast, ook standvogel en doortrekker', 'zomergast']]) {
  const s = by.get(id);
  assert.equal(s.statusLabel, label); assert.equal(s.category, cat, id + ': primaire status behouden');
  assert.ok(matchesSpeciesStatus(s, 'trekvogel') && matchesSpeciesStatus(s, s.statusExtra));
}
assert.match(by.get('sp094').distribution, /24\.500–28\.500 paren in 2025/);
assert.equal(by.get('sp095').size.wingspan, 'ca. 130–140 cm', 'KMM-spanwijdte volgens vastgelegde biometrie');
const media = read('assets/species/field-guide-media.json'); const credits = read('assets/species/credits.json');
assert.equal(credits.sp092.image, media.heroes.sp092, 'Kuifeend: Lours is hoofd- en lijstfoto');
assert.equal(credits.sp092.author, 'Alexis Lours');
const heroPose = media.poses.sp092.find(p => p.image === credits.sp092.image);
for (const k of ['author', 'license', 'source', 'file']) assert.equal(credits.sp092[k], heroPose[k]);
assert.equal(media.plumage.sp092.adult_m.image, '/assets/species/sp092.webp'); assert.equal(media.plumage.sp092.adult_m.author, 'Dr. Raju Kasambe');
assert.ok(!media.plumage.sp092.adult_m.reuseGuidePhoto, 'geen dubbel Lours-beeld als mannetjeskleed');
const flight = media.poses.sp092.find(p => p.flight);
assert.match(flight.author, /Imran Shah/); assert.doesNotMatch(flight.modifications, /watermerk/i, 'watermerk niet verwijderd');
const { GUIDE_COMPARISONS } = await import('../src/features/species/guideComparisons.js');
const recip = (a, b) => GUIDE_COMPARISONS.find(c => c.reciprocalText && c.birds.some(x => x.id === a) && c.birds.some(x => x.id === b));
for (const [a, b] of [['sp092', 'sp133'], ['sp092', 'sp136'], ['sp094', 'sp095']]) assert.ok(recip(a, b)?.birds.every(x => x.textOnly), a + ' ↔ ' + b);
assert.match(recip('sp092', 'sp133').tip, /niet doorslaggevend/);
assert.match(recip('sp092', 'sp136').tip, /oog/);
assert.match(recip('sp094', 'sp095').tip, /niet zeker/);
assert.ok(recip('sp092', 'sp133').rows.some(r => /^Mannetje/.test(r.label)) && recip('sp092', 'sp133').rows.some(r => /^Vrouwtje/.test(r.label)));
console.log('F3-REV2-R25 PASS: besluit C+ uitgevoerd (doortrekker x3, Lours lijstfoto, Kasambe mannetje, Topper/Brilduiker/eerste winter wederzijds, trend Zilvermeeuw, spanwijdte KMM behouden); media BLOCKED; ' + sr.counts.reexamined + '/140, ' + sr.counts.ownerDecisions + ' besluiten, ' + sr.counts.ownerGateOpen + ' open');
