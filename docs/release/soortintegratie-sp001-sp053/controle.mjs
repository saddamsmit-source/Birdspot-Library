// Controleert of een appboom alle geaccepteerde soortgegevens sp001-sp053 bevat, per soort en veld.
// Gebruik: node controle.mjs <appboom>            controle; exit 1 bij afwijking
//          node controle.mjs <appboom> --leg-vast  schrijft geaccepteerd.json (alleen catalogusschrijver)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const hier = path.dirname(fileURLToPath(import.meta.url)), app = path.resolve(process.argv[2]), doel = path.join(hier, 'geaccepteerd.json');
const laad = f => import(pathToFileURL(path.join(app, f)).href);
const { SPECIES } = await laad('src/data/species.js'), { LIFE } = await laad('src/data/speciesLife.js'), { KNOWLEDGE } = await laad('src/data/speciesKnowledge.js');
const { GUIDE_COMPARISONS } = await laad('src/features/species/guideComparisons.js');
const ids = Array.from({ length: 53 }, (_, i) => 'sp' + String(i + 1).padStart(3, '0'));
const nu = { soorten: Object.fromEntries(ids.map(id => [id, { soortkaart: SPECIES.find(s => s.id === id), leefwijze: LIFE[id] ?? null, kennisprofiel: KNOWLEDGE[id] ?? null }])),
  vergelijkingen: GUIDE_COMPARISONS.filter(b => b.birds.some(x => ids.includes(x.id))).map(b => ({ sleutel: b.label + ' | ' + b.birds.map(x => x.id).join('-'), blok: b })) };
if (process.argv.includes('--leg-vast')) { fs.writeFileSync(doel, JSON.stringify(nu, null, 1) + '\n'); console.log('vastgelegd', ids.length, 'soorten,', nu.vergelijkingen.length, 'vergelijkingsblokken'); process.exit(); }
const oud = JSON.parse(fs.readFileSync(doel, 'utf8')), J = JSON.stringify, af = [];
for (const id of ids) for (const deel of ['soortkaart', 'leefwijze', 'kennisprofiel']) {
  const a = oud.soorten[id][deel] ?? {}, b = JSON.parse(J(nu.soorten[id][deel] ?? {}));
  for (const v of new Set([...Object.keys(a), ...Object.keys(b)])) if (J(a[v]) !== J(b[v])) af.push([id, a.nameNL ?? '', deel, v]);
}
const blokken = new Map(nu.vergelijkingen.map(x => [x.sleutel, x.blok])); let regels = 0;
for (const { sleutel, blok } of oud.vergelijkingen) {
  const b = blokken.get(sleutel); if (!b) { af.push([sleutel, '', 'vergelijking', 'blok ontbreekt of heeft ander label']); continue; }
  for (const r of blok.rows ?? []) { regels++; const x = (b.rows ?? []).find(y => y.label === r.label); if (J(x) !== J(r)) af.push([sleutel, '', 'vergelijkingsregel', r.label]); }
  for (const v of new Set([...Object.keys(blok), ...Object.keys(b)])) if (v !== 'rows' && J(b[v]) !== J(blok[v])) af.push([sleutel, '', 'vergelijking', v]);
}
console.log(`${ids.length} soorten, ${oud.vergelijkingen.length} vergelijkingsblokken, ${regels} regels getoetst; ${af.length} afwijkingen`);
af.forEach(x => console.log(' - ' + x.filter(Boolean).join(' · '))); process.exit(af.length ? 1 : 0);
