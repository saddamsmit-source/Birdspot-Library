import { assetUrl } from '../../utils/assetUrl.js';
import { escHtml } from '../../utils/html.js';

const packs = new Map();

// Numbered packs make the original photos independent of thumbnail requests.
export function guideThumbnailPack(path) {
  const speciesNumber = /\/sp(\d+)(?:[-.]|\/)/.exec(path)?.[1];
  return speciesNumber === undefined ? null : Math.floor(Number(speciesNumber) / 20);
}

export function guideThumbAttributes(photo) {
  const thumb = photo.thumb || photo.thumbnail;
  return thumb ? `src="${escHtml(assetUrl(thumb))}"` :
    `data-guide-thumb="${escHtml(photo.image)}" data-thumb-fallback="${escHtml(assetUrl(photo.preview || photo.image))}"`;
}

export function hydrateGuideThumbnails(root) {
  for (const image of root.querySelectorAll('img[data-guide-thumb]:not([src])')) {
    const path = image.dataset.guideThumb;
    const fallback = image.dataset.thumbFallback;
    const pack = guideThumbnailPack(path);
    if (pack === null) { image.src = fallback;continue; }
    if (!packs.has(pack)) {
      packs.set(pack,fetch(assetUrl(`assets/species/mini/${pack}.json`)).then(response => {
        if (!response.ok) throw new Error('Thumbnail pack missing');
        return response.json();
      }).catch(() => {
        packs.delete(pack);
        return {};
      }));
    }
    packs.get(pack).then(images => {
      if (image.isConnected) image.src = images[path] ? `data:image/webp;base64,${images[path]}` : fallback;
    });
  }
}
