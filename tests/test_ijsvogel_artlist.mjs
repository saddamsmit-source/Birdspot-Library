import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { showArtlistKingfisher } from '../src/features/species/artlistKingfisher.js';

test('only the Kingfisher appears in approved preview and local environments', () => {
  for (const host of ['localhost', '127.0.0.1', 'birdspot-f2-24-private-preview.vercel.app', 'birdspot-f2-24-private-preview-test123-smittoe.vercel.app']) {
    assert.equal(showArtlistKingfisher('sp075', host), true);
    assert.equal(showArtlistKingfisher('sp253', host), false);
  }
  for (const host of ['saddamsmit-source.github.io', 'birdspot-f2-24-private-preview.vercel.app.example.org', 'birdspot-f2-24-private-preview-test123-external.vercel.app', '']) {
    assert.equal(showArtlistKingfisher('sp075', host), false);
  }
});

test('the offline app shell excludes the optional 3D download', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const shell = sw.match(/const PRECACHE_PATHS = \[([\s\S]*?)\];/)[1];
  assert.match(shell, /artlistKingfisher\.js/);
  assert.doesNotMatch(shell, /models3d|aviandra-three/);
});
