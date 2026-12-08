import { localeId, recordedSpeciesName, th, t } from '../../services/locale.js';
/**
 * Waarneming detail — bottom sheet (Fase D)
 * Toont alle velden van een opgeslagen waarneming (v2 schema).
 * Media: objectURLs worden gemaakt vanuit IndexedDB blobs.
 * Acties: Bewerken (opent editSheet) · Verwijder (met confirmatie).
 *
 * @param {object}   sighting
 * @param {{ onDeleted?: function, onUpdated?: function, isActive?: function }} options
 */

import { deleteSighting, getSightings, updateSighting } from '../../data/sightings.js';
import { getPhotosBySighting, getPhoto, deletePhoto, isSightingAudio } from '../../data/db.js';
import { methodLabel, observationMethodKey, verificationStatus, normalizeEvidence, observedBySound, countsForList, isBirdIdObservation, validPin } from './evidence.js';
import { escHtml }                          from '../../utils/html.js';
import { openPhotoViewer } from '../../utils/photoViewer.js';
import { showToast }                        from '../../app.js';
import { openEditSheet }                    from './addSheet.js';
import { releaseSightingAudio }             from '../../data/sightingAudio.js';
import { loadPlaces, renamePlace }         from '../../data/places.js';
import { placeOf }                          from './sightingQuery.js';
import { SPECIES } from '../../data/species.js';
import { appIcon, observationIcon }                          from '../../utils/icons.js';
import { createMediaPicker, MEDIA_CHOICES } from '../../utils/validateMedia.js';
import { saveObservationAttachment } from './collection.js';
import { deleteBirdIdRecording, labelBirdIdLocation } from '../../data/birdId.js';
import { choiceDialog, confirmRecordingRemoval } from './choiceDialog.js';
import { openPinPicker } from './pinPicker.js';
import { elapsedLabel } from './soundTimeline.js';
import { observationBrand } from './manualObservation.js';
import { handleGuideCoverError, isObservationPhoto, observationCoverMarkup, paintObservationCover } from './observationCover.js';

const CERTAINTY_NL = {
  certain:  'Zeker',
  probable: 'Waarschijnlijk',
  possible: 'Mogelijk',
};

export async function openDetailSheet(sighting, options = {}) {
  const { onDeleted, onUpdated, onPlaceRenamed, isActive = () => true, onClose, onNavigate,
    linkedDetail = false, example, mount, signal } = options;
  // Laad media uit IndexedDB
  // Ronde 3: eigen geluidsopnamen apart houden (nooit in de foto-/videogalerij).
  const photos = example ? [] : (await getPhotosBySighting(sighting.id).catch(() => [])).filter(p => !isSightingAudio(p));
  const audioIds = !example && Array.isArray(sighting.audioIds) ? sighting.audioIds : [];
  const audio = [];
  for (const id of audioIds) audio.push({ id, record: await getPhoto(id).catch(() => null) });
  if (!example && sighting.birdId?.recordingId) {
    const id = sighting.birdId.recordingId;
    const recording = await getPhoto(id).catch(() => null);
    audio.push({ id, record: recording?.birdId ? recording : null });
  }
  // Fallback for legacy photos linked through sighting.photoIds only.
  const ids = new Set(photos.map(p=>p.id));
  for (const id of (example ? [] : sighting.photoIds || [])) {
    if(ids.has(id))continue;
    const photo = await getPhoto(id).catch(()=>null);
    if(photo){photos.push(photo);ids.add(id);}
  }

  if (!isActive() || document.querySelector('#detailSightingSheet:not([data-closing])')) return;
  document.querySelector('#detailSightingSheet[data-closing]')?.remove();
  const urls = new Set();
  const ov = document.createElement('div');
  ov.className = mount ? 'observation-detail-page open' : 'sheet-overlay';
  ov.id = 'detailSightingSheet';
  ov.toggleAttribute('data-route-detail', !mount && linkedDetail);
  ov.toggleAttribute('data-collection-detail', Boolean(mount));
  const species = SPECIES.find(item => item.id === sighting.speciesId);
  const places = (example?.places ?? loadPlaces()).filter(place => place?.id);
  const place = onNavigate && places.find(item => item.id === sighting.placeId);
  const recordingId = sighting.birdId?.recordingId;
  const recording = audio.find(item => item.id === recordingId)?.record?.birdId || sighting.birdIdHistory?.recording;
  const position = recording?.location;
  const speciesName = recordedSpeciesName(sighting) || t('Onbekende soort');
  const hasPin = validPin(sighting.lat, sighting.lon);
  const mapTarget = !onNavigate || example ? null : hasPin
    ? { route: 'map', sightingId: sighting.id }
    : place && validPin(place.lat, place.lon) ? { route: 'map', placeId: place.id, sightingId: sighting.id } : null;
  const menu = example ? '' : `<details class="observation-detail__menu">
    <summary aria-label="${th("Acties voor deze waarneming")}">${mount ? th('Acties') : '⋮'}</summary>
    <div><button id="detailEdit" type="button">${th("Bewerken")}</button>
    <button id="detailDelete" type="button">${th("Waarneming verwijderen")}</button></div>
  </details>`;
  const cover = observationCoverMarkup(sighting.speciesId, { detail: true });
  const scientificName = species?.nameSci ? `<p class="observation-detail__scientific">${escHtml(species.nameSci)}</p>` : '';

  ov.innerHTML = `
    <div class="observation-detail${mount ? '' : ' sheet'}"${mount ? '' : ` role="dialog" aria-modal="true" aria-label="${escHtml(speciesName)}"`}>
      ${mount ? '' : `
      ${observationBrand()}
      <div class="sheet__header detail-header">
        <button class="btn-close detail-close-btn" id="detailClose" type="button" aria-label="${th("Sluiten en terug naar de lijst")}">
          ${appIcon('back')}
        </button>
        <h2 class="sheet__title">${escHtml(speciesName)}</h2>
        ${menu}
      </div>`}
      <div class="sheet__content" id="detailSheetContent">
        ${example ? ("<p class=\"observation-example-note\">" + th("Voorbeeldgegevens") + "</p>") : ''}
        ${mount ? `${cover}<div class="observation-detail__species"><h2>${escHtml(speciesName)}</h2>${scientificName}</div>` : scientificName + cover}
        ${_renderSummary(sighting, photos, new Map(places.map(item => [item.id, item])), mapTarget, Boolean(mount))}
        ${onNavigate && position?.status === 'gps' ? ("<button type=\"button\" class=\"btn-secondary\" id=\"detailOpenRecordingMap\">" + th("Opnamepositie op de kaart") + "</button>") : ''}
        ${recording ? `<p class="detail-recording-location">${escHtml(labelBirdIdLocation(recording))}${example ? ' · Voorbeeld zonder audio' : sighting.birdIdHistory ? ' · Audio verwijderd' : ''}</p>
        ${example ? '' : `<button type="button" class="btn-secondary detail-edit-btn" id="detailRecordingPin">${th(mapTarget ? 'Pin wijzigen' : 'Pin toevoegen')}</button>`}` : ''}
        ${mount ? menu : ''}
        ${example ? '' : `<details class="observation-detail__add">
          <summary class="observation-gold">${appIcon('camera')} ${th("Media toevoegen")}</summary>
          <p>${th("Bij deze waarneming van")} ${escHtml(speciesName)}</p>
          <div>${MEDIA_CHOICES.map(({ label, id, icon }) =>
            `<button type="button" id="detailAdd${id}">${appIcon(icon)} ${th(label)}</button>`).join('')}</div>
        </details>
        <button type="button" id="detailChangeCover">${th("Omslag wijzigen")}</button>
        <p id="detailMediaStatus" role="status"></p>`}
        ${onNavigate && species ? ("<button type=\"button\" id=\"detailOpenSpecies\">" + th("Bekijk soort in de gids") + "</button>") : ''}
        ${_renderDetailBody(sighting, photos, audio, urls, Boolean(example))}
      </div>
    </div>`;

  const previousFocus = document.activeElement;
  const app = document.getElementById('app');
  const appWasInert = app.inert;
  let closed = false;
  let closePhoto;
  (mount ?? document.body).appendChild(ov);
  if (!mount) app.inert = true;
  ov.addEventListener('error', handleGuideCoverError, true);
  if (!example) paintObservationCover(ov.querySelector('[data-observation-cover]'), [{ sighting, photos }], urls, () => !closed && isActive());
  requestAnimationFrame(() => { if (!closed) ov.classList.add('open'); });

  const onKey = e => {
    if (!ov.contains(document.activeElement) &&
      !(mount && document.activeElement?.id === 'appObservationTitle')) return;
    if (e.key === 'Escape' && !document.querySelector('.confirm-overlay, .lightbox')) {
      const disclosure = ov.querySelector('.observation-detail__menu[open], .observation-detail__add[open]');
      if (disclosure) {
        disclosure.open = false;
        disclosure.querySelector('summary').focus();
      } else close();
    }
    if (mount || e.key !== 'Tab') return;
    const controls = [...ov.querySelectorAll('button:not(:disabled), input, summary, audio[controls], a[href]')]
      .filter(control => control.checkVisibility?.() ?? control.getClientRects().length);
    if (document.activeElement === (e.shiftKey ? controls[0] : controls.at(-1))) {
      e.preventDefault();
      (e.shiftKey ? controls.at(-1) : controls[0])?.focus();
    }
  };
  const close = (immediate = false, keepTarget = false) => {
    if (closed) return;
    closed = true;
    const restoreFocus = !mount && ov.contains(document.activeElement);
    closePhoto?.(false);
    ov.removeAttribute('data-route-detail');
    if (!keepTarget) onClose?.();
    ov.classList.remove('open');
    ov.dataset.closing = '';
    ov.inert = true;
    if (!mount) app.inert = appWasInert;
    document.removeEventListener('keydown',onKey);
    signal?.removeEventListener('abort', dispose);
    const finish = () => {
      ov.remove();
      urls.forEach(url => URL.revokeObjectURL(url));
      urls.clear();
      if (restoreFocus && previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
    if (immediate === true || linkedDetail || mount) finish();
    else setTimeout(finish, 300);
  };
  const dispose = () => close(true, true);
  signal?.addEventListener('abort', dispose, { once: true });
  document.addEventListener('keydown',onKey);
  ov.querySelector('#detailClose')?.focus({ preventScroll: true });

  ov.addEventListener('click', e => { if (e.target === ov) close(); });
  ov.querySelector('#detailClose')?.addEventListener('click', close);
  if (example) return;

  const leaveFor = target => {
    if (!mount) close(true, true);
    onNavigate?.(target);
  };
  ov.querySelector('#detailOpenSpecies')?.addEventListener('click', () => leaveFor({ route: 'species', speciesId: species.id }));
  ov.querySelector('#detailOpenMap')?.addEventListener('click', () => leaveFor(mapTarget));
  ov.querySelector('#detailOpenRecordingMap')?.addEventListener('click', () => leaveFor({
    route: 'map', recordingId, recordingSightingId: sighting.id,
  }));
  const redraw = async message => {
    if (closed || !isActive()) return;
    const saved = (await getSightings()).find(item => item.id === sighting.id);
    if (!saved || closed || !isActive()) return;
    const top = (mount?.parentElement ?? ov.querySelector('#detailSheetContent')).scrollTop;
    const focusId = document.activeElement?.id;
    close(true, true);
    await onUpdated?.(saved);
    if (isActive()) await openDetailSheet(saved, options);
    const content = document.querySelector('#detailSheetContent');
    if (!content) return;
    (mount?.parentElement ?? content).scrollTop = top;
    content.querySelector('#detailMediaStatus').textContent = message;
    const focus = focusId && content.querySelector('#' + CSS.escape(focusId));
    if (focus?.getClientRects().length) focus.focus({ preventScroll: true });
  };
  const mediaStatus = ov.querySelector('#detailMediaStatus');
  const addMediaButtons = MEDIA_CHOICES.map(({ id }) => ov.querySelector('#detailAdd' + id));
  for (const { id, kind, accept, label } of MEDIA_CHOICES) {
    const button = ov.querySelector('#detailAdd' + id);
    const picker = createMediaPicker({ id: 'detail' + id + 'Input', accept });
    ov.append(picker);
    button.addEventListener('click', () => { picker.value = ''; picker.click(); });
    picker.addEventListener('change', async () => {
      const selected = picker.files[0];
      if (!selected || closed || button.disabled) return;
      addMediaButtons.forEach(control => { control.disabled = true; });
      mediaStatus.textContent = t("Bestand controleren…");
      try {
        await saveObservationAttachment(sighting.id, selected, kind);
        await redraw(label + ' toegevoegd.');
      } catch (error) {
        mediaStatus.textContent = error?.name === 'QuotaExceededError' ? t("Onvoldoende opslagruimte. Media is niet toegevoegd.")
          : t("Bestand kon niet worden toegevoegd. Probeer een ander bestand of probeer opnieuw.");
      } finally {
        addMediaButtons.forEach(control => { control.disabled = false; });
      }
    });
  }
  ov.querySelector('#detailChangeCover').addEventListener('click', async () => {
    const own = photos.filter(photo => photo.blob instanceof Blob && isObservationPhoto(photo, sighting));
    const thumbnails = new Set();
    const choices = (await Promise.all(own.map(async (photo, index) => {
      const thumbnail = URL.createObjectURL(photo.blob);
      const picture = new Image();
      picture.src = thumbnail;
      try { await picture.decode(); } catch (_) { URL.revokeObjectURL(thumbnail); return null; }
      thumbnails.add(thumbnail);
      return { value: photo.id, label: `Foto ${index + 1}`, kind: 'secondary', thumbnail };
    }))).filter(Boolean);
    if (closed) { thumbnails.forEach(url => URL.revokeObjectURL(url)); return; }
    const choice = await choiceDialog({
      id: 'detailCoverDialog',
      title: 'Omslag wijzigen',
      body: choices.length ? 'Kies een eigen foto bij deze waarneming.' : 'Voeg een foto toe om zelf een omslag te kiezen.',
      choices: [
        ...choices,
        { value: 'automatic', label: 'Automatische omslag', kind: 'primary' },
        { value: 'cancel', label: 'Annuleer', kind: 'secondary', cancel: true },
      ],
    });
    thumbnails.forEach(url => URL.revokeObjectURL(url));
    if (closed || !choice || choice === 'cancel') return;
    try {
      await updateSighting(sighting.id, {}, { resolve: async current => {
        if (choice === 'automatic') return { coverPhotoId: null };
        const photo = await getPhoto(choice);
        if (!isObservationPhoto(photo, current)) throw new Error('Foto niet meer beschikbaar');
        return { coverPhotoId: choice };
      } });
      await redraw('Omslag bijgewerkt.');
    } catch (_) { mediaStatus.textContent = t("Omslag kon niet worden gewijzigd."); }
  });
  ov.querySelector('#detailRecordingPin')?.addEventListener('click', () => {
    const point = validPin(sighting.lat, sighting.lon) ? sighting : position?.status === 'gps' ? position : {};
    openPinPicker({ lat: point.lat ?? null, lon: point.lon ?? null, title: 'Kaartpin kiezen', showClear: false,
      confirmLabel: 'Pin opslaan', tip: 'Kies de locatie van de waarneming. De opnamepositie blijft apart bewaard.',
      onConfirm: async ({ lat, lon, accuracyM }) => {
        try {
          await updateSighting(sighting.id, { lat, lon, pinAccuracyM: accuracyM, placeId: null });
          await redraw('Kaartpin opgeslagen.');
        } catch (_) { mediaStatus.textContent = t("Locatie kon niet worden opgeslagen."); }
      },
    });
  });
  ov.querySelector('#detailRemoveBirdIdAudio')?.addEventListener('click', async event => {
    const button = event.currentTarget;
    if (!await confirmRecordingRemoval() || closed) return;
    button.disabled = true;
    try { await deleteBirdIdRecording(recordingId); await redraw('Opname verwijderd. Detecties zijn behouden.'); }
    catch (_) { mediaStatus.textContent = t("Opname kon niet worden verwijderd."); }
    finally { button.disabled = false; }
  });

  // ── Bewerken ─────────────────────────────────────────────
  const edit = () => {
    if (!mount) close();
    openEditSheet(sighting, {
      onSaved: updated => {
        if (mount) close();
        else onUpdated?.(updated);
      },
    });
  };
  ov.querySelector('#detailEdit').addEventListener('click', edit);

  // ── UX-03R (M1): oude BirdNET-waarneming bewust zelf controleren ──────────
  // Alleen deze expliciete handeling (knop + aangevinkte bevestiging) legt eigen controle vast.
  // Opslaan via Bewerken zonder die keuze verandert niets. soundSuggestion blijft als bewijs bewaard.
  ov.querySelector('#detailSelfCheck')?.addEventListener('click', async e => {
    const trigger = e.currentTarget;
    const ok = await _confirmSelfCheck(sighting);
    if (!ok) { trigger.focus(); return; }
    let updated;
    try {
      updated = await updateSighting(sighting.id, {}, { resolve: current => {
        const status = verificationStatus(current).key;
        const birdId = isBirdIdObservation(current) && status === 'birdnet-suggested';
        if (status !== 'check-unknown' && !birdId) throw new Error('Waarneming is intussen gewijzigd');
        return { ...normalizeEvidence({ observationMethod: current.observationMethod, identificationSource: 'birdnet', birdnetVerification: 'checked' }),
          ...(birdId ? { certainty: 'certain' } : {}) };
      } });
    } catch (_) {
      showToast(t("Eigen controle kon niet worden opgeslagen; er is niets gewijzigd."), 'error');
      return;
    }
    close();
    onUpdated?.(updated);
    showToast(countsForList(updated)
      ? t("Eigen controle vastgelegd. Deze waarneming telt nu mee in je lijsten.")
      : t("Eigen controle vastgelegd. Door zekerheid ‘mogelijk’ telt ze nog niet mee."), 'success');
  });

  // ── Verwijder (met bevestiging) ───────────────────────────
  ov.querySelector('#detailDelete').addEventListener('click', async () => {
    const confirmed = await _confirm(
      'Waarneming verwijderen?',
      'Deze actie kan niet ongedaan gemaakt worden.',
    );
    if (!confirmed) return;

    // Eerst het persistente record bijwerken. Bij opslagfout blijven foto's intact.
    try {
      await deleteSighting(sighting.id);
    } catch (_) {
      showToast(t("Verwijderen mislukt. De waarneming en foto’s zijn behouden."), 'error');
      return;
    }
    // Pas na succesvolle recordopslag verwijderbare media opruimen (foto's, video's en eigen opnamen).
    for (const id of (sighting.photoIds || [])) {
      await deletePhoto(id).catch(() => {});
    }
    // Opnamen alleen echt weg als de veiligheidskopie ze niet meer nodig heeft (Terugzetten).
    await releaseSightingAudio(audioIds).catch(() => {});
    close();
    showToast(t("Waarneming verwijderd"), 'success');
    onDeleted?.(sighting);
  });

  // ── UX-02C: automatisch benoemde plek een eigen naam geven ─
  _bindPlaceRename(ov, sighting, onPlaceRenamed);
  const fragmentPlayer = ov.querySelector('[data-bird-id-player] audio');
  if (fragmentPlayer) {
    let stopAt;
    ov.querySelector('[data-bird-id-player]').addEventListener('click', event => {
      const fragment = event.target.closest('[data-clip-start]');
      if (!fragment) return;
      fragmentPlayer.currentTime = Number(fragment.dataset.clipStart);
      stopAt = Number(fragment.dataset.clipEnd);
      fragmentPlayer.play().catch(() => { mediaStatus.textContent = t("Fragment kon niet worden afgespeeld."); });
    });
    fragmentPlayer.addEventListener('timeupdate', () => {
      if (stopAt != null && fragmentPlayer.currentTime >= stopAt) {
        stopAt = undefined;
        fragmentPlayer.pause();
      }
    });
  }

  // ── Lightbox op mediabestanden ────────────────────────────
  ov.querySelectorAll('.detail-media__item[data-url]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      closePhoto?.(false);
      if (trigger.dataset.type.startsWith('video/')) {
        closePhoto = _openVideoLightbox(trigger.dataset.url, trigger);
        return;
      }
      closePhoto = openPhotoViewer({
        url: trigger.dataset.url, alt: trigger.querySelector('img').alt, trigger,
        onClose: () => { closePhoto = undefined; },
      });
    });
  });
}

// ── Detail body HTML ───────────────────────────────────────
function _renderDetailBody(s, photos, audio, urls, readOnly) {
  const status = verificationStatus(s);
  return `
    <details class="observation-detail__extra"${status.key !== 'self' && status.key !== 'unrecorded' ? ' open' : ''}>
    <summary>${th("Meer details")} ${appIcon('chevronDown')}</summary>
    <div class="detail-field-group">

      <!-- Aantal (zekerheid staat in de samenvatting bovenaan) -->
      <div class="detail-field">
        <div class="detail-field__label">${th("Aantal")}</div>
        <div class="detail-field__value">${s.count ?? (isBirdIdObservation(s) ? th('Onbekend') : 1)}</div>
      </div>
      ${status.tone !== 'warn' ? `<div class="detail-field">
        <div class="detail-field__label">${th("Zekerheid")}</div>
        <div class="detail-field__value">${th(CERTAINTY_NL[s.certainty] || 'Zeker')}</div>
      </div>` : ''}

      ${(() => {
        // UX-03B: één statusbron; dezelfde tekst als lijst, kaart, soortkaart en filter.
        const st = verificationStatus(s);
        return `
        <div class="detail-field detail-field--status" data-status="${st.key}"><div class="detail-field__label">${th("Herkenning")}</div>
          <div class="detail-field__value"><span class="detail-status detail-status--${st.tone}">${appIcon('shield')} ${th(st.label)}</span></div>
          ${st.hint ? `<p class="detail-field__hint">${th(st.hint)}</p>` : ''}
          ${!readOnly && (st.key === 'check-unknown' || isBirdIdObservation(s) && st.key === 'birdnet-suggested') ? `<button type="button" class="btn-secondary detail-selfcheck-btn" id="detailSelfCheck">${appIcon('shield')} ${th("Identificatie zelf controleren")}</button>` : ''}
        </div>
        ${st.tone === 'warn' && s.certainty === 'certain' ? `
        <p class="detail-field__hint sighting-evidence-conflict" role="note">${th("Zekerheid staat op ‘zeker’, maar eigen controle is niet vastgelegd. Deze waarneming telt daarom niet mee in je lijsten.")}</p>` : ''}`;
      })()}

      <!-- GPS-pin (de plek zelf staat in de samenvatting bovenaan) -->
      ${s.lat != null && s.lon != null ? `
      <div class="detail-field">
        <div class="detail-field__label">${th("GPS-pin")}</div>
        <div class="detail-field__value detail-field__value--coords">${Number(s.lat).toFixed(5)}, ${Number(s.lon).toFixed(5)}</div>
      </div>` : ''}

      <!-- Habitat, gedrag, weer als chips (alleen tonen als ingevuld) -->
      ${(s.habitat || s.behavior || s.weather) ? `
      <div class="detail-field">
        <div class="detail-field__label">${th("Context")}</div>
        <div class="detail-field__value">
          <div class="detail-chip-row">
            ${s.habitat  ? `<span class="detail-chip detail-chip--habitat">${escHtml(_capFirst(s.habitat))}</span>`  : ''}
            ${s.behavior ? `<span class="detail-chip detail-chip--behavior">${escHtml(_capFirst(s.behavior))}</span>` : ''}
            ${s.weather  ? `<span class="detail-chip detail-chip--weather">${escHtml(_capFirst(s.weather))}</span>`   : ''}
          </div>
        </div>
      </div>` : ''}

      <!-- Notitie -->
      ${s.notes ? `
      <div class="detail-field">
        <div class="detail-field__label">${th("Notitie")}</div>
        <div class="detail-field__value detail-field__value--notes">${escHtml(s.notes)}</div>
      </div>` : ''}

    </div>
    </details>

    ${photos.length ? `
    <div class="detail-field__label" style="margin-top:var(--space-16)">
      ${th("Foto's & video's (")}${photos.length})
    </div>
    <div class="detail-media-grid">
      ${photos.map(p => {
        const url = _blobToUrl(p, urls);
        if (!url) return '';
        const isVideo = p.type?.startsWith('video/');
        return `<button type="button" class="detail-media__item" aria-label="${isVideo ? 'Bekijk video' : 'Vergroot foto'}" data-url="${escHtml(url)}"
          data-type="${escHtml(p.type || '')}">
          ${isVideo
            ? `<video src="${escHtml(url)}" class="detail-media__img" muted playsinline></video>
               <span class="detail-media__badge">▶</span>`
            : `<img src="${escHtml(url)}" class="detail-media__img"
                 alt="${escHtml(p.filename || '')}">`}
        </button>`;
      }).join('')}
    </div>` : ''}
    ${audio.length ? `
    <div class="detail-field__label" style="margin-top:var(--space-16)">${th("Geluidsopnamen (")}${audio.length})</div>
    <div class="detail-audio-list">
      ${audio.map(({ id, record }) => {
        const url = record && isSightingAudio(record) ? _blobToUrl(record, urls) : null;
        const birdId = id === s.birdId?.recordingId;
        return `<div class="detail-audio" data-audioid="${escHtml(id)}"${birdId ? ' data-bird-id-player' : ''}>
          <div class="detail-audio__name">${escHtml(record?.filename || 'Opname')}</div>
          ${url ? `<audio class="detail-audio__player" controls preload="metadata" src="${escHtml(url)}"></audio>`
                : ("<p class=\"detail-field__hint\">" + th("Opname ontbreekt op dit toestel.") + "</p>")}
          ${birdId && url ? `<div class="detail-fragments">${s.birdId.moments.map(({ start, end }) =>
            `<button type="button" class="btn-secondary detail-edit-btn" data-clip-start="${start}" data-clip-end="${end}">
              ${appIcon('play')} ${elapsedLabel(Math.floor(start))}–${elapsedLabel(Math.ceil(end))}</button>`).join('')}</div>
            <button type="button" class="btn-secondary detail-edit-btn" id="detailRemoveBirdIdAudio">${th("Opname verwijderen")}</button>` : ''}
        </div>`;
      }).join('')}
    </div>` : ''}`;
}

/**
 * UX-02B: in één oogopslag wat, wanneer, waar, hoe zeker en welk bewijs. Kleur is nooit de enige aanwijzing.
 */
function _renderSummary(s, photos, places, mapTarget, collectionDetail) {
  const dateStr = [fmtDate(s.date), s.time].filter(Boolean).join(' · ');
  const where = placeOf(s, places);
  const whereText = {
    named: escHtml(where.name),
    auto: `<span class="detail-place-name">${escHtml(where.name)}</span> <span class="detail-summary__hint">${th("automatische naam")}</span>
      <button type="button" class="detail-place-rename" id="detailPlaceRename" data-place-id="${escHtml(where.place?.id || '')}">${th("Geef een naam")}</button>
      <form class="detail-place-form" id="detailPlaceForm" hidden>
        <label for="detailPlaceInput">${th("Naam voor deze plek")}</label>
        <input id="detailPlaceInput" maxlength="80" autocomplete="off" placeholder="${th("Bijv. Kijkhut Zuid")}" enterkeyhint="done">
        <span class="detail-place-form__actions">
          <button type="submit" class="btn-primary">${th("Bewaar")}</button>
          <button type="button" class="btn-secondary" id="detailPlaceCancel">${th("Annuleer")}</button>
        </span>
        <span class="detail-place-form__hint">${th("Geldt voor alle waarnemingen op deze plek.")}</span>
      </form>`,
    'text-pin': `${escHtml(where.name)} <span class="detail-summary__hint">${th("met GPS-pin")}</span>`,
    text: `${escHtml(where.name)} <span class="detail-summary__hint">${th("zonder pin")}</span>`,
    gps: `${th('Alleen GPS-coördinaten')} <span class="detail-summary__hint">${escHtml(where.name)}</span>`,
    none: th('Geen plek vastgelegd'),
  }[where.kind];
  // UX-03B: een suggestie zonder eigen controle (of met onbekende controle) is nooit 'Zeker'.
  const st = verificationStatus(s);
  const sure = st.tone === 'warn'
    ? `<span class="detail-sure detail-sure--unchecked">${th(st.label)}</span>`   // UX-03C: uitleg alleen bij Herkenning, niet dubbel
    : `<span class="detail-sure detail-sure--${escHtml(s.certainty || 'certain')}">${th(CERTAINTY_NL[s.certainty] || 'Zeker')}</span>
       ${st.key !== 'self' ? `<span class="detail-summary__hint">${th(st.label)}</span>` : ''}`;
  if (collectionDetail) {
    const certainty = st.tone === 'warn' ? st.label : CERTAINTY_NL[s.certainty] || 'Zekerheid onbekend';
    const pinLabel = validPin(s.lat, s.lon) ? 'Bekijk op kaart' : 'Bekijk plek op kaart';
    return `<section class="observation-record" aria-label="${th("Samenvatting")}">
      <div class="observation-record__date">${appIcon('calendar')}
        <div><strong>${escHtml(fmtDate(s.date) || t('Geen datum'))}</strong>${s.time ? `<small>${escHtml(s.time)}</small>` : ''}</div>
      </div>
      <div class="observation-record__badges">
        <span data-observation-method="${observationMethodKey(s)}">${th(methodLabel(s))}</span>
        <span>${th(certainty)}</span>
      </div>
      <div class="observation-record__place" data-place-kind="${where.kind}">
        ${appIcon('pin')}<div class="detail-place-value">${whereText}</div>
      </div>
      ${mapTarget ? `<button type="button" id="detailOpenMap">${th(pinLabel)}${appIcon('chevronRight')}</button>` : ''}
    </section>`;
  }
  const hasOwnPhoto = photos.some(photo => isObservationPhoto(photo, s));
  return `
    <dl class="detail-summary" aria-label="${th("Samenvatting")}">
      <div class="detail-summary__row"><dt>${observationIcon(observationMethodKey(s))}<span class="visually-hidden">${th("Waargenomen via")}</span></dt>
        <dd><span class="sighting-evidence-detail" data-observation-method="${observationMethodKey(s)}">${th(methodLabel(s))}</span>
          ${hasOwnPhoto ? `<span class="observation-detail__photo-badge">${appIcon('camera')} ${th("Foto")}</span>` : ''}</dd></div>
      <div class="detail-summary__row"><dt>${appIcon('calendar')}<span class="visually-hidden">${th("Wanneer")}</span></dt>
        <dd>${escHtml(dateStr || 'Geen datum')}</dd></div>
      <div class="detail-summary__row detail-summary__row--where" data-place-kind="${where.kind}"><dt>${appIcon('pin')}<span class="visually-hidden">${th("Waar")}</span></dt>
        <dd><div class="detail-place-value">${whereText}</div>${mapTarget ? ("<button type=\"button\" id=\"detailOpenMap\">" + th("Bekijk op de kaart") + "</button>") : ''}</dd></div>
      ${st.key !== 'self' && st.key !== 'unrecorded' ? `<div class="detail-summary__row"><dt>${appIcon('shield')}<span class="visually-hidden">${th("Hoe zeker")}</span></dt>
        <dd>${sure}</dd></div>` : ''}
    </dl>`;
}

function _bindPlaceRename(ov, sighting, onPlaceRenamed) {
  const btn = ov.querySelector('#detailPlaceRename');
  const form = ov.querySelector('#detailPlaceForm');
  if (!btn || !form) return;
  const input = form.querySelector('#detailPlaceInput');
  const toggle = open => {
    form.hidden = !open;
    btn.hidden = open;
    if (open) input.focus(); else btn.focus();
  };
  btn.addEventListener('click', () => toggle(true));
  form.querySelector('#detailPlaceCancel').addEventListener('click', () => toggle(false));
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = input.value.trim();
    if (!name) { showToast(t("Vul een naam in voor deze plek"), 'warn'); input.focus(); return; }
    const save = form.querySelector('[type="submit"]');
    save.disabled = true;
    try {
      // Alleen de naam van precies deze gekoppelde plek; geen andere koppeling of coördinaat verandert.
      const place = await renamePlace(btn.dataset.placeId, name);
      if (!place) throw new Error('plek niet gevonden');
      const row = ov.querySelector('.detail-place-value');
      row.textContent = place.name;
      row.closest('[data-place-kind]').dataset.placeKind = 'named';
      showToast(`Plek heet nu ${place.name}`, 'success');
      onPlaceRenamed?.(place, sighting);
    } catch (_) {
      save.disabled = false;
      showToast(t("Naam opslaan mislukt; er is niets gewijzigd"), 'error');
    }
  });
}

// ── Lightbox ───────────────────────────────────────────────
function _openVideoLightbox(url, trigger) {
  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', t("Video bij deze waarneming"));
  lb.innerHTML = `
    <video src="${escHtml(url)}" controls autoplay playsinline
           style="max-width:100%;max-height:90vh;border-radius:8px"></video>
    <button class="lightbox__close" aria-label="${th("Sluiten")}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
        style="width:20px;height:20px">
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    </button>`;
  document.body.appendChild(lb);
  const close = (restoreFocus = true) => {
    document.removeEventListener('keydown', onKey, true);
    lb.remove();
    if (restoreFocus) trigger.focus({ preventScroll: true });
  };
  const onKey = event => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    event.preventDefault();
    close();
  };
  document.addEventListener('keydown', onKey, true);
  lb.querySelector('.lightbox__close').focus();
  lb.addEventListener('click', e => {
    if (e.target === lb || e.target.closest('.lightbox__close')) close();
  });
  return close;
}

// ── Async bevestiging (geen browser confirm/alert) ─────────
function _confirm(title, message) {
  return new Promise(resolve => {
    const dlg = document.createElement('div');
    dlg.className = 'confirm-overlay';
    dlg.innerHTML = `
      <div class="confirm-dialog" role="alertdialog" aria-modal="true"
        aria-labelledby="confirmTitle" aria-describedby="confirmMsg">
        <div class="confirm-dialog__title" id="confirmTitle">${escHtml(title)}</div>
        <div class="confirm-dialog__body"  id="confirmMsg">${escHtml(message)}</div>
        <div class="confirm-dialog__actions">
          <button class="btn-secondary confirm-cancel" type="button">${th("Annuleer")}</button>
          <button class="btn-danger   confirm-ok"     type="button">${th("Verwijderen")}</button>
        </div>
      </div>`;
    document.body.appendChild(dlg);
    const finish = (result) => { dlg.remove(); resolve(result); };
    dlg.querySelector('.confirm-cancel').addEventListener('click', () => finish(false));
    dlg.querySelector('.confirm-ok').addEventListener('click',     () => finish(true));
    dlg.addEventListener('click', e => { if (e.target === dlg) finish(false); });
  });
}

/**
 * UX-03R (M1): bevestiging voor eigen controle van een oude BirdNET-suggestie.
 * 'Eigen controle vastleggen' is pas te kiezen na het aanvinken van de bevestiging. Escape of Annuleer = niets wijzigen.
 */
function _confirmSelfCheck(s) {
  return new Promise(resolve => {
    const name = escHtml(s.speciesName || 'deze soort');
    const sug = s.soundSuggestion || {};
    const score = Number.isFinite(Number(sug.score)) ? ` (score ${Number(sug.score).toFixed(2).replace('.', ',')})` : '';
    const soundOk = observedBySound({ observationMethod: s.observationMethod });
    const dlg = document.createElement('div');
    dlg.className = 'confirm-overlay';
    dlg.innerHTML = `
      <div class="confirm-dialog selfcheck-dialog" role="dialog" aria-modal="true"
        aria-labelledby="selfCheckTitle" aria-describedby="selfCheckBody">
        <div class="confirm-dialog__title" id="selfCheckTitle">${th("Identificatie zelf controleren")}</div>
        <div class="confirm-dialog__body" id="selfCheckBody">
          <p>${th("BirdNET stelde bij deze waarneming")} ${name} voor${score}${th(". Of je dat zelf controleerde, is niet vastgelegd; daarom telt ze nu niet mee in je lijsten.")}</p>
          ${soundOk ? `
          <p>${th("Bevestig alleen als je de soort zelf hebt gecontroleerd, bijvoorbeeld met de opname, een foto of je veldnotities. Eigen controle is geen onafhankelijke wetenschappelijke verificatie. De BirdNET-suggestie blijft als bewijs bewaard.")}</p>
          <label class="selfcheck-confirm"><input type="checkbox" id="selfCheckConfirm"> <span>${th("Ik heb")} ${name} ${th("zelf gecontroleerd")}</span></label>` : `
          <p>${th("Een BirdNET-suggestie hoort bij een gehoorde waarneming. Leg eerst bij Bewerken vast hoe je de vogel waarnam (Gehoord of Gezien en gehoord).")}</p>`}
        </div>
        <div class="confirm-dialog__actions">
          <button class="btn-secondary confirm-cancel" type="button">${th(soundOk ? 'Annuleer' : 'Sluiten')}</button>
          ${soundOk ? ("<button class=\"btn btn--primary confirm-ok\" id=\"selfCheckOk\" type=\"button\" disabled>" + th("Eigen controle vastleggen") + "</button>") : ''}
        </div>
      </div>`;
    document.body.appendChild(dlg);
    const box = dlg.querySelector('#selfCheckConfirm');
    const okBtn = dlg.querySelector('#selfCheckOk');
    const onKey = ev => { if (ev.key === 'Escape') { ev.stopPropagation(); finish(false); } };
    const finish = result => { document.removeEventListener('keydown', onKey, true); dlg.remove(); resolve(result); };
    document.addEventListener('keydown', onKey, true);
    box?.addEventListener('change', () => { okBtn.disabled = !box.checked; });
    dlg.querySelector('.confirm-cancel').addEventListener('click', () => finish(false));
    okBtn?.addEventListener('click', () => { if (box?.checked) finish(true); });
    dlg.addEventListener('click', ev => { if (ev.target === dlg) finish(false); });
    (box || dlg.querySelector('.confirm-cancel')).focus();
  });
}

// ── Object URL helpers ─────────────────────────────────────
function _blobToUrl(photo, urls) {
  if (!photo?.blob) return null;
  const blob = photo.blob instanceof Blob ? photo.blob
             : new Blob([photo.blob], { type: photo.type });
  const url = URL.createObjectURL(blob);
  urls.add(url);
  return url;
}
// ── Helpers ────────────────────────────────────────────────
function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00');
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(localeId(), { day: 'numeric', month: 'long',
    ...(d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) });
}

function _capFirst(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
