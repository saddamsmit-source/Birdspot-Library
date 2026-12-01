// Gegenereerd door tools/models3d/build_models.py — niet met de hand wijzigen.
// 3D-bouwproef: alleen APPROVED verschijnt in de gewone gids; TEST_ONLY alleen in de expliciete lokale testmodus.
export const MODEL3D_INDEX = {
 "single": {
  "sp075": {
   "id": "sp075-adult",
   "status": "TEST_ONLY"
  }
 },
 "pairs": {
  "sp005|sp253": {
   "id": "pair-sp005-sp253-flight",
   "status": "TEST_ONLY"
  },
  "sp245|sp082": {
   "id": "pair-sp245-sp082-winter",
   "status": "TEST_ONLY"
  }
 }
};

const TEST_KEY = 'aviandra-3d-test';
export function model3dTestMode() {
  try {
    const q = new URLSearchParams(globalThis.location?.search || '').get('3dtest');
    if (q === '1') localStorage.setItem(TEST_KEY, '1');
    if (q === '0') localStorage.removeItem(TEST_KEY);
    return localStorage.getItem(TEST_KEY) === '1';
  } catch (_) { return false; }
}

const visible = entry => !!entry && (entry.status === 'APPROVED' || (entry.status === 'TEST_ONLY' && model3dTestMode()));
export const model3dFor = speciesId => (visible(MODEL3D_INDEX.single[speciesId]) ? MODEL3D_INDEX.single[speciesId] : null);
export function pair3dFor(a, b) {
  const entry = MODEL3D_INDEX.pairs[`${a}|${b}`] || MODEL3D_INDEX.pairs[`${b}|${a}`];
  return visible(entry) ? entry : null;
}
