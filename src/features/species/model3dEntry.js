const models = {
  sp075: { id: 'ijsvogel', title: 'IJsvogel · mannetje en vrouwtje' },
  sp082: { id: 'reigers', title: 'Koereiger & Kleine Zilverreiger' },
  sp245: { id: 'reigers', title: 'Koereiger & Kleine Zilverreiger' },
  // TEST_ONLY: alleen zichtbaar in de testmodus (?3dtest=1) tot de eigenaar akkoord geeft voor livegang.
  sp005: { id: 'roofvogels', title: 'Buizerd & Ruigpootbuizerd', testOnly: true },
  sp253: { id: 'roofvogels', title: 'Buizerd & Ruigpootbuizerd', testOnly: true },
};

const TEST_KEY = 'aviandra-3d-test';
export function model3dTestMode() {
  try {
    const flag = new URLSearchParams(globalThis.location?.search || '').get('3dtest');
    if (flag === '1') localStorage.setItem(TEST_KEY, '1');
    if (flag === '0') localStorage.removeItem(TEST_KEY);
    return localStorage.getItem(TEST_KEY) === '1';
  } catch { return false; }
}

export function hasSpeciesModel(speciesId) {
  if (!Object.hasOwn(models, speciesId)) return false;
  return !models[speciesId].testOnly || model3dTestMode();
}

export const speciesModelButton = `
  <div class="sd-model3d-entry">
    <button type="button" class="sd-action" data-open-species-model aria-haspopup="dialog">3D bekijken</button>
    <p data-species-model-error role="status" hidden></p>
  </div>`;

export function mountSpeciesModel(sheet, speciesId, closePhoto) {
  const button = sheet.querySelector('[data-open-species-model]');
  if (!button || !hasSpeciesModel(speciesId)) return;
  const error = sheet.querySelector('[data-species-model-error]');
  let mounted = true;
  let close;
  button.addEventListener('click', async () => {
    button.disabled = true;
    error.hidden = true;
    try {
      const { open3D } = await import('./model3d.js');
      if (!mounted) return;
      closePhoto?.();
      close = open3D({ id: models[speciesId].id, title: models[speciesId].title, returnFocus: button });
    } catch {
      error.textContent = 'De 3D-weergave kon niet starten. Probeer het opnieuw.';
      error.hidden = false;
    } finally {
      button.disabled = false;
    }
  });
  return () => {
    mounted = false;
    close?.();
  };
}
