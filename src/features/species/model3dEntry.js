const models = {
  sp075: { id: 'ijsvogel', title: 'IJsvogel · mannetje en vrouwtje' },
  sp082: { id: 'reigers', title: 'Koereiger & Kleine Zilverreiger' },
  sp245: { id: 'reigers', title: 'Koereiger & Kleine Zilverreiger' },
};

export function hasSpeciesModel(speciesId) {
  return Object.hasOwn(models, speciesId);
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
