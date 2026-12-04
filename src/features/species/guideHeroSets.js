/** FOT-02 (24-11-2026) — optionele extra hoofdfoto's per soort.
 *
 * Een soort toont standaard één hoofdfoto. Hier kan per soort een korte, bewust gekozen reeks
 * staan (maximaal drie inclusief de huidige hoofdfoto), uitsluitend met beeldpaden die al als
 * gidsfoto van dezelfde soort in field-guide-media.json staan, met maker en licentie.
 * guideHeroPhotos() in detailSections.js weigert alles daarbuiten, dubbele opnames en te lange reeksen.
 *
 * Bewust leeg: extra hoofdfoto's worden alleen na een eigenaarbesluit per soort ingevuld.
 * Geen nieuwe of ongeverifieerde afbeeldingen via deze lijst.
 *
 * Vorm: { sp019: ['/assets/species/plumage/sp019-female-ground.webp', ...] }
 */
export const GUIDE_HERO_SETS = {};

// An approved set takes priority in the guide. The opt-in 4K trial is separate.
export const GUIDE_RELEASED_PHOTO_SETS = {};

export function releasedGuidePhotos(id, sets = GUIDE_RELEASED_PHOTO_SETS) {
  const set = sets[id];
  if (set?.released !== true || !Array.isArray(set.photos) || !set.photos.length) return [];
  const publicImage = path => typeof path === 'string' && !path.includes('..') &&
    /^\/assets\/species\/[\w/.-]+\.(?:webp|jpe?g|avif|png)$/i.test(path);
  const described = value => typeof value === 'string' && Boolean(value.trim());
  const valid = photo => photo &&
    [photo.image, photo.preview, photo.thumb].every(publicImage) &&
    new Set([photo.image, photo.preview, photo.thumb]).size === 3 &&
    [photo.author, photo.license, photo.alt, photo.note].every(described) &&
    (described(photo.view) || photo.flight === true || ['juvenile','adult','yearling'].includes(photo.age)) &&
    Number.isInteger(photo.width) && Number.isInteger(photo.height) &&
    Math.min(photo.width,photo.height) > 0 && Math.max(photo.width,photo.height) >= 3840;
  return set.photos.every(valid) ? set.photos : [];
}
export const MAX_HERO_PHOTOS = 3;
