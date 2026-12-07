import { IDENTIFICATION_TRAITS } from '../../data/identificationTraits.js';
import { isRegularGuideBird } from '../../data/vagrants.js';
import { speciesById, nl } from '../species/guideViews.js';

const fields = ['size', 'legs', 'bill', 'tail', 'behavior'];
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

export function identifyBirds(choices, records = IDENTIFICATION_TRAITS) {
  const criteria = fields.filter(field => choices[field]);
  const colors = [...new Set(choices.colors ?? [])].slice(0, 2);
  if (!criteria.length && !colors.length) return [];

  const results = [];
  for (const [id, traits] of Object.entries(records)) {
    const bird = speciesById.get(id);
    if (!bird || !isRegularGuideBird(bird)) continue;

    const matches = [];
    let conflict = false;
    for (const field of criteria) {
      const known = field === 'size' ? traits.size ?? bodySizeClasses(bird.size?.length)
        : field === 'legs' ? traits.visibleLegClasses ?? traits.legs : traits[field];
      if (!known) continue;
      if (Array.isArray(known)) {
        if (known.includes(choices[field])) {
          matches.push(field);
          continue;
        }
        // A visible leg may be shortened by plumage or posture.
        // Behavior lists describe known behavior, without excluding other behavior.
        if (field !== 'size') continue;
      }
      if (known !== choices[field]) {
        conflict = true;
        break;
      }
      matches.push(field);
    }
    if (conflict) continue;

    // Two colors must be documented together on one bird in one plumage.
    const plumage = colors.length && traits.plumages?.find(item =>
      colors.every(color => item.colors?.includes(color)));
    if (colors.length && !plumage && (colors.length === 2 || traits.plumages?.some(item => item.colors?.length))) continue;
    if (plumage) matches.push('colors');
    if (matches.length) results.push({ bird, matches, plumage: plumage?.label });
  }

  return results.sort((a, b) => b.matches.length - a.matches.length || nl.compare(a.bird.nameNL, b.bird.nameNL)).slice(0, 4);
}
