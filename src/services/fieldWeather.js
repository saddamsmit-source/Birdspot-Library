const WEATHER_TTL_MS = 15 * 60 * 1000;
let cachedWeather;
let pendingWeather;

/** Home and species tips share one request. Only rounded coordinates leave the device. */
export function loadFieldWeather({ lat, lon }) {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  if (cachedWeather?.key === key && Date.now() - cachedWeather.at < WEATHER_TTL_MS) {
    return Promise.resolve(cachedWeather.current);
  }
  if (pendingWeather?.key === key) return pendingWeather.request;

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}` +
    '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,relative_humidity_2m,is_day,cloud_cover' +
    '&wind_speed_unit=ms&timezone=auto';
  const request = fetch(url).then(async response => {
    if (!response.ok) throw new Error('Weerdata niet beschikbaar');
    const { current } = await response.json();
    if (!current) throw new Error('Weerdata ontbreekt');
    cachedWeather = { key, at: Date.now(), current };
    return current;
  }).finally(() => {
    if (pendingWeather?.request === request) pendingWeather = undefined;
  });
  pendingWeather = { key, request };
  return request;
}
