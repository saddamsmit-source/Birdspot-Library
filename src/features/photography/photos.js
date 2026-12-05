import { assetUrl } from '../../utils/assetUrl.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';

// Use only reviewed app renditions here. See the photography asset register for the source masters.
const IMAGES = {
  home: { path: 'assets/photography/ijsvogel-home.webp', alt: 'IJsvogel tussen het riet' },
  intro: { path: 'assets/photography/ijsvogel-gids.webp', alt: 'Close-up van een IJsvogel tussen het riet' },
};

export function photographyImage(key, className = '', { decorative = false, lazy = false } = {}) {
  const photo = IMAGES[key];
  if (!photo) return `<span class="${className} photo-image--pending"${decorative ? ' aria-hidden="true"' : ''}>
    ${appIcon('camera')}${decorative ? '' : '<span>Foto volgt</span>'}</span>`;
  return `<img class="${className}" src="${assetUrl(photo.path)}" alt="${decorative ? '' : escHtml(photo.alt)}"
    decoding="async"${lazy ? ' loading="lazy"' : ''}>`;
}
