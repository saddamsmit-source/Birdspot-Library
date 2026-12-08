import { localeId, speciesName, th, t } from '../../services/locale.js';
import { speciesById } from './guideViews.js';
import { appIcon } from '../../utils/icons.js';

const adult = {pose:'staand', variant:'adult'};
const egret = {pose:'staand', manifestId:'reigers', variant:'tripo', label:'Broedkleed'};

const models = {
  sp016: { id: 'grote-bonte-specht', title: 'Grote Bonte Specht · 3D', comparison: adult },
  sp017: { id: 'kleine-bonte-specht', title: 'Kleine Bonte Specht · 3D', comparison: adult },
  sp018: { id: 'zwarte-specht', title: 'Zwarte Specht · 3D', comparison: adult },
  sp019: { id: 'groene-specht', title: 'Groene Specht · 3D', comparison: adult },
  sp020: { id: 'middelste-bonte-specht', title: 'Middelste Bonte Specht · 3D', comparison: adult },
  sp029: { id: 'koolmees', title: 'Koolmees · 3D', comparison: adult },
  sp030: { id: 'pimpelmees', title: 'Pimpelmees · 3D', comparison: adult },
  sp031: { id: 'matkop', title: 'Matkop · 3D', comparison: adult },
  sp032: { id: 'glanskop', title: 'Glanskop · 3D', comparison: adult },
  sp063: { id: 'goudhaantje', title: 'Goudhaantje · 3D', comparison: adult },
  sp064: { id: 'vuurgoudhaan', title: 'Vuurgoudhaan · 3D', comparison: adult },
  sp075: { id: 'ijsvogel', title: 'IJsvogel · mannetje en vrouwtje', comparison: {pose:'staand', variant:'man'} },
  sp082: { id: 'kleine-zilverreiger', title: 'Kleine Zilverreiger · 3D', comparison: egret },
  sp245: { id: 'koereiger', title: 'Koereiger · 3D', comparison: egret },
  sp005: { id: 'buizerd', title: 'Buizerd · 3D', comparison: {pose:'vlucht', variant:'midden'} },
  sp253: { id: 'ruigpootbuizerd', title: 'Ruigpootbuizerd · 3D', comparison: {pose:'vlucht', variant:'adult'} },
};

export function hasSpeciesModel(speciesId) {
  return Object.hasOwn(models, speciesId);
}

export function comparisonModel(speciesId) {
  const entry = models[speciesId];
  if (!entry?.comparison) return null;
  return {manifestId:entry.id, ...entry.comparison};
}

export function canCompareSpeciesModels(leftId, rightId) {
  const left = comparisonModel(leftId);
  return Boolean(left && left.pose === comparisonModel(rightId)?.pose);
}

export function speciesModelControl(speciesId) {
  const available = hasSpeciesModel(speciesId);
  return `<div class="sd-model3d-entry">
    <button type="button" class="sd-action guide-model-control" ${available ? 'data-open-species-model aria-haspopup="dialog"' :
      `disabled aria-label="${th('3D bekijken')}" aria-describedby="guideModelUnavailable"`}>
      ${appIcon('cube')}<span>${th("3D bekijken")}</span>${available ? '' : ("<small id=\"guideModelUnavailable\">" + th("Nog geen 3D-model") + "</small>")}
    </button>
    ${available ? '<p data-species-model-error role="status" hidden></p>' : ''}
  </div>`;
}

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
      const name = speciesName(speciesById.get(speciesId));
      const title = localeId() === 'nl-NL' ? model.title : speciesId === 'sp075'
        ? t('{species} · mannetje en vrouwtje', { species:name }) : `${name} · 3D`;
      close = open3D({ ...model, title, returnFocus: button });
    } catch {
      error.textContent = t("De 3D-weergave kon niet starten. Probeer het opnieuw.");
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
