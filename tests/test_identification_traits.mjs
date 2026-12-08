import assert from 'node:assert/strict';
import test from 'node:test';
import { IDENTIFICATION_TRAITS } from '../src/data/identificationTraits.js';
import { identifyBirds, supportedTraitValues } from '../src/features/identify/match.js';
import { speciesById } from '../src/features/species/guideViews.js';

test('verified traits use existing IDs and one plumage per combined color match', () => {
  for (const [id, traits] of Object.entries(IDENTIFICATION_TRAITS)) {
    assert.ok(speciesById.has(id));
    assert.ok(traits.sources?.length && traits.sources.every(source => source.startsWith('https://')));
  }
  assert.deepEqual(identifyBirds({ colors: ['black', 'brown'] }, { sp045: IDENTIFICATION_TRAITS.sp045 }), []);
  assert.deepEqual(identifyBirds({ colors: ['black', 'brown'], size: 'small' }, { sp043: { size: 'small' } }), []);
  assert.deepEqual(identifyBirds({ colors: ['blue', 'yellow'] }).map(result => result.bird.id), ['sp030']);
});

test('adjacent body lengths, uncertain legs and catalog exclusions follow the field filters', () => {
  for (const size of ['medium', 'large']) {
    assert.equal(identifyBirds({ size }, { sp098: IDENTIFICATION_TRAITS.sp098 })[0]?.bird.id, 'sp098');
  }
  assert.equal(identifyBirds({ legs: 'veryLong' }, { sp170: IDENTIFICATION_TRAITS.sp170 })[0]?.bird.id, 'sp170');
  assert.deepEqual(identifyBirds({ legs: 'short', bill: 'long' }, { sp170: IDENTIFICATION_TRAITS.sp170 })[0]?.matches, ['bill']);
  assert.equal(identifyBirds({ bill: 'long' }, { sp362: { bill: 'long' } }).length, 0);
});

test('known contradictions exclude and missing fields receive no points', () => {
  const match = identifyBirds({ bill: 'conical', legs: 'short' }, {
    sp043: { bill: 'conical', legs: 'short' },
    sp045: { bill: 'conical' },
    sp021: { bill: 'conical', legs: 'long' },
    sp029: {},
    imaginary: { bill: 'conical', legs: 'short' },
  });
  assert.deepEqual(match.map(result => [result.bird.id, result.matches]), [
    ['sp043', ['legs', 'bill']], ['sp045', ['bill']],
  ]);
});

test('only four unique candidates and no candidates without selected evidence', () => {
  const match = identifyBirds({ colors: ['white'] });
  assert.equal(match.length, 4);
  assert.equal(new Set(match.map(result => result.bird.id)).size, 4);
  assert.deepEqual(identifyBirds({}), []);
});

test('all new filter choices are backed by existing eligible species and sources', () => {
  const expected = {
    tailLength: ['short', 'medium', 'long'],
    tailShape: ['straight', 'rounded', 'pointed', 'forked'],
    habitat: ['woods', 'parksGardens', 'towns', 'farmland', 'freshwater', 'reedMarsh', 'coast', 'heathDunes'],
    behavior: ['swims', 'wades', 'soars', 'dives', 'climbsTrunk', 'hovers', 'groundFeeds', 'aerialInsects'],
  };
  for (const [field, values] of Object.entries(expected)) {
    assert.deepEqual(supportedTraitValues(field), new Set(values));
  }
  assert.deepEqual(supportedTraitValues('habitat', {
    sp362: { sources: ['https://example.test/guide'], habitat: ['woods'] },
    sp045: { habitat: ['woods'] },
  }), new Set());
});

test('tail length and shape can confirm the same species independently', () => {
  const results = identifyBirds({ tailLength: 'long', tailShape: 'forked' });
  const [swallow] = results;
  assert.equal(swallow?.bird.id, 'sp114');
  assert.deepEqual(swallow?.matches, ['tailLength', 'tailShape']);
  assert.ok(results.some(result => result.bird.id === 'sp021' && result.matches.length === 1));
  assert.ok(!results.some(result => result.bird.id === 'sp004'));
  assert.equal(identifyBirds({ tailShape: 'pointed' })[0]?.bird.id, 'sp131');
  assert.equal(identifyBirds({ tailLength: 'medium' })[0]?.bird.id, 'sp045');
});

test('up to two context choices can support a species without implying other matches', () => {
  const records = {
    sp075: { bill: 'long', habitat: ['freshwater'], behavior: ['dives'] },
    sp081: { bill: 'long', habitat: ['farmland'] },
    sp082: { bill: 'long', habitat: ['coast', 'freshwater'], behavior: ['swims'] },
    sp055: { bill: 'fine', habitat: ['freshwater'], behavior: ['dives'] },
  };
  const choices = { bill: 'long', habitat: ['freshwater', 'freshwater', 'coast', 'woods'], behavior: ['swims', 'dives', 'hovers'] };
  const matches = identifyBirds(choices, records);
  assert.deepEqual(matches.map(({ bird, matches }) => [bird.id, matches]), [
    ['sp075', ['bill', 'habitat', 'behavior']],
    ['sp082', ['bill', 'habitat', 'behavior']],
    ['sp081', ['bill']],
  ]);
  assert.deepEqual(matches.map(item => item.contextMatches), [
    { habitat: ['freshwater'], behavior: ['dives'] },
    { habitat: ['freshwater', 'coast'], behavior: ['swims'] },
    {},
  ]);
  assert.deepEqual(identifyBirds({ habitat: [], behavior: [] }), []);
  assert.deepEqual(identifyBirds({ habitat: ['unknown'], behavior: ['unknown'] }), []);
});
