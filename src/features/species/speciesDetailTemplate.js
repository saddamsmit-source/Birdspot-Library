import { CATEGORY_BADGES, SPECIES } from '../../data/species.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { photoInfoMarkup } from '../../utils/photoInfo.js';
import { comparisonEvidence, comparisonSuggestions, dimensionTiles, guideOverviewPhotos, recognitionPanel, statusPanel, tabBar, wherePanel } from './detailSections.js';
import { galleryPhotoMarkup, guideRecognitionNote, guideRecognitionRows } from './guideRecognition.js';
import { GUIDE_AUDIO } from './guideMedia.js';
import { canCompareSpeciesModels, speciesModelControl } from './model3dEntry.js';
import { personalGuideSlot } from './personalGuide.js';

import { compactSpeciesHead, guideDisplaySource, guideImageSource, guidePicture } from './guideViews.js';

function detailIntro(bird,entries) {
  const snapshot = bird.fieldmarks || '';
  const badges = [
    [CATEGORY_BADGES[bird.category], bird.category, 'leaf'],
    [bird.breeding === 'ja' ? 'Broedvogel' : '', 'broed', 'calendar'],
  ].filter(([label], index, all) => label && (index === 0 || label !== all[0][0]));
  const [partnerId] = comparisonSuggestions(bird.id);
  const firstComparison = SPECIES.find(other => other.id === partnerId);
  const thumbnail = firstComparison && guideOverviewPhotos(firstComparison).find(photo => !photo.flight);
  const pair = firstComparison && comparisonEvidence(bird.id,partnerId);
  const mediaLabels = [pair?.pairings.some(({ownPhoto,partnerPhoto}) => ownPhoto && partnerPhoto) ? 'Foto’s' : 'Herkenningskenmerken'];
  if (firstComparison && GUIDE_AUDIO[bird.id]?.length && GUIDE_AUDIO[partnerId]?.length) mediaLabels.push('geluid');
  if (firstComparison && canCompareSpeciesModels(bird.id,partnerId)) mediaLabels.push('3D');
  const compareLabel = firstComparison ? 'Vergelijk met ' + firstComparison.nameNL : 'Vergelijk met…';
  const compareMedia = firstComparison ? new Intl.ListFormat('nl').format(mediaLabels) : 'Kies een tweede soort';
  const comparisonLink = `<button type="button" class="guide-compare-entry"
      data-open-comparison="${escHtml(partnerId || '')}" aria-label="${escHtml(compareLabel)}"
      aria-describedby="guideCompareMedia" aria-haspopup="dialog">
      <span class="guide-compare-entry-photo${thumbnail ? '' : ' is-chooser'}" aria-hidden="true">${thumbnail ? guidePicture(thumbnail) : appIcon('repeat')}</span>
      <span><strong>${escHtml(compareLabel)}</strong><small id="guideCompareMedia">${escHtml(compareMedia)}</small></span>
      ${appIcon('chevronRight')}
    </button>`;
  const links = [
    ['waar','guideHabitat','tree','Habitat','Leefgebied'],
    ['herkenning','sdVoice','soundwave','Geluid','Zang en roep'],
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
      <div data-guide-compare-slot="herkenning">${comparisonLink}</div>
    </div>`,
    content: `
      <section class="guide-quick-recognition" aria-labelledby="guideQuickTitle">
        <h3 id="guideQuickTitle">Snel herkennen</h3>${snapshot ? `<p class="guide-fieldmarks">${escHtml(snapshot)}</p>` : ''}
        <button type="button" class="guide-photo-link" data-guide-jump="herkenning" data-guide-anchor="guideRecognition">
          ${appIcon('feather')}<span>Herkenningskenmerken</span>${appIcon('chevronRight')}
        </button>
      </section>
      <div class="guide-bird-facts" hidden>${dimensionTiles(bird)}<button type="button" class="guide-breeding" data-guide-jump="status" data-guide-anchor="guideSeason" hidden>
        ${appIcon('calendar')}<span>Broedperiode</span><strong></strong>
      </button></div>
      <div class="guide-detail-tiles">
        ${links.map(([tab,anchor,icon,label,subtitle]) => `<button type="button" data-guide-jump="${tab}" data-guide-anchor="${anchor}"${anchor === 'sdVoice' ? ' hidden' : ''}>
          ${appIcon(icon)}<span><strong>${label}</strong><small>${subtitle}</small></span>${appIcon('chevronRight')}</button>`).join('')}
      </div>`,
  };
}

function addBrowseControls(sheet, neighbors) {
  const directions = [['previous','Vorige soort','arrowLeft'], ['next','Volgende soort','arrowRight']];
  for (const id of ['guideDetailSpeciesName', 'guideLifeTitle', 'guideDistribution', 'guideMySpeciesTitle']) {
    const title = sheet.querySelector('#' + id);
    if (!title) continue;
    const heading = document.createElement('div');
    heading.className = 'guide-browse-heading';
    title.before(heading);
    heading.append(title);
    heading.insertAdjacentHTML('beforeend', `<div class="guide-browse-controls" role="group" aria-label="Bladeren door soorten">
      ${directions.map(([key,label,icon]) =>
        `<button type="button" aria-label="${label}" aria-describedby="${id}" data-guide-browse="${key}"${neighbors[key] ? '' : ' disabled'}>${appIcon(icon)}</button>`).join('')}
    </div>`);
  }
}

/** Shared detail markup. The guide owns route history, media loading and interaction state. */
export function createSpeciesDetail(s, {guidePhoto, recognition, linkedDetail, photoTrial, life, neighbors}) {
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
        '<div class="sd-panel" id="sdPanel-herkenning" role="tabpanel" aria-labelledby="sdTab-herkenning">' +
        '<div class="guide-detail-overview"><div class="guide-detail-media">' +
        '<div class="signature-species-detail-hero' + (guidePhoto ? ' has-guide-photo' : '') + '">' +
          '<div id="detailThumb-' + escHtml(s.id) + '" class="signature-species-detail-image">' +
            personalGuideSlot('hero', 'Hoofdfoto', stockHero) + '</div>' +
          '<div class="signature-species-detail-intro">' +
            '<h2 id="guideDetailSpeciesName">' + escHtml(s.nameNL) + '</h2>' +
            '<p class="signature-species-detail-names"><em lang="la">' + escHtml(s.nameSci) + '</em>' +
            (s.nameEN ? '<span><span aria-hidden="true">· </span><span lang="en">' + escHtml(s.nameEN) + '</span></span>' : '') +
            '</p><div class="guide-hero-meta">' + intro.badges +
            '<output id="guideGalleryCount" aria-label="Geselecteerde foto"' + (entries.length > 1 ? '' : ' hidden') + '>' + appIcon('camera') + '<span></span></output></div>' +
            '<span class="signature-eyebrow">' + escHtml(s.family) + '</span></div>' +
        '</div>' + intro.gallery + '</div><div class="guide-detail-reading">' +
        '<div class="guide-detail-media-bar"><div class="guide-audio">' +
        '<div class="guide-audio-unavailable" aria-disabled="true">' + appIcon('soundwave') +
        '<span class="guide-audio-caption"><strong>Zang en roep</strong><span>Nog geen opname</span></span></div></div>' +
        '<div class="guide-detail-actions">' + speciesModelControl(s.id) + '</div></div>' +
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
        '<div id="guideRecognition">' + recognitionPanel(s,null,true,guideRecognitionRows(recognition)) + '</div></div>' +
        '<div class="sd-panel" id="sdPanel-status" role="tabpanel" aria-labelledby="sdTab-status" hidden>' +
          compactSpeciesHead(s,guidePhoto,'guideLifeTitle') + '<div data-species-life>' + statusPanel(s,life) + '</div>' +
          '<div data-guide-compare-slot="status"></div></div>' +
        '<div class="sd-panel" id="sdPanel-waar" role="tabpanel" aria-labelledby="sdTab-waar" hidden>' +
          wherePanel(s,guidePhoto) + '<div data-guide-compare-slot="waar"></div></div>' +
        '<div class="sd-panel" id="sdPanel-mijn" role="tabpanel" aria-labelledby="sdTab-mijn" hidden>' +
        compactSpeciesHead(s,guidePhoto,'guideMySpeciesTitle') +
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
          '<button type="button" class="sd-all-sightings" id="sdAllSightings">Bekijk mijn waarnemingen</button>' +
        '<div data-guide-compare-slot="mijn"></div>' +
        '</div>' +
      '</div></div>';

  if (neighbors) addBrowseControls(sheet, neighbors);
  return sheet;
}
