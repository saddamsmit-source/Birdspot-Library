// 3D-bouwproef (TEST_ONLY): statische controles op manifest, GLB-bestanden, rechten, zichtbaarheid en service worker.
// Bewijslaag: code. Geen ornithologische of toestelclaim.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync, statSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p.replace(/^\//, ''), root));
const manifest = JSON.parse(read('assets/models3d/manifest.json'));

function parseGlb(buf) {
  assert.equal(buf.readUInt32LE(0), 0x46546C67, 'GLB-magic');
  assert.equal(buf.readUInt32LE(4), 2, 'glTF 2.0');
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
  const bin = buf.subarray(20 + jsonLen + 8);
  const accessor = i => {
    const a = json.accessors[i]; const v = json.bufferViews[a.bufferView];
    const size = { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type];
    const slice = bytes => bin.buffer.slice(bin.byteOffset + v.byteOffset, bin.byteOffset + v.byteOffset + bytes);
    if (a.componentType === 5121) { // genormaliseerde uint8 RGBA → RGB 0..1
      const u = new Uint8Array(slice(a.count * size)); const out = new Float32Array(a.count * 3);
      for (let k = 0; k < a.count; k++) for (let c = 0; c < 3; c++) out[k * 3 + c] = u[k * size + c] / 255;
      return out;
    }
    return new Float32Array(slice(a.count * size * 4));
  };
  return { json, accessor };
}

// 1. Manifest: elk model TEST_ONLY, rechten intern, viewerlicentie aanwezig.
assert.ok(manifest.models.length >= 1);
for (const m of manifest.models) assert.equal(m.guideStatus, 'TEST_ONLY', `${m.id} moet TEST_ONLY blijven tot eigenaarbesluit`);
assert.match(manifest.rights, /Intern gemaakt/);
assert.ok(existsSync(new URL('vendor/three/LICENSE', root)), 'three.js-licentie meegeleverd');
assert.match(read('vendor/three/LICENSE').toString(), /MIT License/);
assert.match(read('vendor/three/aviandra-three.min.js').toString().slice(-400), /SPDX-License-Identifier: MIT/);

// 2. Elk bestand: bestaat, bytes en sha256 kloppen, geldige GLB, alleen eigen data (geen externe URI's of afbeeldingen).
const variantsOf = m => (m.mode === 'pair' ? [...m.a.variants, ...m.b.variants] : m.variants);
for (const m of manifest.models) {
  for (const v of variantsOf(m)) {
    const buf = read(v.file);
    assert.equal(buf.length, v.bytes, `${v.file} bytes`);
    assert.equal(createHash('sha256').update(buf).digest('hex'), v.sha256, `${v.file} sha256`);
    const { json } = parseGlb(buf);
    assert.ok(json.buffers.every(b => !b.uri) && (json.images || []).every(i => !i.uri), `${v.file}: alles ingebed, geen externe URI's`);
    if (v.source === 'artlist') {
      // Artlist (Hyper3D Rodin): getextureerd mesh, texturen ingebed als JPEG; altijd als AI-model gemarkeerd.
      assert.equal(v.aiGenerated, true, `${v.file}: AI-gegenereerd vermeld (Artlist-licentie)`);
      assert.ok(json.images.length === 3 && json.images.every(i => i.mimeType === 'image/jpeg'), `${v.file}: kleur-, ruwheid- en normaaltextuur`);
      if (v.round === 2) {
        assert.deepEqual(json.nodes.map(n => n.name).slice(1), ['tail_fanned', 'tail_closed'], `${v.file}: twee staartstanden`);
        assert.equal(v.tailStates, true);
        assert.ok(buf.length < 1_600_000, `${v.file}: model < 1,6 MB`);
        for (const key of ['staart', 'polsvlek', 'buik']) assert.ok(v.anchors[key].verified === true && v.anchors[key].position.length === 3, `${v.key}: ${key} gecontroleerd anker`);
        assert.ok(!v.unreliable, `${v.key}: geen onbetrouwbare kenmerken meer`);
        // Ronde 2b: staartdekveren als tweede primitief van de romp (dekken de overgang romp → staart).
        assert.equal(json.meshes[0].primitives.length, 2, `${v.file}: romp + staartdekveren`);
      } else {
        assert.equal(json.meshes.length, 1, `${v.file}: één vogel`);
        assert.equal(v.tailStates, false, `${v.file}: één staartstand`);
        assert.ok(buf.length < 1_100_000, `${v.file}: model < 1,1 MB`);
      }
    } else {
      assert.ok(!json.images && !json.textures, `${v.file}: procedureel, geen afbeeldingen`);
      assert.ok(buf.length < 1_000_000, `${v.file}: model < 1 MB`);
    }
  }
}

// 3. IJsvogel: man en vrouw delen exact dezelfde geometrie; alleen de ondersnavelkleur verschilt.
const ij = manifest.models.find(m => m.id === 'sp075-adult');
assert.ok(ij, 'IJsvogelmodel aanwezig');
const male = parseGlb(read(ij.variants.find(v => v.key === 'male').file));
const female = parseGlb(read(ij.variants.find(v => v.key === 'female').file));
const positions = g => g.json.meshes.flatMap(mesh => mesh.primitives.map(p => Buffer.from(g.accessor(p.attributes.POSITION).buffer).toString('hex'))).join('|');
assert.equal(positions(male), positions(female), 'man en vrouw: identieke geometrie');
const colorsOf = (g, name) => g.json.meshes.find(m => m.name === name).primitives.map(p => g.accessor(p.attributes.COLOR_0));
for (const node of ['lichaam', 'vleugels', 'bovensnavel', 'ogen', 'poten', 'tak']) {
  assert.deepEqual(colorsOf(male, node).map(c => [...c]), colorsOf(female, node).map(c => [...c]), `${node}: kleur gelijk tussen man en vrouw`);
}
const reddish = cols => cols.reduce((n, c) => { for (let i = 0; i < c.length; i += 3) if (c[i] > 0.25 && c[i] > c[i + 1] * 2.5 && c[i] > c[i + 2] * 2.5) n++; return n; }, 0);
assert.equal(reddish(colorsOf(male, 'ondersnavel')), 0, 'man: ondersnavel geheel donker');
const lower = female.json.meshes.find(m => m.name === 'ondersnavel').primitives[0];
const pos = female.accessor(lower.attributes.POSITION), col = female.accessor(lower.attributes.COLOR_0);
let minX = Infinity, maxX = -Infinity;
for (let i = 0; i < pos.length; i += 3) { minX = Math.min(minX, pos[i]); maxX = Math.max(maxX, pos[i]); }
let redBase = 0, redTip = 0, nBase = 0, nTip = 0;
for (let i = 0; i < pos.length; i += 3) {
  const f = (pos[i] - minX) / (maxX - minX); const red = col[i] > 0.25 && col[i] > col[i + 1] * 2.5;
  if (f < 0.4) { nBase++; if (red) redBase++; } if (f > 0.8) { nTip++; if (red) redTip++; }
}
assert.ok(redBase / nBase > 0.9, `vrouw: basis ondersnavel oranjerood (${redBase}/${nBase})`);
assert.equal(redTip, 0, 'vrouw: punt ondersnavel donker');
assert.ok(male.json.meshes.find(m => m.name === 'ondersnavel'), 'ondersnavel is een eigen deel (aanwijsbaar)');
assert.ok(ij.anchors.snavelbasis && ij.chips.some(c => c.key === 'snavelbasis' && c.anchor === 'snavelbasis'), 'chip Snavelbasis met anker');
assert.ok(ij.openPoints.length >= 2, 'bekende afwijkingen vastgelegd');

// 3b. Artlist-roofvogelpaar: originelen ongewijzigd bewaard, één vogel per origineel, scène met twee aparte nodes,
//     ware schaal, en kenmerken die Artlist niet natuurgetrouw maakte zijn gemarkeerd (geen aanwijzer).
const pairModel = manifest.models.find(m => m.mode === 'pair');
const artA = pairModel.a.variants.filter(v => v.source === 'artlist'), artB = pairModel.b.variants.filter(v => v.source === 'artlist');
if (artA.length) {
  const log = JSON.parse(read('assets/models3d/artlist-variants.json')).log;
  for (const [sp, file] of [['sp005', 'sp005-buizerd'], ['sp253', 'sp253-ruigpootbuizerd']]) {
    const orig = read(`docs/3d/artlist/original/${file}-artlist-original.glb`);
    assert.equal(createHash('sha256').update(orig).digest('hex'), log[sp].bron_sha256, `${file}: origineel ongewijzigd`);
    const { json } = parseGlb(orig);
    assert.equal(json.meshes.length, 1, `${file}: Artlist leverde één mesh`);
  }
  const scene = parseGlb(read('docs/3d/artlist/scene-buizerd-ruigpoot.glb'));
  assert.equal(scene.json.nodes.length, 2, 'scène: twee nodes');
  assert.deepEqual(scene.json.nodes.map(n => n.name), ['Buizerd_sp005_volwassen', 'Ruigpootbuizerd_sp253_volwassen_vrouwtje']);
  assert.notEqual(scene.json.nodes[0].mesh, scene.json.nodes[1].mesh, 'scène: elke vogel een eigen mesh (afzonderlijk selecteerbaar)');
  const zr = n => { const a = scene.json.accessors[scene.json.meshes[n.mesh].primitives[0].attributes.POSITION]; return [a.min[2] + (n.translation?.[2] || 0), a.max[2] + (n.translation?.[2] || 0), a.max[2] - a.min[2]]; };
  const [b0, b1, bs] = zr(scene.json.nodes[0]), [r0, r1, rs] = zr(scene.json.nodes[1]);
  assert.ok(Math.abs(bs - 1.20) < 0.005 && Math.abs(rs - 1.36) < 0.005, `scène: spanwijdte ${bs.toFixed(3)} / ${rs.toFixed(3)} m`);
  assert.ok(b0 > r1 || r0 > b1, 'scène: vogels overlappen niet');
  const rpb = artB.find(v => v.key === 'artlist-adult-f');
  assert.ok(rpb.unreliable?.polsvlek && rpb.unreliable?.buik, 'Artlist-Ruigpoot: polsvlek en buik gemarkeerd als niet betrouwbaar');
  assert.ok(pairModel.pairs.some(p => p.key === 'artlist') && pairModel.pairs.some(p => p.key === 'artlist-light'));
  for (const v of [...artA, ...artB]) assert.ok(v.anchors?.staart && v.anchors?.polsvlek && v.anchors?.buik, `${v.key}: eigen ankers`);
  // Oud blijft byte-identiek aan ronde 1 (ece720c), zodat de vergelijking oud ↔ nieuw eerlijk is.
  const round1 = Object.fromEntries([...artA, ...artB].filter(v => !v.round).map(v => [v.key, v.sha256.slice(0, 16)]));
  assert.deepEqual(round1, { 'artlist-adult': '2856270de310c581', 'artlist-light-adult': '966a55cf9e490fa1', 'artlist-adult-f': '49b304b3eb77b296' }, 'ronde-1-modellen ongewijzigd');
  // Ronde 2: één scène met twee aparte, selecteerbare vogels (met eigen staart).
  const scene2 = parseGlb(read('docs/3d/artlist/scene-buizerd-ruigpoot-ronde2.glb'));
  assert.deepEqual(scene2.json.nodes.map(n => n.name), ['Buizerd_sp005_volwassen_ronde2', 'Ruigpootbuizerd_sp253_volwassen_vrouwtje_ronde2']);
  assert.notEqual(scene2.json.nodes[0].mesh, scene2.json.nodes[1].mesh);
  assert.ok(pairModel.pairs.some(p => p.key === 'artlist2' && p.a === 'artlist2-adult' && p.b === 'artlist2-adult-f'));
  assert.ok(pairModel.pairs.some(p => p.key === 'artlist2-light' && p.a === 'artlist2-light-adult'));
  // Ronde 2b (1.27.94): kop/borst, staartaanzet op het rompmidden, staartdekveren; bewerkingen gelogd per model.
  const v2 = JSON.parse(read('assets/models3d/artlist2-variants.json'));
  for (const [key, log] of Object.entries(v2.log)) {
    assert.ok(log.R2b_staartdekveren && log.R2b_romp_achterkant, `${key}: ronde-2b-bewerkingen gelogd`);
    const r = log.R2b_romp_achterkant;
    assert.ok(r.y_lo < r.y_mid && r.y_mid < r.y_hi, `${key}: staartaanzet tussen boven- en onderkant romp`);
  }
}

// 4. Zichtbaarheid: index volgt manifest; zonder testmodus geen enkel TEST_ONLY-model in de gewone gids.
const { MODEL3D_INDEX, model3dFor, pair3dFor } = await import(new URL('src/features/species/models3dIndex.js', root));
assert.equal(MODEL3D_INDEX.single.sp075?.status, 'TEST_ONLY');
assert.equal(model3dFor('sp075'), null, 'gewone gids: geen TEST_ONLY-model zonder testmodus');
for (const key of Object.keys(MODEL3D_INDEX.pairs)) assert.equal(pair3dFor(...key.split('|')), null, 'gewone gids: geen TEST_ONLY-paar');
globalThis.localStorage = { _v: { 'aviandra-3d-test': '1' }, getItem(k) { return this._v[k] ?? null; }, setItem(k, v) { this._v[k] = v; }, removeItem(k) { delete this._v[k]; } };
assert.ok(model3dFor('sp075'), 'testmodus: IJsvogel zichtbaar');
delete globalThis.localStorage;

// 5. Service worker: modellen netwerk-eerst, offline alleen uit de opt-in cache; nooit automatisch schrijven of precachen.
const sw = read('sw.js').toString();
const precache = sw.slice(sw.indexOf('const PRECACHE_PATHS'), sw.indexOf('];', sw.indexOf('const PRECACHE_PATHS')));
assert.ok(precache.includes("'src/features/species/model3d.js'") && precache.includes("'src/features/species/models3dIndex.js'"), 'viewercode in precache (klein; modellen niet)');
assert.ok(!/vendor\/three|models3d\/.+\.glb|manifest\.json/.test(precache), 'three.js en modellen niet in de precache');
const route = sw.slice(sw.indexOf('async function model3dResponse'), sw.indexOf('// ── Fetch:'));
assert.ok(route.includes("caches.has(MODELS_CACHE)") && !/\.put\(|caches\.open\(/.test(route), 'modelroute leest alleen de opt-in cache');
const fetchStart = sw.indexOf("self.addEventListener('fetch'");
assert.ok(sw.indexOf('isModel3dAsset(url)', fetchStart) < sw.indexOf("assets/species/audio/", fetchStart), 'modelroute vóór de media-routes');
assert.ok(sw.indexOf('isModel3dAsset(url)', fetchStart) < sw.indexOf('PRECACHE_URLS.includes', fetchStart));
assert.match(sw, /const MODELS_CACHE = 'aviandra-models-v1'/);
const viewer = read('src/features/species/model3d.js').toString();
assert.match(viewer, /export const MODELS_CACHE = 'aviandra-models-v1'/);
assert.equal((viewer.match(/new THREE\.WebGLRenderer/g) || []).length, 1, 'één renderer, ook voor het paar');
assert.ok(/import\(THREE_URL\)/.test(viewer) && !/^import .*aviandra-three/m.test(viewer), 'three.js pas dynamisch geladen');
const detail = read('src/features/species/detailSections.js').toString();
assert.ok(!/model3d\.js'/.test(detail) && !/aviandra-three/.test(detail), 'soortkaart laadt viewer niet mee');
assert.ok(statSync(new URL('src/features/species/models3dIndex.js', root)).size < 3000, 'index klein');

console.log(`MODELS3D-MANIFEST PASS: ${manifest.models.length} model(len), ${manifest.models.flatMap(variantsOf).length} GLB's, TEST_ONLY, man/vrouw één geometrie, opt-in cache`);
