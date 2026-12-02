/** F3-REV2-R18 (Vuurgoudhaan, Boomklever, Boomkruiper): register-, vergelijkings- en audiogrenzen.
 * Structureel bewijs; geen bronrechten-, ornithologische of toesteltest-claim. */
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SPECIES } from '../src/data/species.js';
import { GUIDE_AUDIO } from '../src/features/species/guideMedia.js';
import { recognitionPanel } from '../src/features/species/detailSections.js';

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const f3 = read('../docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json');
const byId = new Map(SPECIES.map(s => [s.id, s]));
const R18 = ['sp064', 'sp065', 'sp066'];
const sr = f3.secondReview;
const blob = path => { const b = readFileSync(new URL('..' + path, import.meta.url)); return createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex'); };

// 1. Batch na offline-herstel en Dagboek-UX (#425), drie soorten, besluit open, teller consistent.
const batch = sr.batches.find(b => b.round === 'F3-REV2-R18');
assert.deepEqual(batch.species, R18);
assert.equal(sr.batches.find(b => b.round === 'F3-REV2-R16').ownerDecision.status, 'DECIDED');
assert.equal(f3.records.find(r => r.id === 'sp063').F3.secondReview.ownerDecision.status, 'OPEN', 'Goudhaantje-vluchtfoto: besluit blijft open');
const records = R18.map(id => f3.records.find(r => r.id === id).F3.secondReview);
for (const [i, r] of records.entries()) {
  const ca = f3.records.find(x => x.id === R18[i]).currentAssets;
  assert.equal(r.round, 'F3-REV2-R18');
  assert.equal(r.status, 'PARTIALLY TESTED');
  assert.equal(r.fullPass, false, 'geen FULL PASS zonder volledig bewijs');
  // 2-12-2026: eigenaar koos B (R18b uitgevoerd in #443).
  assert.equal(r.ownerDecision.status, 'DECIDED');
  assert.equal(r.ownerDecision.decision, 'B');
  assert.ok(existsSync(new URL('../' + r.dossier, import.meta.url)), 'dossier ontbreekt');
  assert.ok(r.materialGaps.length >= 3 && r.materialGaps.some(g => /bewijs nodig|Eigenaarbesluit/.test(g)));
  assert.match(r.sources.anwb.status, /^NOT TESTED/);
  assert.match(r.sources.redList.status, /^VERIFIED/);
  assert.deepEqual(r.photos.map(p => p.path), ca.imageSlots.map(s => s.path), 'foto\'s in slotvolgorde');
  for (const ph of r.photos) {
    assert.equal(ph.blobSha, blob(ph.path), ph.path + ' gewijzigd sinds R18-beoordeling');
    assert.match(ph.rightsREV2, /^PARTIALLY TESTED/, 'zonder hercontrole van het origineel geen VERIFIED');
    assert.doesNotMatch(ph.rightsREV2, /16-11-2026/, 'origcheck R18/R19 is van 17-11-2026');
  }
}
const reexamined = sr.batches.reduce((n, b) => n + b.species.length, 0);
assert.equal(sr.counts.reexamined, reexamined);
assert.ok(reexamined >= 54, 'R18 brengt de tweede ronde op ten minste 54');
const reviewed = f3.records.map(r => r.F3.secondReview).filter(Boolean);
assert.equal(sr.counts.ownerGateOpen, reviewed.filter(r => r.ownerDecision?.status !== 'DECIDED').length);
assert.equal(sr.counts.ownerDecisions, reviewed.filter(r => r.ownerDecision?.status === 'DECIDED').length);
assert.ok(R18.every(id => f3.records.find(r => r.id === id).F3.secondReview.ownerDecision.status === 'DECIDED'));
assert.equal(sr.counts.fullF3Pass, 0);

// 2. Statusdata ongewijzigd; Vuurgoudhaan-statuslabel als open bewijs, niet stil aangepast.
for (const id of R18) { assert.equal(byId.get(id).redList, null); assert.equal(byId.get(id).months, 'jan-dec'); }
// R18b (2-12-2026, eigenaarakkoord): label volgens Vogelbescherming en Sovon.
assert.equal(byId.get('sp064').status, 'Broedvogel, doortrekker en wintergast · jaarrond');
// 30-11 19:43: bronbewijs voor "Broedvogel, doortrekker en wintergast" geregistreerd; labelwijziging open, app ongewijzigd.
assert.match(records[0].text.statusAndHabitat, /^PARTIALLY TESTED .*Broedvogel, doortrekker en wintergast.*eigenaarbesluit/);
assert.ok(records[0].pendingProposals.some(x => /Broedvogel, doortrekker en wintergast/.test(x.proposal) && /^UITGEVOERD \(R18b/.test(x.status)));
assert.ok(records[1].pendingProposals.some(x => /hedera\.baltica from Wrocław, Poland/.test(x.proposal) && /C\. Robiller \/ naturlichter\.de/.test(x.proposal) && /^UITGEVOERD \(R18b/.test(x.status)));
assert.ok(sr.batches.find(b => b.round === 'F3-REV2-R18').adviceLog.some(x => /^B na geslaagde cachehertest/.test(x.advice) && /pas na eigenaarakkoord/.test(x.advice)));

// 3. Vergelijkingen: vier fotoparen in beide richtingen; LK-039 zonder fotopaneel.
const similar = id => recognitionPanel(byId.get(id)).match(/<section class="sd-similar"[\s\S]*?<\/section>/)?.[0] || '';
const photoPanels = (id, partner) => similar(id).replace(/<div class="kb-similar"[\s\S]*$/, '')
  .split('<div class="sd-cmp-panel"').slice(1).filter(p => p.includes(`data-compare-species="${partner}"`));
for (const [a, b] of [['sp064', 'sp063'], ['sp065', 'sp066'], ['sp066', 'sp067'], ['sp066', 'sp055']]) {
  for (const [x, y] of [[a, b], [b, a]]) {
    const found = photoPanels(x, y);
    assert.equal(found.length, 1, `${x}→${y}: ${found.length} panelen, verwacht 1`);
    assert.equal((found[0].match(/<img /g) || []).length, 2, `${x}→${y}: paneel zonder fotopaar`);
  }
}
assert.match(records[0].lookalikes.find(l => /LK-039/.test(l.pair)).bothDirections, /^N\/A/);

// 4. Beeld: vluchtfoto Boomklever lage resolutie, Boomkruiper-hoofdfoto nabewerkt, auteursnaam ingekort.
assert.match(records[1].photos.find(p => p.path.endsWith('sp065-flight.webp')).quality, /^PARTIALLY TESTED .*640/);
assert.match(records[2].photos.find(p => p.path.endsWith('sp066.webp')).quality, /^PARTIALLY TESTED .*nabewerkt/);
for (const f of ['sp065-head-down.webp', 'sp065-flight.webp']) assert.match(records[1].photos.find(p => p.path.endsWith(f)).rightsREV2, /auteursnaam ingekort/);
// R18b: volledige vermelding nu in de app.
assert.equal(JSON.parse(readFileSync(new URL('../assets/species/field-guide-media.json', import.meta.url))).poses.sp065[0].author, 'hedera.baltica from Wrocław, Poland');

// 5. Audio: zang en roep aanwezig, nooit automatisch geverifieerd.
for (const [i, id] of R18.entries()) {
  assert.deepEqual(GUIDE_AUDIO[id].map(a => a.label), ['Zang', 'Roep']);
  assert.equal(records[i].audio.files.length, 2);
  for (const f of records[i].audio.files) { assert.equal(f.blobSha, blob(f.path)); assert.match(f.status, /^NOT TESTED/); assert.match(f.sourceSha1, /^[0-9a-f]{40}$/); }
  assert.match(records[i].audio.status, /^PARTIALLY TESTED/);
  assert.equal(records[i].audio.candidates.length, 0);
}

// 6. Open bewijs uit R17 en R16b geregistreerd (eigenaar 30-11 16:44).
const oe = id => f3.records.find(r => r.id === id).F3.secondReview.openEvidence || [];
const sp062 = f3.records.find(r => r.id === 'sp062').F3.secondReview;
assert.ok(!oe('sp062').some(x => /pootkleur/.test(x)) && sp062.resolvedEvidence.some(x => /pootkleur/.test(x.item) && /Vogelbescherming/.test(x.evidence)), 'Grasmus-pootkleur: bronbewijs geregistreerd');
assert.ok(oe('sp063').some(x => /LK-039/.test(x)) && oe('sp063').some(x => /Luistercontrole Goudhaantje-roep/.test(x)) && oe('sp063').some(x => /vluchtfoto japonensis blijft open/.test(x)));
assert.ok(oe('sp057').some(x => /Luistercontrole Fitis-roep/.test(x)));
for (const id of ['sp061', 'sp062', 'sp063']) assert.ok(oe(id).some(x => /Bronoriginelen/.test(x)));
console.log('F3-REV2-R18 structuur PASS: register en teller consistent, R18b uitgevoerd (Vuurgoudhaan-label, Boomklever-credit), 4 fotoparen in beide richtingen, LK-039 zonder paneel, beeld- en audiogrenzen, open bewijs R17/R16b geregistreerd');
