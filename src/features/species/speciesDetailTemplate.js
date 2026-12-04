import { CATEGORY_BADGES } from '../../data/species.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { photoInfoMarkup } from '../../utils/photoInfo.js';
import { dimensionTiles, overviewComparisons, recognitionPanel, statusPanel, tabBar, wherePanel } from './detailSections.js';
import { galleryPhotoMarkup, guideRecognitionNote, guideRecognitionRows } from './guideRecognition.js';
import { GUIDE_AUDIO } from './guideMedia.js';
import { canCompareSpeciesModels, hasSpeciesModel, speciesModelButton } from './model3dEntry.js';
import { personalGuideSlot } from './personalGuide.js';

import { guideDisplaySource, guideImageSource, guidePicture } from './guideViews.js';

function detailIntro(bird,entries) {
  const snapshot = bird.fieldmarks || '';
  const badges = [
    [CATEGORY_BADGES[bird.category], bird.category, 'leaf'],
    [bird.breeding === 'ja' ? 'Broedvogel' : '', 'broed', 'calendar'],
  ].filter(([label], index, all) => label && (index === 0 || label !== all[0][0]));
  const compare = overviewComparisons(bird.id);
  const firstComparison = compare[0];
  const mediaLabels = ['Foto’s'];
  if (firstComparison && GUIDE_AUDIO[bird.id]?.length && GUIDE_AUDIO[firstComparison.bird.id]?.length) mediaLabels.push('geluid');
  if (firstComparison && canCompareSpeciesModels(bird.id,firstComparison.bird.id)) mediaLabels.push('3D');
  const compareLabel = firstComparison ? 'Vergelijk met ' + firstComparison.bird.nameNL : 'Vergelijk met…';
  const compareMedia = firstComparison ? new Intl.ListFormat('nl').format(mediaLabels) : 'Kies een tweede soort';
  const comparisonLink = `<button type="button" class="guide-compare-entry"
      data-open-comparison="${escHtml(firstComparison?.bird.id || '')}" aria-label="${escHtml(compareLabel)}"
      aria-describedby="guideCompareMedia" aria-haspopup="dialog">
      <span class="guide-compare-entry-photo${firstComparison ? '' : ' is-chooser'}" aria-hidden="true">${firstComparison ? guidePicture(firstComparison.photo) : appIcon('repeat')}</span>
      <span><strong>${escHtml(compareLabel)}</strong><small id="guideCompareMedia">${escHtml(compareMedia)}</small></span>
      ${appIcon('chevronRight')}
    </button>`;
  const links = [
    ['waar','guideHabitat','tree','Habitat','Leefgebied'],
    ['herkenning','sdVoice','soundwave','Geluid','Zang en roep'],
    ['herkenning','guideRecognition','feather','Kenmerken','Kop, kleed en vlucht'],
    ['waar','guideDistribution','pin','Verspreiding','Open de kaart'],
  ];
  return {
    badges: badges.length ? `<div class="guide-detail-badges">${badges.map(([label, kind, icon]) =>
      `<span data-month-kind="${escHtml(kind)}">${appIcon(icon)}${escHtml(label)}</span>`).join('')}</div>` : '',
    gallery: `<div class="guide-gallery-bar">
      <div class="guide-gallery-strip" data-gallery-size="${entries.length}" role="group" aria-label="Foto’s van deze soort"${entries.length > 1 ? '' : ' hidden'}>
        ${entries.map(entry => galleryPhotoMarkup(entry,guideImageSource(entry.photo))).join('')}
        <button type="button" class="guide-gallery-thumb" data-gallery-index="-1" aria-label="Mijn foto" aria-pressed="false" hidden>
          <span class="guide-gallery-picture"><img alt="" loading="lazy"><span hidden>Foto ontbreekt</span></span><span class="guide-gallery-role">Mijn foto</span>
        </button>
      </div>
      ${guideRecognitionNote()}
      ${comparisonLink}
    </div>`,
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
        <header><h3 id="guideRelatedTitle">Vergelijkbare soorten</h3></header>
        <div class="guide-related-cards">${compare.map(({bird:other,photo},index) => `<button type="button" data-open-comparison="${other.id}"
          aria-label="Vergelijk ${escHtml(bird.nameNL)} met ${escHtml(other.nameNL)}"${index >= 2 ? ' data-compare-extra hidden' : ''}>
          ${guidePicture(photo)}<span><strong>${escHtml(other.nameNL)}</strong><em lang="la">${escHtml(other.nameSci)}</em></span>
        </button>`).join('')}</div>
        ${compare.length > 2 ? '<button type="button" class="guide-button" id="guideMoreCompare" aria-expanded="false">Bekijk allemaal</button>' : ''}
      </section>` : ''}`,
  };
}

/** Shared detail markup. The guide owns route history, media loading and interaction state. */
export function createSpeciesDetail(s, {guidePhoto, recognition, linkedDetail, photoTrial}) {
  const {entries} = recognition;
  const intro = detailIntro(s,entries);
  const heroLabel = entries[0]?.label || 'Gidsfoto';
  const stockHero = guidePhoto
    ? '<button type="button" class="sd-hero-photo" data-guide-image="' + escHtml(assetUrl(guidePhoto.image)) + '"' +
        ' data-photo-label="' + escHtml(heroLabel) + '"' +
        ' aria-label="Vergroot hoofdfoto · ' + escHtml(heroLabel) +
        (entries.length > 1 ? ' · 1 van ' + entries.length : '') + '">' +
      '<img class="species-guide-photo" data-src="' + escHtml(guideDisplaySource(guidePhoto)) + '" alt="' + escHtml(guidePhoto.alt) + '">' +
      appIcon('search','guide-hero-zoom') + '<span class="guide-photo-status" role="status" hidden>Gidsfoto niet beschikbaar</span></button>' + photoInfoMarkup(guidePhoto)
    : '<span class="bird-placeholder guide-hero-missing">' + appIcon('bird') + '<small>Gidsfoto ontbreekt</small></span>';

  const sheet = document.createElement('div');
  sheet.className = 'sheet-overlay signature-species-detail-overlay guide-detail';
  sheet.toggleAttribute('data-route-detail', linkedDetail);
  sheet.dataset.speciesId = s.id;
  sheet.toggleAttribute('data-blue-tit-photo-trial', photoTrial);
  sheet.innerHTML =
    '<div class="sheet signature-species-detail-sheet" role="dialog" aria-label="' + escHtml(s.nameNL) + '">' +
      '<div class="sheet__handle" aria-hidden="true"></div>' +
      '<header class="guide-detail-header"><div class="signature-species-detail-top">' +
        '<button type="button" class="signature-species-detail-close" aria-label="Sluit soortdetail">' + appIcon('back') + '</button>' +
        '<div class="guide-brand"><img src="' + assetUrl('icons/aviandra-emblem.svg') + '" alt="" width="34" height="34"><span class="aviandra-wordmark">Aviandra</span></div>' +
        '<button type="button" id="guideDetailFavorite" aria-label="Favoriet">' + appIcon('heart') + '</button>' +
        '<button type="button" id="guideDetailShare" aria-label="Deel deze soort">' + appIcon('share') + '</button>' +
      '</div>' + tabBar('herkenning') + '</header>' +
      '<div class="sheet__content">' +
        '<div class="guide-detail-overview"><div class="guide-detail-media">' +
        '<div class="signature-species-detail-hero' + (guidePhoto ? ' has-guide-photo' : '') + '">' +
          '<div id="detailThumb-' + escHtml(s.id) + '" class="signature-species-detail-image">' +
            personalGuideSlot('hero', 'Hoofdfoto', stockHero) + '</div>' +
          '<div class="signature-species-detail-intro">' +
            '<h2>' + escHtml(s.nameNL) + '</h2>' +
            '<p class="signature-species-detail-names"><em lang="la">' + escHtml(s.nameSci) + '</em>' +
            (s.nameEN ? '<span><span aria-hidden="true">· </span><span lang="en">' + escHtml(s.nameEN) + '</span></span>' : '') +
            '</p><div class="guide-hero-meta">' + intro.badges +
            '<output id="guideGalleryCount" aria-label="Geselecteerde foto"' + (entries.length > 1 ? '' : ' hidden') + '>' + appIcon('camera') + '<span></span></output></div>' +
            '<span class="signature-eyebrow">' + escHtml(s.family) + '</span></div>' +
        '</div>' + intro.gallery + '</div><div class="guide-detail-reading">' +
        '<div class="guide-detail-media-bar"><div class="guide-audio" hidden></div>' +
        (hasSpeciesModel(s.id) ? '<div class="guide-detail-actions">' + speciesModelButton + '</div>' : '') + '</div>' +
        '<p id="guideAudioWarning" class="guide-audio-warning" hidden></p>' +
        '<p class="guide-detail-feedback" role="status" hidden></p>' +
        intro.content + '</div></div>' +
        '<div class="sd-guide-cover-choices" hidden>' +
          '<div class="sd-guide-cover-options" role="group" aria-label="Als eerste tonen">' +
            '<button type="button" data-cover-first="guide" aria-pressed="true">' +
              (guidePhoto ? '<img alt="" src="' + escHtml(guideImageSource(guidePhoto)) + '">' : appIcon('bird')) +
              '<span>' + (guidePhoto ? 'Gidsfoto' : 'Standaard') + '</span></button>' +
            '<button type="button" data-cover-first="own" aria-pressed="false">' +
              '<img alt="" data-own-cover-thumb><span>Mijn foto</span></button>' +
          '</div><p class="sd-guide-cover-hint">Kies welke foto je als eerste ziet in Soorten.</p>' +
          '<p class="sd-guide-status" role="status"></p>' +
        '</div>' +
        '<div class="sd-panel" id="sdPanel-herkenning" role="tabpanel" aria-labelledby="sdTab-herkenning"><div id="guideRecognition">' + recognitionPanel(s,null,true,guideRecognitionRows(recognition)) + '</div></div>' +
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
        '</div>' +
      '</div></div>';

  return sheet;
}
