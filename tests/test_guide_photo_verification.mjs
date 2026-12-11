/**
 * Birdspot — bronaudit gidsfoto's 9-11-2026 (stap 1).
 *  V-01  De hoofdfoto komt niet nog eens voor in een kleedgalerij (Mannetje, Vrouwtje, Juveniel, Volwassen …).
 *  V-02  Soorten waarbij man en vrouw volgens de soortkaart op elkaar lijken, tonen geen foto met geslachtslabel.
 *  V-03  Donsjongen staan niet in de rol Juveniel, maar als eigen foto met label Donsjong(en).
 *  V-04  Bruine Kiekendief: de oude vluchtfoto heeft geen geslacht meer; Mannetje en vergelijking gebruiken een
 *        bevestigd volwassen mannetje.
 *  V-05  Nieuwe hoofdfoto's: bevestigd mannetje volgens de bron, SHA-1, maker, licentie en bron aanwezig,
 *        bestand bestaat als WebP zonder EXIF/XMP, en verschilt van de foto in de galerij Mannetje.
 *  V-06  Drieteenstrandloper: geen ongedocumenteerde leeftijd meer.
 * Starten: node tests/test_guide_photo_verification.mjs
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { SPECIES } from '../src/data/species.js';
import { GUIDE_HEROES, GUIDE_PLUMAGE, GUIDE_POSES } from '../src/features/species/guideMedia.js';
import { GUIDE_PHOTOS } from '../src/features/species/guidePhotos.js';
import { guideCatalogueCover, guideGalleryPhotos, guideHeroPhoto, guidePlumageGroups, recognitionPanel } from '../src/features/species/detailSections.js';
import { guideRecognition } from '../src/features/species/guideRecognition.js';

const root = new URL('../', import.meta.url);
const byId = new Map(SPECIES.map(s => [s.id, s]));
const verified = JSON.parse(readFileSync(new URL('tools/species/verified_heroes_2026-11-09.json', root)));
const media = JSON.parse(readFileSync(new URL('assets/species/field-guide-media.json', root)));
const pictured = new Set([...Object.keys(GUIDE_PHOTOS), ...Object.keys(GUIDE_POSES), ...Object.keys(GUIDE_PLUMAGE)]);

// V-01
let checked = 0;
for (const id of pictured) {
  const s = byId.get(id); if (!s) continue;
  const hero = guideHeroPhoto(id)?.image;
  for (const g of guidePlumageGroups(s)) {
    assert.ok(!g.photos.some(p => p.image === hero), `Hoofdfoto herhaald in galerij ${g.key}: ${id}`);
  }
  checked++;
}
assert.ok(checked >= 130, `te weinig kaarten gecontroleerd: ${checked}`);
console.log(`V-01 OK — ${checked} kaarten zonder herhaalde hoofdfoto`);

// V-02
for (const id of ['sp005', 'sp009', 'sp020']) {
  assert.equal(byId.get(id).guideReview?.similarSexes, true, `${id} hoort 'man en vrouw lijken op elkaar' te hebben`);
  const all = [GUIDE_PHOTOS[id], ...(GUIDE_POSES[id] || []), ...Object.values(GUIDE_PLUMAGE[id] || {})].filter(p => p?.image);
  assert.deepEqual(all.filter(p => p.sex).map(p => p.image), [], `Geslachtslabel bij ${id}`);
  const html = recognitionPanel(byId.get(id));
  assert.ok(!/data-plumage="adult_[mf]"/.test(html), `Galerij Mannetje/Vrouwtje bij ${id}`);
}
for (const id of ['sp002', 'sp003', 'sp004']) {
  const bird = byId.get(id);
  const groups = guidePlumageGroups(bird);
  const adult = groups.find(group => group.key === 'adult');
  assert.ok(adult?.heroRef, `${id}: verwijzing naar volwassen hoofdfoto ontbreekt`);
  assert.equal(adult.badge, 'Man en vrouw lijken op elkaar');
  assert.equal(groups.find(group => group.key === 'juv')?.photos.length, 1);
  assert.ok(!groups.some(group => ['adult_m', 'adult_f'].includes(group.key)));
}
assert.equal(guideHeroPhoto('sp004').image, '/assets/species/plumage/sp004-adult-crop.webp');
assert.ok(!recognitionPanel(byId.get('sp003')).includes('/assets/species/plumage/sp003-flight.webp'));
console.log('V-02 OK — neutrale volwassen gidsrollen, zonder verzonnen geslachtslabels');

// V-03
for (const [id, label] of [['sp078', 'Donsjong'], ['sp086', 'Donsjong'], ['sp128', 'Donsjongen']]) {
  assert.equal(GUIDE_PLUMAGE[id]?.juv, undefined, `Donsjong nog in rol Juveniel: ${id}`);
  const chick = (GUIDE_POSES[id] || []).find(p => p.age === 'chick');
  assert.equal(chick?.label, label, `Donsjong ontbreekt: ${id}`);
}
// Meerkoet en Bergeend hebben inmiddels een bevestigde, volgroeide juveniele foto; Grauwe Gans nog niet
// (alle gevonden kandidaten waren donskuikens) — de galerij blijft daar leeg tot er een goede foto is.
for (const id of ['sp078', 'sp128']) {
  const juv = guidePlumageGroups(byId.get(id)).find(g => g.key === 'juv');
  assert.ok(juv?.photos.length === 1, `Juveniele foto ontbreekt bij ${id}`);
  assert.equal(juv.photos[0].age, 'juvenile', `Verkeerde leeftijd in Juveniel-galerij: ${id}`);
}
assert.ok(!guidePlumageGroups(byId.get('sp086')).find(g => g.key === 'juv')?.photos.length,
  'Juveniel-galerij bij sp086 hoort nog leeg te zijn (geen kandidaat gevonden)');
console.log('V-03 OK — donsjongen apart gelabeld; Meerkoet en Bergeend hebben nu ook een juveniele foto');

// V-04
assert.equal(GUIDE_PHOTOS.sp173.sex, undefined);
assert.equal(GUIDE_PLUMAGE.sp173.adult_m.sex, 'male');
assert.notEqual(GUIDE_PLUMAGE.sp173.adult_m.image, GUIDE_PHOTOS.sp173.image);
assert.ok(!GUIDE_PLUMAGE.sp173.adult_m.reuseGuidePhoto);
const harrier = recognitionPanel(byId.get('sp249'));
assert.ok(!harrier.includes('data-guide-image="/assets/species/sp173.webp"') ||
  !/Bruine Kiekendief<\/strong>\s*<span[^>]*>Mannetje/.test(harrier), 'Vergelijking toont nog de oude vluchtfoto als mannetje');
console.log('V-04 OK — Bruine Kiekendief mannetje bevestigd');

// V-05
let heroes = 0;
for (const v of verified) {
  const all = [...(GUIDE_POSES[v.species] || []), ...Object.values(GUIDE_PLUMAGE[v.species] || {})];
  const active = all.find(p => p.image === v.target);
  const archived = media.retired[v.species]?.find(p => p.image === v.target);
  const e = active || archived;
  assert.ok(e, `Geïmporteerde foto niet geregistreerd: ${v.target}`);
  assert.equal(e.sex, 'male'); assert.equal(e.source, v.source); assert.equal(e.author, v.author); assert.equal(e.license, v.license);
  assert.match(e.sha1, /^[0-9a-f]{40}$/); assert.match(e.verification, /mannetje/i);
  assert.equal(e.latin, byId.get(v.species).nameSci, `Wetenschappelijke naam ${v.species}`);
  const file = new URL(v.target.slice(1), root);
  assert.ok(existsSync(file), `Bestand ontbreekt: ${v.target}`);
  const bytes = readFileSync(file);
  assert.equal(bytes.subarray(8, 12).toString(), 'WEBP');
  assert.ok(!bytes.includes('EXIF') && !bytes.includes('XMP '), `Metadata in ${v.target}`);
  if (v.role === 'hero') {
    // sp018 is a documented 12-11 owner-scope quality change: the existing, source-verified
    // male showcase image is now the hero. Preserve the 09-11 import's historical 'hero'
    // role and source evidence, but show its original binary only as a second male portrait.
    const blackWoodpeckerUpgrade = v.species === 'sp018';
    // sp075 owner-directed role swap on 28-11: reuse the earlier source-matched male portrait.
    const kingfisherUpgrade = v.species === 'sp075';
    const currentHero = blackWoodpeckerUpgrade
      ? GUIDE_PHOTOS.sp018
      : kingfisherUpgrade
        ? all.find(p => p.image === '/assets/species/plumage/sp075-male-review.webp')
        : (archived ? all.find(p => p.image === archived.replacedBy) : active);
    assert.ok(currentHero, `Actuele hoofdfoto ontbreekt: ${v.species}`);
    assert.equal(GUIDE_HEROES[v.species], currentHero.image, `Hoofdfoto niet ingesteld: ${v.species}`);
    assert.equal(guideHeroPhoto(v.species).image, currentHero.image);
    assert.equal(currentHero.sex, 'male');
    assert.equal(currentHero.latin, byId.get(v.species).nameSci);
    if (blackWoodpeckerUpgrade) {
      assert.equal(v.target, '/assets/species/plumage/sp018-hero-male.webp');
      assert.equal(currentHero.image, '/assets/showcase/sp018.webp');
      assert.equal(currentHero.author, 'xulescu_g');
      assert.equal(currentHero.license, 'CC BY-SA 2.0');
      assert.ok(currentHero.source.includes('Dryocopus_martius'));
      assert.ok(active && !archived, 'Original imported male portrait must stay in the active registry');
      assert.notEqual(currentHero.source, active.source, 'Two different source photographs required');
    } else if (kingfisherUpgrade) {
      assert.equal(v.target, '/assets/species/plumage/sp075-hero-male.webp');
      assert.equal(currentHero.image, '/assets/species/plumage/sp075-male-review.webp');
      assert.equal(currentHero.author, 'Andy Morffew');
      assert.equal(currentHero.license, 'CC BY 2.0');
      assert.ok(currentHero.source.includes('19636115768'));
      assert.ok(active && !archived, 'Original male portrait and historical evidence retained');
      assert.notEqual(currentHero.source, active.source);
      const currentBytes = readFileSync(new URL(currentHero.image.slice(1), root));
      assert.equal(currentBytes.subarray(8, 12).toString(), 'WEBP');
      assert.ok(!currentBytes.includes('EXIF') && !currentBytes.includes('XMP '));
      // Same exact local photo reviewed against source on 19-11 (R21 visual-review.json).
      assert.equal(createHash('sha256').update(currentBytes).digest('hex'),
        'f9b966c7940609df4404086513eddbdfd67bc42c6a83f8462572449ba6ee0cf6');
    } else if (archived) {
      assert.ok(!active && archived.retiredReason, `Vervangen hoofdfoto staat nog actief: ${v.target}`);
      assert.ok(currentHero.source && currentHero.author && currentHero.license);
      assert.match(currentHero.sha1, /^[0-9a-f]{40}$/);
    }
    const male = guidePlumageGroups(byId.get(v.species)).find(g => g.key === 'adult_m');
    assert.ok(male?.photos.length, `Galerij Mannetje leeg na nieuwe hoofdfoto: ${v.species}`);
    assert.ok(male.photos.every(p => p.image !== currentHero.image), 'Hoofdfoto mag niet in de kleedgalerij worden herhaald');
    if (blackWoodpeckerUpgrade || kingfisherUpgrade) {
      assert.equal(male.photos.filter(p => p.image === v.target).length, 1, 'Imported original must remain visible once under Mannetje');
    }
    heroes++;
  }
}
console.log(`V-05 OK — ${heroes} nieuwe hoofdfoto's, ${verified.length} imports met bron, SHA-1 en zonder EXIF`);

// V-06
const sanderling = (GUIDE_POSES.sp152 || []).find(p => p.image.endsWith('sp152-flight.webp'));
assert.equal(sanderling.age, undefined); assert.ok(!/jonge|juveniel/i.test(sanderling.label + sanderling.alt));
console.log('V-06 OK — geen ongedocumenteerde leeftijd');

// V-07 — the Holenduif sequence combines five illustrations with an existing guide photo.
const stockDove = byId.get('sp003');
const guideFlight = GUIDE_POSES.sp003.find(photo => photo.flight);
const expected = [
  '/assets/species/illustrations/sp003/01.webp',
  '/assets/species/illustrations/sp003/02.webp',
  '/assets/species/illustrations/sp003/03.webp',
  '/assets/species/plumage/sp003-flight-open-sky.webp',
  '/assets/species/illustrations/sp003/05.webp',
  '/assets/species/illustrations/sp003/06.webp',
];
const { entries, rows } = guideRecognition(stockDove, guideGalleryPhotos(stockDove));
assert.deepEqual(entries.slice(0, 6).map(entry => entry.id), expected);
assert.equal(entries[3].photo, guideFlight);
assert.equal(entries[3].galleryRole, 'flight');
assert.equal(entries[3].photo.aiGenerated, undefined);
assert.equal(entries.filter(entry => entry.id === guideFlight.image).length, 1);
assert.equal(rows.find(row => row.key === 'flight').photos[0].photo, guideFlight);
assert.ok(entries.some(entry => entry.id === GUIDE_PHOTOS.sp003.image));
assert.ok(entries.some(entry => entry.photo === GUIDE_POSES.sp003.find(photo => photo.age === 'juvenile')));
assert.ok(entries.filter(entry => entry.photo.aiGenerated).every(entry => entry.photo.visibleCredit === 'AI · Artlist'));
console.log('V-07 OK — vijf Holenduifillustraties en de echte vluchtfoto in de gekozen volgorde');

// V-08 — the Collared Dove test sequence must never take over source-photo recognition roles.
const collaredDove = byId.get('sp004');
const collaredGallery = guideRecognition(collaredDove, guideGalleryPhotos(collaredDove));
const collaredIllustrations = collaredGallery.entries.slice(0, 6);
assert.deepEqual(collaredIllustrations.map(entry => entry.id),
  ['01', '02', '03', '04', '05', '06'].map(shot => `/assets/species/illustrations/sp004/${shot}.webp`));
assert.equal(guideCatalogueCover('sp004'), collaredIllustrations[0].photo);
assert.ok(collaredIllustrations.every(({photo, roles}) => photo.aiGenerated &&
  photo.visibleCredit === 'AI · Artlist' && photo.reference?.author && photo.reference?.licenseUrl &&
  photo.reference?.source && !photo.sex && roles.length === 0));
const collaredFlightIllustration = collaredIllustrations[3].photo;
const collaredFlightPhoto = GUIDE_POSES.sp004.find(photo => photo.flight);
assert.equal(collaredFlightIllustration.file, 'sp004_04_in_vlucht_staarttekening.png');
assert.equal(collaredFlightIllustration.sourceSha256, '42930a768cbf17aabd31f3f20d31672f2b9b013c4ad92ff19b9208d852c8d734');
assert.equal(collaredFlightIllustration.reference.author, 'Florian Pépellin');
assert.equal(collaredFlightIllustration.reference.source, collaredFlightPhoto.source);
assert.equal(collaredFlightIllustration.license, 'CC BY-SA 4.0');
assert.equal(collaredFlightIllustration.licenseUrl, 'https://creativecommons.org/licenses/by-sa/4.0/');
assert.ok(collaredGallery.rows.find(row => row.key === 'flight').photos.some(entry => entry.photo === collaredFlightPhoto));
assert.ok(collaredGallery.rows.find(row => row.key === 'juv').photos.some(entry => entry.photo === GUIDE_POSES.sp004.find(photo => photo.age === 'juvenile')));
console.log('V-08 OK — zes Turkse Tortelillustraties, gelijk delen voor de vlucht en behoud van echte herkenningsfoto’s');
const sparrowhawk = byId.get('sp006');
const sparrowhawkGallery = guideRecognition(sparrowhawk, guideGalleryPhotos(sparrowhawk));
const sparrowhawkIllustrations = sparrowhawkGallery.entries.slice(0, 7);
assert.deepEqual(sparrowhawkIllustrations.map(entry => entry.id),
  ['01', '02', '03', '04', '05', '06', '07'].map(shot => `/assets/species/illustrations/sp006/${shot}.webp`));
assert.deepEqual(sparrowhawkIllustrations.map(entry => entry.roles),
  [['adult_m'], ['adult_f'], ['juv'], ['flight','adult_m'], ['flight','adult_f'], ['flight','juv'], ['habitat','flight']]);
assert.equal(guideCatalogueCover('sp006'), sparrowhawkIllustrations[0].photo);
assert.ok(sparrowhawkIllustrations.every(({photo}) =>
  photo.aiGenerated && photo.visibleCredit === 'AI · Artlist' && photo.licenseUrl && !photo.reference));
assert.equal(sparrowhawkGallery.entries.filter(entry => entry.id === sparrowhawkIllustrations[0].id).length, 1);
assert.ok(sparrowhawkGallery.rows.find(row => row.key === 'adult_m').photos.includes(sparrowhawkIllustrations[0]));
assert.ok(sparrowhawkGallery.entries.some(entry => entry.id.endsWith('/sp006-juv.webp') && !entry.photo.aiGenerated));
assert.ok(sparrowhawkGallery.entries.some(entry => entry.id.endsWith('/sp006-flight.webp') && !entry.photo.aiGenerated));
console.log('V-09 OK — zeven Sperwerillustraties, manrol deelt hoofdfoto, echte gidsfoto’s behouden');

const goshawk = byId.get('sp007');
const goshawkGallery = guideRecognition(goshawk, guideGalleryPhotos(goshawk));
const approvedGoshawkShots = ['01', '02', '03', '04'].map(shot => `/assets/species/illustrations/sp007/${shot}.webp`);
const goshawkIllustrations = goshawkGallery.entries.filter(({photo}) => photo.aiGenerated);
assert.deepEqual(goshawkIllustrations.map(entry => entry.id), approvedGoshawkShots);
assert.deepEqual(goshawkGallery.entries.slice(0, 4).map(entry => entry.id), approvedGoshawkShots);
assert.deepEqual(goshawkIllustrations.map(entry => entry.roles),
  [['adult_m'], ['adult_f'], ['juv'], ['flight', 'adult_m']]);
assert.equal(guideCatalogueCover('sp007'), goshawkIllustrations[0].photo);
assert.ok(goshawkIllustrations.every(({photo}) =>
  photo.visibleCredit === 'AI · Artlist' && photo.licenseUrl && !photo.reference && /^[a-f0-9]{64}$/.test(photo.sourceSha256)));
for (const path of ['sp007-juv.webp', 'sp007-male-flight.webp', 'sp007-adult_f.webp']) {
  assert.ok(goshawkGallery.entries.some(entry => entry.id.endsWith('/' + path) && !entry.photo.aiGenerated), path);
}
console.log('V-10 OK — vier goedgekeurde Havikillustraties en echte gidsfoto’s behouden');
console.log('Bronaudit stap 1: alle controles geslaagd');
