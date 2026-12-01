import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hasSpeciesModel } from '../src/features/species/model3dEntry.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const { models } = JSON.parse(read('assets/models3d/manifest.json'));

test('only the three approved species offer the 3D entry without a preview flag', () => {
  for (const id of ['sp075', 'sp082', 'sp245']) assert.equal(hasSpeciesModel(id), true);
  assert.equal(hasSpeciesModel('sp253'), false);
  assert.equal(hasSpeciesModel('constructor'), false);
  for (const model of models) {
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
