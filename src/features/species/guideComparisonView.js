import { guideCopy, localeId, speciesName, t, th } from '../../services/locale.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { closePhotoInfo, photoInfoMarkup } from '../../utils/photoInfo.js';
import { photoPointMarkup } from '../../utils/photoViewer.js';
import { openSpeciesPicker } from '../sightings/speciesPicker.js';
import { alignedComparisonRows, comparisonEvidence, comparisonSuggestions, guideComparisonRole, guideOverviewPhotos, voicePanel } from './detailSections.js';
import { GUIDE_AUDIO } from './guideMedia.js';
import { checkedPortrait, guidePhotoFeatures, guidePhotoPoint } from './guidePhotoFeatures.js';
import { cycleGuideFocus, guideDisplaySource } from './guideViews.js';
import { voiceDetails } from './knowledgeSections.js';
import { comparisonModel } from './model3dEntry.js';

const MODES = [
  ['photos', 'Foto’s', 'media'],
  ['audio', 'Geluid', 'soundwave'],
  ['3d', '3D', 'cube'],
];

const ROLES = [
  ['adult_m', 'Mannetje', 'male'],
  ['adult_f', 'Vrouwtje', 'female'],
  ['flight', 'In vlucht', 'flight'],
  ['juv', 'Juveniel', 'chick'],
];
const PORTRAIT = ['portrait', 'Portret', 'media'];
const ROLE_PREFERENCE = ['adult_m','juv','adult_f','flight'];

const chooseMarkup = () => `<button type="button" class="guide-button guide-compare-choose" data-compare-picker aria-haspopup="dialog">
  ${appIcon('repeat')}${th('Wijzig soort')}</button>`;
const openSpeciesMarkup = () => `<button type="button" class="guide-button" data-compare-open-species>${th('Open soortkaart')}</button>`;

// These source photos have room around the entire bird for a 4:3 crop.
const JUVENILE_FRAMING = {
  '/assets/species/plumage/sp030-juv2.webp': 'blue-tit',
  '/assets/species/plumage/sp029-juv.webp': 'great-tit',
};

function comparisonPhotos(bird) {
  const photos = guideOverviewPhotos(bird);
  const roles = Object.fromEntries(ROLES.map(([id]) => [id, photos.find(photo => guideComparisonRole(photo,bird.id) === id)]));
  const portrait = photos.find(photo => !photo.flight && guideComparisonRole(photo,bird.id) !== 'juv' &&
    !/^(uit-rol|archief)/.test(photo.flightReview || ''));
  return {roles,portrait};
}

function distinctPhoto(own, other) {
  if (own && other && (own.image === other.image || (own.source && own.source === other.source))) return undefined;
  return other;
}

const samePair = (pair, own, other) => Boolean(own && other &&
  pair.ownPhoto?.image === own.image && pair.partnerPhoto?.image === other.image);

function comparisonCard(bird, photo, label, index, separateLabel = false) {
  const framing = photo && JUVENILE_FRAMING[photo.image];
  const content = photo
    ? `<button type="button" class="guide-compare-photo" data-compare-zoom="${index}" data-compare-image="${escHtml(assetUrl(photo.image))}" aria-label="${th('Vergroot {species}', { species: speciesName(bird) })}">
        <img src="${escHtml(guideDisplaySource(photo))}" alt="${photo.alt ? th(photo.alt) : escHtml(speciesName(bird))}"${framing ? ` data-compare-framing="${framing}"` : ''}>
        ${appIcon('search')}</button>${photoInfoMarkup(photo)}`
    : `<div class="guide-compare-missing">${appIcon('bird')}<span>${th('Geen foto voor {label}', { label: t(label).toLocaleLowerCase(localeId()) })}</span></div>`;
  return `<article><div class="guide-compare-image photo-info-frame">${content}</div>
    <div class="guide-compare-name"><h3>${escHtml(speciesName(bird))}</h3><p lang="la">${escHtml(bird.nameSci)}</p>
      ${separateLabel ? `<span class="guide-compare-photo-label">${th(label)}</span>` : ''}</div>
  </article>`;
}

function featuresMarkup(set) {
  return `<section class="guide-photo-features" aria-label="${th("Herkenningspunten op foto’s")}">
    <div class="guide-feature-choices" role="group" aria-label="${th("Kenmerk vergelijken")}">
      ${set.features.map(feature => `<button type="button" data-compare-feature="${feature.id}" aria-pressed="false">${th(feature.label)}</button>`).join('')}
    </div>
    <div class="guide-feature-explanation" data-compare-feature-explanation aria-live="polite"></div>
    <p class="guide-feature-tip">${guideCopy(set.tip)}</p>
  </section>`;
}

function differenceTable(left, right, role, rows = alignedComparisonRows(left.id, right.id, role)) {
  if (!rows.length) return ("<p class=\"guide-compare-note\">" + th("Voor deze weergave zijn geen gecontroleerde verschillen vastgelegd.") + "</p>");
  return `<table role="table"><thead class="sr-only"><tr><th>${th("Kenmerk")}</th><th>${escHtml(speciesName(left))}</th><th>${escHtml(speciesName(right))}</th></tr></thead>
    <tbody>${rows.map(({label,own,other}) => `<tr>
      <th scope="row">${guideCopy(label || 'Kenmerk')}</th><td>${guideCopy(own || '—')}</td><td>${guideCopy(other || '—')}</td>
      </tr>`).join('')}</tbody></table>`;
}

function modelPane(left, right) {
  const titPair = [left.id,right.id].every(id => id === 'sp029' || id === 'sp030');
  return `<div class="guide-model-stage" data-m3d-stage hidden>
    ${[[left,'a'],[right,'b']].map(([bird,key]) => `<article class="guide-model-card">
      <header><h3>${escHtml(speciesName(bird))}</h3><p data-vp="${key}"></p></header>
      <div class="guide-model-frame" data-m3d-viewport="${key}"></div></article>`).join('')}
    <canvas class="m3d-canvas" tabindex="0" aria-label="${th("3D-modellen. Sleep of gebruik de pijltjestoetsen om te draaien. Gebruik plus en min om te zoomen.")}"></canvas>
  </div>
  <div class="guide-model-status"><p data-compare-model-status role="status">${th("3D-modellen laden…")}</p>
    <button class="guide-button" type="button" data-compare-photo-fallback hidden>${th("Naar Foto’s")}</button></div>
  <div class="guide-compare-picker-row">${chooseMarkup()}</div>
  <div class="guide-model-actions" data-m3d-comparison-controls hidden>
    <div class="guide-model-controls" role="group" aria-label="${th("3D-bediening")}">
      <button type="button" data-m3d-sync aria-pressed="true">${appIcon('link')}<span>${th("Samen draaien")}</span></button>
      <button type="button" data-view="side" aria-pressed="true">${th("Zij")}</button>
      <button type="button" data-view="front" aria-pressed="false">${th("Voor")}</button>
      <button type="button" data-view="top" aria-pressed="false">${th("Boven")}</button>
    </div>
    <div class="guide-model-targets" data-m3d-targets role="group" aria-label="${th("Welk model wil je bedienen?")}" hidden>
      <button type="button" data-m3d-target="a" aria-pressed="true">${escHtml(speciesName(left))}</button>
      <button type="button" data-m3d-target="b" aria-pressed="false">${escHtml(speciesName(right))}</button>
    </div>
    <div class="guide-model-meta">
      <div>
        <p data-m3d-ai hidden>${th("AI-modellen · vormvergelijking zonder maatschaal")}</p>
        ${titPair ? ("<p>" + th("Eigen Artlist-referenties · Tripo H3.1 High") + "</p>") : ''}
      </div>
      <button class="guide-button" type="button" data-m3d-offline hidden></button>
      <p class="guide-model-error" role="status" data-m3d-offline-error hidden></p>
    </div>
  </div>`;
}

export function openGuideComparison({left, right, trigger, openViewer, onClose, onOpenSpecies}) {
  const overlay = document.createElement('div');
  overlay.className = 'sheet-overlay signature-species-detail-overlay guide-detail guide-compare-screen open';
  overlay.innerHTML = `<div class="sheet guide-compare-panel" role="dialog" aria-labelledby="guideCompareTitle">
    <div class="guide-compare-top"><button type="button" class="guide-compare-back" aria-label="${th("Terug naar soortdetail")}">${appIcon('back')}</button>
      <div class="guide-brand"><img src="${assetUrl('icons/aviandra-emblem.webp')}" alt="" width="34" height="34"><span class="aviandra-wordmark">Aviandra</span></div></div>
    <div class="guide-compare-body"><h2 id="guideCompareTitle">${th("Vergelijk soorten")}</h2>
      <div class="guide-compare-modes" role="group" aria-label="${th("Vergelijkingsmodus")}">
        ${MODES.map(([id,label,icon]) => `<button type="button" data-compare-mode="${id}" aria-pressed="false">${appIcon(icon)}<span>${th(label)}</span></button>`).join('')}
      </div>
      <div data-compare-pane></div>
      <section class="guide-compare-differences" aria-labelledby="guideCompareDifference"><h3 id="guideCompareDifference">${th("Snel verschil")}</h3><div></div></section>
    </div></div>`;
  const panel = overlay.firstElementChild;
  const nav = document.getElementById('app-nav');
  const pane = overlay.querySelector('[data-compare-pane]');
  const differences = overlay.querySelector('.guide-compare-differences');
  const modeButtons = [...overlay.querySelectorAll('[data-compare-mode]')];
  const leftImages = comparisonPhotos(left);
  let rightImages = comparisonPhotos(right);
  let portraits;
  let evidence, extraPairs;
  let role;
  let featureSet, featureId;
  let showPoints = true;
  let mode = 'photos';
  let models;
  let picker;
  let closed = false;

  function pauseAudio() {
    pane.querySelectorAll('audio').forEach(audio => audio.pause());
  }

  function updatePhotoChoices() {
    evidence = comparisonEvidence(left.id,right.id);
    const restingPair = evidence.pairings.find(pair => pair.ownPhoto && pair.partnerPhoto && !pair.inFlight &&
      (!guideComparisonRole(pair.ownPhoto,left.id) || !guideComparisonRole(pair.partnerPhoto,right.id)));
    const shared = ROLE_PREFERENCE.find(key => leftImages.roles[key] &&
      distinctPhoto(leftImages.roles[key],rightImages.roles[key]));
    const available = ROLE_PREFERENCE.find(key => leftImages.roles[key] || rightImages.roles[key]);
    const nextFeatures = guidePhotoFeatures(left.id,right.id);
    if (nextFeatures !== featureSet) featureId = nextFeatures?.first;
    featureSet = nextFeatures;
    // A checked pair of resting photos can also be compared without assigning sex or age.
    portraits = undefined;
    if (featureSet) portraits = {ownPhoto:checkedPortrait(left.id), photo:checkedPortrait(right.id)};
    else if (!shared || role === 'portrait') {
      if (restingPair) portraits = {ownPhoto:restingPair.ownPhoto, photo:restingPair.partnerPhoto};
      if (!portraits && (leftImages.portrait || rightImages.portrait)) {
        portraits = {ownPhoto:leftImages.portrait, photo:distinctPhoto(leftImages.portrait,rightImages.portrait)};
      }
    }
    extraPairs = evidence.pairings.filter((pair,index,all) => pair.ownPhoto && pair.partnerPhoto &&
      !samePair(pair,portraits?.ownPhoto,portraits?.photo) &&
      !ROLES.some(([key]) => samePair(pair,leftImages.roles[key],rightImages.roles[key])) &&
      all.findIndex(other => samePair(other,pair.ownPhoto,pair.partnerPhoto)) === index);
    if (!role || !availableRoles().some(([id]) => id === role) || (!selectedPhoto(0) && !selectedPhoto(1))) {
      if (featureSet) role = 'portrait';
      else if (shared && evidence.pairings.some(pair => samePair(pair,leftImages.roles[shared],rightImages.roles[shared]))) role = shared;
      else if (restingPair && portraits) role = 'portrait';
      else if (extraPairs.length) role = 'checked-0';
      else role = shared || (portraits ? 'portrait' : available || 'adult_m');
    }
  }

  function availableRoles() {
    const options = portraits ? [PORTRAIT, ...ROLES] : [...ROLES];
    const standardLabels = new Set(options.map(([,label]) => label));
    for (const [index,pair] of extraPairs.entries()) {
      const earlier = extraPairs.slice(0,index).filter(other => other.label === pair.label).length;
      const number = earlier + 1 + Number(standardLabels.has(pair.label));
      const label = number > 1 ? t('{label} · paar {number}', { label: t(pair.label), number }) : pair.label;
      options.push([`checked-${index}`,label,pair.inFlight ? 'flight' : 'media']);
    }
    return options;
  }

  function selectedPhoto(index) {
    if (role === 'portrait') return index ? portraits?.photo : portraits?.ownPhoto;
    if (role.startsWith('checked-')) {
      const pair = extraPairs[Number(role.slice(8))];
      return index ? pair?.partnerPhoto : pair?.ownPhoto;
    }
    const bird = index ? right : left;
    if (role === 'flight' && evidence.excludedFlight?.birds.some(entry => entry.id === bird.id && entry.photoMissing) &&
      !evidence.pairings.some(pair => pair.inFlight && pair.ownPhoto && pair.partnerPhoto)) return undefined;
    const primary = leftImages.roles[role];
    return index ? distinctPhoto(primary,rightImages.roles[role]) : primary;
  }

  function selectedFeature() {
    return featureSet?.features.find(feature => feature.id === featureId);
  }

  function renderFeatures() {
    const feature = selectedFeature();
    const control = pane.querySelector('[data-compare-points]');
    if (!feature || !control) return;
    control.setAttribute('aria-pressed',String(showPoints));
    pane.querySelectorAll('[data-compare-feature]').forEach(button =>
      button.setAttribute('aria-pressed',String(button.dataset.compareFeature === feature.id)));
    const columns = [left,right].map((bird,index) => {
      const photoButton = pane.querySelector(`[data-compare-zoom="${index}"]`);
      const photo = selectedPhoto(index);
      const point = photoButton && guidePhotoPoint(featureSet,feature,bird.id,photo);
      photoButton?.querySelector('.photo-point')?.remove();
      if (point && showPoints) photoButton.insertAdjacentHTML('beforeend',photoPointMarkup(point));
      const text = feature.text[featureSet.birds.indexOf(bird.id)];
      let status = '';
      if (!photoButton) status = 'Foto niet beschikbaar.';
      else if (photo.image !== checkedPortrait(bird.id)?.image) status = 'Voor deze variant is geen markering gecontroleerd.';
      else if (!point) status = 'Kenmerk op deze foto niet goed zichtbaar.';
      return `<div><dt>${escHtml(speciesName(bird))}</dt><dd>${guideCopy(text)}
        ${status ? `<small>${th(status)}</small>` : ''}</dd></div>`;
    });
    pane.querySelector('[data-compare-feature-explanation]').innerHTML =
      `<h3>${th(feature.label)}</h3><dl>${columns.join('')}</dl>`;
  }

  function renderRole() {
    const label = availableRoles().find(([id]) => id === role)[1];
    pane.querySelectorAll('[data-compare-role]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.compareRole === role)));
    pane.querySelector('.guide-compare-role-label').textContent =
      role === 'portrait' && portraits.ownPhoto?.view ? `${label} · ${portraits.ownPhoto.view}` : label;
    const photos = [selectedPhoto(0),selectedPhoto(1)];
    const matched = evidence.pairings.find(pair => samePair(pair,...photos));
    const showLabels = role.startsWith('checked-') && matched && matched.ownLabel !== matched.partnerLabel;
    pane.querySelector('.guide-compare-cards').innerHTML = comparisonCard(left,photos[0],showLabels ? matched.ownLabel : label,0,showLabels) +
      comparisonCard(right,photos[1],showLabels ? matched.partnerLabel : label,1,showLabels);
    const excludedFlight = role === 'flight' && !matched && evidence.excludedFlight;
    const titPair = [left.id,right.id].every(id => id === 'sp029' || id === 'sp030');
    const status = excludedFlight
      ? (titPair ? 'De vluchtfoto’s tonen verschillende kijkrichtingen. De buikstreep is hierdoor niet direct te vergelijken.'
        : 'Voor dit paar is geen gelijkwaardig vluchtfotopaar beschikbaar.')
      : !matched && !(role === 'portrait' && featureSet) ? (photos.some(Boolean) ? 'Losse gidsbeelden. Voor deze weergave is geen gecontroleerd fotopaar beschikbaar.'
        : 'Voor deze weergave is geen gecontroleerd fotopaar beschikbaar.') : '';
    const rows = matched?.rows || alignedComparisonRows(left.id,right.id,role);
    const contextual = !rows.length && !excludedFlight ? evidence.pairings.find(pair => !pair.inFlight) : undefined;
    // A row set can be selected by role even when its photographs are absent.
    const textual = rows.length && evidence.pairings.find(({rows: candidate}) =>
      candidate.length === rows.length && candidate.every((row,index) =>
        row.label === rows[index].label && row.own === rows[index].own && row.other === rows[index].other));
    const featured = matched || contextual || textual;
    differences.classList.toggle('guide-compare-differences--text',
      Boolean(featured && !featured.ownPhoto && !featured.partnerPhoto));
    const labelText = contextual ? `<p class="guide-compare-note">${guideCopy(contextual.label)}</p>` : '';
    const main = rows.length || contextual ? differenceTable(left,right,role,rows.length ? rows : contextual.rows) : '';
    const tip = featured?.tip ? `<p class="guide-compare-note">${guideCopy(featured.tip)}</p>` : '';
    const notes = evidence.notes.map(note => `<p class="guide-compare-note">${guideCopy(note)}</p>`).join('');
    const context = evidence.pairings.filter(pair => pair !== featured &&
      (!pair.ownPhoto || !pair.partnerPhoto || evidence.pairings.find(first => samePair(first,pair.ownPhoto,pair.partnerPhoto)) !== pair));
    const more = context.length ? `<details class="guide-compare-evidence"><summary>${th("Meer gecontroleerde kenmerken")}</summary>
      ${context.map(pair => `<h4>${guideCopy(pair.label)}</h4>${differenceTable(left,right,role,pair.rows)}<p>${guideCopy(pair.tip)}</p>`).join('')}
      </details>` : '';
    differences.querySelector('div').innerHTML = `${status ? `<p class="guide-compare-note" data-compare-image-status>${status}</p>` : ''}
      ${labelText}${main}${tip}${notes}${more}${main || notes || more || excludedFlight ? '' : differenceTable(left,right,role,[])}`;
    renderFeatures();
  }

  function unavailable(message) {
    pane.dataset.m3dState = 'fallback';
    pane.querySelector('[data-m3d-stage]').hidden = true;
    pane.querySelector('[data-m3d-comparison-controls]').hidden = true;
    pane.querySelector('[data-compare-model-status]').textContent = message;
    pane.querySelector('[data-compare-photo-fallback]').hidden = false;
    differences.hidden = true;
  }

  async function renderModels() {
    const started = performance.now();
    pane.innerHTML = modelPane(left,right);
    pane.dataset.m3dState = 'loading';
    const pair = [left,right].map(bird => ({bird,model:comparisonModel(bird.id)}));
    const missing = pair.filter(item => !item.model).map(item => item.bird);
    if (missing.length) {
      const names = new Intl.ListFormat(localeId()).format(missing.map(speciesName));
      unavailable(`Voor ${names} is geen volwassen 3D-model beschikbaar voor vergelijking.`);
      return;
    }
    const pose = pair[0].model.pose;
    if (pose !== pair[1].model.pose) {
      unavailable('De 3D-modellen tonen verschillende houdingen. Gebruik Foto’s of kies een andere soort.');
      return;
    }
    const request = new AbortController();
    models = request;
    const {signal} = request;
    const fallback = message => {
      if (signal.aborted) return;
      request.abort();
      unavailable(message);
    };
    try {
      const {mountComparison3D} = await import('./model3d.js');
      if (signal.aborted) return;
      await mountComparison3D({ host:pane, left, right, signal, onUnavailable:fallback });
      if (signal.aborted) return;
      pane.querySelector('[data-compare-model-status]').textContent = '';
      pane.dataset.m3dLoadMs = Math.round(performance.now() - started);
      pane.dataset.m3dState = 'ready';
      differences.querySelector('div').innerHTML = differenceTable(left,right,pose === 'vlucht' ? 'flight' : 'adult');
      differences.hidden = false;
    } catch {
      fallback(navigator.onLine === false
        ? 'Dit 3D-paar is offline niet beschikbaar. Open Foto’s of bewaar de modellen eerst online.'
        : 'De 3D-modellen konden niet worden geladen. Gebruik Foto’s of open 3D opnieuw.');
    }
  }

  function renderMode(scroll = true) {
    pauseAudio();
    models?.abort();
    models = undefined;
    delete pane.dataset.m3dState;
    delete pane.dataset.m3dFrames;
    delete pane.dataset.m3dLoadMs;
    delete pane.dataset.renderMode;
    delete pane.m3d;
    pane.dataset.comparePane = mode;
    modeButtons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.compareMode === mode)));
    differences.hidden = mode !== 'photos';
    if (scroll) panel.scrollTop = 0;
    if (mode === 'photos') {
      pane.innerHTML = `<div class="guide-compare-roles" role="group" aria-label="${th("Beeldrol")}">
        ${availableRoles().map(([id,label,icon]) => `<button type="button" data-compare-role="${id}">${appIcon(icon)}<span>${th(label)}</span></button>`).join('')}
        </div><p class="guide-compare-role-label" aria-live="polite"></p>
        <div class="guide-compare-cards${featureSet ? ' has-photo-features' : ''}"></div>
        <div class="guide-compare-picker-row">
          ${featureSet ? ("<button type=\"button\" class=\"guide-button guide-compare-points\" data-compare-points aria-pressed=\"true\">" + th("Markeringen") + "</button>") : ''}
          ${chooseMarkup()}${onOpenSpecies ? openSpeciesMarkup() : ''}
        </div>
        ${featureSet ? featuresMarkup(featureSet) : ''}`;
      renderRole();
    } else if (mode === 'audio') {
      pane.innerHTML = `<div class="guide-compare-sound">${[left,right].map(bird => `<section aria-label="Geluid van ${escHtml(speciesName(bird))}">
        <h3>${escHtml(speciesName(bird))}</h3>${GUIDE_AUDIO[bird.id]?.length ? '' : ("<p>" + th("Geen afspeelbare bronopname.") + "</p>")}${voicePanel(bird,null,voiceDetails(bird))}
        </section>`).join('')}</div><div class="guide-compare-picker-row">${chooseMarkup()}</div>`;
    } else {
      void renderModels();
    }
  }

  function choose() {
    pauseAudio();
    picker = openSpeciesPicker(bird => {
      if (bird.id !== left.id && bird.id !== right.id) {
        right = bird;
        rightImages = comparisonPhotos(bird);
        if (role?.startsWith('checked-')) role = undefined;
        updatePhotoChoices();
        renderMode(false);
        pane.querySelector('[data-compare-picker]').focus({preventScroll:true});
      }
    }, { guideStyle:true, excludeSpeciesId:left.id,
      suggestedIds:comparisonSuggestions(left.id).filter(id => id !== right.id), onClose:() => {
      picker = undefined;
      if (!closed) pane.querySelector('[data-compare-picker]').focus({preventScroll:true});
    } });
  }

  function close(restore = true) {
    if (closed) return;
    closed = true;
    picker?.();
    pauseAudio();
    models?.abort();
    document.removeEventListener('keydown',onKeyDown);
    overlay.remove();
    onClose?.();
    if (restore) trigger?.focus({preventScroll:true});
  }
  overlay.addEventListener('click', event => {
    if (event.target === overlay || event.target.closest('.guide-compare-back')) { close(); return; }
    if (event.target.closest('[data-compare-picker]')) { choose(); return; }
    if (event.target.closest('[data-compare-open-species]')) { close(false); onOpenSpecies?.(right); return; }
    const selectedMode = event.target.closest('[data-compare-mode]')?.dataset.compareMode;
    const photoFallback = event.target.closest('[data-compare-photo-fallback]');
    if (selectedMode || photoFallback) {
      const next = photoFallback ? 'photos' : selectedMode;
      if (next !== mode || pane.dataset.m3dState === 'fallback') {
        mode = next;
        renderMode();
        if (photoFallback) modeButtons[0].focus({preventScroll:true});
      }
      return;
    }
    const selection = event.target.closest('[data-compare-role]');
    if (selection) {
      role = selection.dataset.compareRole;
      renderRole();
    }
    const featureChoice = event.target.closest('[data-compare-feature]');
    if (featureChoice) {
      featureId = featureChoice.dataset.compareFeature;
      renderFeatures();
      return;
    }
    if (event.target.closest('[data-compare-points]')) {
      showPoints = !showPoints;
      renderFeatures();
      return;
    }
    const zoom = event.target.closest('[data-compare-zoom]');
    if (zoom) {
      const index = Number(zoom.dataset.compareZoom);
      const photo = selectedPhoto(index);
      const item = {url:assetUrl(photo.image), preview:photo.preview && guideDisplaySource(photo),
        alt:photo.alt, label:availableRoles().find(([id]) => id === role)[1],
        point:guidePhotoPoint(featureSet,selectedFeature(),index ? right.id : left.id,photo), showPoint:showPoints,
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
    if (event.target.matches('audio')) pane.querySelectorAll('audio').forEach(audio => {
      if (audio !== event.target) audio.pause();
    });
  },true);
  overlay.addEventListener('error', event => {
    if (!pane.contains(event.target)) return;
    if (event.target.matches('audio') && event.target.nextElementSibling) event.target.nextElementSibling.hidden = false;
    if (event.target.matches('.guide-compare-photo img')) {
      const photoButton = event.target.closest('button');
      if (!photoButton) return;
      const message = document.createElement('span');
      message.className = 'guide-compare-missing';
      message.textContent = t("Foto tijdelijk niet beschikbaar");
      photoButton.replaceWith(message);
      renderFeatures();
    }
  },true);
  document.body.append(overlay);
  updatePhotoChoices();
  renderMode();
  overlay.querySelector('.guide-compare-back').focus({preventScroll:true});
  return close;
}
