import { SPECIES } from '../../data/species.js';
import { localeId, speciesName, speciesNames, t, th } from '../../services/locale.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { closePhotoInfo, photoInfoMarkup } from '../../utils/photoInfo.js';
import { photoSwipeStep } from '../../utils/photoViewer.js';
import { normalizeSearch } from '../sightings/sightingQuery.js';
import { comparisonSuggestions, guideGalleryPhotos } from './detailSections.js';
import { guidePhotoDetails, guidePhotoRoleName, guideRecognition, localizedPhotoLabel, photoComparisonRoles } from './guideRecognition.js';
import { guideDisplaySource, speciesById } from './guideViews.js';
import { guideThumbAttributes, hydrateGuideThumbnails } from './guidePhotoThumbnails.js';

const modes = [['pair','Twee soorten'], ['same','Deze soort']];
const roleLabel = role => t(guidePhotoRoleName(role));

function verifiedFor(entry, role) {
  if (entry.photo.aiGenerated || !entry.roles.includes(role)) return false;
  if (role === 'flight') return !/^voorwaardelijk/i.test(entry.photo.flightReview || '');
  return role === 'juv' || !entry.roles.includes('juv');
}

function documentedView({photo}) {
  const description = `${photo.view || ''} ${photo.label || ''} ${photo.alt || ''}`;
  const angle = photo.angle || [
    ['oblique',/driekwart|schuin van voren|three.quarter/i],
    ['front',/vooraanzicht|van voren|front view|frontaal/i],
    ['side',/zijaanzicht|van opzij|in profiel|side view/i],
    ['below',/onderaanzicht|van onderen|from below/i],
    ['above',/bovenaanzicht|van boven|from above/i],
    ['rear',/achteraanzicht|van achteren|rear view/i],
  ].find(([,pattern]) => pattern.test(description))?.[0];
  const pose = photo.pose || (/^uit-rol/.test(photo.flightReview || '') ? 'transition' : photo.flight ? 'flight' :
    /in rust|op een tak|perched/i.test(description) ? 'rest' : /zwemmend|swimming/i.test(description) ? 'swim' : undefined);
  return {angle,pose};
}

function selectionFor(albums,role) {
  const options = albums.map(album => (album?.entries || []).filter(entry => verifiedFor(entry,role)));
  if (options.some(list => !list.length)) return {options,photos:null};
  let photos;
  let best = -Infinity;
  for (const left of options[0]) {
    const a = documentedView(left);
    for (const right of options[1]) {
      const b = documentedView(right);
      const score = (a.pose && b.pose ? (a.pose === b.pose ? 6 : -6) : 0) +
        (a.angle && b.angle ? (a.angle === b.angle ? 4 : -2) : 0) -
        (role === 'flight' ? 0 : [a,b].filter(view => view.pose === 'flight' || view.pose === 'transition').length * 2);
      if (score > best) {
        best = score;
        photos = [left,right];
      }
    }
  }
  return {options,photos};
}

function photoFrame(entry, fallback, eager) {
  if (!entry) return `<p class="guide-compare-no-picture">${th(fallback)}</p>`;
  const {photo,id,label} = entry;
  const details = guidePhotoDetails(entry);
  return `<figure class="guide-compare-picture" data-compare-photo-id="${escHtml(id)}">
    <img src="${escHtml(guideDisplaySource(photo))}" alt="${th(photo.alt || label)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">
    <p class="guide-compare-no-picture" hidden>${th('Deze foto is nu niet beschikbaar.')}</p>
    <figcaption><span>${escHtml(localizedPhotoLabel(label))}</span>${photoInfoMarkup(photo,details)}</figcaption>
    <p class="guide-compare-variant"${details.length ? '' : ' hidden'}>${escHtml(details[0] || '')}</p>
  </figure>`;
}

export function openGuidePhotoCompare({bird,entries,photoId,initialMode,trigger,onClose,restoreFocus}) {
  const original = {bird,entries};
  const initial = entries.find(entry => entry.id === photoId) || entries[0];
  const same = [initial,entries.find(entry => entry.id !== initial?.id)];
  const albums = [original,null];
  let activeMode = initialMode;
  let selectedRole = initial?.roles.find(role => photoComparisonRoles.includes(role));
  let pairing = new Map();
  let edit = null;
  let swipe = null;
  let suppressClick = false;

  const dialog = document.createElement('div');
  dialog.className = 'signature-lightbox guide-photos-compare';
  dialog.setAttribute('role','dialog');
  dialog.setAttribute('aria-modal','true');
  dialog.setAttribute('aria-labelledby','guidePhotoCompareTitle');
  dialog.innerHTML = `<header class="guide-photo-head">
    <button type="button" class="signature-lightbox-close" aria-label="${th('Terug')}">${appIcon('back')}</button>
    <div class="guide-photo-title"><img src="${escHtml(assetUrl('icons/aviandra-emblem.webp'))}" width="34" height="34" alt="">
      <h2 id="guidePhotoCompareTitle">${th('Vergelijk foto’s')}</h2></div>
  </header>
  <div class="guide-photo-modes" role="tablist" aria-label="${th('Vergelijk foto’s')}">
    ${modes.map(([mode,label]) => `<button type="button" id="guidePhotoMode-${mode}" role="tab" data-photo-mode="${mode}"
      aria-controls="guidePhotoPanel-${mode}" aria-selected="false" tabindex="-1">${th(label)}</button>`).join('')}
  </div>
  <div class="guide-photos-compare-content">
    <section id="guidePhotoPanel-pair" class="guide-photo-pair" role="tabpanel" aria-labelledby="guidePhotoMode-pair">
      <div class="guide-photo-pair-controls">
        <div class="guide-photo-categories" role="group" aria-label="${th('Fotocategorie voor beide soorten')}">
          ${photoComparisonRoles.map(role => `<div><button type="button" data-pair-role="${role}" aria-pressed="false"
            aria-describedby="guidePairMissing-${role}">${escHtml(roleLabel(role))}</button>
            <small id="guidePairMissing-${role}" hidden></small></div>`).join('')}
        </div>
        <p data-guide-pair-status></p>
        <div class="sr-only" role="status" data-guide-pair-announcement></div>
      </div>
      <div class="guide-photo-pair-cards"></div>
    </section>
    <section id="guidePhotoPanel-same" class="guide-photo-same" role="tabpanel" aria-labelledby="guidePhotoMode-same">
      <h3>${escHtml(speciesName(bird))}</h3>
      <div class="guide-photo-same-cards"></div>
    </section>
    <section class="guide-photo-pick" aria-labelledby="guidePhotoPickTitle" hidden>
      <div class="guide-photo-pick-head"><h3 id="guidePhotoPickTitle"></h3><button type="button" data-cancel-pick>${th('Annuleren')}</button></div>
      <label data-species-search-label>${th('Zoek soort op naam')}<input type="search" data-species-search autocomplete="off"></label>
      <div class="guide-photo-pick-list"></div>
    </section>
  </div>`;
  const content = dialog.querySelector('.guide-photos-compare-content');
  const pairPanel = dialog.querySelector('.guide-photo-pair');
  const samePanel = dialog.querySelector('.guide-photo-same');
  const tabs = [...dialog.querySelectorAll('[data-photo-mode]')];
  const pairCards = dialog.querySelector('.guide-photo-pair-cards');
  const sameCards = dialog.querySelector('.guide-photo-same-cards');
  const roleButtons = [...dialog.querySelectorAll('[data-pair-role]')];
  const chooser = dialog.querySelector('.guide-photo-pick');
  const search = chooser.querySelector('[data-species-search]');
  const choices = chooser.querySelector('.guide-photo-pick-list');

  function renderPair() {
    pairing = new Map(photoComparisonRoles.map(role => [role,selectionFor(albums,role)]));
    const available = photoComparisonRoles.filter(role => pairing.get(role).photos);
    if (!available.includes(selectedRole) && albums[1]) selectedRole = available[0];
    const selected = pairing.get(selectedRole)?.photos;
    for (const button of roleButtons) {
      const role = button.dataset.pairRole;
      const {options,photos} = pairing.get(role);
      button.setAttribute('aria-pressed',String(Boolean(photos && role === selectedRole)));
      button.setAttribute('aria-disabled',String(!photos));
      const missing = button.nextElementSibling;
      const names = albums.filter((album,i) => album && !options[i].length).map(album => speciesName(album.bird));
      missing.hidden = !albums[1] || !names.length;
      missing.textContent = names.length ? t('Ontbreekt bij {names}',{names:new Intl.ListFormat(localeId()).format(names)}) : '';
    }
    const status = dialog.querySelector('[data-guide-pair-status]');
    status.hidden = Boolean(selected);
    status.textContent = t(albums[1] ? 'Geen gedeelde fotocategorie beschikbaar.' : 'Kies een tweede soort');
    dialog.querySelector('[data-guide-pair-announcement]').textContent = selected ?
      t('{role} voor {left} en {right}',{role:roleLabel(selectedRole),left:speciesName(albums[0].bird),right:speciesName(albums[1].bird)}) : '';
    pairCards.innerHTML = albums.map((album,i) => {
      const name = album ? speciesName(album.bird) : '';
      const entry = selected?.[i] || album?.entries[0];
      const photo = !selected && entry ? {...entry,label:'Hoofdfoto'} : entry;
      const action = album ? th('Wijzig') : th('Kies een tweede soort');
      return `<article class="guide-photo-compare-card" data-pair-slot="${i}" data-species-id="${album?.bird.id || ''}">
        ${album ? `<header><h3>${escHtml(name)}</h3><button type="button" data-pick-species="${i}" aria-label="${th('Wijzig {name}',{name})}">${action}</button></header>
        ${photoFrame(photo,'Gidsfoto ontbreekt',i === 0)}` : `<button type="button" data-pick-species="${i}" class="guide-photo-primary">${appIcon('search')}${action}</button>`}
      </article>`;
    }).join('');
  }

  function renderSame() {
    sameCards.innerHTML = same.map((entry,i) => `<article class="guide-photo-compare-card" data-same-slot="${i}">
      ${photoFrame(entry,'Geen tweede gidsfoto beschikbaar.',true)}
      <button type="button" data-pick-photo="${i}" aria-label="${th('Andere foto in vak {index}',{index:i+1})}"
        ${entries.length > 1 ? '' : 'disabled'}>${th('Andere foto')}</button>
    </article>`).join('');
  }

  function setMode(mode) {
    activeMode = mode;
    for (const tab of tabs) {
      const selected = tab.dataset.photoMode === mode;
      tab.tabIndex = selected ? 0 : -1;
      tab.setAttribute('aria-selected',String(selected));
    }
    pairPanel.hidden = mode !== 'pair';
    samePanel.hidden = mode !== 'same';
    if (mode === 'pair') renderPair();
    else renderSame();
    content.scrollTop = 0;
  }

  function renderSpeciesChoices() {
    const other = albums[1-edit.slot];
    const query = normalizeSearch(search.value.trim());
    const birds = query ? SPECIES.filter(option => speciesNames(option).some(name => normalizeSearch(name).includes(query)))
      .sort((a,b) => speciesName(a).localeCompare(speciesName(b),localeId())) :
      comparisonSuggestions(other?.bird.id || bird.id).map(id => speciesById.get(id)).slice(0,6);
    const allowed = birds.filter(option => option.id !== other?.bird.id);
    choices.innerHTML = (!query && allowed.length ? `<h4>${th('Lijkt op')}</h4>` : '') +
      allowed.map(option => `<button type="button" data-species-choice="${option.id}">
        <strong>${escHtml(speciesName(option))}</strong><em lang="la">${escHtml(option.nameSci)}</em></button>`).join('') +
      (query && !allowed.length ? `<p role="status">${th('Geen soorten gevonden.')}</p>` : '');
  }

  function startEdit(kind,slot) {
    edit = {kind,slot,top:content.scrollTop};
    (kind === 'species' ? pairPanel : samePanel).hidden = true;
    chooser.hidden = false;
    search.parentElement.hidden = kind !== 'species';
    chooser.querySelector('h3').textContent = t(kind === 'species' ? 'Kies soort' : 'Kies een foto');
    if (kind === 'species') {
      search.value = '';
      renderSpeciesChoices();
      search.focus({preventScroll:true});
    } else {
      choices.innerHTML = entries.map((entry,i) => `<button type="button" data-photo-choice="${i}"
        aria-pressed="${same[slot]?.id === entry.id}">
        <img ${guideThumbAttributes(entry.photo)} alt="" decoding="async" loading="lazy">
        <span>${escHtml(localizedPhotoLabel(entry.label))}</span></button>`).join('');
      hydrateGuideThumbnails(choices);
      (choices.querySelector('[aria-pressed="true"]') || choices.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
    }
    content.scrollTop = 0;
  }

  function endEdit() {
    const {kind,slot,top} = edit;
    edit = null;
    chooser.hidden = true;
    choices.replaceChildren();
    if (kind === 'species') {
      renderPair();
      pairPanel.hidden = false;
    } else {
      renderSame();
      samePanel.hidden = false;
    }
    dialog.querySelector(`[data-pick-${kind}="${slot}"]`).focus({preventScroll:true});
    content.scrollTop = top;
  }

  function chooseRole(role) {
    if (!pairing.get(role)?.photos || selectedRole === role) return;
    selectedRole = role;
    renderPair();
  }

  function back() {
    if (edit) endEdit();
    else close();
  }

  function close(focus = true) {
    if (!dialog.isConnected) return;
    dialog.remove();
    window.removeEventListener('keydown',onKey,true);
    onClose();
    if (focus) {
      trigger?.focus({preventScroll:true});
      restoreFocus?.();
    }
  }

  function onKey(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!closePhotoInfo(dialog)) back();
    }
    if (event.key === 'Tab') {
      const controls = [...dialog.querySelectorAll('button:not(:disabled),input,summary,a[href]')]
        .filter(control => control.tabIndex >= 0 && control.getClientRects().length);
      const focused = document.activeElement;
      const boundary = event.shiftKey ? controls[0] : controls.at(-1);
      if (focused === boundary || !controls.includes(focused)) {
        event.preventDefault();
        (event.shiftKey ? controls.at(-1) : controls[0])?.focus();
      }
    }
    if (!edit && event.target.matches('[data-photo-mode]') && ['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) {
      event.preventDefault();
      const next = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs.at(-1) : tabs.find(tab => tab.dataset.photoMode !== activeMode);
      setMode(next.dataset.photoMode);
      next.focus();
    }
  }

  dialog.addEventListener('click',event => {
    if (suppressClick && event.detail > 0) { suppressClick = false;return; }
    const button = event.target.closest('button');
    if (!button) return;
    const {photoMode,pairRole,pickPhoto,pickSpecies,speciesChoice,photoChoice} = button.dataset;
    if (button.matches('.signature-lightbox-close,[data-cancel-pick]')) back();
    else if (photoMode) {
      if (edit) endEdit();
      setMode(photoMode);
      button.focus({preventScroll:true});
    } else if (pairRole) chooseRole(pairRole);
    else if (pickSpecies !== undefined) startEdit('species',Number(pickSpecies));
    else if (pickPhoto !== undefined) startEdit('photo',Number(pickPhoto));
    else if (speciesChoice) {
      const candidate = speciesById.get(speciesChoice);
      albums[edit.slot] = candidate.id === bird.id ? original :
        {bird:candidate,entries:guideRecognition(candidate,guideGalleryPhotos(candidate)).entries};
      endEdit();
    } else if (photoChoice !== undefined) {
      same[edit.slot] = entries[Number(photoChoice)];
      endEdit();
    }
  });
  search.addEventListener('input',renderSpeciesChoices);
  dialog.addEventListener('error',event => {
    const figure = event.target.closest('.guide-compare-picture');
    if (figure && event.target.tagName === 'IMG') {
      event.target.hidden = true;
      figure.querySelector('.guide-compare-no-picture').hidden = false;
    }
  },true);
  dialog.addEventListener('pointerdown',event => {
    suppressClick = false;
    swipe = event.isPrimary && event.button === 0 && !edit && activeMode === 'pair' &&
      event.target.closest('.guide-photo-categories,.guide-compare-picture img') ?
      {id:event.pointerId,x:event.clientX,y:event.clientY,t:performance.now()} : null;
  });
  dialog.addEventListener('pointercancel',() => { swipe = null; });
  dialog.addEventListener('pointerup',event => {
    const direction = photoSwipeStep(swipe,event);
    swipe = null;
    if (!direction) return;
    const available = photoComparisonRoles.filter(role => pairing.get(role)?.photos);
    const next = available[available.indexOf(selectedRole)+direction];
    suppressClick = true;
    if (next) chooseRole(next);
  });

  document.body.appendChild(dialog);
  setMode(activeMode);
  dialog.querySelector('.signature-lightbox-close').focus({preventScroll:true});
  window.addEventListener('keydown',onKey,true);
  return close;
}
