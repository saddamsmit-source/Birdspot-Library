import { appIcon } from '../../utils/icons.js';

const models = {
  sp016: { id: 'grote-bonte-specht', title: 'Grote Bonte Specht · 3D', adultPair: true },
  sp017: { id: 'kleine-bonte-specht', title: 'Kleine Bonte Specht · 3D', adultPair: true },
  sp018: { id: 'zwarte-specht', title: 'Zwarte Specht · 3D', adultPair: true },
  sp019: { id: 'groene-specht', title: 'Groene Specht · 3D', adultPair: true },
  sp020: { id: 'middelste-bonte-specht', title: 'Middelste Bonte Specht · 3D', adultPair: true },
  sp029: { id: 'koolmees', title: 'Koolmees · 3D', adultPair: true },
  sp030: { id: 'pimpelmees', title: 'Pimpelmees · 3D', adultPair: true },
  sp031: { id: 'matkop', title: 'Matkop · 3D', adultPair: true },
  sp032: { id: 'glanskop', title: 'Glanskop · 3D', adultPair: true },
  sp063: { id: 'goudhaantje', title: 'Goudhaantje · 3D', adultPair: true },
  sp064: { id: 'vuurgoudhaan', title: 'Vuurgoudhaan · 3D', adultPair: true },
  sp075: { id: 'ijsvogel', title: 'IJsvogel · mannetje en vrouwtje' },
  sp082: { id: 'kleine-zilverreiger', title: 'Kleine Zilverreiger · 3D' },
  sp245: { id: 'koereiger', title: 'Koereiger · 3D' },
  sp005: { id: 'buizerd', title: 'Buizerd · 3D' },
  sp253: { id: 'ruigpootbuizerd', title: 'Ruigpootbuizerd · 3D' },
};

export function hasSpeciesModel(speciesId) {
  return Object.hasOwn(models, speciesId);
}

export function hasAdultComparisonModel(speciesId) {
  return models[speciesId]?.adultPair === true;
}

export const speciesModelButton = `
  <div class="sd-model3d-entry">
    <button type="button" class="sd-action" data-open-species-model aria-haspopup="dialog">${appIcon('cube')}<span>3D bekijken</span></button>
    <p data-species-model-error role="status" hidden></p>
  </div>`;

export function mountSpeciesModel(sheet, speciesId, closePhoto) {
  const button = sheet.querySelector('[data-open-species-model]');
  if (!button || !hasSpeciesModel(speciesId)) return;
  const model = models[speciesId];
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
      close = open3D({ ...model, returnFocus: button });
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
