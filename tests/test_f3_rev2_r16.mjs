/** F3-REV2-R16 (Fluiter, Zwartkop, Tuinfluiter): register-, vergelijkings- en audiogrenzen.
 * Structureel bewijs; geen bronrechten-, ornithologische of toesteltest-claim. */
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { SPECIES } from '../src/data/species.js';
import { GUIDE_AUDIO } from '../src/features/species/guideMedia.js';
import { recognitionPanel } from '../src/features/species/detailSections.js';
import { isYearRound } from '../src/data/seasons.js';
import { KNOWLEDGE } from '../src/data/speciesKnowledge.js';
import { LIFE } from '../src/data/speciesLife.js';

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const f3 = read('../docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json');
const byId = new Map(SPECIES.map(s => [s.id, s]));
const R16 = ['sp058', 'sp059', 'sp060'];
const sr = f3.secondReview;

// 1. Batch direct na R15 (A met terugval B vastgelegd), drie soorten; R16b: eigenaarbesluit B vastgelegd, teller consistent.
const batch = sr.batches.find(b => b.round === 'F3-REV2-R16');
assert.deepEqual(batch.species, R16);
assert.equal(sr.batches.find(b => b.round === 'F3-REV2-R15').ownerDecision.status, 'DECIDED');
const records = R16.map(id => f3.records.find(r => r.id === id).F3.secondReview);
for (const r of records) {
  assert.equal(r.round, 'F3-REV2-R16');
  assert.equal(r.status, 'PARTIALLY TESTED');
  assert.equal(r.fullPass, false, 'geen FULL PASS zonder volledig bewijs');
  assert.equal(r.ownerDecision.status, 'DECIDED');
  assert.match(r.ownerDecision.decision, /^B — /);
  assert.ok(r.ownerDecision.remainingOpen.length >= 3, 'resterende punten blijven open');
  assert.ok(existsSync(new URL('../' + r.dossier, import.meta.url)), 'dossier ontbreekt');
  assert.ok(r.materialGaps.length >= 3 && r.materialGaps.some(g => /bewijs nodig|Eigenaarbesluit/.test(g)));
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

// 2. Statusdata R16b: Zwartkop jan-dec na eigenaarakkoord, met toelichting dat overwintering schaars is.
for (const id of R16) assert.equal(byId.get(id).redList, null);
const zk = byId.get('sp059');
assert.equal(zk.statusExtra, 'wintergast');
assert.equal(zk.months, 'jan-dec', 'R16b: eigenaarakkoord 30-11-2026');
assert.equal(zk.status, 'Zomergast, ook wintergast · jaarrond');
assert.ok(isYearRound(zk), 'Zwartkop verdwijnt bij Zonder jaarrondvogels');
assert.match(KNOWLEDGE.sp059.status[0].text, /Overwintering in Nederland is schaars/);
assert.match(LIFE.sp059.migration, /overwintering in Nederland is schaars/);
assert.match(records[1].text.statusAndHabitat, /^PARTIALLY TESTED \(R16b/);
assert.ok(!records[1].materialGaps.some(g => /^Seizoensdata/.test(g)), 'seizoensvoorstel afgehandeld');
assert.equal(byId.get('sp058').months, 'apr-aug');
assert.equal(byId.get('sp060').months, 'apr-sep');

// 3. Vergelijkingen: zes fotoparen, elk met twee foto's, zichtbaar vanuit beide soorten.
const similar = id => recognitionPanel(byId.get(id)).match(/<section class="sd-similar"[\s\S]*?<\/section>/)?.[0] || '';
const photoPanels = (id, partner) => similar(id).replace(/<div class="kb-similar"[\s\S]*$/, '')
  .split('<div class="sd-cmp-panel"').slice(1).filter(p => p.includes(`data-compare-species="${partner}"`));
const PAIRS = [['sp058', 'sp057', 1], ['sp058', 'sp056', 1], ['sp059', 'sp060', 2], ['sp060', 'sp061', 1], ['sp060', 'sp062', 1]];
let total = 0;
for (const [a, b, n] of PAIRS) {
  for (const [x, y] of [[a, b], [b, a]]) {
    const found = photoPanels(x, y);
    assert.equal(found.length, n, `${x}→${y}: ${found.length} panelen, verwacht ${n}`);
    for (const p of found) assert.equal((p.match(/<img /g) || []).length, 2, `${x}→${y}: paneel zonder fotopaar`);
  }
  total += n;
}
assert.equal(total, 6);

// 4. Geen vluchtrol zonder vrije vlucht; 5. geen audio zonder bronbewijs.
for (const r of records) for (const ph of r.photos) assert.doesNotMatch(ph.role, /^In vlucht/, ph.path);
for (const [i, id] of R16.entries()) {
  assert.ok(!GUIDE_AUDIO[id], id + ': geen gidsopname verwacht');
  assert.match(records[i].audio.status, /^OPEN/);
  assert.equal(records[i].audio.candidates.length, 0);
}
assert.match(records[2].photos[0].quality, /^PARTIALLY TESTED .*klein in beeld/);
// 6. R16b-media: Tjiftjaf zonder Flight design.jpg, Fitis alleen zang; beide bewaard in retired, niet in de precache.
const media = read('../assets/species/field-guide-media.json');
assert.ok(!media.poses.sp056, 'Flight design.jpg niet meer onder Overige');
assert.ok(media.retired.sp056.some(x => x.image === '/assets/species/plumage/sp056-flight.webp'));
assert.deepEqual(GUIDE_AUDIO.sp057.map(a => a.audio), ['/assets/species/audio/sp057-song.mp3']);
assert.ok(media.retired.sp057.some(x => x.audio === '/assets/species/audio/sp057-call.mp3'));
assert.ok(!/sp056-flight\.webp|sp057-call\.mp3/.test(recognitionPanel(byId.get('sp056')) + recognitionPanel(byId.get('sp057'))));
const ver = readFileSync(new URL('../sw.js', import.meta.url), 'utf8').match(/APP_VERSION\s*=\s*'1\.27\.(\d+)'/);
assert.ok(ver && Number(ver[1]) >= 81, 'R16b vanaf 1.27.81');
console.log('F3-REV2-R16 structuur PASS: register en teller consistent, R16b-besluit B uitgevoerd (Zwartkop jan-dec, Tjiftjaf-foto en Fitis-roep gearchiveerd), 6 fotoparen in beide richtingen, geen onterechte vluchtrol of audio');
