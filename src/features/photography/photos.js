import { th } from '../../services/locale.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';

// Use only reviewed app renditions here. See the photography asset register for the source masters.
const IMAGES = {
  home: { path: 'assets/photography/ijsvogel-home.webp', alt: 'IJsvogel tussen het riet' },
  intro: { path: 'assets/photography/ijsvogel-gids-rietwater.webp', alt: 'IJsvogel op een paaltje bij open water en riet' },
  light: { path: 'assets/photography/licht-weer.webp', alt: 'Roodborst in diffuus winterboslicht' },
  camera: { path: 'assets/photography/camera-instellingen.webp', alt: 'Merkneutrale camera met telelens bij het venster van een kijkhut' },
  focus: { path: 'assets/photography/scherpstellen.webp', alt: 'Het scherp afgebeelde oog van een Pimpelmees' },
  action: { path: 'assets/photography/vlucht-actie.webp', alt: 'Een mannetje Smient vliegt boven open water' },
  composition: { path: 'assets/photography/compositie-omgeving.webp', alt: 'IJsvogel op een paaltje aan de rietrand' },
  'composition-portrait': { path: 'assets/photography/compositie-portret.webp', alt: 'IJsvogel in een krap kader, met oog en snavel in detail' },
  'composition-habitat': { path: 'assets/photography/compositie-leefgebied.webp', alt: 'Dezelfde IJsvogel in een ruimer kader met water, riet en paaltje' },
  field: { path: 'assets/photography/in-het-veld.webp', alt: 'Vogelfotograaf in een houten kijkhut met uitzicht over open landschap' },
  perched: { path: 'assets/photography/quiz-stilzittend.webp', alt: 'Blauwe Reiger staat stil in ondiep water' },
  flight: { path: 'assets/photography/quiz-in-vlucht.webp', alt: 'Blauwe Reiger in vlucht boven water met de vleugels gespreid' },
};

export function photographyImage(key, className = '', { decorative = false, lazy = false } = {}) {
  const photo = IMAGES[key];
  if (!photo) return `<span class="${className} photo-image--pending"${decorative ? ' aria-hidden="true"' : ''}>
    ${appIcon('camera')}${decorative ? '' : ("<span>" + th("Foto volgt") + "</span>")}</span>`;
  return `<img class="${className}" src="${assetUrl(photo.path)}" alt="${decorative ? '' : escHtml(photo.alt)}"
    decoding="async"${lazy ? ' loading="lazy"' : ''}>`;
}
