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
const THUNDER = new Set([95, 96, 99]);
const ICE = new Set([56, 57, 66, 67]);
const SHUTTER_STEPS = [320, 400, 500, 640, 800, 1000, 1250];

export function weatherLight(current) {
  if (!current) return null;
  if (current.is_day === 0 || LOW_VISIBILITY.has(current.weather_code)) return 'low';
  if (current.is_day === 1 && Number.isFinite(current.shortwave_radiation) && current.shortwave_radiation < 65) return 'low';
  if (!Number.isFinite(current.weather_code) && !Number.isFinite(current.cloud_cover)) return null;
  return (current.weather_code ?? 0) <= 1 && (current.cloud_cover ?? 0) <= 35 ? 'bright' : 'overcast';
}

export function photoSettings({ speciesId, family, motion, light, distance, wind }) {
  const gliding = GLIDING_SPECIES.has(speciesId);
  const profile = QUICK_FAMILIES.has(family) ? 'quick'
    : gliding || STEADY_FAMILIES.has(family) ? 'steady' : 'general';
  const windyPerch = motion === 'perched' && wind >= 8;
  const standardShutter = SHUTTER[profile][motion][LIGHTS.indexOf(light)];
  const shutter = windyPerch ? SHUTTER_STEPS.find(step => step > standardShutter) ?? standardShutter : standardShutter;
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
  if (windyPerch) tip = 'Bij wind kan de tak bewegen. Gebruik een korte sluitertijd en stel scherp op het oog.';
  return { shutter: `1/${shutter} s`, aperture, iso: 'Auto ISO', tip };
}

export function photoSettingsMarkup(id) {
  return `<section class="photo-settings"${id ? ` id="${id}" tabindex="-1"` : ''} data-photo-settings aria-label="Foto-instellingen">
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
      <label data-photo-time-field hidden>Tijd<select data-photo-time><option value="now">Nu</option></select></label>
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
  const time = panel.querySelector('[data-photo-time]');
  const timeField = panel.querySelector('[data-photo-time-field]');
  const source = panel.querySelector('[data-photo-source]');
  let weather = null;
  let locationState = null;

  function render() {
    const forecast = weather?.photoHours?.find(hour => hour.time === time.value);
    const conditions = forecast ?? weather;
    const observedLight = weatherLight(conditions);
    const automatic = light.value === 'auto';
    const effectiveLight = automatic ? observedLight ?? 'overcast' : light.value;
    const settings = photoSettings({
      speciesId, family, motion: motion.value, light: effectiveLight, distance: distance.value, wind: conditions?.wind_speed_10m,
    });
    const details = locationState === 'last' ? 'weer bij je laatst bekende plek'
      : locationState === 'manual' ? 'weer bij je gekozen plek' : 'lokaal weer';
    const timing = forecast ? ` · verwachting vandaag ${forecast.time.slice(11, 16)}` : '';
    const flightHint = effectiveLight === 'low' && motion.value === 'flight' ? ' · kans op bewegingsonscherpte' : '';
    source.textContent = automatic && !observedLight
      ? 'Startadvies bij bewolking. Kies het licht dat je ter plekke ziet.'
      : `${LIGHT_LABEL[effectiveLight]} · ${automatic ? `geschat uit ${details}` : 'zelf gekozen'}${timing}${flightHint}`;
    const code = conditions?.weather_code;
    const reason = THUNDER.has(code) ? 'Onweer' : ICE.has(code) ? 'Kans op gladheid' : '';
    const advice = reason ? { shutter: '—', aperture: '—', iso: '—', tip: `${reason} · stel fotograferen uit.` } : settings;
    for (const [field, value] of Object.entries(advice)) {
      panel.querySelector(`[data-photo-${field}]`).textContent = value;
    }
  }

  panel.addEventListener('change', render);
  render();
  return (current, state) => {
    const selected = time.value;
    weather = current;
    locationState = state;
    const hours = weather?.photoHours ?? [];
    time.replaceChildren(new Option('Nu', 'now'), ...hours.map(hour => new Option(hour.time.slice(11, 16), hour.time)));
    if (hours.some(hour => hour.time === selected)) time.value = selected;
    timeField.hidden = !hours.length;
    panel.toggleAttribute('data-photo-forecast', Boolean(hours.length));
    render();
  };
}
