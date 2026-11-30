/**
 * Birdspot Library — soortaudit-contract (eigenaarseis 10-11-2026)
 *
 *   SA-01  Elke soort in een auditbatch: de set getoonde eigen foto's == de set visueel beoordeelde foto's,
 *          met rol, beeldinhoud, geslacht/leeftijd, kwaliteit en een geldige uitslag per foto.
 *   SA-02  Negatief: een nieuwe, niet beoordeelde foto op een gecontroleerde kaart faalt.
 *   SA-03  Negatief: een opvliegende vogel (Holenduif), een gearchiveerde fladderende Tjiftjaf (R16b) of een
 *          uit-rol gehaalde landende Merel die terug in "In vlucht" komt, faalt — ook als de vluchtbeoordeling
 *          zou zijn vergeten (beoordeling per foto zegt uit-rol of de foto is niet meer beoordeeld).
 *   SA-04  Negatief: een foto die als "In vlucht" getoond wordt zonder goedgekeurde vluchtbeoordeling faalt.
 *   SA-05  Statussen worden niet verzonnen: zonder browseruitslag is browser NOT TESTED; onafhankelijke review
 *          staat altijd op NOT TESTED tot die is vastgelegd; geen enkele soort is in totaal VERIFIED zolang de
 *          foto-set onvolledig is.
 *   SA-06  Een geautomatiseerde rendercontrole telt niet als visuele controle: soorten zonder auditbatch staan
 *          op NOT TESTED, ook al renderen ze foutloos.
 *   SA-07  Vluchtvergelijking verwijst niet naar een ontbrekende eigen vluchtfoto ("↑ zie in vlucht" zonder sectie).
 *
 * Starten: node tests/test_soortaudit.mjs   (vereist: node tools/fotobaseline/audit.mjs . <tmp>.json eerst, of
 *          laat deze test dat zelf doen)
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build, checkSpecies, loadBatches } from '../tools/fotokwaliteit/soortaudit.mjs';
import { SPECIES } from '../src/data/species.js';
import { recognitionPanel } from '../src/features/species/detailSections.js';

const tmp = join(mkdtempSync(join(tmpdir(), 'soortaudit-')), 'audit.json');
execFileSync('node', ['tools/fotobaseline/audit.mjs', '.', tmp], { stdio: 'ignore' });
const audit = JSON.parse(readFileSync(tmp, 'utf8'));
const flight = JSON.parse(readFileSync(new URL('../docs/fotokwaliteit/vluchtcontrole.json', import.meta.url), 'utf8')).assets;
const batches = loadBatches();
const rowOf = id => audit.rows.find(r => r.id === id);
const clone = x => JSON.parse(JSON.stringify(x));

// SA-01
const { result, errors } = build(audit, { sha: 'test' });
assert.deepEqual(errors, [], 'SA-01\n' + errors.join('\n'));
const audited = result.filter(r => r.audited);
assert.ok(audited.length >= 11, `SA-01 verwacht minstens mijlpaal 1 (11 soorten), nu ${audited.length}`);
console.log(`SA-01 OK — ${audited.length} soorten: getoonde foto's = beoordeelde foto's, velden compleet`);

// SA-02
{
  const row = clone(rowOf('sp002'));
  row.rendered.push({ section: "Overige herkenningsfoto's", slot: '', image: '/assets/species/plumage/sp002-nieuw.webp' });
  const e = checkSpecies(row, batches.sp002, flight);
  assert.ok(e.some(x => x.includes('niet visueel beoordeeld')), 'SA-02 onbeoordeelde foto niet geweigerd');
  console.log('SA-02 OK — nieuwe, niet beoordeelde foto op een gecontroleerde kaart wordt geweigerd');
}

// SA-03
// sp003 en sp056 (sinds F3-REV2-R16b gearchiveerd): niet meer beoordeeld op de kaart → weigeren als 'niet visueel beoordeeld'.
// sp045 (Merel, landend, uit-rol onder Verenkleed): terug in "In vlucht" → weigeren als 'uit-rol ... nog in "In vlucht"'.
for (const [sid, img, mode] of [['sp003', '/assets/species/plumage/sp003-flight.webp', 'push'], ['sp056', '/assets/species/plumage/sp056-flight.webp', 'push'], ['sp045', '/assets/species/plumage/sp045-flight.webp', 'move']]) {
  const row = clone(rowOf(sid));
  const fakeFlight = { image: img, section: 'In vlucht', slot: 'neutral' };
  if (mode === 'push') row.rendered.push(fakeFlight);
  else row.rendered = row.rendered.map(r => (r.image === img ? { ...r, ...fakeFlight } : r));
  assert.ok(row.rendered.some(r => r.image === img), `SA-03 ${sid} fixture ontbreekt`);
  const forgotten = { ...flight, [img]: { ...flight[img], decision: 'goedgekeurd', class: 'vlucht' } };
  const e = checkSpecies(row, batches[sid], forgotten);
  const expected = mode === 'push' ? 'getoond maar niet visueel beoordeeld' : 'uit-rol beoordeeld maar nog in "In vlucht"';
  assert.ok(e.some(x => x.includes(expected)), `SA-03 ${sid} terug in vlucht niet geweigerd`);
}
console.log('SA-03 OK — opvliegende Holenduif, gearchiveerde Tjiftjaf en uit-rol landende Merel terug in "In vlucht" worden geweigerd');

// SA-04
{
  const row = clone(rowOf('sp002'));
  const img = '/assets/species/plumage/sp002-flight-wingband.webp';
  const e = checkSpecies(row, batches.sp002, { ...flight, [img]: { ...flight[img], decision: 'uit-rol' } });
  assert.ok(e.some(x => x.includes('zonder goedgekeurde vluchtbeoordeling')), 'SA-04 niet geweigerd');
  console.log('SA-04 OK — "In vlucht" zonder goedgekeurde vluchtbeoordeling wordt geweigerd');
}

// SA-05
for (const r of audited) {
  assert.equal(r.status.independent, 'NOT TESTED', `SA-05 ${r.id} onafhankelijke review mag niet geclaimd worden`);
  if (!r.browser) assert.equal(r.status.browser, 'NOT TESTED');
  if (!r.photoComplete) assert.notEqual(r.verdict, 'VERIFIED', `SA-05 ${r.id} VERIFIED met onvolledige foto-set`);
}
console.log('SA-05 OK — geen verzonnen statussen (onafhankelijk NOT TESTED, onvolledig ≠ VERIFIED)');

// SA-06
const notAudited = result.filter(r => !r.audited);
assert.ok(notAudited.every(r => r.verdict === 'NOT TESTED'));
const newComparisonSpecies = ['sp148', 'sp149', 'sp153', 'sp062', 'sp257', 'sp187'];
for (const id of newComparisonSpecies) assert.ok(result.some(r => r.id === id), `SA-06 ${id} ontbreekt in de fotocollectie`);
assert.equal(result.length, 134 + newComparisonSpecies.length, `SA-06 onverwacht aantal soorten met gidsfoto's: ${result.length}`);
console.log(`SA-06 OK — ${notAudited.length} van ${result.length} fotosoorten nog NOT TESTED; rendercontrole telt niet als audit`);

// SA-07
let refs = 0;
for (const s of SPECIES) {
  const html = recognitionPanel(s, null);
  const hasOwnFlight = /<section[^>]*aria-label="In vlucht"/.test(html);
  // FQA-03: vluchtvergelijkingen zijn tabbladen (data-cmp-flight) in de kaarten onder "Lijkt op".
  const flightCmp = html.split('<div class="sd-cmp-panel"').slice(1).filter(part => part.startsWith(' data-cmp-panel data-cmp-flight')).join('');
  if (!hasOwnFlight && flightCmp.includes('↑ zie in vlucht')) assert.fail(`SA-07 ${s.id} verwijst naar ontbrekende eigen vluchtfoto`);
  if (flightCmp) refs++;
}
const stockDove = recognitionPanel(SPECIES.find(s => s.id === 'sp003'), null);
const stockDoveFlight = stockDove.match(/aria-label="In vlucht"[\s\S]*?<\/section>/)?.[0];
assert.ok(stockDoveFlight?.includes('sp003-flight-open-sky.webp'));
const stockPanels = stockDove.split('<div class="sd-cmp-panel"').slice(1).filter(part => part.startsWith(' data-cmp-panel data-cmp-flight'));
// F3-REV2-R01b (eigenaarbesluit B, 23-11-2026): het vluchtpaar Holenduif–Houtduif is niet gelijkwaardig
// (ondervleugel tegen bovenvleugel) en blijft verborgen; het rustpaar met beide hoofdfoto's vervangt het als fotovergelijking.
assert.ok(!stockPanels.some(panel => panel.includes('sp003-flight-open-sky.webp') && panel.includes('sp002-flight-wingband.webp')),
  'SA-07 Holenduif: ongelijkwaardig vluchtpaar met Houtduif mag niet getoond worden');
assert.ok(stockPanels.some(panel => panel.includes('sp003-flight-open-sky.webp') && panel.includes('sp004-flight.webp')),
  'SA-07 Holenduif: vluchtpaar met Turkse Tortel ontbreekt');
const stockRest = stockDove.split('<div class="sd-cmp-panel"').slice(1).filter(part => !part.startsWith(' data-cmp-panel data-cmp-flight'));
assert.ok(stockRest.some(panel => panel.includes('/assets/species/sp003.webp') && panel.includes('/assets/species/sp002.webp')),
  'SA-07 Holenduif: rustpaar met Houtduif ontbreekt');
console.log(`SA-07 OK — ${refs} kaarten met vluchtvergelijking; geen verwijzing naar een ontbrekende eigen vluchtfoto`);

// SA-08: only these two species; assert current UI media = independently enumerated audit.
// Missing roles must not be silently promoted to VERIFIED.
for (const [sid, total] of [['sp017', 3], ['sp018', 5]]) {
  assert.ok(batches[sid], `SA-08 ${sid}: M10 audit missing`);
  const row = rowOf(sid);
  const own = row.rendered.filter(x => x.image && ['Hoofdfoto','Verenkleed','In vlucht',"Overige herkenningsfoto's"].includes(x.section)).map(x => x.image);
  assert.equal(own.length, total, `SA-08 ${sid}: number of rendered images differs`);
  assert.equal(new Set(own).size, total, `SA-08 ${sid}: same image displayed twice`);
  assert.deepEqual(new Set(own), new Set(Object.keys(batches[sid].assets)), `SA-08 ${sid}: visible images not identical to audited set`);
  assert.deepEqual(checkSpecies(row, batches[sid], flight), [], `SA-08 ${sid}: audit failed`);
  assert.equal(result.find(x => x.id === sid).photoComplete, false, `SA-08 ${sid}: missing photo roles exist`);
  assert.notEqual(result.find(x => x.id === sid).verdict, 'VERIFIED', `SA-08 ${sid}: incomplete set cannot be fully verified`);
}
assert.equal(flight['/assets/species/plumage/sp017-flight.webp']?.decision, 'uit-rol');
assert.equal(batches.sp017.assets['/assets/species/plumage/sp017-flight.webp'].verdict, 'uit-rol');
assert.equal(rowOf('sp018').heroImage, '/assets/showcase/sp018.webp');
const badFlight = clone(rowOf('sp017'));
badFlight.rendered = badFlight.rendered.map(x => x.image === '/assets/species/plumage/sp017-flight.webp' ? {...x, section:'In vlucht',slot:'neutral'} : x);
assert.ok(checkSpecies(badFlight,batches.sp017,flight).length > 0, 'SA-08 must fail with wrong flight role');
console.log('SA-08 OK: 2 birds, 8 registered images match rendered roles; missing images remain open');

// SA-09: persisted tracker & status represent this same actual photo audit.
const persisted = JSON.parse(readFileSync(new URL('../docs/fotokwaliteit/soortaudit-status.json', import.meta.url), 'utf8'));
const tracker = readFileSync(new URL('../docs/fotokwaliteit/SOORTAUDIT_TRACKER.md', import.meta.url), 'utf8');
assert.equal(persisted.species.filter(r => r.audited).length, audited.length, 'SA-09 status file drift');
for (const id of ['sp017', 'sp018']) {
  const saved = persisted.species.find(r => r.id === id);
  assert.equal(saved.batch, 'M10');
  assert.equal(saved.status.independent, 'NOT TESTED');
  assert.equal(saved.photoComplete, false);
  assert.deepEqual(new Set(saved.assets.map(a => a.image)), new Set(Object.keys(batches[id].assets)));
}
assert.ok(tracker.includes(`| 2 | Afzonderlijk (aangescherpt) gecontroleerd | ${audited.length} (`), 'SA-09 tracker drift');
console.log('SA-09 OK — persistent audit status and tracker aligned');

console.log('Soortaudit: alle controles geslaagd (SA-01..SA-09)');
