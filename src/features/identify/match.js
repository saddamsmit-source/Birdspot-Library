import { IDENTIFICATION_TRAITS } from '../../data/identificationTraits.js';
import { isRegularGuideBird } from '../../data/vagrants.js';
import { speciesById, nl } from '../species/guideViews.js';

const fields = ['size', 'legs', 'bill', 'tailLength', 'tailShape', 'habitat', 'behavior'];
const contextFields = new Set(['habitat', 'behavior']);
// Nominal ranges are shown in the UI. The wider bounds accommodate perspective
// and overlap between adjacent field estimates.
const sizeMargins = {
  small: [5, 23], medium: [18, 45], large: [36, 89], veryLarge: [72, 185],
};

function bodySizeClasses(length) {
  if (!length?.endsWith(' cm')) return undefined;
  const values = length.match(/\d+(?:[,.]\d+)?/g)?.map(value => Number(value.replace(',', '.')));
  if (!values?.length) return undefined;
  const min = Math.min(...values), max = Math.max(...values);
  return Object.entries(sizeMargins)
    .filter(([, [lower, upper]]) => max >= lower && min <= upper)
    .map(([key]) => key);
}

function traitValues(value) {
  return [].concat(value ?? []);
}

export function supportedTraitValues(field, records = IDENTIFICATION_TRAITS) {
  return new Set(Object.entries(records).flatMap(([id, traits]) => {
    const bird = speciesById.get(id);
    return bird && isRegularGuideBird(bird) && traits.sources?.length ? traitValues(traits[field]) : [];
  }));
}

export function identifyBirds(choices, records = IDENTIFICATION_TRAITS) {
  const criteria = fields.map(field => {
    const limit = contextFields.has(field) ? 2 : 1;
    return [field, [...new Set(traitValues(choices[field]))].slice(0, limit)];
  }).filter(([, values]) => values.length);
  const colors = [...new Set(choices.colors ?? [])].slice(0, 2);
  if (!criteria.length && !colors.length) return [];

  const results = [];
  for (const [id, traits] of Object.entries(records)) {
    const bird = speciesById.get(id);
    if (!bird || !isRegularGuideBird(bird)) continue;

    const matches = [], contextMatches = {};
    let conflict = false;
    for (const [field, values] of criteria) {
      const known = field === 'size' ? traits.size ?? bodySizeClasses(bird.size?.length)
        : field === 'legs' ? traits.visibleLegClasses ?? traits.legs : traits[field];
      if (!known) continue;
      const documented = traitValues(known);
      const confirmed = values.filter(value => documented.includes(value));
      if (confirmed.length) {
        matches.push(field);
        if (contextFields.has(field)) contextMatches[field] = confirmed;
        continue;
      }
      // Habitats and behavior are supportive clues. A list of visible leg
      // lengths leaves room for changes in the bird's posture or plumage.
      if (contextFields.has(field) || (field === 'legs' && Array.isArray(known))) continue;
      conflict = true;
      break;
    }
    if (conflict) continue;

    // Two colors must be documented together on one bird in one plumage.
    const plumage = colors.length && traits.plumages?.find(item =>
      colors.every(color => item.colors?.includes(color)));
    if (colors.length && !plumage && (colors.length === 2 || traits.plumages?.some(item => item.colors?.length))) continue;
    if (plumage) matches.push('colors');
    if (matches.length) results.push({ bird, matches, contextMatches, plumage: plumage?.label });
  }

  return results.sort((a, b) => b.matches.length - a.matches.length || nl.compare(a.bird.nameNL, b.bird.nameNL)).slice(0, 4);
}
