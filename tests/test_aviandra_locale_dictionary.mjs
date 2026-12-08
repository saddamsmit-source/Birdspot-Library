import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { EXTRA_MESSAGES } from '../src/i18n/extraMessages.js';
import { GUIDE_MESSAGES } from '../src/i18n/guideMessages.js';
import { SPECIES } from '../src/data/species.js';
import { guideCopy, selectLanguage, speciesName, t } from '../src/services/locale.js';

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
