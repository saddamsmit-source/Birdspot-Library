import { appIcon } from '../../utils/icons.js';

// Starting points for freezing motion with a telephoto lens. Similar flight styles share a profile.
const SHUTTER = {
  quick: { perched: [1000, 800, 500], flight: [3200, 2500, 1600] },
  steady: { perched: [640, 500, 320], flight: [2000, 1600, 1000] },
  general: { perched: [800, 640, 400], flight: [2500, 2000, 1250] },
};
const QUICK_FAMILIES = new Set(['IJsvogels', 'Zwaluwen', 'Gierzwaluwen']);
const STEADY_FAMILIES = new Set(['Reigers', 'Ooievaars', 'Lepelaars', 'Aalscholvers']);
const GLIDING_SPECIES = new Set(['sp005', 'sp253']);
const WHITE_SPECIES = new Set(['sp082', 'sp245']);
const LIGHTS = ['bright', 'overcast', 'low'];
const LIGHT_LABEL = { bright: 'Helder licht', overcast: 'Bewolkt', low: 'Schemer of donker' };
const LOW_VISIBILITY = new Set([45, 48, 55, 65, 75, 82, 86, 95, 96, 99]);

export function weatherLight(current) {
  if (!current) return null;
  if (current.is_day === 0 || LOW_VISIBILITY.has(current.weather_code)) return 'low';
  if (!Number.isFinite(current.weather_code) && !Number.isFinite(current.cloud_cover)) return null;
  return (current.weather_code ?? 0) <= 1 && (current.cloud_cover ?? 0) <= 35 ? 'bright' : 'overcast';
}

export function photoSettings({ speciesId, family, motion, light, distance }) {
  const gliding = GLIDING_SPECIES.has(speciesId);
  const profile = QUICK_FAMILIES.has(family) ? 'quick'
    : gliding || STEADY_FAMILIES.has(family) ? 'steady' : 'general';
  const shutter = SHUTTER[profile][motion][LIGHTS.indexOf(light)];
  const aperture = light === 'low'
    ? 'Grootste lensopening'
    : distance === 'near' && motion === 'perched'
      ? (light === 'bright' ? 'f/7.1–f/8' : 'f/5.6–f/7.1')
      : (light === 'bright' ? 'f/5.6–f/7.1' : 'f/4–f/5.6');
  let tip = light === 'low'
    ? 'Bij een stilzittende vogel kun je een langere sluitertijd proberen. Gebruik steun en laat de flitser uit.'
    : distance === 'near' && motion === 'perched'
      ? 'Stel scherp op het oog. Een kleiner diafragma helpt om meer van kop en snavel scherp te krijgen.'
      : 'Kies bij vlucht continue autofocus. Gebruik de ruimste opening die je lens toelaat als het beeld te donker blijft.';
  if (gliding && motion === 'flight') {
    tip = 'Dit startpunt past bij glijvlucht. Kies een kortere sluitertijd bij snel klapwieken als het licht dat toelaat.';
  } else if (WHITE_SPECIES.has(speciesId) && light !== 'low') {
    tip = 'Controleer of je nog detail ziet in de witte veren. Bij uitgebeten wit kun je de belichting iets verlagen.';
  }
  return { shutter: `1/${shutter} s`, aperture, iso: 'Auto ISO', tip };
}

export function photoSettingsMarkup() {
  return `<section class="photo-settings" data-photo-settings aria-label="Foto-instellingen">
    <h3 class="photo-settings__heading"><span aria-hidden="true">${appIcon('camera')}</span>Foto-instellingen</h3>
    <p class="photo-settings__advice">Startadvies voor deze situatie. Pas het aan op je camera, lens en het licht ter plekke.</p>
    <div class="photo-settings__controls">
      <label>Vogel<select data-photo-motion>
        <option value="perched">Stilzittend</option><option value="flight">In vlucht</option>
      </select></label>
      <label>Licht<select data-photo-light>
        <option value="auto">Automatisch</option><option value="bright">Helder</option>
        <option value="overcast">Bewolkt</option><option value="low">Schemer</option>
      </select></label>
      <label>Afstand<select data-photo-distance>
        <option value="far">Veraf</option><option value="near">Dichtbij</option>
      </select></label>
    </div>
    <div class="photo-settings__result" role="status">
      <p data-photo-source></p>
      <dl>
        <div><dt>Sluitertijd</dt><dd data-photo-shutter></dd></div>
        <div><dt>Diafragma</dt><dd data-photo-aperture></dd></div>
        <div><dt>ISO</dt><dd data-photo-iso></dd></div>
      </dl>
      <p data-photo-tip></p>
    </div>
  </section>`;
}

export function mountPhotoSettings(panel, { id: speciesId, family } = {}) {
  const motion = panel.querySelector('[data-photo-motion]');
  const light = panel.querySelector('[data-photo-light]');
  const distance = panel.querySelector('[data-photo-distance]');
  const source = panel.querySelector('[data-photo-source]');
  let weather = null;
  let locationState = null;

  function render() {
    const automatic = light.value === 'auto';
    const effectiveLight = automatic ? weather ?? 'overcast' : light.value;
    const advice = photoSettings({ speciesId, family, motion: motion.value, light: effectiveLight, distance: distance.value });
    const details = locationState === 'last' ? 'weer bij je laatst bekende plek'
      : locationState === 'manual' ? 'weer bij je gekozen plek' : 'lokaal weer';
    source.textContent = automatic && !weather
      ? 'Startadvies bij bewolking. Kies het licht dat je ter plekke ziet.'
      : `${LIGHT_LABEL[effectiveLight]} · ${automatic ? `geschat uit ${details}` : 'zelf gekozen'}${effectiveLight === 'low' && motion.value === 'flight' ? ' · kans op bewegingsonscherpte' : ''}`;
    for (const [field, value] of Object.entries(advice)) {
      panel.querySelector(`[data-photo-${field}]`).textContent = value;
    }
  }

  panel.addEventListener('change', render);
  render();
  return (current, state) => {
    weather = weatherLight(current);
    locationState = state;
    render();
  };
}
