import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { hasSpeciesModel } from '../src/features/species/model3dEntry.js';
import { egretModel } from '../src/features/species/model3dEgret.js';
import { egretPoint } from '../src/features/species/model3dEgretShape.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const { models } = JSON.parse(read('assets/models3d/manifest.json'));

test('only approved species offer the 3D entry without a preview flag', () => {
  const approved = new Set(['sp005', 'sp016', 'sp017', 'sp018', 'sp019', 'sp020', 'sp029', 'sp030', 'sp031', 'sp032', 'sp063', 'sp064', 'sp075', 'sp082', 'sp245', 'sp253']);
  const released = new Set();
  for (const id of approved) assert.equal(hasSpeciesModel(id), true);
  assert.equal(hasSpeciesModel('constructor'), false);
  for (const model of models) {
    if (model.guideStatus === 'TEST_ONLY') {
      assert.equal(hasSpeciesModel(model.species), false);
      assert.equal(model.mode, 'single');
      continue;
    }
    assert.equal(model.guideStatus, 'RELEASED');
    const birds = model.mode === 'single' ? [model] : [model.a, model.b];
    for (const bird of birds) {
      released.add(bird.species);
      assert.equal(hasSpeciesModel(bird.species), true);
      const sexFiles = (bird.sexes ?? []).filter(sex => sex.file);
      for (const variant of [...bird.variants, ...sexFiles]) {
        const bytes = read(variant.file);
        assert.equal(bytes.toString('ascii', 0, 4), 'glTF');
        assert.equal(bytes.readUInt32LE(4), 2);
        assert.equal(bytes.readUInt32LE(8), bytes.length);
      }
    }
  }
  assert.deepEqual(released, approved);
});

test('kingfisher snapshots match the accepted assets', () => {
  const hashes = {
    'sp075-tripo-man.glb': '78d983df116e7df068ab5f28427b5d7170f034b2798ba14f9f4f43261a6b1ec3',
    'sp075-tripo-vrouw.glb': 'ece975a26c2ffcccb8ed1a2fa08bae58666ddbcecddf8a5dc7a5d34139134d81',
    'ijsvogel.jpg': 'eb91a59ede8fbe19293ce19ee79d9b231cc4579b1675cd88875cbcaaaca293bb',
  };
  for (const [file, hash] of Object.entries(hashes)) {
    assert.equal(createHash('sha256').update(read('assets/models3d/' + file)).digest('hex'), hash);
  }
});

test('egrets vary anatomical proportions and retain their textured source in both seasons', () => {
  const sexes = (species, ...point) => ['male', 'female'].map(sex => egretPoint(species, sex, 'tripo', ...point));
  for (const [name, species, knee, flank] of [
    ['kleine-zilverreiger', 'sp082', .147, .30],
    ['koereiger', 'sp245', .092, .23],
  ]) {
    const model = egretModel(models, name);
    assert.deepEqual(model.variants.map(variant => variant.label), ['Broedkleed', 'Buiten broedkleed']);
    assert.ok(model.variants.every(variant => variant.file.endsWith(`${species}-tripo-hoofdkleed.glb`)));
    const [, loweredKnee] = sexes(species, .021, knee, -.035);
    const [, narrowerFlank] = sexes(species, .01, flank, .071);
    const [foot, femaleFoot] = sexes(species, .056, .008, -.048);
    assert.ok(loweredKnee[1] < knee && narrowerFlank[2] < .071);
    assert.ok(foot.every((coordinate, i) => Math.abs(coordinate - femaleFoot[i]) < 1e-8), 'The toes keep their original scale');
  }
  const root = sexes('sp082', .127, .487, .005);
  const tips = sexes('sp082', .222, .464, .002);
  const billLength = tips.map((tip, index) => Math.hypot(...tip.map((value, i) => value - root[index][i])));
  assert.ok(billLength[1] < billLength[0] * .95);
  const [chest, shorterPlumes] = sexes('sp245', .093, .25, 0);
  assert.ok(shorterPlumes[0] < chest[0] && shorterPlumes[1] > chest[1]);
});

test('both kingfishers use the same geometry and distinct colour textures', () => {
  function meshAndTexture(path) {
    const bytes = read(path);
    const length = bytes.readUInt32LE(12);
    const model = JSON.parse(bytes.toString('utf8', 20, 20 + length));
    const binary = bytes.subarray(28 + length);
    const view = index => {
      const { byteOffset = 0, byteLength } = model.bufferViews[index];
      return binary.subarray(byteOffset, byteOffset + byteLength);
    };
    return {
      accessors: model.accessors.map(attribute => view(attribute.bufferView)),
      albedo: view(model.images[0].bufferView),
    };
  }
  const kingfisher = models.find(model => model.id === 'ijsvogel');
  const a = meshAndTexture(kingfisher.a.variants[0].file);
  const b = meshAndTexture(kingfisher.b.variants[0].file);
  assert.deepEqual(a.accessors, b.accessors);
  assert.notDeepEqual(a.albedo, b.albedo);
});

test('the offline app shell excludes optional images and three.js', () => {
  const sw = read('sw.js').toString('utf8');
  const shell = sw.match(/const PRECACHE_PATHS = \[([\s\S]*?)\];/)[1];
  assert.match(shell, /model3dEntry\.js/);
  assert.doesNotMatch(shell, /assets\/models3d|aviandra-three/);
});
