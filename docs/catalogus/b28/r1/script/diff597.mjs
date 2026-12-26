// B28-R1: vergelijk alle soortrecords, Leefwijze, kennisprofielen, vergelijkingsdata, suggesties en kaart tussen twee boomstructuren.
// Gebruik: node diff597.mjs <voor-root> <na-root>
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const [voorRoot, naRoot] = process.argv.slice(2);
const load = async (root, rel) => import(pathToFileURL(path.join(root, rel)).href);

async function snapshot(root) {
  const { SPECIES } = await load(root, 'src/data/species.js');
  const { LIFE } = await load(root, 'src/data/speciesLife.js');
  const { KNOWLEDGE, KNOWLEDGE_SOURCES } = await load(root, 'src/data/speciesKnowledge.js');
  const { GUIDE_COMPARISONS } = await load(root, 'src/features/species/guideComparisons.js');
  const { DISTRIBUTION } = await load(root, 'src/data/speciesDistribution.js');
  const mm = await load(root, 'src/data/speciesMonthMaps.js');
  const { EXTRA_MONTH_MAPS } = await load(root, 'src/data/speciesExtraMonthMaps.js');
  let suggestions = null, suggestErr = null;
  try {
    const { comparisonSuggestions } = await load(root, 'src/features/species/detailSections.js');
    suggestions = Object.fromEntries(SPECIES.map(s => [s.id, comparisonSuggestions(s.id)]));
  } catch (e) { suggestErr = String(e).slice(0, 200); }
  return {
    records: Object.fromEntries(SPECIES.map(s => [s.id, JSON.stringify(s)])),
    life: JSON.stringify(LIFE), lifeMap: Object.fromEntries(Object.entries(LIFE).map(([k, v]) => [k, JSON.stringify(v)])), knowledge: JSON.stringify(KNOWLEDGE), knowledgeMap: Object.fromEntries(Object.entries(KNOWLEDGE).map(([k, v]) => [k, JSON.stringify(v)])),
    sources: Object.fromEntries(Object.entries(KNOWLEDGE_SOURCES).map(([k, v]) => [k, JSON.stringify(v)])),
    comparisons: JSON.stringify(GUIDE_COMPARISONS),
    map: JSON.stringify([DISTRIBUTION, mm.MONTH_MAPS, mm.BREEDING_MAPS, mm.WINTER_MAPS, mm.MONTH_COVERAGE, EXTRA_MONTH_MAPS]),
    suggestions, suggestErr, count: SPECIES.length,
  };
}

const a = await snapshot(path.resolve(voorRoot));
const b = await snapshot(path.resolve(naRoot));
const ids = [...new Set([...Object.keys(a.records), ...Object.keys(b.records)])];
const changed = ids.filter(id => a.records[id] !== b.records[id]);
const sugChanged = a.suggestions && b.suggestions
  ? ids.filter(id => JSON.stringify(a.suggestions[id]) !== JSON.stringify(b.suggestions[id])) : 'NOT TESTED';
const out = {
  aantal_voor: a.count, aantal_na: b.count,
  soortrecords_gewijzigd: changed,
  leefwijze_gelijk: a.life === b.life,
  leefwijze_gewijzigd: [...new Set([...Object.keys(a.lifeMap), ...Object.keys(b.lifeMap)])].filter(id => a.lifeMap[id] !== b.lifeMap[id]),
  kennisprofielen_gelijk: a.knowledge === b.knowledge,
  kennisprofielen_gewijzigd: [...new Set([...Object.keys(a.knowledgeMap), ...Object.keys(b.knowledgeMap)])].filter(id => a.knowledgeMap[id] !== b.knowledgeMap[id]),
  profielvelden_per_soort: Object.fromEntries([...new Set([...Object.keys(a.knowledgeMap), ...Object.keys(b.knowledgeMap)])].filter(id => a.knowledgeMap[id] !== b.knowledgeMap[id]).map(id => { const x = JSON.parse(a.knowledgeMap[id] || '{}'), y = JSON.parse(b.knowledgeMap[id] || '{}'); return [id, [...new Set([...Object.keys(x), ...Object.keys(y)])].filter(f => JSON.stringify(x[f]) !== JSON.stringify(y[f]))]; })),
  vergelijkingsdata_gelijk: a.comparisons === b.comparisons,
  suggesties_gewijzigd: sugChanged,
  suggesties_fout: a.suggestErr || b.suggestErr,
  kaart_gelijk: a.map === b.map,
  sp022_suggesties: b.suggestions?.sp022, sp024_suggesties: b.suggestions?.sp024, sp025_suggesties: b.suggestions?.sp025, sp032_suggesties_voor: a.suggestions?.sp032, sp032_suggesties: b.suggestions?.sp032, sp031_suggesties: b.suggestions?.sp031, sp031_suggesties_voor: a.suggestions?.sp031,
};
out.bronregister_gewijzigd = [...new Set([...Object.keys(a.sources), ...Object.keys(b.sources)])].filter(k => a.sources[k] !== b.sources[k]);
out.velden_per_soort = {};
for (const id of changed) {
  const fa = JSON.parse(a.records[id]), fb = JSON.parse(b.records[id]);
  out.velden_per_soort[id] = Object.keys({ ...fa, ...fb }).flatMap(k =>
    k === 'plumage' ? Object.keys({ ...fa.plumage, ...fb.plumage }).filter(p => fa.plumage[p] !== fb.plumage[p]).map(p => `plumage.${p}`)
      : k === 'guideReview' ? Object.keys({ ...fa.guideReview, ...fb.guideReview }).filter(p => JSON.stringify(fa.guideReview?.[p]) !== JSON.stringify(fb.guideReview?.[p])).map(p => `guideReview.${p}`)
      : JSON.stringify(fa[k]) !== JSON.stringify(fb[k]) ? [k] : []);
}
console.log(JSON.stringify(out, null, 1));
