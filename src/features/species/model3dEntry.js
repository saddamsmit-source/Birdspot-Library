const crestComparison = { id: 'goudhanen', title: 'Goudhaantje en Vuurgoudhaan · 3D-veldproef' };

const models = {
  sp029: { id: 'koolmees', title: 'Koolmees · 3D-veldproef', testOnly: true },
  sp030: { id: 'pimpelmees', title: 'Pimpelmees · 3D-veldproef', testOnly: true },
  sp063: { id: 'goudhaantje', title: 'Goudhaantje · 3D-veldproef', testOnly: true, compare: crestComparison },
  sp064: { id: 'vuurgoudhaan', title: 'Vuurgoudhaan · 3D-veldproef', testOnly: true, compare: crestComparison },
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

export function speciesModelButton(speciesId) {
  const compare = models[speciesId]?.compare;
  return `
    <div class="sd-model3d-entry${compare ? ' sd-model3d-entry--compare' : ''}">
      <button type="button" class="sd-action" data-open-species-model aria-haspopup="dialog">3D bekijken</button>
      ${compare ? '<button type="button" class="sd-action" data-open-species-comparison aria-haspopup="dialog">Vergelijk de soorten</button>' : ''}
      <p data-species-model-error role="status" hidden></p>
    </div>`;
}

export function mountSpeciesModel(sheet, speciesId, closePhoto) {
  const entry = sheet.querySelector('.sd-model3d-entry');
  if (!entry || !hasSpeciesModel(speciesId)) return;
  const model = models[speciesId];
  const buttons = entry.querySelectorAll('button');
  const error = entry.querySelector('[data-species-model-error]');
  let mounted = true;
  let close;
  entry.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const options = button.hasAttribute('data-open-species-comparison') ? model.compare : model;
    buttons.forEach(control => { control.disabled = true; });
    error.hidden = true;
    try {
      const { open3D } = await import('./model3d.js');
      if (!mounted) return;
      closePhoto?.();
      close = open3D({ ...options, returnFocus: button });
    } catch {
      error.textContent = 'De 3D-weergave kon niet starten. Probeer het opnieuw.';
      error.hidden = false;
    } finally {
      buttons.forEach(control => { control.disabled = false; });
    }
  });
  return () => {
    mounted = false;
    close?.();
  };
}
