import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { EXTRA_MESSAGES } from '../src/i18n/extraMessages.js';
import { GUIDE_MESSAGES } from '../src/i18n/guideMessages.js';
import { SPECIES } from '../src/data/species.js';
import { guideCopy, recordedSpeciesName, selectLanguage, speciesName, t } from '../src/services/locale.js';
import { periodFromQuery, sightingTerms } from '../src/features/sightings/sightingQuery.js';

function protectedParts(text) {
  return (text.match(/https?:\/\/[^\s]+|\{\w+\}|\bsp\d{3}\b|(?<!\w)\d+(?:(?:[.,:/–—-]\d+)|(?:\s+[–—−-]\s+\d+))*/gu) || []).sort();
}

test('new locale values retain numbers, links, IDs and placeholders', () => {
  for (const dictionary of [EXTRA_MESSAGES, GUIDE_MESSAGES]) {
    for (const [source, translations] of dictionary) {
      assert.ok(translations.en || translations.de, source);
      for (const locale of ['en', 'de']) {
        const target = translations[locale];
        if (target === null) continue;
        assert.ok(target.trim(), locale + ' ' + source);
        assert.deepEqual(protectedParts(target), protectedParts(source), locale + ' ' + source);
      }
    }
  }
});

test('same species IDs and appropriate catalogue text in the three locales', () => {
  const ringNeck = SPECIES.find(bird => bird.id === 'sp362');
  const kingfisher = SPECIES.find(bird => bird.id === 'sp075');
  for (const [locale, bird, grade, audio] of [
    ['nl', 'Ringsnaveleend', 'ondersnavel', 'Speel opname af'],
    ['en', 'Ring-necked Duck', 'lower mandible', 'Play recording'],
    ['de', 'Ringschnabelente', 'Unterschnabel', 'Aufnahme abspielen'],
  ]) {
    selectLanguage(locale);
    assert.equal(speciesName(ringNeck), bird);
    assert.match(guideCopy(kingfisher.plumage.adult_m), new RegExp(grade));
    assert.equal(t('Speel opname af'), audio);
  }
  selectLanguage('en');
  assert.match(guideCopy('Een bronpassage zonder beschikbare vertaling.'), /^<span lang="nl">/);
  selectLanguage('nl');
});

test('English and German dictionaries are available in the offline app shell', () => {
  const worker = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(worker, /'src\/i18n\/extraMessages\.js'/);
  assert.match(worker, /'src\/i18n\/guideMessages\.js'/);
});

test('stored sightings use the current language by species ID and retain legacy user names', () => {
  const bird = SPECIES.find(item => item.id === 'sp075');
  const sighting = { speciesId: bird.id, speciesName: bird.nameNL, date: '2026-03-08' };
  const today = new Date(2026, 2, 8);
  const cases = [
    ['nl', 'IJsvogel', 'vandaag', '8 maart 2026'],
    ['en', 'Common Kingfisher', 'today', '8 March 2026'],
    ['de', 'Eisvogel', 'heute', '8 März 2026'],
  ];
  try {
    for (const [locale, name, query, dateLabel] of cases) {
      selectLanguage(locale);
      assert.equal(recordedSpeciesName(sighting), name);
      assert.equal(recordedSpeciesName({ speciesName: 'Mijn eigen oude registratie' }), 'Mijn eigen oude registratie');
      assert.ok(sightingTerms(sighting, { species: bird }).includes(name));
      assert.ok(sightingTerms(sighting, { species: bird }).includes(dateLabel));
      assert.deepEqual(periodFromQuery(query + ' ' + name, today).range, ['2026-03-08', '2026-03-08']);
    }
    assert.equal(sighting.speciesName, 'IJsvogel');
  } finally {
    selectLanguage('nl');
  }
});
