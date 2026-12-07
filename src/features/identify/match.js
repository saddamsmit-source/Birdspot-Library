import { IDENTIFICATION_TRAITS } from '../../data/identificationTraits.js';
import { speciesById, nl } from '../species/guideViews.js';

const fields = ['size', 'legs', 'bill', 'tail', 'behavior'];

export function identifyBirds(choices, records = IDENTIFICATION_TRAITS) {
  const criteria = fields.filter(field => choices[field]);
  const colors = [...new Set(choices.colors ?? [])];
  if (!criteria.length && !colors.length) return [];

  const results = [];
  for (const [id, traits] of Object.entries(records)) {
    const bird = speciesById.get(id);
    if (!bird) continue;

    const matches = [];
    let conflict = false;
    for (const field of criteria) {
      const known = traits[field];
      if (!known) continue;
      if (Array.isArray(known)) {
        if (known.includes(choices[field])) matches.push(field);
        continue;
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
    if (colors.length && traits.plumages?.some(item => item.colors?.length) && !plumage) continue;
    if (plumage) matches.push('colors');
    if (matches.length) results.push({ bird, matches, plumage: plumage?.label, sources: traits.sources });
  }

  return results.sort((a, b) => b.matches.length - a.matches.length || nl.compare(a.bird.nameNL, b.bird.nameNL)).slice(0, 4);
}
