const WEATHER_TTL_MS = 15 * 60 * 1000;
const PHOTO_WEATHER = ['weather_code', 'cloud_cover', 'is_day', 'shortwave_radiation', 'wind_speed_10m'];
let cachedWeather;
let pendingWeather;

export function fieldWeatherIsStale(weather) {
  return Boolean(weather && (
    navigator.onLine === false ||
    Date.now() - weather.receivedAt >= WEATHER_TTL_MS ||
    Date.now() > weather.observedAt + weather.validFor + WEATHER_TTL_MS
  ));
}

function photoHours(current, hourly) {
  if (typeof current.time !== 'string' || !Array.isArray(hourly?.time)) return [];
  const day = current.time.slice(0, 10);
  return hourly.time.flatMap((time, index) => {
    if (typeof time !== 'string' || !time.startsWith(day + 'T') || time <= current.time) return [];
    const hour = { time };
    for (const field of PHOTO_WEATHER) {
      if (Number.isFinite(hourly[field]?.[index])) hour[field] = hourly[field][index];
    }
    return Number.isFinite(hour.weather_code) || Number.isFinite(hour.cloud_cover) || hour.is_day === 0 ? [hour] : [];
  });
}

/** Home and species tips share one request. Only rounded coordinates leave the device. */
export function loadFieldWeather({ lat, lon }) {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  if (cachedWeather?.key === key && Date.now() - cachedWeather.at < WEATHER_TTL_MS) {
    return Promise.resolve(cachedWeather.current);
  }
  if (pendingWeather?.key === key) return pendingWeather.request;

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}` +
    '&current=temperature_2m,apparent_temperature,wind_direction_10m,relative_humidity_2m,' + PHOTO_WEATHER.join(',') +
    '&hourly=' + PHOTO_WEATHER.join(',') +
    '&forecast_days=1&wind_speed_unit=ms&timezone=auto';
  const request = fetch(url).then(async response => {
    if (!response.ok) throw new Error('Weerdata niet beschikbaar');
    const { current, hourly, utc_offset_seconds: offset } = await response.json();
    if (!current) throw new Error('Weerdata ontbreekt');
    const receivedAt = Date.now();
    const observedAt = Number.isFinite(offset) ? Date.parse(`${current.time}Z`) - offset * 1000 : NaN;
    const validFor = Number.isFinite(current.interval) ? current.interval * 1000 : WEATHER_TTL_MS;
    const weather = { ...current, receivedAt, observedAt, validFor, photoHours: photoHours(current, hourly) };
    cachedWeather = { key, at: receivedAt, current: weather };
    return weather;
  }).finally(() => {
    if (pendingWeather?.request === request) pendingWeather = undefined;
  });
  pendingWeather = { key, request };
  return request;
}
