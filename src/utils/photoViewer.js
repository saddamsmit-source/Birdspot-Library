import { th, t } from '../services/locale.js';
import { assetUrl } from './assetUrl.js';
import { escHtml } from './html.js';
import { appIcon } from './icons.js';
import { closePhotoInfo } from './photoInfo.js';

const SWIPE_MIN_PX = 48;     // horizontale afstand voor een fotowissel
const SWIPE_MAX_MS = 900;    // langzaam slepen telt niet als swipe

export function photoSwipeStep(start, event) {
  if (!start || start.id !== event.pointerId || event.type !== 'pointerup') return 0;
  const dx = event.clientX - start.x;
  const dy = event.clientY - start.y;
  return Math.abs(dx) >= SWIPE_MIN_PX && Math.abs(dx) > Math.abs(dy) * 1.5 && performance.now() - start.t <= SWIPE_MAX_MS
    ? (dx < 0 ? 1 : -1) : 0;
}

export function photoPointMarkup({x,y,radius,width,height}) {
  return `<svg class="photo-point" viewBox="0 0 ${width} ${height}" aria-hidden="true" focusable="false">
    <circle cx="${x * width}" cy="${y * height}" r="${radius * width}"></circle></svg>`;
}

/** Open the same zoomable viewer for guide images and personal photos.
 *
 * FOT-01 (24-11-2026): met `items` (2 of meer) wordt dezelfde kijker een galerij:
 * vorige/volgende-knoppen, rol + teller ("Vrouwtje · 2 van 3"), pijltoetsen en swipen.
 * Swipen wisselt alleen bij 1× zoom; ingezoomd blijft een horizontaal gebaar verschuiven.
 * Zonder `items` werkt de kijker exact als voorheen.
 * items: [{url, preview, alt, label, photoInfo, trigger, point, showPoint}]
 */
export function openPhotoViewer({
  url, alt, trigger, photoInfo, onClose, label = 'Vogelfoto bekijken', closeLabel = 'Sluit foto',
  items = null, index = 0, onPhotoChange, guide,
}) {
  const gallery = Array.isArray(items) && items.length > 1 ? items : null;
  const count = gallery?.length || 1;
  let current = gallery ? Math.max(0, Math.min(gallery.length - 1, Number(index) || 0)) : 0;
  const itemAt = i => gallery ? gallery[i] : items?.[0] || {url, alt, photoInfo, trigger};

  const dialog = document.createElement('div');
  dialog.className = 'signature-lightbox sd-photo-viewer' + (gallery ? ' is-gallery' : '') + (guide ? ' is-guide-viewer' : '');
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-label', t(label));
  dialog.innerHTML = `
    ${guide ? `<header class="guide-photo-head">
      <button type="button" class="signature-lightbox-close" aria-label="${th(closeLabel)}">${appIcon('back')}</button>
      <div class="guide-photo-title"><img src="${escHtml(assetUrl('icons/aviandra-emblem.webp'))}" width="34" height="34" alt=""><h2>${escHtml(guide.title)}</h2></div>
      <span class="guide-viewer-count" aria-hidden="true"></span>
    </header>
    <div class="guide-photo-categories" role="group" aria-label="${th('Ga naar fotocategorie')}">
      ${guide.roles.map(([role,name]) => `<button type="button" data-viewer-role="${role}"
        aria-pressed="false"${role === 'hero' || items.some(item => item.roles.includes(role)) ? '' : ' disabled'}>${escHtml(name)}</button>`).join('')}
    </div><div class="guide-viewer-picture">` : `<button type="button" class="signature-lightbox-close" aria-label="${th(closeLabel)}">×</button>`}
    <button type="button" class="sd-photo-marking" aria-pressed="false" hidden>${th("Markering")}</button>
    <p class="sd-photo-res-status" role="status" hidden></p>
    <div class="sd-photo-viewport" tabindex="0" aria-label="${th("Vogelfoto, verschuif na het inzoomen")}">
      <div class="sd-photo-stage"><div class="sd-photo-frame"><img alt="" draggable="false"></div></div>
    </div>
    ${gallery ? `
    <button type="button" class="sd-photo-step" data-step="-1" aria-label="${th("Vorige foto")}">‹</button>
    <button type="button" class="sd-photo-step" data-step="1" aria-label="${th("Volgende foto")}">›</button>` : ''}
    ${guide ? '</div>' : ''}
    ${gallery || guide ? `<div class="sd-photo-caption${guide ? ' guide-viewer-caption' : ''}">
      <p class="sd-photo-caption-line" aria-live="polite"><strong></strong><span></span></p>
      ${guide ? '<div data-viewer-info></div>' : ''}
    </div>` : ''}
    <div class="sd-photo-zoom" role="group" aria-label="${th("Fotobediening")}">
      <button type="button" data-turn="-1" aria-label="${th("Draai linksom")}">↶</button>
      <button type="button" data-zoom="out" aria-label="${th("Uitzoomen")}">−</button>
      <button type="button" data-zoom="reset" aria-label="${th("Zoom herstellen")}">1×</button>
      <button type="button" data-zoom="in" aria-label="${th("Inzoomen")}">+</button>
      <button type="button" data-turn="1" aria-label="${th("Draai rechtsom")}">↷</button>
    </div>
    ${guide ? `<div class="guide-viewer-filmstrip" role="group" aria-label="${th('Foto’s van deze soort')}">
      ${items.map((item,i) => `<button type="button" data-viewer-photo="${i}" aria-pressed="false"
        aria-label="${th('Foto {index} · {role}',{index:i+1,role:item.label})}">
        <img ${item.thumbAttributes} alt="" decoding="async" loading="lazy"><span>${escHtml(item.label)}</span>
      </button>`).join('')}
    </div><button type="button" class="guide-photo-primary" data-viewer-compare>${appIcon('repeat')} ${th('Vergelijk foto’s')}</button>` : ''}`;
  document.body.appendChild(dialog);
  guide?.hydrateThumbnails(dialog);
  const viewport = dialog.querySelector('.sd-photo-viewport');
  const stage = dialog.querySelector('.sd-photo-stage');
  const frame = dialog.querySelector('.sd-photo-frame');
  let image = frame.querySelector('img');
  const zoomIn = dialog.querySelector('[data-zoom="in"]');
  const zoomOut = dialog.querySelector('[data-zoom="out"]');
  const resetZoom = dialog.querySelector('[data-zoom="reset"]');
  const rotateButtons = [...dialog.querySelectorAll('[data-turn]')];
  const stepButtons = [...dialog.querySelectorAll('[data-step]')];
  const caption = dialog.querySelector('.sd-photo-caption');
  const infoSlot = dialog.querySelector('[data-viewer-info]') || dialog;
  const roleButtons = [...dialog.querySelectorAll('[data-viewer-role]')];
  const strip = dialog.querySelector('.guide-viewer-filmstrip');
  const marking = dialog.querySelector('.sd-photo-marking');
  const resolutionStatus = dialog.querySelector('.sd-photo-res-status');
  let marker = null;
  let zoom = 1;
  let turns = 0;
  let drag = null;
  let swipe = null;
  let suppressClick = false;

  function setZoom(next, center = false) {
    if (!image.naturalWidth || !viewport.clientWidth || !viewport.clientHeight) return;
    const sideways = turns % 2 !== 0;
    const naturalWidth = sideways ? image.naturalHeight : image.naturalWidth;
    const naturalHeight = sideways ? image.naturalWidth : image.naturalHeight;
    const ratio = Math.min(viewport.clientWidth / naturalWidth, viewport.clientHeight / naturalHeight, 1);
    const centerX = center ? 0.5 : (viewport.scrollLeft + viewport.clientWidth / 2) / stage.offsetWidth;
    const centerY = center ? 0.5 : (viewport.scrollTop + viewport.clientHeight / 2) / stage.offsetHeight;
    zoom = Math.max(1, Math.min(4, next));
    const scale = ratio * zoom;
    frame.style.width = `${Math.round(naturalWidth * scale)}px`;
    frame.style.height = `${Math.round(naturalHeight * scale)}px`;
    image.style.width = `${Math.round(image.naturalWidth * scale)}px`;
    image.style.transform = `translate(-50%, -50%) rotate(${turns * 90}deg)`;
    if (marker) {
      marker.style.width = image.style.width;
      marker.style.height = `${parseFloat(image.style.width) * image.naturalHeight / image.naturalWidth}px`;
      marker.style.transform = image.style.transform;
    }
    viewport.scrollLeft = centerX * stage.offsetWidth - viewport.clientWidth / 2;
    viewport.scrollTop = centerY * stage.offsetHeight - viewport.clientHeight / 2;
    viewport.classList.toggle('is-zoomed', zoom > 1);
    zoomIn.disabled = zoom === 4;
    zoomOut.disabled = zoom === 1;
    resetZoom.textContent = `${zoom}×`;
  }

  /** Laad foto i in dezelfde kijker: zoom en draaiing terug naar begin, credits van deze foto. */
  function show(i, shortcut) {
    current = i;
    const item = itemAt(i);
    zoom = 1;
    turns = 0;
    viewport.classList.remove('is-zoomed');
    for (const button of [zoomOut, zoomIn, resetZoom, ...rotateButtons]) button.disabled = true;
    resetZoom.textContent = '1×';
    frame.removeAttribute('style');
    marker?.remove();
    marker = null;
    marking.hidden = true;
    resolutionStatus.hidden = true;
    const fresh = document.createElement('img');
    fresh.alt = item.alt || '';
    fresh.draggable = false;
    dialog.querySelector('.sd-photo-error')?.remove();
    (image.isConnected ? image : frame.querySelector('img'))?.remove();
    frame.appendChild(fresh);
    image = fresh;
    let usingPreview = false;
    fresh.addEventListener('load', () => {
      if (image !== fresh) return;
      for (const button of [resetZoom, ...rotateButtons]) button.disabled = false;
      if (item.point && item.point.width * image.naturalHeight === item.point.height * image.naturalWidth) {
        frame.insertAdjacentHTML('beforeend', photoPointMarkup(item.point));
        marker = frame.querySelector('.photo-point');
        marker.toggleAttribute('hidden', item.showPoint === false);
        marking.setAttribute('aria-pressed',String(item.showPoint !== false));
        marking.hidden = false;
      }
      setZoom(1, true);
    }, {once: true});
    fresh.addEventListener('error', () => {
      if (image !== fresh) return;
      if (!usingPreview && item.preview && item.preview !== item.url) {
        usingPreview = true;
        resolutionStatus.textContent = t("4K-foto niet beschikbaar. Je ziet de voorvertoning.");
        resolutionStatus.hidden = false;
        fresh.src = item.preview;
        return;
      }
      resolutionStatus.hidden = true;
      const message = document.createElement('p');
      message.className = 'sd-photo-error';
      message.setAttribute('role', 'status');
      message.textContent = t("Deze foto is nu niet beschikbaar.");
      frame.appendChild(message);
      fresh.hidden = true;
    });
    image.src = item.url;
    // Fotocredits horen altijd bij de foto die in beeld is.
    infoSlot.querySelector(':scope > .photo-info')?.remove();
    if (item.photoInfo) {
      const copy = item.photoInfo.cloneNode(true);
      copy.open = false;
      infoSlot.appendChild(copy);
    }
    if (caption) {
      const role = item.label || t('Foto');
      const position = t('{index} van {count}',{index:i+1,count});
      caption.querySelector('strong').textContent = role;
      caption.querySelector('span').textContent = position;
      dialog.setAttribute('aria-label', `${t(label)}: ${role}, ${position}`);
    }
    if (gallery) {
      stepButtons[0].disabled = i === 0;
      stepButtons[1].disabled = i === gallery.length - 1;
      stepButtons[0].setAttribute('aria-label', i === 0 ? t('Vorige foto (dit is de eerste)') : t('Vorige foto: {role}',{role:gallery[i-1].label || t('Foto')}));
      stepButtons[1].setAttribute('aria-label', i === gallery.length - 1 ? t('Volgende foto (dit is de laatste)') : t('Volgende foto: {role}',{role:gallery[i+1].label || t('Foto')}));
    }
    if (guide) {
      dialog.dataset.guidePhotoId = item.id;
      dialog.querySelector('.guide-viewer-count').textContent = `${i+1} / ${count}`;
      showShortcut(shortcut || (i === 0 ? 'hero' : item.primaryRole));
      for (const button of strip.children) button.setAttribute('aria-pressed',String(Number(button.dataset.viewerPhoto) === i));
      const selected = strip.children[i];
      const left = selected.offsetLeft;
      if (left < strip.scrollLeft) strip.scrollLeft = left;
      if (left + selected.offsetWidth > strip.scrollLeft + strip.clientWidth) {
        strip.scrollLeft = left + selected.offsetWidth - strip.clientWidth;
      }
    }
  }

  function step(delta) {
    if (!gallery) return false;
    return goTo(current + delta);
  }

  function showShortcut(role) {
    for (const button of roleButtons) button.setAttribute('aria-pressed',String(button.dataset.viewerRole === role));
  }

  function goTo(next, shortcut) {
    if (next < 0 || next >= gallery.length) return false;
    if (next === current) {
      if (shortcut) showShortcut(shortcut);
      return true;
    }
    const hadFocus = document.activeElement;
    show(next, shortcut);
    onPhotoChange?.(next);
    // Focus blijft op een bruikbare knop als de vorige uitgeschakeld raakt.
    if (hadFocus?.disabled) (stepButtons.find(button => !button.disabled) || viewport).focus({preventScroll: true});
    return true;
  }

  viewport.addEventListener('pointerdown', event => {
    suppressClick = false;
    swipe = null;
    if (gallery && zoom === 1 && event.isPrimary && (event.pointerType !== 'mouse' || event.button === 0)) {
      swipe = {id: event.pointerId, x: event.clientX, y: event.clientY, t: performance.now()};
    }
    if (event.pointerType !== 'mouse' || event.button !== 0 || zoom === 1) return;
    drag = {id: event.pointerId, x: event.clientX, y: event.clientY,
      left: viewport.scrollLeft, top: viewport.scrollTop};
  });
  viewport.addEventListener('pointermove', event => {
    if (swipe?.id === event.pointerId && Math.abs(event.clientX - swipe.x) > 8) suppressClick = true;
    if (drag?.id !== event.pointerId || !event.buttons) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!suppressClick && Math.hypot(dx, dy) < 5) return;
    if (!suppressClick) viewport.setPointerCapture(event.pointerId);
    suppressClick = true;
    viewport.scrollLeft = drag.left - dx;
    viewport.scrollTop = drag.top - dy;
  });
  function endDrag(event) {
    drag = null;
    const start = swipe;
    swipe = null;
    // Alleen bij 1× zoom: een duidelijke horizontale veeg wisselt van foto.
    const direction = zoom === 1 ? photoSwipeStep(start,event) : 0;
    if (direction) {
      suppressClick = true;
      step(direction);
    }
  }
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  show(current);
  const resize = new ResizeObserver(() => setZoom(zoom));
  resize.observe(viewport);
  function close(restoreFocus = true) {
    if (!dialog.isConnected) return;
    resize.disconnect();
    window.removeEventListener('keydown', onKey, true);
    dialog.remove();
    // Terug naar de foto die het laatst in beeld was, zonder de soortkaart te verschuiven.
    const back = !guide && itemAt(current).trigger?.isConnected ? itemAt(current).trigger : trigger;
    if (guide) onClose?.();
    if (restoreFocus) {
      back?.focus({preventScroll:true});
      guide?.restorePosition?.();
    }
    if (!guide) onClose?.();
  }
  function onKey(event) {
    if (dialog.inert) return;
    if (event.key === 'Escape') {
      event.stopPropagation();
      if (!closePhotoInfo(dialog)) close();
    }
    // Pijltoetsen wisselen bij 1×; ingezoomd blijven ze de foto verschuiven (standaard scrollen).
    if (gallery && zoom === 1 && (event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
        !event.target.closest?.('.photo-info')) {
      event.stopPropagation();
      if (step(event.key === 'ArrowRight' ? 1 : -1)) event.preventDefault();
    }
    if (event.key !== 'Tab') return;
    // Keep keyboard focus inside the viewer, including when a map sheet is behind it.
    event.stopPropagation();
    const controls = [...dialog.querySelectorAll('button:not(:disabled), [tabindex="0"], summary, a[href]')]
      .filter(control => control.getClientRects().length);
    const boundary = event.shiftKey ? controls[0] : controls.at(-1);
    if (document.activeElement === boundary || !controls.includes(document.activeElement)) {
      event.preventDefault();
      (event.shiftKey ? controls.at(-1) : controls[0]).focus();
    }
  }
  window.addEventListener('keydown', onKey, true);
  dialog.querySelector('.signature-lightbox-close').focus({preventScroll:true});
  dialog.addEventListener('click',event=>{
    if (suppressClick && viewport.contains(event.target)) {
      suppressClick = false;
      return;
    }
    const role = event.target.closest('[data-viewer-role]')?.dataset.viewerRole;
    if (role) {
      if (gallery) goTo(role === 'hero' ? 0 : gallery.findIndex(item => item.roles.includes(role)),role);
      else showShortcut(role);
      return;
    }
    const thumbnail = event.target.closest('[data-viewer-photo]');
    if (thumbnail) {
      if (gallery) goTo(Number(thumbnail.dataset.viewerPhoto));
      return;
    }
    const compare = event.target.closest('[data-viewer-compare]');
    if (compare) {
      guide.onCompare(itemAt(current),compare,dialog);
      return;
    }
    const turn = event.target.dataset.turn;
    const stepButton = event.target.closest('[data-step]');
    if (stepButton) step(Number(stepButton.dataset.step));
    else if (turn) {
      turns = (turns + Number(turn) + 4) % 4;
      setZoom(zoom, true);
    } else if ((!guide && (event.target === dialog || event.target === stage || event.target === viewport)) ||
        event.target.closest('.signature-lightbox-close')) close();
    else if (event.target === zoomIn) setZoom(zoom * 2);
    else if (event.target === zoomOut) setZoom(zoom / 2);
    else if (event.target === resetZoom) setZoom(1);
    else if (event.target === marking && marker) {
      const visible = marker.toggleAttribute('hidden');
      marking.setAttribute('aria-pressed',String(!visible));
    }
    else if (event.target === image) setZoom(zoom === 1 ? 2 : 1);
  });
  return close;
}
