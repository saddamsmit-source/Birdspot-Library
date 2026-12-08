import { localeId, speciesName, th, t } from '../../services/locale.js';
import { getSightings, updateSighting } from '../../data/sightings.js';
import { BIRD_ID_AREA_METERS, birdIdReviewRows, deleteBirdIdRecording, groupBirdIdRecordings, isBirdIdRecording, labelBirdIdLocation, listBirdIdRecordings } from '../../data/birdId.js';
import { getPhoto } from '../../data/db.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { createMediaPicker } from '../../utils/validateMedia.js';
import { speciesById } from '../species/guideViews.js';
import { birdIdPicture } from './birdIdCapture.js';
import { countsForList, methodLabel, OBSERVATION_METHODS, validPin } from './evidence.js';
import { openQuickAdd } from './quickAdd.js';
import { openPinPicker } from './pinPicker.js';
import { elapsedLabel } from './soundTimeline.js';
import { confirmRecordingRemoval } from './choiceDialog.js';
import { observationMedia, observationStatsMarkup, observationTotals, saveObservationAttachment } from './collection.js';

const tally = (number, one, many) => `${number} ${t(number === 1 ? one : many)}`;
const detected = count => tally(count, 'detectie', 'detecties');
const recordings = count => tally(count, 'opname', 'opnamen');
const byNewest = (a, b) => b.birdId.startedAt.localeCompare(a.birdId.startedAt);
const stamp = date => new Intl.DateTimeFormat(localeId(), { dateStyle: 'medium', timeStyle: 'short' }).format(date);

export function observationsTabs(active) {
  return `<div class="observation-tabs" role="tablist" aria-label="${th("Mijn waarnemingen weergeven")}">
    ${[['all', 'Alles'], ['sound', 'Sound ID']].map(([key, name]) =>
      `<button id="observationTab-${key}" type="button" role="tab" data-observation-tab="${key}"
        aria-selected="${active === key}" tabindex="${active === key ? 0 : -1}"${active === key ? ' aria-controls="observationPanel"' : ''}>${name}</button>`).join('')}
  </div>`;
}

export function bindObservationTabs(root, onSearchSelect) {
  const tabs = root.querySelector('.observation-tabs');
  if (!tabs) return;
  const buttons = [...tabs.querySelectorAll('button')];
  const pick = button => {
    if (button && button.getAttribute('aria-selected') === 'false') {
      onSearchSelect?.({ route: 'sightings', viewTab: button.dataset.observationTab, focusTab: true });
    }
  };
  tabs.addEventListener('click', event => pick(event.target.closest('button')));
  tabs.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const target = event.key === 'Home' ? buttons[0] : event.key === 'End' ? buttons.at(-1) :
      buttons.find(button => button !== document.activeElement);
    pick(target);
  });
}

function rowGroups(groups, byRecording) {
  return groups.map(group => {
    const species = new Map();
    const empty = [];
    for (const recording of [...group.recordings].sort(byNewest)) {
      const obs = byRecording.get(recording.id) || [];
      if (!obs.length) empty.push(recording);
      for (const sighting of obs) {
        const id = sighting.speciesId;
        if (!species.has(id)) species.set(id, []);
        species.get(id).push({ sighting, recording });
      }
    }
    return { ...group, species, empty };
  });
}

export function renderBirdIdView(el, { soundAreaId, soundSpeciesId, recordingId, region, focusTab, rememberTarget, onSearchSelect } = {}) {
  let closed = false;
  let closePin;
  let media;
  let clipLimit;
  let mediaGeneration = 0;
  let selectedRegion = region;
  const openReview = id => openQuickAdd({ birdIdReviewId: id,
    onBirdIdSaved: recordingId => onSearchSelect?.({ route: 'sightings', viewTab: 'sound', recordingId }) });
  const load = async () => {
    el.innerHTML = ("<p class=\"bird-id-loading\" role=\"status\">" + th("Opnamen laden…") + "</p>");
    let sightings, saved;
    try { [sightings, saved] = await Promise.all([getSightings(), listBirdIdRecordings()]); }
    catch (_) {
      if (!closed) {
        el.querySelector('.bird-id-loading').textContent = t("De opnamen konden niet worden gelezen.");
        el.insertAdjacentHTML('beforeend', observationsTabs('sound'));
        bindObservationTabs(el, onSearchSelect);
      }
      return;
    }
    if (closed) return;
    sightings = sightings.filter(Boolean);
    const attachments = await observationMedia(sightings).catch(() => null);
    if (closed) return;
    const ids = new Set(saved.map(recording => recording.id));
    const byRecording = new Map();
    for (const sighting of sightings) {
      const id = sighting?.birdId?.recordingId;
      if (!ids.has(id)) continue;
      if (!byRecording.has(id)) byRecording.set(id, []);
      byRecording.get(id).push(sighting);
    }
    const groups = rowGroups(groupBirdIdRecordings(saved), byRecording);
    const selectedGroup = groups.find(group => group.id === soundAreaId);
    if (selectedGroup?.species.has(soundSpeciesId)) {
      renderDetail(selectedGroup, soundSpeciesId, attachments, byRecording);
      return;
    }
    const recent = groups.find(group => group.recordings.some(recording => recording.id === recordingId));
    const activeRegion = groups.some(group => group.id === selectedRegion) ? selectedRegion : (recent?.id ?? '');
    el.innerHTML = `
      ${observationStatsMarkup(observationTotals(sightings, attachments))}
      ${observationsTabs('sound')}
      <div class="observation-area">
        <label for="birdIdArea">${th("Gebied")}</label>
        <select id="birdIdArea"><option value="">${th("Alle gebieden")}</option>${groups.map(group =>
          `<option value="${escHtml(group.id)}">${escHtml(group.label)}</option>`).join('')}</select>
      </div>
      <section id="observationPanel" class="bird-id-journal" role="tabpanel" aria-labelledby="observationTab-sound"></section>`;
    el.querySelector('.observation-insights').addEventListener('click', () => onSearchSelect?.({ route: 'insights' }));
    bindObservationTabs(el, onSearchSelect);
    const regionSelect = el.querySelector('#birdIdArea');
    regionSelect.value = activeRegion;
    const filter = () => {
      releaseMedia();
      const value = regionSelect.value;
      const shown = value ? groups.filter(group => group.id === value) : groups;
      const records = shown.flatMap(group => group.recordings);
      const rows = records.flatMap(recording => byRecording.get(recording.id) || []);
      const species = new Set(rows.map(sighting => sighting.speciesId));
      const confirmed = new Set(rows.filter(countsForList).map(sighting => sighting.speciesId));
      const moments = rows.reduce((sum, sighting) => sum + sighting.birdId.moments.length, 0);
      const panel = el.querySelector('#observationPanel');
      const recentRecording = records.find(recording => recording.id === recordingId);
      const recentRows = byRecording.get(recordingId) || [];
      panel.innerHTML = `<div class="bird-id-summary">${appIcon('soundwave')}<div>
        <h2>${tally(species.size, 'soort', 'soorten')} ${th("via Sound ID")}</h2>
        <p>${confirmed.size} ${th("zelf bevestigd")}</p><p>${detected(moments)} · ${recordings(records.length)}</p>
        </div></div>
        ${recentRecording ? `<section class="bird-id-recent" id="birdIdRecent" tabindex="-1"><h2>${th("Zojuist opgeslagen")}</h2>
          ${playerMarkup({ recording: recentRecording, detectionTotal: recentRows
            .reduce((sum, sighting) => sum + sighting.birdId.moments.length, 0) }, true)}
          ${recentRows.length ? recentSightingsMarkup(recentRows, recordingId, recent.id) : ''}</section>` : ''}
        <h2>${th("Per gebied")}</h2>${shown.length ? shown.map(groupMarkup).join('') :
          ("<p class=\"bird-id-empty\">" + th("Je hebt nog geen Bird ID-opnamen. Tik op + en kies Bird ID om een opname te maken.") + "</p>")}`;
      panel.querySelectorAll('[data-bird-id-species]').forEach(button => button.addEventListener('click', () =>
        onSearchSelect?.({ route: 'sightings', viewTab: 'sound', region: value,
          soundAreaId: button.dataset.birdIdGroup, soundSpeciesId: button.dataset.birdIdSpecies,
          recordingId: button.closest('#birdIdRecent') ? recordingId : undefined })));
      panel.querySelector('#birdIdRecent [data-review-recording]')?.addEventListener('click', () => openReview(recordingId));
      bindPlayers(panel);
    };
    regionSelect.addEventListener('change', () => {
      selectedRegion = regionSelect.value;
      recordingId = null;
      rememberTarget?.({ region: regionSelect.value, recordingId: null });
      filter();
    });
    filter();
    if (focusTab) el.querySelector('#observationTab-sound').focus({ preventScroll: true });
    if (recent) {
      const recentBlock = el.querySelector('#birdIdRecent');
      recentBlock?.focus({ preventScroll: true });
      recentBlock?.scrollIntoView({ block: 'nearest' });
    }
  };
  const ready = load();

  function groupMarkup(group) {
    const number = group.recordings.length;
    const items = [...group.species].map(([id, entries]) => {
      const total = entries.reduce((sum, { sighting }) => sum + sighting.birdId.moments.length, 0);
      const name = speciesName(speciesById.get(id)) || entries[0].sighting.speciesName;
      return `<li><button type="button" class="bird-id-list-row" id="soundRow-${escHtml(group.id)}-${escHtml(id)}"
        data-bird-id-species="${escHtml(id)}" data-bird-id-group="${escHtml(group.id)}">${birdIdPicture(id)}
        <span><strong>${escHtml(name)}</strong><small>${detected(total)}</small></span>${appIcon('chevronRight')}</button></li>`;
    });
    const empty = group.empty.filter(recording => recording.id !== recordingId);
    return `<section class="bird-id-group" data-sound-area="${escHtml(group.id)}" tabindex="-1">
      <header>${appIcon('pin')}<h3>${escHtml(group.label)}</h3><span>${recordings(number)}</span></header>
      ${group.status === 'gps' ? '' : ("<p class=\"bird-id-location-note\">" + th("De opname is bewaard zonder bruikbare locatie voor gebiedsgroepering.") + "</p>")}
      ${items.length ? `<ul>${items.join('')}</ul>` : ''}
      ${empty.length ? `<details class="bird-id-empty-recordings"><summary>${th("Opnamen zonder detecties")}</summary>
        ${empty.map(recording => playerMarkup({ recording })).join('')}</details>` : ''}</section>`;
  }

  function recordingLabel({ birdId }) { return stamp(new Date(birdId.startedAt)); }

  function recentSightingsMarkup(rows, id, group) {
    return `<section class="bird-id-group" aria-label="${th("Waarnemingen in deze opname")}">
      <header><h3>${th("Waarnemingen in deze opname")}</h3></header>
      <ul>${rows.map(row => `<li><button type="button" class="bird-id-list-row"
        data-bird-id-species="${escHtml(row.speciesId)}" data-bird-id-group="${escHtml(group)}">${birdIdPicture(row.speciesId)}
        <span><strong>${escHtml(speciesName(speciesById.get(row.speciesId)) || row.speciesName)}</strong>
        <small>${countsForList(row) ? escHtml(OBSERVATION_METHODS[row.observationMethod] || methodLabel(row)) : 'Onbevestigde suggestie'}</small></span>
        ${appIcon('chevronRight')}</button></li>`).join('')}</ul>
      ${birdIdReviewRows(rows, id).length ? ("<button type=\"button\" class=\"bird-id-secondary bird-id-review-entry\" data-review-recording>" + th("Welke heb je ook gezien?") + "</button>") : ''}
    </section>`;
  }

  function playerMarkup({ sighting, recording, detectionTotal, attachments, reviewable }, open = false) {
    const moments = sighting?.birdId?.moments ?? [];
    const audio = recording.birdId;
    const fragmentButtons = moments.map(({ start, end }) =>
      `<button class="bird-id-secondary" type="button" data-fragment-start="${start}" data-fragment-end="${end}">
        ${appIcon('play')} ${elapsedLabel(Math.floor(start))}–${elapsedLabel(Math.ceil(end))}</button>`).join('');
    const coords = sighting && validPin(sighting.lat, sighting.lon);
    return `<details class="bird-id-recording" data-recording="${escHtml(recording.id)}" ${open ? 'open' : ''}>
      <summary>${appIcon('play')}<span><strong>${escHtml(recordingLabel(recording))}</strong><small>${detected(detectionTotal ?? moments.length)}</small></span>${appIcon('chevronDown')}</summary>
      <div class="bird-id-recording__body">
        ${audio.location.status === 'gps' ? `<button type="button" class="bird-id-secondary" data-recording-map
          data-recording-sighting="${escHtml(sighting?.id || '')}">${appIcon('pin')} ${escHtml(labelBirdIdLocation(audio))}</button>`
          : `<p>${escHtml(labelBirdIdLocation(audio))}</p>`}
        ${audio.analysis === 'complete' ? '' : ("<p>" + th("De analyse is onvolledig. De beschikbare resultaten zijn bewaard.") + "</p>")}
        <button type="button" class="bird-id-secondary" data-play-full>${appIcon('play')} ${th("Luister hele opname")}</button>
        ${fragmentButtons ? `<div class="bird-id-fragments" aria-label="${th("Detectiefragmenten")}">${fragmentButtons}</div>` : ''}
        <audio controls preload="none" aria-label="${th("Bird ID-opname")}" hidden></audio>
        ${sighting ? `
          <div class="bird-id-recording__actions" data-observation-id="${escHtml(sighting.id)}">
            <p>${escHtml(methodLabel(sighting))} · <span data-confirmed>${countsForList(sighting) ? 'Zelf bevestigd' : 'Onbevestigd'}</span></p>
            <button type="button" class="bird-id-secondary" data-confirm-sound ${countsForList(sighting) ? 'hidden' : ''}>${th("Bevestig soort")}</button>
            <button type="button" class="bird-id-secondary" data-review-recording ${reviewable ? '' : 'hidden'}>${th("Welke heb je ook gezien?")}</button>
            <button type="button" class="bird-id-secondary" data-add-sound-photo>${appIcon('camera')} ${th("Foto toevoegen")}</button>
            <p data-photo-count ${mediaLabel(attachments) ? '' : 'hidden'}>${mediaLabel(attachments)}</p>
            <button type="button" class="bird-id-secondary" data-add-sound-video>${appIcon('film')} ${th("Video toevoegen")}</button>
            <button type="button" class="bird-id-secondary" data-add-sound-pin>${appIcon('pin')} ${coords ? 'Pin wijzigen' : 'Pin toevoegen'}</button>
          </div>` : ''}
        <button type="button" class="bird-id-secondary" data-remove-recording>${th("Opname verwijderen")}</button>
        <p class="bird-id-play-status" role="status"></p>
      </div>
    </details>`;
  }

  function mediaLabel(items = []) {
    const photos = items.filter(item => item.type.startsWith('image/')).length;
    const videos = items.filter(item => item.type.startsWith('video/')).length;
    return [photos && tally(photos, 'eigen foto', 'eigen foto’s'), videos && tally(videos, 'video', 'video’s')].filter(Boolean).join(' · ');
  }

  function releaseMedia() {
    mediaGeneration++;
    clipLimit = undefined;
    if (!media) return;
    media.player.pause();
    media.player.removeAttribute('src');
    media.player.hidden = true;
    media.player.load();
    URL.revokeObjectURL(media.url);
    media = undefined;
  }

  function bindPlayers(container) {
    for (const element of container.querySelectorAll('.bird-id-recording')) {
      const player = element.querySelector('audio');
      const notice = element.querySelector('.bird-id-play-status');
      element.querySelector('[data-recording-map]')?.addEventListener('click', event => {
        onSearchSelect?.({ route: 'map', recordingId: element.dataset.recording,
          recordingSightingId: event.currentTarget.dataset.recordingSighting || undefined });
      });
      element.querySelector('[data-remove-recording]').addEventListener('click', async event => {
        const button = event.currentTarget;
        if (!await confirmRecordingRemoval() || closed) return;
        button.disabled = true;
        try {
          releaseMedia();
          await deleteBirdIdRecording(element.dataset.recording);
          if (!closed) await load();
        } catch (_) { notice.textContent = t("Opname kon niet worden verwijderd."); }
        finally { button.disabled = false; }
      });
      element.addEventListener('toggle', () => {
        if (!element.open && media?.player === player) releaseMedia();
      });
      player.addEventListener('timeupdate', () => {
        if (clipLimit !== undefined && media?.player === player && player.currentTime >= clipLimit) {
          player.pause();
          clipLimit = undefined;
        }
      });
      player.addEventListener('error', () => { if (media?.player === player) notice.textContent = t("Deze opname kan niet worden afgespeeld."); });
      element.addEventListener('click', async event => {
        const button = event.target.closest('[data-play-full],[data-fragment-start]');
        if (!button) return;
        notice.textContent = '';
        releaseMedia();
        const run = mediaGeneration;
        try {
          const record = await getPhoto(element.dataset.recording);
          if (run !== mediaGeneration || closed) return;
          if (!isBirdIdRecording(record) || !record.blob?.size) throw new Error('Opname ontbreekt');
          const url = URL.createObjectURL(record.blob);
          media = { player, url };
          player.hidden = false;
          player.src = url;
          player.currentTime = Number(button.dataset.fragmentStart ?? 0);
          clipLimit = button.dataset.fragmentEnd === undefined ? undefined : Number(button.dataset.fragmentEnd);
          await player.play();
        } catch (_) {
          if (run === mediaGeneration && !closed) notice.textContent = t("Deze opname kan nu niet worden afgespeeld.");
        }
      });
    }
  }

  function renderDetail(group, id, attachments, byRecording) {
    const entries = group.species.get(id);
    const name = speciesName(speciesById.get(id)) || entries[0].sighting.speciesName;
    const total = entries.reduce((sum, { sighting }) => sum + sighting.birdId.moments.length, 0);
    const methods = new Set(entries.map(({ sighting }) => methodLabel(sighting)));
    const firstRecording = entries.find(({ recording }) => recording.id === recordingId)?.recording.id || entries[0].recording.id;
    el.innerHTML = `
      <header class="page-header"><h1 class="page-header__title" id="birdIdSpeciesHeading" tabindex="-1">${escHtml(name)}</h1></header>
      <div class="bird-id-detail">
        <figure>${birdIdPicture(id, true)}<figcaption>
          <strong>${methods.size === 1 ? escHtml([...methods][0]) : 'Via Bird ID'}</strong>
          <span>${appIcon('pin')} ${escHtml(group.label)}${group.status === 'gps' ? ` · circa ${BIRD_ID_AREA_METERS} m` : ''}</span>
          ${group.status === 'gps' ? ("<small>" + th("Gebaseerd op de opnamepositie van je toestel.") + "</small>") : ''}
        </figcaption></figure>
        <h2>${detected(total)} · ${recordings(entries.length)}</h2>
        ${entries.map(entry => playerMarkup({ ...entry, attachments: attachments?.get(entry.sighting.id),
          reviewable: birdIdReviewRows(byRecording.get(entry.recording.id), entry.recording.id).length > 0 },
          entry.recording.id === firstRecording)).join('')}
      </div>`;
    el.querySelector('#birdIdSpeciesHeading').focus({ preventScroll: true });
    bindPlayers(el);
    const input = createMediaPicker({ id: 'birdIdPhotoPicker' });
    const videoInput = createMediaPicker({ id: 'birdIdVideoPicker', accept: 'video/*' });
    el.append(input, videoInput);
    let targetMedia;
    for (const { sighting, recording } of entries) {
      const actions = [...el.querySelectorAll('[data-observation-id]')].find(node => node.dataset.observationId === sighting.id);
      const notice = actions.parentElement.querySelector('.bird-id-play-status');
      const confirm = actions.querySelector('[data-confirm-sound]');
      const review = actions.querySelector('[data-review-recording]');
      const addPhoto = actions.querySelector('[data-add-sound-photo]');
      const addVideo = actions.querySelector('[data-add-sound-video]');
      const pin = actions.querySelector('[data-add-sound-pin]');
      const change = async (button, apply, success) => {
        button.disabled = true;
        notice.textContent = '';
        try { success(await apply()); }
        catch (_) { notice.textContent = t("Opslaan lukt niet. Probeer het opnieuw."); }
        finally { button.disabled = false; }
      };
      confirm.addEventListener('click', () => change(confirm, () =>
        updateSighting(sighting.id, { certainty: 'certain', identificationSource: 'birdnet', birdnetVerification: 'checked' }), () => {
        actions.querySelector('[data-confirmed]').textContent = t("Zelf bevestigd");
        confirm.hidden = true;
        review.hidden = false;
        review.focus({ preventScroll: true });
        notice.textContent = t("Soort bevestigd.");
      }));
      review.addEventListener('click', () => openReview(recording.id));
      for (const [kind, button, picker] of [['image', addPhoto, input], ['video', addVideo, videoInput]]) {
        button.addEventListener('click', () => {
          targetMedia = file => change(button, async () => {
            const latest = await saveObservationAttachment(sighting.id, file, kind);
            return (await observationMedia([latest])).get(sighting.id);
          }, items => {
            const label = actions.querySelector('[data-photo-count]');
            label.hidden = false;
            label.textContent = mediaLabel(items);
            notice.textContent = kind === 'image' ? t("Foto gekoppeld aan deze waarneming.") : t("Video gekoppeld aan deze waarneming.");
          });
          picker.value = '';
          picker.click();
        });
      }
      let pinned = validPin(sighting.lat, sighting.lon) ? sighting : null;
      pin.addEventListener('click', () => {
        const position = pinned || (recording.birdId.location.status === 'gps' ? recording.birdId.location : {});
        closePin = openPinPicker({
          lat: position.lat ?? null, lon: position.lon ?? null,
          title: 'Locatie van je waarneming kiezen', showClear: false, confirmLabel: 'Pin opslaan',
          tip: 'De opnamepositie hoort bij je toestel. Kies zelf waar je de privépin wilt zetten.',
          onClose: () => { closePin = undefined; },
          onConfirm: ({ lat, lon, accuracyM }) => {
            if (closed) return;
            change(pin, () => updateSighting(sighting.id, { lat, lon, pinAccuracyM: accuracyM, placeId: null }), updated => {
              pinned = updated;
              pin.innerHTML = `${appIcon('pin')} Pin wijzigen`;
              notice.textContent = t("Privépin opgeslagen.");
            });
          },
        });
      });
    }
    for (const picker of [input, videoInput]) {
      picker.addEventListener('change', () => { if (picker.files[0]) targetMedia?.(picker.files[0]); });
    }
  }

  return { ready, cleanup() { closed = true; closePin?.(); releaseMedia(); } };
}
