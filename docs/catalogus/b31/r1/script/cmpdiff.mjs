// B31-R1: veldvergelijking GUIDE_COMPARISONS basis ↔ kandidaat (alleen lezen).
import { pathToFileURL } from 'node:url';
const [base, cand] = process.argv.slice(2);
const L = r => import(pathToFileURL(r + '/src/features/species/guideComparisons.js').href).then(m => m.GUIDE_COMPARISONS);
const A = await L(base), B = await L(cand);
const out = { blokken_voor: A.length, blokken_na: B.length, volgorde_labels_gelijk: JSON.stringify(A.map(c => c.label)) === JSON.stringify(B.map(c => c.label)), gewijzigd: [] };
A.forEach((a, i) => {
  const b = B[i];
  const skel = c => JSON.stringify({ label: c.label, flight: c.flight, birds: c.birds.map(x => ({ id: x.id, source: x.source, plumage: x.plumage, photo: x.photo, photoMissing: x.photoMissing })), rows: (c.rows || []).map(r => r.label), tip: c.tip });
  if (JSON.stringify(a) === JSON.stringify(b)) return;
  const ch = { label: a.label, structuur_gelijk: skel(a) === skel(b), velden: [] };
  a.birds.forEach((x, j) => { if (x.marks !== b.birds[j].marks) ch.velden.push({ veld: `birds[${j}].marks (${x.id})`, voor: x.marks, na: b.birds[j].marks }); });
  (a.rows || []).forEach((r, j) => r.values.forEach((v, n) => { if (v !== b.rows[j].values[n]) ch.velden.push({ veld: `rows[${j}] ${r.label} [${n}]`, voor: v, na: b.rows[j].values[n] }); }));
  out.gewijzigd.push(ch);
});
console.log(JSON.stringify(out, null, 1));
