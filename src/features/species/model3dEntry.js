const models = {
  sp016: { id: 'grote-bonte-specht', title: 'Grote Bonte Specht · 3D-veldproef', testOnly: true },
  sp019: { id: 'groene-specht', title: 'Groene Specht · 3D-veldproef', testOnly: true },
  sp029: { id: 'koolmees', title: 'Koolmees · 3D-veldproef', testOnly: true },
  sp030: { id: 'pimpelmees', title: 'Pimpelmees · 3D-veldproef', testOnly: true },
  sp031: { id: 'matkop', title: 'Matkop · 3D' },
  sp032: { id: 'glanskop', title: 'Glanskop · 3D' },
  sp063: { id: 'goudhaantje', title: 'Goudhaantje · 3D' },
  sp064: { id: 'vuurgoudhaan', title: 'Vuurgoudhaan · 3D' },
  sp075: { id: 'ijsvogel', title: 'IJsvogel · mannetje en vrouwtje' },
  sp082: { id: 'kleine-zilverreiger', title: 'Kleine Zilverreiger · 3D' },
  sp245: { id: 'koereiger', title: 'Koereiger · 3D' },
  sp005: { id: 'buizerd', title: 'Buizerd · 3D-veldproef', testOnly: true },
  sp253: { id: 'ruigpootbuizerd', title: 'Ruigpootbuizerd · 3D-veldproef', testOnly: true },
};

const TEST_KEY = 'aviandra-3d-test';
function testMode() {
  const flag = new URLSearchParams(globalThis.location?.search).get('3dtest');
  try {
    if (flag === '1') localStorage.setItem(TEST_KEY, '1');
    if (flag === '0') localStorage.removeItem(TEST_KEY);
    return localStorage.getItem(TEST_KEY) === '1';
  } catch {
    return flag === '1';
  }
}

export function hasSpeciesModel(speciesId) {
  return Object.hasOwn(models, speciesId) && (!models[speciesId].testOnly || testMode());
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
      close = open3D({ ...models[speciesId], returnFocus: button });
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
