import { speciesName, t } from '../../services/locale.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { appIcon } from '../../utils/icons.js';
import { photoInfoMarkup } from '../../utils/photoInfo.js';
import { photoSwipeStep } from '../../utils/photoViewer.js';
import { enlargeHeroLabel, guidePhotoDetails, guidePhotoRoleName, guidePhotoRoles, localizedPhotoLabel, recognitionNote } from './guideRecognition.js';
import { guideDisplaySource } from './guideViews.js';
import { guideThumbAttributes, hydrateGuideThumbnails } from './guidePhotoThumbnails.js';

export function mountGuidePhotoGallery(sheet, bird, entries, openViewer, showRecognition, compare) {
  const hero = sheet.querySelector('.signature-species-detail-hero');
  const camera = hero.querySelector('.signature-species-detail-image');
  const stock = camera.querySelector('.sd-guide-stock');
  const stockButton = stock.querySelector('.sd-hero-photo');
  const image = stockButton?.querySelector('img');
  const strip = sheet.querySelector('.guide-gallery-strip');
  const thumbs = [...strip.querySelectorAll('[data-gallery-index]')];
  const counter = sheet.querySelector('#guideGalleryCount');
  const note = sheet.querySelector('.guide-photo-note');
  const more = note.querySelector('[data-guide-photo-more]');
  const status = stock.querySelector('.guide-photo-status');
  const indices = () => thumbs.filter(thumb => !thumb.hidden).map(thumb => Number(thumb.dataset.galleryIndex));
  const thumbAt = index => thumbs.find(thumb => Number(thumb.dataset.galleryIndex) === index);
  let index = 0;
  let start, suppressClick = false;
  if (!strip.hidden) hydrateGuideThumbnails(strip);

  function updateImage(entry, count) {
    const {photo,label} = entry;
    const src = guideDisplaySource(photo);
    if (image.getAttribute('src') !== src) {
      image.hidden = false;
      status.hidden = true;
      image.alt = photo.alt ? t(photo.alt) : speciesName(bird);
      image.src = src;
      stock.querySelector('.photo-info')?.remove();
      stockButton.insertAdjacentHTML('afterend',photoInfoMarkup(photo));
    }
    stockButton.dataset.guideImage = assetUrl(photo.image);
    stockButton.dataset.photoLabel = localizedPhotoLabel(label);
    stockButton.setAttribute('aria-label',enlargeHeroLabel(label,entry.index + 1,count));
  }

  function showNote(entry) {
    note.hidden = !entry;
    const info = entry && recognitionNote(entry);
    if (!info) return;
    note.querySelector('#guideGalleryLabel').textContent = localizedPhotoLabel(info.title);
    note.querySelector('.guide-photo-note-icon').innerHTML = appIcon(info.icon);
    const scope = note.querySelector('[data-guide-photo-scope]');
    scope.hidden = !info.general;
    scope.textContent = info.general ? t('Algemene kenmerken · {role}', { role:t(entry.row.title) }) : '';
    const detail = note.querySelector('[data-guide-photo-description]');
    detail.hidden = !info.text;
    detail.textContent = info.text;
    more.hidden = !info.key;
    more.dataset.guidePhotoMore = info.key || '';
    more.querySelector('span').textContent = info.key === 'flight' ? t("Meer vluchtkenmerken") : t("Meer kenmerken");
  }

  function select(next, reveal = true) {
    const entry = entries[next];
    if (!entry) return;
    index = next;
    const count = entries.length;
    if (entry && image) updateImage(entry,count);
    counter.hidden = count < 2;
    counter.querySelector('span').textContent = `${next + 1} / ${count}`;
    for (const thumb of thumbs) thumb.setAttribute('aria-pressed',String(Number(thumb.dataset.galleryIndex) === next));
    const active = thumbAt(next);
    if (reveal && active && !strip.hidden) {
      const visible = strip.getBoundingClientRect();
      const box = active.getBoundingClientRect();
      if (box.left < visible.left || box.right > visible.right) {
        strip.scrollLeft += box.left < visible.left ? box.left - visible.left - 2 : box.right - visible.right + 2;
      }
    }
    showNote(entry);
  }

  function step(direction, focusThumb = false) {
    const next = indices()[indices().indexOf(index) + direction];
    if (next === undefined) return;
    select(next);
    if (focusThumb) thumbAt(next).focus({preventScroll:true});
  }

  if (image) {
    image.fetchPriority = 'high';
    image.addEventListener('load',() => { image.hidden = false;status.hidden = true; });
    image.addEventListener('error',() => { image.hidden = true;status.hidden = false; });
  }
  select(0);

  camera.addEventListener('pointerdown',event => {
    suppressClick = false;
    start = event.isPrimary && event.button === 0 && event.target.closest('.sd-hero-photo')
      ? {id:event.pointerId,x:event.clientX,y:event.clientY,t:performance.now()} : null;
  });
  camera.addEventListener('pointerup',event => {
    const direction = photoSwipeStep(start,event);
    start = null;
    if (direction) { suppressClick = true;step(direction); }
  });
  camera.addEventListener('pointercancel',() => { start = null; });
  camera.addEventListener('keydown',event => {
    if (!event.target.matches('.sd-hero-photo') || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
    stockButton?.focus({preventScroll:true});
  });

  strip.addEventListener('keydown',event => {
    if (!event.target.matches('[data-gallery-index]') || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    const available = indices();
    const current = available.indexOf(Number(event.target.dataset.galleryIndex));
    const next = event.key === 'Home' ? available[0] : event.key === 'End' ? available.at(-1) :
      available[current + (event.key === 'ArrowRight' ? 1 : -1)];
    event.preventDefault();
    if (next === undefined) return;
    select(next);
    thumbAt(next).focus();
  });

  sheet.querySelector('.guide-gallery-bar').addEventListener('focusin',event => {
    if (event.target.matches(':focus-visible')) event.target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  });

  sheet.addEventListener('click',event => {
    const thumb = event.target.closest('[data-gallery-index]');
    if (thumb) {
      select(Number(thumb.dataset.galleryIndex),false);
      zoom(thumb,event.detail);
      return;
    }
    if (event.target.closest('[data-guide-photo-more]') && more.dataset.guidePhotoMore) {
      showRecognition();
      const row = sheet.querySelector(`#guidePlumage-${CSS.escape(more.dataset.guidePhotoMore)}`);
      row.open = true;
      row.querySelector('summary').focus({preventScroll:true});
      row.scrollIntoView({block:'start'});
      return;
    }
    const link = event.target.closest('[data-guide-gallery-return]');
    if (link) {
      showRecognition();
      select(Number(link.dataset.guideGalleryReturn));
      const target = strip.hidden ? stockButton : thumbAt(index);
      target?.focus({preventScroll:true});
      (strip.hidden ? camera : strip).scrollIntoView({block:'start'});
    }
  });

  function zoom(trigger, clickDetail) {
    if (trigger !== stockButton && !trigger.matches('[data-gallery-index]')) return false;
    if (trigger === stockButton && suppressClick && clickDetail > 0) return true;
    const items = entries.map(entry => {
      const {photo,label,id,roles,galleryRole} = entry;
      const template = document.createElement('template');
      template.innerHTML = photoInfoMarkup(photo,guidePhotoDetails(entry));
      return {id,roles,url:assetUrl(photo.image),preview:photo.preview && guideDisplaySource(photo),thumbAttributes:guideThumbAttributes(photo),
        alt:photo.alt ? t(photo.alt) : speciesName(bird),label:localizedPhotoLabel(label),
        photoInfo:template.content.firstElementChild,
        primaryRole:galleryRole};
    });
    const item = items[index];
    if (!item) return false;
    openViewer(item.url, item.alt, trigger, items, index, undefined, {
      title:speciesName(bird),roles:[['hero',t('Hoofdfoto')],...guidePhotoRoles.map(role => [role,t(guidePhotoRoleName(role))])],
      hydrateThumbnails:hydrateGuideThumbnails,
      onCompare:(current, button, viewer) => compare(current.id,button,viewer),
    });
    return true;
  }

  return {select,zoom,index:() => index};
}
