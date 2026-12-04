import { assetUrl } from '../../utils/assetUrl.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { closePhotoInfo, photoInfoMarkup } from '../../utils/photoInfo.js';
import { openSpeciesPicker } from '../sightings/speciesPicker.js';
import { alignedComparisonRows, guideComparisonRole, guideOverviewPhotos, voicePanel } from './detailSections.js';
import { GUIDE_AUDIO } from './guideMedia.js';
import { cycleGuideFocus } from './guideViews.js';

const ROLES = [
  ['adult_m', 'Mannetje', 'male'],
  ['adult_f', 'Vrouwtje', 'female'],
  ['flight', 'In vlucht', 'flight'],
  ['juv', 'Juveniel', 'chick'],
];

// These two source photos have enough room around the entire bird for a 4:3 crop.
const JUVENILE_FRAMING = {
  '/assets/species/plumage/sp030-juv2.webp': 'blue-tit',
  '/assets/species/plumage/sp029-juv.webp': 'great-tit',
};

function roleImages(bird) {
  const photos = guideOverviewPhotos(bird);
  return Object.fromEntries(ROLES.map(([id]) => [id,photos.find(photo => guideComparisonRole(photo,bird.id) === id)]));
}

function comparisonCard(bird, photo, label, index) {
  const framing = photo && JUVENILE_FRAMING[photo.image];
  const content = photo
    ? `<button type="button" class="guide-compare-photo" data-compare-zoom="${index}" aria-label="Vergroot ${escHtml(bird.nameNL)}">
        <img src="${escHtml(assetUrl(photo.image))}" alt="${escHtml(photo.alt || bird.nameNL)}"${framing ? ` data-compare-framing="${framing}"` : ''}>
        ${appIcon('search')}</button>${photoInfoMarkup(photo)}`
    : `<div class="guide-compare-missing">${appIcon('bird')}<span>Geen foto voor ${escHtml(label.toLowerCase())}</span></div>`;
  return `<article><div class="guide-compare-image photo-info-frame">${content}</div>
    <div class="guide-compare-name"><h3>${escHtml(bird.nameNL)}</h3><p lang="la">${escHtml(bird.nameSci)}</p>
    ${index ? '<button type="button" class="guide-button guide-compare-choose" data-compare-picker>' + appIcon('repeat') + 'Wijzig soort</button>' : ''}</div>
  </article>`;
}

function differenceTable(left, right, role) {
  const rows = alignedComparisonRows(left.id, right.id, role);
  if (!rows.length) return '<p class="guide-compare-note">Voor deze beeldrol zijn geen gecontroleerde verschillen vastgelegd.</p>';
  return `<table><thead class="sr-only"><tr><th>Kenmerk</th><th>${escHtml(left.nameNL)}</th><th>${escHtml(right.nameNL)}</th></tr></thead>
    <tbody>${rows.map(({label,own,other}) => `<tr>
      <th scope="row">${escHtml(label || 'Kenmerk')}</th><td>${escHtml(own || '—')}</td><td>${escHtml(other || '—')}</td>
      </tr>`).join('')}</tbody></table>`;
}

export function openGuideComparison({left, right, trigger, openViewer, onClose}) {
  const overlay = document.createElement('div');
  overlay.className = 'sheet-overlay signature-species-detail-overlay guide-detail guide-compare-screen open';
  overlay.innerHTML = `<div class="sheet guide-compare-panel" role="dialog" aria-labelledby="guideCompareTitle">
    <div class="guide-compare-top"><button type="button" class="guide-compare-back" aria-label="Terug naar soortdetail">${appIcon('back')}</button>
      <div class="guide-brand"><img src="${assetUrl('icons/aviandra-emblem.svg')}" alt="" width="34" height="34"><span class="aviandra-wordmark">Aviandra</span></div></div>
    <div class="guide-compare-body"><h2 id="guideCompareTitle">Vergelijk soorten</h2>
      <div class="guide-compare-roles" role="group" aria-label="Beeldrol">
        ${ROLES.map(([id,label,icon]) => `<button type="button" data-compare-role="${id}" aria-pressed="false">${appIcon(icon)}<span>${label}</span></button>`).join('')}
      </div>
      <p class="guide-compare-role-label" aria-live="polite"></p>
      <div class="guide-compare-cards"></div>
      <section class="guide-compare-differences" aria-labelledby="guideCompareDifference"><h3 id="guideCompareDifference">Snel verschil</h3><div></div></section>
      <div class="guide-compare-sound"></div>
    </div></div>`;
  const panel = overlay.firstElementChild;
  const nav = document.getElementById('app-nav');
  const leftImages = roleImages(left);
  let rightImages = roleImages(right);
  let role = ['adult_m','juv','adult_f','flight'].find(id => leftImages[id] && rightImages[id]) || 'adult_m';
  let picker;
  let closed = false;
  const sound = overlay.querySelector('.guide-compare-sound');
  const roleButtons = [...overlay.querySelectorAll('[data-compare-role]')];

  function renderSound() {
    overlay.querySelectorAll('audio').forEach(audio => audio.pause());
    const birds = [left,right];
    sound.innerHTML = `<details><summary>${appIcon('soundwave')}Vergelijk geluid${appIcon('chevronRight')}</summary>
          ${birds.map(bird => `<section><h4>${escHtml(bird.nameNL)}</h4>
            ${GUIDE_AUDIO[bird.id]?.length ? voicePanel(bird) : '<p>Geen afspeelbare bronopname.</p>'}</section>`).join('')}</details>`;
  }

  function renderRole() {
    const label = ROLES.find(([id]) => id === role)[1];
    roleButtons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.compareRole === role)));
    overlay.querySelector('.guide-compare-role-label').textContent = label;
    const cards = overlay.querySelector('.guide-compare-cards');
    cards.innerHTML = comparisonCard(left,leftImages[role],label,0) + comparisonCard(right,rightImages[role],label,1);
    const difference = overlay.querySelector('.guide-compare-differences > div');
    const differingAngles = role === 'flight' && [left.id,right.id].includes('sp029') && [left.id,right.id].includes('sp030');
    difference.innerHTML = differingAngles
      ? '<p class="guide-compare-note">De vluchtfoto’s tonen verschillende kijkrichtingen. De buikstreep is hierdoor niet direct te vergelijken.</p>'
      : differenceTable(left,right,role);
  }

  function choose() {
    picker = openSpeciesPicker(bird => {
      if (bird.id !== left.id) {
        right = bird;
        rightImages = roleImages(bird);
        renderRole();
        renderSound();
      }
      overlay.querySelector('[data-compare-picker]').focus();
    }, { guideStyle:true, onClose:() => {
      picker = undefined;
      if (!closed) overlay.querySelector('[data-compare-picker]').focus({preventScroll:true});
    } });
  }

  function close(restore = true) {
    if (closed) return;
    closed = true;
    picker?.();
    overlay.querySelectorAll('audio').forEach(audio => audio.pause());
    document.removeEventListener('keydown',onKeyDown);
    overlay.remove();
    onClose?.();
    if (restore) trigger?.focus({preventScroll:true});
  }
  overlay.addEventListener('click', event => {
    if (event.target === overlay || event.target.closest('.guide-compare-back')) { close(); return; }
    if (event.target.closest('[data-compare-picker]')) { choose(); return; }
    const selection = event.target.closest('[data-compare-role]');
    if (selection) {
      role = selection.dataset.compareRole;
      renderRole();
    }
    const zoom = event.target.closest('[data-compare-zoom]');
    if (zoom) {
      const photo = (Number(zoom.dataset.compareZoom) ? rightImages : leftImages)[role];
      const item = {url:assetUrl(photo.image), alt:photo.alt, label:ROLES.find(([id]) => id === role)[1],
        photoInfo:zoom.parentElement.querySelector('.photo-info'),trigger:zoom};
      openViewer(item.url,item.alt,zoom,[item]);
    }
  });
  function onKeyDown(event) {
    if (picker || event.defaultPrevented || (!overlay.contains(event.target) && !nav.contains(event.target))) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (!closePhotoInfo(overlay)) close();
    } else if (event.key === 'Tab') {
      cycleGuideFocus(event,panel);
    }
  }
  document.addEventListener('keydown',onKeyDown);
  overlay.addEventListener('play', event => {
    if (event.target.matches('audio')) overlay.querySelectorAll('audio').forEach(audio => {
      if (audio !== event.target) audio.pause();
    });
  },true);
  overlay.addEventListener('error', event => {
    if (event.target.matches('audio')) event.target.nextElementSibling.hidden = false;
    if (event.target.matches('.guide-compare-photo img')) {
      const message = document.createElement('span');
      message.className = 'guide-compare-missing';
      message.textContent = 'Foto tijdelijk niet beschikbaar';
      event.target.closest('button').replaceWith(message);
    }
  },true);
  document.body.append(overlay);
  renderRole();
  renderSound();
  overlay.querySelector('.guide-compare-back').focus({preventScroll:true});
  return close;
}
