/** F3-REV2-R19 (Taigaboomkruiper, Witte Kwikstaart, Gele Kwikstaart) + R18b + gerichte mezenhercontrole (R19a). */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { SPECIES } from '../src/data/species.js';
import { statusPanel } from '../src/features/species/detailSections.js';

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const blob = path => { const b = readFileSync(new URL('..' + path, import.meta.url)); return createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex'); };
const f3 = read('../docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json');
const media = read('../assets/species/field-guide-media.json');
const manifest = read('../assets/models3d/manifest.json');
const sr = f3.secondReview;
const byId = new Map(SPECIES.map(s => [s.id, s]));
const R19 = ['sp067', 'sp068', 'sp069'];

// 1. Batch, teller en eigenaarpoort.
const batch = sr.batches.find(b => b.round === 'F3-REV2-R19');
assert.deepEqual(batch.species, R19);
const reviewed = f3.records.map(r => r.F3.secondReview).filter(Boolean);
assert.equal(sr.counts.reexamined, sr.batches.reduce((n, b) => n + b.species.length, 0));
assert.ok(sr.counts.reexamined >= 57, 'R19 brengt de tweede ronde op 57; mezenhercontrole telt niet mee');
assert.ok(!sr.batches.some(b => b.species.includes('sp029') && b.round >= 'F3-REV2-R19'), 'mezenhercontrole is geen nieuwe batch');
assert.equal(sr.counts.ownerGateOpen, reviewed.filter(r => r.ownerDecision?.status !== 'DECIDED').length);
assert.equal(sr.counts.fullF3Pass, 0);
for (const id of R19) {
  const r = f3.records.find(x => x.id === id).F3.secondReview;
  assert.equal(r.round, 'F3-REV2-R19');
  assert.equal(r.status, 'PARTIALLY TESTED');
  assert.equal(r.fullPass, false);
  // 2-12-2026: eigenaar koos B; resterende foto- en audiogaten blijven open geregistreerd.
  assert.equal(r.ownerDecision.status, 'DECIDED'); assert.equal(r.ownerDecision.decision, 'B');
  assert.ok(r.executed.length && r.ownerDecision.remainingOpen.length);
  assert.ok(r.materialGaps.length >= 2);
  assert.ok(existsSync(new URL('../' + r.dossier, import.meta.url)));
  assert.match(r.sources.anwb.status, /^NOT TESTED/);
  assert.match(r.sources.vogelbescherming.status, /^VERIFIED/);
  for (const ph of r.photos) {
    assert.equal(ph.blobSha, blob(ph.path), ph.path + ' gewijzigd sinds R19');
    assert.match(ph.rightsREV2, /^PARTIALLY TESTED/, 'origineel deze sessie niet opgehaald');
  }
}
for (const id of ['sp029', 'sp030']) {
  const t = f3.records.find(x => x.id === id).F3.secondReview.targetedRechecks.at(-1);
  assert.equal(t.round, 'F3-REV2-R19a'); assert.equal(t.countsInREV2, false);
}

// 2. R18b en Pimpelmees-status: canoniek label op de statustegel, filtercategorie ongewijzigd.
assert.equal(byId.get('sp064').statusLabel, 'Broedvogel, doortrekker en wintergast');
assert.equal(byId.get('sp064').category, 'standvogel');
assert.match(statusPanel(byId.get('sp064')), /Broedvogel, doortrekker en wintergast/);
assert.equal(byId.get('sp030').statusLabel, 'Standvogel, ook doortrekker en wintergast');
assert.equal(byId.get('sp030').statusExtra, 'wintergast');
assert.match(statusPanel(byId.get('sp030')), /Standvogel, ook doortrekker en wintergast/);
assert.doesNotMatch(statusPanel(byId.get('sp029')), /statusLabel/);
assert.equal(media.poses.sp065[0].author, 'hedera.baltica from Wrocław, Poland');
assert.equal(media.poses.sp065[1].author, 'C. Robiller / naturlichter.de');

// 3. Koolmees: TRinaud neutraal, vrouwtje als buikuitsnede, geslachtstekst met voorwaarde.
const tr = media.poses.sp029.find(p => p.author === 'TRinaud');
assert.equal(tr.sex, undefined); assert.equal(tr.age, 'adult'); assert.match(tr.label, /^Volwassen/);
assert.equal(media.plumage.sp029.adult_f.image, '/assets/species/plumage/sp029-adult_f-buik.webp');
const sharpHero = media.plumage.sp029.adult_m;
const sharpList = read('../assets/species/credits.json').sp029;
assert.equal(sharpHero.image, '/assets/species/plumage/sp029-hero-sharp.webp');
assert.equal(media.heroes.sp029, sharpHero.image);
assert.equal(sharpList.image, sharpHero.image);
assert.equal(sharpList.source, sharpHero.source);
assert.equal(sharpList.license, 'CC BY-SA 4.0');
assert.equal(sharpHero.sha1, createHash('sha1').update(readFileSync(new URL('..' + sharpHero.image, import.meta.url))).digest('hex'));
assert.deepEqual([sharpHero.width, sharpHero.height], [1440, 1800]);
assert.equal(media.plumage.sp029.adult_f.sha1, createHash('sha1').update(readFileSync(new URL('../assets/species/plumage/sp029-adult_f-buik.webp', import.meta.url))).digest('hex'));
assert.match(byId.get('sp029').plumage.adult_m, /zwarte vlek/);
assert.match(byId.get('sp029').plumage.adult_f, /tussenvormen/);

// 4. 3D in de gewone soortengids: veld2-bestanden met kloppende SHA-256, teksten met overlap.
for (const id of ['sp029', 'sp030']) {
  const m = manifest.models.find(x => x.species === id);
  assert.equal(m.guideStatus, 'RELEASED');
  const v = m.variants[0];
  assert.match(v.file, /veld2\.glb$/);
  assert.equal(createHash('sha256').update(readFileSync(new URL('../' + v.file, import.meta.url))).digest('hex'), v.sha256);
  assert.match(m.sexes.find(s => s.key === 'female').albedo, /veld2-vrouwtje\.webp$/);
}
assert.match(manifest.models.find(x => x.species === 'sp029').chips.find(c => c.key === 'borststreep').text.male, /vlek/);
assert.match(manifest.models.find(x => x.species === 'sp030').chips.find(c => c.key === 'kruin').text.female, /duidelijk blauw/);
// R19-B: tekst, status en vergelijkingen.
assert.match(byId.get('sp067').distribution, /zeldzame trekvogel, vooral op de Waddeneilanden/);
assert.equal(byId.get('sp068').statusLabel, 'Zomergast, ook doortrekker en schaarse wintergast');
assert.equal(byId.get('sp068').statusExtra, 'trekvogel');
import('../src/features/species/guideComparisons.js').then(({ GUIDE_COMPARISONS }) => {
  for (const id of ['sp180', 'sp289']) {
    const c = GUIDE_COMPARISONS.find(x => x.reciprocalText && x.birds.some(b => b.id === 'sp069') && x.birds.some(b => b.id === id));
    assert.ok(c, 'Gele Kwikstaart ↔ ' + id); assert.match(c.birds.find(b => b.id === id).marks, /niet van Gele Kwikstaart te scheiden/);
  }
});
assert.match(byId.get('sp069').plumage.adult_f, /Noordse en Engelse/);
console.log('F3-REV2-R19 structuur PASS: 57/140, R19 besluit B uitgevoerd, R18b uitgevoerd, mezencorrecties en 3D-bestanden consistent');
