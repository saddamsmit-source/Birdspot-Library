import { CATEGORY_BADGES } from '../../data/species.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { photoInfoMarkup } from '../../utils/photoInfo.js';
import { dimensionTiles, guideGalleryRole, guideHeroPhotos, guidePhotoRole, overviewComparisons, recognitionPanel, statusPanel, tabBar, wherePanel } from './detailSections.js';
import { hasSpeciesModel, speciesModelButton } from './model3dEntry.js';
import { personalGuideSlot } from './personalGuide.js';

import { guideImageSource, guidePicture } from './guideViews.js';

function detailIntro(bird,photos,showPhotoLabels) {
  const snapshot = bird.fieldmarks || '';
  const badges = [
    [CATEGORY_BADGES[bird.category], bird.category, 'leaf'],
    [bird.breeding === 'ja' ? 'Broedvogel' : '', 'broed', 'calendar'],
  ].filter(([label], index, all) => label && (index === 0 || label !== all[0][0]));
  const compare = overviewComparisons(bird.id);
  const links = [
    ['waar','guideHabitat','tree','Habitat','Leefgebied'],
    ['herkenning','sdVoice','soundwave','Geluid','Zang en roep'],
    ['herkenning','guideRecognition','feather','Kenmerken','Kop, kleed en vlucht'],
    ['waar','guideDistribution','pin','Verspreiding','Open de kaart'],
  ];
  return {
    badges: badges.length ? `<div class="guide-detail-badges">${badges.map(([label, kind, icon]) =>
      `<span data-month-kind="${escHtml(kind)}">${appIcon(icon)}${escHtml(label)}</span>`).join('')}</div>` : '',
    gallery: photos.length > 1 ? `<div class="guide-gallery-bar">
      <div class="guide-gallery-strip" data-gallery-size="${photos.length}" role="group" aria-label="Gidsfoto’s">
        ${photos.map((photo,index) => {
          const role = showPhotoLabels ? guidePhotoRole(photo) : guideGalleryRole(photo,index,bird.id);
          return `<button type="button" class="guide-gallery-thumb" data-gallery-index="${index}" aria-pressed="${index === 0}"
            aria-label="Foto ${index+1} · ${escHtml(role)}">
            <span class="guide-gallery-picture"><img alt="" src="${escHtml(guideImageSource(photo))}" loading="lazy" decoding="async">
              <span hidden>Foto ontbreekt</span></span>
            <span class="guide-gallery-role">${escHtml(role)}</span>
          </button>`;
        }).join('')}
      </div>
      <div class="guide-gallery-selection">
        ${showPhotoLabels ? `<span id="guideGalleryLabel">${escHtml(guidePhotoRole(photos[0]))}</span>` : ''}
      </div>
    </div>` : '',
    content: `
      ${snapshot ? '<p class="guide-fieldmarks">'+escHtml(snapshot)+'</p>' : ''}
      <div class="guide-bird-facts" hidden>${dimensionTiles(bird)}<button type="button" class="guide-breeding" data-guide-jump="status" data-guide-anchor="guideSeason" hidden>
        ${appIcon('calendar')}<span>Broedperiode</span><strong></strong>
      </button></div>
      <div class="guide-detail-tiles">
        ${links.map(([tab,anchor,icon,label,subtitle]) => `<button type="button" data-guide-jump="${tab}" data-guide-anchor="${anchor}"${anchor === 'sdVoice' ? ' hidden' : ''}>
          ${appIcon(icon)}<span><strong>${label}</strong><small>${subtitle}</small></span>${appIcon('chevronRight')}</button>`).join('')}
      </div>
      ${compare.length ? `<section class="guide-related" aria-labelledby="guideRelatedTitle">
        <header><h3 id="guideRelatedTitle">Vergelijkbare soorten</h3>
        <button type="button" class="guide-compare-link" data-open-comparison="${compare[0].bird.id}">Vergelijk met ${appIcon('chevronRight')}</button>
        </header>
        <div class="guide-related-cards">${compare.map(({bird:other,photo},index) => `<button type="button" data-open-comparison="${other.id}"
          aria-label="Vergelijk met ${escHtml(other.nameNL)}"${index >= 2 ? ' data-compare-extra hidden' : ''}>
          ${guidePicture(photo)}<span><strong>${escHtml(other.nameNL)}</strong><em lang="la">${escHtml(other.nameSci)}</em></span>
        </button>`).join('')}</div>
        ${compare.length > 2 ? '<button type="button" class="guide-button" id="guideMoreCompare" aria-expanded="false">Bekijk allemaal</button>' : ''}
      </section>` : ''}`,
  };
}

/** Shared detail markup. The guide owns route history, media loading and interaction state. */
export function createSpeciesDetail(s, {guidePhoto, gallery, linkedDetail, photoTrial}) {
  const intro = detailIntro(s,gallery,photoTrial);
  // FOT-02: extra hoofdfoto's (max. 3) komen alleen uit de gecontroleerde lijst; zonder lijst blijft het één foto.
  const heroPhotos = guidePhoto ? guideHeroPhotos(s.id) : [];
  const heroExtras = heroPhotos.slice(1);
  const stockHero = guidePhoto
    ? '<button type="button" class="sd-hero-photo" data-guide-image="' + escHtml(assetUrl(guidePhoto.image)) + '"' +
        ' data-photo-label="' + escHtml(photoTrial ? guidePhotoRole(guidePhoto) : guideGalleryRole(guidePhoto,0,s.id)) + '"' +
        ' aria-label="Vergroot hoofdfoto · ' + escHtml(photoTrial ? guidePhotoRole(guidePhoto) : guideGalleryRole(guidePhoto,0,s.id)) +
        (gallery.length > 1 ? ' · 1 van ' + gallery.length : '') + '">' +
      '<img class="species-guide-photo" data-src="' + escHtml(assetUrl(guidePhoto.image)) + '" alt="' + escHtml(guidePhoto.alt) + '">' +
      '<span class="guide-photo-status" role="status" hidden>Gidsfoto niet beschikbaar</span></button>' + photoInfoMarkup(guidePhoto) +
      (heroExtras.length
        ? '<small class="sd-hero-count" aria-hidden="true">1/' + heroPhotos.length + '</small>' +
          heroExtras.map((photo, i) => '<div class="sd-hero-extra" hidden data-hero-extra="' + (i + 1) + '"' +
            ' data-guide-image="' + escHtml(assetUrl(photo.image)) + '" data-alt="' + escHtml(photo.alt || s.nameNL) + '"' +
            ' data-photo-label="' + escHtml(guidePhotoRole(photo) || 'Hoofdfoto ' + (i + 2)) + '">' + photoInfoMarkup(photo) + '</div>').join('')
        : '')
    : '<span class="bird-placeholder guide-hero-missing">' + appIcon('bird') + '<small>Gidsfoto ontbreekt</small></span>';

  const sheet = document.createElement('div');
  sheet.className = 'sheet-overlay signature-species-detail-overlay guide-detail';
  sheet.toggleAttribute('data-route-detail', linkedDetail);
  sheet.dataset.speciesId = s.id;
  sheet.toggleAttribute('data-blue-tit-photo-trial', photoTrial);
  sheet.innerHTML =
    '<div class="sheet signature-species-detail-sheet" role="dialog" aria-label="' + escHtml(s.nameNL) + '">' +
      '<div class="sheet__handle" aria-hidden="true"></div>' +
      '<div class="signature-species-detail-top">' +
        '<button type="button" class="signature-species-detail-close" aria-label="Sluit soortdetail">' + appIcon('back') + '</button>' +
        '<div class="guide-brand"><img src="' + assetUrl('icons/aviandra-emblem.svg') + '" alt="" width="34" height="34"><span class="aviandra-wordmark">Aviandra</span></div>' +
        '<button type="button" id="guideDetailFavorite" aria-label="Favoriet">' + appIcon('heart') + '</button>' +
        '<button type="button" id="guideDetailShare" aria-label="Deel deze soort">' + appIcon('share') + '</button>' +
      '</div>' +
      '<div class="sheet__content">' +
        '<div class="guide-detail-overview"><div class="guide-detail-media">' +
        '<div class="signature-species-detail-hero' + (guidePhoto ? ' has-guide-photo' : '') + '">' +
          '<div id="detailThumb-' + escHtml(s.id) + '" class="signature-species-detail-image">' +
            personalGuideSlot('hero', 'Hoofdfoto', stockHero) + '</div>' +
          '<div class="signature-species-detail-intro">' +
            '<h2>' + escHtml(s.nameNL) + '</h2>' +
            '<p class="signature-species-detail-names"><em lang="la">' + escHtml(s.nameSci) + '</em>' +
            (s.nameEN ? '<span><span aria-hidden="true">· </span><span lang="en">' + escHtml(s.nameEN) + '</span></span>' : '') +
            '</p><div class="guide-hero-meta">' + intro.badges + (gallery.length > 1 ?
            '<output id="guideGalleryCount" aria-label="Geselecteerde foto">' + appIcon('camera') + '<span>1 / ' + gallery.length + '</span></output>' : '') + '</div>' +
            '<span class="signature-eyebrow">' + escHtml(s.family) + '</span></div>' +
        '</div>' + intro.gallery + '</div><div class="guide-detail-reading">' +
        '<div class="guide-detail-media-bar"><div class="guide-audio" hidden></div>' +
        (hasSpeciesModel(s.id) ? '<div class="guide-detail-actions">' + speciesModelButton + '</div>' : '') + '</div>' +
        '<p class="guide-detail-feedback" role="status" hidden></p>' +
        intro.content + '</div></div>' +
        '<div class="sd-guide-cover-choices" hidden>' +
          '<div class="sd-guide-cover-options" role="group" aria-label="Als eerste tonen">' +
            '<button type="button" data-cover-first="guide" aria-pressed="true">' +
              (guidePhoto ? '<img alt="" src="' + escHtml(assetUrl(guidePhoto.image)) + '">' : appIcon('bird')) +
              '<span>' + (guidePhoto ? 'Gidsfoto' : 'Standaard') + '</span></button>' +
            '<button type="button" data-cover-first="own" aria-pressed="false">' +
              '<img alt="" data-own-cover-thumb><span>Mijn foto</span></button>' +
          '</div><p class="sd-guide-cover-hint">Kies welke foto je als eerste ziet in Soorten.</p>' +
          '<p class="sd-guide-status" role="status"></p>' +
        '</div>' +
        '<div class="sd-panel" id="sdPanel-herkenning" role="tabpanel" aria-labelledby="sdTab-herkenning"><div id="guideRecognition">' + recognitionPanel(s, null, true) + '</div></div>' +
        '<div class="sd-panel" id="sdPanel-status" role="tabpanel" aria-labelledby="sdTab-status" hidden>' + statusPanel(s) + '</div>' +
        '<div class="sd-panel" id="sdPanel-waar" role="tabpanel" aria-labelledby="sdTab-waar" hidden>' + wherePanel(s) + '</div>' +
        '<div class="sd-panel" id="sdPanel-mijn" role="tabpanel" aria-labelledby="sdTab-mijn" hidden>' +
        '<section class="detail-section sd-photos" aria-labelledby="speciesPhotosTitle">' +
          '<div class="sd-photos-head"><h3 class="detail-section__label" id="speciesPhotosTitle">Eigen vogelfoto’s</h3>' +
          '<button type="button" class="signature-species-media-link" id="speciesDetailMedia" aria-label="Open Media Studio">Media Studio <span aria-hidden="true">↗</span></button></div>' +
          '<div class="signature-species-photo-grid" id="speciesDetailPhotos">' +
            '<div class="detail-photos-loading"><span class="spinner" aria-hidden="true"></span></div></div>' +
        '</section>' +
        '<section class="detail-section sd-own-audio" id="speciesOwnAudioSection" hidden>' +
          '<h3 class="detail-section__label">Mijn soortgeluiden</h3>' +
          '<p>Eigen, zelf gecontroleerde opnamen. Privé op dit toestel.</p>' +
          '<div id="speciesOwnAudioList" class="sd-own-audio-list"></div>' +
        '</section>' +
          '<p class="sd-mine-note">Je eigen waarnemingen. Hun herkenningsstatus staat los van de gidsinformatie over deze soort.</p>' +
          '<div id="sdMineStats"></div>' +
          '<div id="speciesDetailSightings" class="detail-sightings-list">' +
            '<div class="detail-photos-loading"><span class="spinner" aria-hidden="true"></span></div></div>' +
        '</div>' + tabBar('herkenning') +
      '</div></div>';

  return sheet;
}
