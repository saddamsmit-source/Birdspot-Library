import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { hasSpeciesModel } from '../src/features/species/model3dEntry.js';

// sha256 van de goedgekeurde GLB's op PR #433 (0f6d946).
const APPROVED = { man: '78d983df116e7df068ab5f28427b5d7170f034b2798ba14f9f4f43261a6b1ec3', vrouw: 'ece975a26c2ffcccb8ed1a2fa08bae58666ddbcecddf8a5dc7a5d34139134d81', sp082t: '648bceeeba423fdd0c5874d57ceb37731369fe65b07a3dd079948029495533a1', sp082r: '93c0dfc990afe1fd948e743e49dd4bae50d36fb89c1674122b8d685099ef2b01', sp082w: '22b4991790720edf234ac8e5dfab12cf94388af084e63eda5e52a3c4689b5287', sp245t: '7e63870d67e296570717fdce835133ee9d07a80a191546305d71c6777f899c65', sp245r: 'c1e9b9c8a50ab03c3fd2b680f8dc3940009800441e4ed47486aa4718f59065eb', sp245w: '146a4199d1ce00b37a0489a2e1462b8087389a171634c5af9a862c8edc903443' };
const read = path => readFileSync(new URL('../' + path, import.meta.url));
const { models } = JSON.parse(read('assets/models3d/manifest.json'));

test('only the three approved species offer the 3D entry without a preview flag', () => {
  for (const id of ['sp075', 'sp082', 'sp245']) assert.equal(hasSpeciesModel(id), true);
  assert.equal(hasSpeciesModel('sp253'), false);
  assert.equal(hasSpeciesModel('constructor'), false);
  for (const model of models.filter(m => m.guideStatus !== 'TEST_ONLY')) {
    assert.equal(model.guideStatus, 'RELEASED');
    for (const bird of [model.a, model.b]) {
      assert.equal(hasSpeciesModel(bird.species), true);
      for (const variant of bird.variants) {
        const bytes = read(variant.file);
        assert.equal(bytes.toString('ascii', 0, 4), 'glTF');
        assert.equal(bytes.readUInt32LE(4), 2);
        assert.equal(bytes.readUInt32LE(8), bytes.length);
      }
    }
  }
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

test('raptors stay TEST_ONLY and hidden without the test flag; approved models unchanged', () => {
  const raptors = models.find(m => m.id === 'roofvogels');
  assert.equal(raptors.guideStatus, 'TEST_ONLY');
  assert.equal(hasSpeciesModel('sp005'), false);
  assert.equal(hasSpeciesModel('sp253'), false);
  assert.deepEqual(models.filter(m => m.guideStatus === 'RELEASED').map(m => m.id).sort(), ['ijsvogel', 'reigers']);
  for (const bird of [raptors.a, raptors.b]) for (const v of bird.variants) {
    assert.equal(v.aiGenerated, true, `${v.key}: AI-vermelding`);
    const bytes = read(v.file);
    assert.equal(bytes.length, v.bytes);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), v.sha256);
    for (const k of raptors.chips.map(c => c.anchor)) assert.ok(v.anchors[k]?.position?.length === 3, `${v.key}: anker ${k}`);
  }
  assert.ok(/volwassen vrouwtje/.test(raptors.b.variants[0].label), 'Ruigpoot benoemd als volwassen vrouwtje');
  // De drie goedgekeurde soorten blijven byte-identiek aan PR #433 (0f6d946).
  const approved = {
    'assets/models3d/sp075-tripo-man.glb': APPROVED.man, 'assets/models3d/sp075-tripo-vrouw.glb': APPROVED.vrouw,
    'assets/models3d/sp082-tripo-hoofdkleed.glb': APPROVED.sp082t, 'assets/models3d/sp082-rodin-broedkleed.glb': APPROVED.sp082r, 'assets/models3d/sp082-egret-winter-detail.glb': APPROVED.sp082w,
    'assets/models3d/sp245-tripo-hoofdkleed.glb': APPROVED.sp245t, 'assets/models3d/sp245-rodin-broedkleed.glb': APPROVED.sp245r, 'assets/models3d/sp245-egret-winter-detail.glb': APPROVED.sp245w,
  };
  for (const [file, sha] of Object.entries(approved)) assert.equal(createHash('sha256').update(read(file)).digest('hex'), sha, file);
});
