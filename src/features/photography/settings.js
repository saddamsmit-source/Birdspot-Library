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
const MIST = new Set([45, 48]);
const RAIN = new Set([51, 53, 55, 61, 63, 65, 80, 81, 82]);
const SNOW = new Set([71, 73, 75, 77, 85, 86]);
const SHUTTER_STEPS = [320, 400, 500, 640, 800, 1000, 1250];

export const MOTIONS = [['perched', 'Stilzittend'], ['flight', 'In vlucht']];
export const LIGHT_CHOICES = [['auto', 'Automatisch'], ['bright', 'Helder'], ['overcast', 'Bewolkt'], ['low', 'Schemer']];
export const DISTANCES = [['near', 'Dichtbij'], ['far', 'Veraf']];
export const photoLightLabel = light => LIGHT_LABEL[light];

export function displayValue(key, value) {
  if (key === 'iso' && value === 'Auto ISO') return 'Auto';
  return key === 'aperture' ? value.replaceAll('.', ',').replace('–f/', '–') : value;
}

export function weatherLight(current) {
  if (!current) return null;
  if (current.is_day === 0 || LOW_VISIBILITY.has(current.weather_code)) return 'low';
  if (current.is_day === 1 && Number.isFinite(current.shortwave_radiation) && current.shortwave_radiation < 65) return 'low';
  if (!Number.isFinite(current.weather_code) && !Number.isFinite(current.cloud_cover)) return null;
  return (current.weather_code ?? 0) <= 1 && (current.cloud_cover ?? 0) <= 35 ? 'bright' : 'overcast';
}

export function photoWarning(code) {
  if (THUNDER.has(code)) return 'Onweer';
  if (ICE.has(code)) return 'Kans op gladheid';
  return '';
}

const TIPS = {
  bright: { title: 'Helder · fel licht', text: 'Let op detail in lichte veren.' },
  overcast: { title: 'Bewolkt · zacht licht', text: 'Stel scherp op het oog.' },
  low: { title: 'Weinig licht', text: 'Steun je camera bij weinig licht.' },
};

/** Both entry points use the same tip for the same current conditions. */
export function photoWeatherTip(conditions, {speciesId, family} = {}) {
  const code = conditions?.weather_code;
  const warning = photoWarning(code);
  if (warning === 'Onweer') return { title: warning, text: 'Stel fotograferen uit bij onweer.', detail: 'Schuil in een gebouw of gesloten auto.' };
  if (warning) return { title: warning, text: 'Stel fotograferen uit bij gladheid.' };
  if (conditions?.is_day === 0) return { title: 'Donker', text: 'Wacht op daglicht.', detail: 'Laat flitslicht uit bij wilde vogels.' };
  const light = weatherLight(conditions);
  if (!light) return { title: 'Weer niet beschikbaar', text: 'Kies het licht zelf.' };
  if (MIST.has(code)) return { title: 'Mist · weinig contrast', text: 'Gebruik een klein scherpstelpunt op kop of oog.' };
  if (RAIN.has(code)) return { title: 'Regen of buien', text: 'Fotografeer beschut en bescherm camera en lens.' };
  if (SNOW.has(code)) return { title: 'Sneeuw · lichte achtergrond', text: 'Controleer of er detail zichtbaar blijft in sneeuw en lichte veren.' };
  if (conditions.wind_speed_10m >= 8) return { title: 'Wind · bewegende takken', text: 'Zoek beschutting bij wind.' };
  if (light === 'bright' && WHITE_SPECIES.has(speciesId)) return { ...TIPS[light], text: 'Bewaar detail in witte veren.' };
  if (light === 'bright' && QUICK_FAMILIES.has(family)) return { ...TIPS[light], text: 'Kies een korte sluitertijd.' };
  if (light === 'overcast') return { title: TIPS.overcast.title, detail: 'Bewolking dempt het licht.', text: 'Open het diafragma voor meer licht.' };
  return TIPS[light];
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
  let tip = motion === 'flight'
    ? 'Gebruik continue autofocus. Open het diafragma verder als het beeld te donker blijft.'
    : 'Stel scherp op het oog en houd ruimte in de kijkrichting.';
  if (motion === 'perched' && distance === 'near') {
    tip = 'Stel scherp op het oog. Een kleiner diafragma helpt om meer van kop en snavel scherp te krijgen.';
  }
  if (light === 'low') {
    tip = motion === 'perched'
      ? 'Gebruik steun en laat de flitser uit. Probeer bij een rustige vogel een langere sluitertijd.'
      : 'Volg de vogel met continue autofocus. Reken in weinig licht op meer bewegingsonscherpte.';
  }
  if (gliding && motion === 'flight') {
    tip = 'Dit startpunt past bij glijvlucht. Kies een kortere sluitertijd bij snel klapwieken als het licht dat toelaat.';
  } else if (WHITE_SPECIES.has(speciesId) && light !== 'low') {
    tip = 'Controleer of je nog detail ziet in de witte veren. Bij uitgebeten wit kun je de belichting iets verlagen.';
  }
  if (windyPerch) tip = 'Bij wind kan de tak bewegen. Gebruik een korte sluitertijd en stel scherp op het oog.';
  return { shutter: `1/${shutter} s`, aperture, iso: 'Auto ISO', tip };
}
