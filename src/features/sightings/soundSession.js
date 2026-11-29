import { SPECIES } from '../../data/species.js';
import { addSightings } from '../../data/sightings.js';
import { changePhotos, SIGHTING_AUDIO_KIND } from '../../data/db.js';
import { withDataLock } from '../../data/dataLock.js';
import { audioBytesProblem } from '../../data/sightingAudio.js';
import { ensurePlaces, loadPlaces, matchSoundPlace, reuseRadiusM, resolvePlaceForSave, removeCreatedPlace } from '../../data/places.js';
import { escHtml } from '../../utils/html.js';
import { normalizeEvidence, validPin } from './evidence.js';
import { openPinPicker } from './pinPicker.js';
import { loadSoundDraft, saveSoundDraft, deleteSoundDraft } from './soundDraft.js';
import { createSoundMonitor, drawSoundTimeline, elapsedLabel } from './soundTimeline.js';
import { createSpectrogram } from './soundSpectrogram.js';
import { startSoundRecognition } from './soundRecognition.js';
import { canShareFile, clipToWav, MERLIN_WAV_NAME } from './soundShare.js';
import { requestPosition } from '../../services/location.js';

const speciesById = new Map(SPECIES.map(species => [species.id, species]));
const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('nl');
const catalogue = SPECIES.map(species => ({
  species,
  names: [species.nameNL, species.nameSci, species.nameEN || ''].map(normalize),
}));
const pad = value => String(value).padStart(2, '0');
let pendingFinalization = Promise.resolve();
// AS-01: blijft het stop-event van MediaRecorder uit, dan rondt Aviandra na deze tijd zelf af (geen permanente blokkade).
const STOP_TIMEOUT_MS = 5000;

export function mountSoundSession(root, onSaved) {
  root.innerHTML = `
    <div class="sound-capture">
      <div class="sound-capture__header">
        <h3>Spectrogram</h3><span>0–12 kHz</span>
      </div>
      <div class="sound-frequency">
        <div class="sound-frequency__axis" aria-hidden="true"><span>12</span><span>9</span><span>6</span><span>3</span><span>0</span></div>
        <div class="sound-frequency__plot">
          <canvas id="soundSpectrogram" width="200" height="160" role="img" aria-label="Spectrogram. Horizontaal tijd, verticaal frequentie van nul tot twaalf kilohertz."></canvas>
          <div class="sound-frequency__cursor" id="soundSpectralCursor" aria-hidden="true" hidden></div>
        </div>
        <div class="sound-frequency__time" aria-hidden="true"><span id="soundSpectralFrom">0:00</span><span id="soundSpectralTo">0:08</span></div>
      </div>
      <div id="soundTimeline" hidden>
        <canvas id="soundWaveform" width="640" height="84" role="img" aria-label="Geluidsniveau vanaf het begin van de opname"></canvas>
        <div class="sound-ruler" aria-hidden="true"><span>00:00</span><span id="soundRulerEnd">00:00</span></div>
      </div>
      <p id="soundCaptureState" role="status">Richt je microfoon op de vogel. Je kiest zelf of je de opname bewaart.</p>
      <p id="soundRecognitionState" role="status"></p>
      <p id="soundLatestMatch" role="status"></p>
      <div id="soundSpectralNavigation" class="sound-spectral-nav" aria-label="Fragment kiezen" role="group" hidden>
        <button type="button" id="soundSpectralPrevious">Vorige 8 sec</button>
        <button type="button" id="soundSpectralNext">Volgende 8 sec</button>
      </div>
      <audio id="soundPlayback" aria-label="Opname terugluisteren" controls hidden></audio>
      <div class="sound-clip-actions">
        <button type="button" id="soundSaveDraft" hidden>Bewaar concept voor later of Merlin</button>
        <button type="button" id="soundDiscard" hidden>Verwijder sessie</button>
      </div>
      <p id="soundDraftState" role="status"></p>
    </div>
    <section class="sound-species" aria-labelledby="soundSpeciesTitle">
      <h3 id="soundSpeciesTitle">Welke vogels hoor je?</h3>
      <p>Controleer de voorstellen of voeg zelf een soort toe.</p>
      <label>Zoek een vogelsoort <input type="search" id="soundSpeciesSearch" autocomplete="off"></label>
      <ul id="soundMatches" aria-label="Gevonden soorten" hidden></ul>
      <ul id="soundSelection" aria-label="Soorten in de sessie" hidden></ul>
      <p id="soundSelectionCount" role="status">Geen soorten geselecteerd</p>
    </section>
    <section class="sound-merlin" aria-labelledby="soundMerlinTitle">
      <details id="soundMerlin">
        <summary><span id="soundMerlinTitle">Controleer met Merlin</span> <small>optioneel</small></summary>
        <p>BirdNET hierboven doet alleen suggesties. Merlin Bird ID is een aparte, gratis app van Cornell Lab.
          Aviandra krijgt geen uitslag van Merlin terug: jij kiest en bevestigt de soort zelf.</p>
        <button type="button" id="soundMerlinShare" hidden>Deel met Merlin (bewaar tijdelijk concept)</button>
        <p id="soundMerlinShareNote" role="status"></p>
        <details class="sound-merlin__manual">
          <summary>Merlin zelf openen</summary>
          <ol>
            <li>Kies eerst 'Bewaar concept voor later of Merlin' om je sessie op dit toestel te bewaren.</li>
            <li>Open Merlin Bird ID → Sound ID. Neem daar op, of importeer de gedeelde opname.</li>
            <li>Kom terug naar Aviandra. Is dit scherm dicht? Kies + → Geluid herkennen: de sessie opent weer.</li>
            <li>Vink hieronder aan wat Merlin gaf en kies zelf de soort.</li>
          </ol>
          <p>Geen Merlin, geen netwerk of afgebroken? Ga gewoon verder in Aviandra. Merlin is gratis te installeren via de app-winkel.</p>
        </details>
        <label class="sound-merlin__used"><input type="checkbox" id="soundMerlinUsed"> Ik heb Merlin gebruikt voor deze vogels</label>
        <div id="soundMerlinResult" hidden>
          <p>Vink bij elke gekozen soort aan of Merlin die ook gaf. Een andere soort van Merlin? Zoek en voeg die hierboven toe.</p>
          <p id="soundMerlinCompare" role="status"></p>
          <p class="sound-merlin__hint">Vink ‘Zelf gecontroleerd’ alleen aan bij soorten waarvan je het geluid of voorbeelden hebt vergeleken. Andere Merlin-suggesties krijgen zekerheid Mogelijk.</p>
        </div>
        <p id="soundMerlinState" role="status"></p>
      </details>
    </section>
    <form id="soundReview">
      <fieldset>
        <legend>Datum, tijd en plek</legend>
        <p id="soundMoment"></p>
        <p id="soundPosition" role="status" tabindex="-1">Plek bepalen…</p>
        <ul id="soundPlaceOptions" aria-label="Beschikbare kaartpinnen" hidden></ul>
        <button type="button" id="soundPlaceFix" class="sound-action-location" hidden>Kies een plek op de kaart</button>
        <label id="soundAttachField" class="sound-merlin__used" hidden><input type="checkbox" id="soundAttach"> Bewaar de opname bij mijn waarneming</label>
        <label id="soundAttachSpeciesField" class="sound-merlin__used" hidden><input type="checkbox" id="soundAttachSpecies"> Bewaar de opname bij mijn soortgeluiden</label>
        <label id="soundVerifyField" class="sound-merlin__used" hidden><input type="checkbox" id="soundVerify"> Ik heb zelf gecontroleerd dat het geluid bij deze soort hoort</label>
        <p id="soundAttachNote" class="sound-merlin__hint" hidden></p>
        <details class="sound-details">
          <summary>Details aanpassen</summary>
          <div class="sound-date">
            <label>Datum <input type="date" id="soundDate" required></label>
            <label>Tijd <input type="time" id="soundTime" required></label>
          </div>
          <div class="sound-row">
            <button type="button" id="soundPin">Kies plek op kaart</button>
          </div>
          <label id="soundPlaceNameField">Pleknaam <input id="soundPlace" maxlength="120"></label>
          <label>Notitie voor deze vogels <textarea id="soundNotes" rows="2" maxlength="1000"></textarea></label>
        </details>
      </fieldset>
      <p id="soundSaveHint" role="status" aria-live="polite"></p>
      <p id="soundSaveState" role="status"></p>
      <button class="btn-primary" id="soundSave" type="submit">Pin je waarneming</button>
    </form>
    <div id="soundExitPrompt" class="sound-exit-prompt" role="alertdialog" aria-label="Opname verlaten" tabindex="-1" hidden>
      <strong id="soundExitTitle">Wat wil je met deze opname doen?</strong>
      <p id="soundExitText">De opname is nog niet definitief opgeslagen.</p>
      <div class="sound-exit-actions" data-sound-exit-mode="recording" hidden>
        <button type="button" data-sound-exit="stop">Stop opname</button>
        <button type="button" data-sound-exit="resume">Doorgaan met opnemen</button>
      </div>
      <div class="sound-exit-actions" data-sound-exit-mode="choice">
        <button type="button" data-sound-exit="continue">Verder bewerken</button>
        <button type="button" data-sound-exit="keep">Bewaar concept</button>
        <button type="button" data-sound-exit="discard">Verwijder opname</button>
      </div>
      <p id="soundExitState" role="status"></p>
    </div>
    <div class="sound-record-dock" role="group" aria-label="Opnamebediening">
      <button type="button" id="soundRecord" class="btn-primary">Start opname</button>
      <span id="soundElapsed" aria-label="Opnameduur">00:00</span>
    </div>`;
  const find = id => root.querySelector('#' + id);
  const record = find('soundRecord'), elapsed = find('soundElapsed');
  const captureStatus = find('soundCaptureState'), playback = find('soundPlayback');
  const spectrogram = createSpectrogram(find('soundSpectrogram'), playback, {
    from: find('soundSpectralFrom'), to: find('soundSpectralTo'), cursor: find('soundSpectralCursor'),
    navigation: find('soundSpectralNavigation'), previous: find('soundSpectralPrevious'), next: find('soundSpectralNext'),
  });
  const search = find('soundSpeciesSearch'), matches = find('soundMatches'), selection = find('soundSelection');
  const date = find('soundDate'), time = find('soundTime'), pinStatus = find('soundPosition');
  const placeOptions = find('soundPlaceOptions'), locationName = find('soundPlace');
  const pin = find('soundPin'), save = find('soundSave');
  const placeFix = find('soundPlaceFix'), saveHint = find('soundSaveHint');
  const candidates = new Map();
  const levels = [];
  const timeline = find('soundTimeline'), waveform = find('soundWaveform'), discarder = find('soundDiscard');
  const recognitionStatus = find('soundRecognitionState'), latestMatch = find('soundLatestMatch');
  const draftStatus = find('soundDraftState');
  let sessionId = crypto.randomUUID(), draftStored = false, draftConsent = false, sessionCommitted = false, seconds = 0, clip = null;
  let exitContinuation = null;
  let coordinates, gpsRequest = 0, closePicker, closed = false;
  let positionOrigin, placeChoice, matchedPlace, locationPending = false, needsPlaceChoice = false;
  let stream, recorder, starting = false, finishing = false, timer, started = 0, playbackUrl;
  let stopMonitor, recognition, wakeLock, completion, completeCapture, finalizeCapture, stopWatchdog;
  let persistWork = Promise.resolve();
  let draftRevision = 0;
  let dateEdited = false, timeEdited = false;
  // Ronde 4: Merlin-dubbelcheck (alles lokaal; Aviandra ontvangt niets van Merlin).
  const merlinShare = find('soundMerlinShare'), merlinNote = find('soundMerlinShareNote');
  const merlinUsedBox = find('soundMerlinUsed');
  const merlinStatus = find('soundMerlinState'), attachBox = find('soundAttach');
  const speciesBox = find('soundAttachSpecies'), verifyBox = find('soundVerify'), saveDraftButton = find('soundSaveDraft');
  let merlinUsed = false, merlinShared = false, attachClip = false, attachSpecies = false;
  let wavFile = null, wavState = 'none', wavRequest = 0;

  function setMoment(now = new Date()) {
    if (!dateEdited) date.value = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    if (!timeEdited) time.value = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    showMoment();
  }
  function showMoment() {
    find('soundMoment').textContent = date.value && time.value
      ? `${date.value.split('-').reverse().join('-')} · ${time.value}`
      : 'Vul datum en tijd aan bij Details aanpassen.';
  }
  setMoment();
  date.addEventListener('change', () => { dateEdited = true; showMoment(); updateSelection(); persistDraft(); });
  time.addEventListener('change', () => { timeEdited = true; showMoment(); updateSelection(); persistDraft(); });
  locationName.addEventListener('input', persistDraft);
  find('soundNotes').addEventListener('input', persistDraft);

  function stopTracks() {
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
  }

  function clearPlayback() {
    playback.pause();
    playback.removeAttribute('src');
    playback.hidden = true;
    if (playbackUrl) URL.revokeObjectURL(playbackUrl);
    playbackUrl = null;
  }

  function setPlayback(audio) {
    clearPlayback();
    playbackUrl = URL.createObjectURL(audio);
    playback.src = playbackUrl;
    playback.hidden = false;
  }

  function paintTimeline() {
    elapsed.textContent = find('soundRulerEnd').textContent = elapsedLabel(seconds);
    drawSoundTimeline(waveform, levels, seconds, [...candidates.values()].flatMap(entry =>
      entry.match ? [entry.match.second] : []));
  }

  function updateElapsed() {
    seconds = Math.floor((performance.now() - started) / 1000);
    paintTimeline();
  }

  function stopMonitoring() {
    stopMonitor?.();
    stopMonitor = undefined;
    recognition?.stop();
    recognition = undefined;
    wakeLock?.release().catch(() => {});
    wakeLock = undefined;
  }

  function stopRecording() {
    if (recorder?.state !== 'recording') return;
    finishing = true;
    record.disabled = true;
    save.disabled = true;
    pendingFinalization = completion;
    captureStatus.textContent = 'Opname wordt afgerond…';
    recorder.stop();
    stopTracks();
    stopMonitoring();
    armStopWatchdog();
    if (exitContinuation) awaitFinishForExit();
  }

  function armStopWatchdog() {
    clearTimeout(stopWatchdog);
    const finalize = finalizeCapture;
    stopWatchdog = setTimeout(() => finalize?.({ timedOut: true }), STOP_TIMEOUT_MS);
  }

  function addCandidate(id, match = null, checked = !match, { merlin = false, seen = false, verified = false, birdnetChecked = false } = {}) {
    if (candidates.has(id) || !speciesById.has(id)) return false;
    // UX-01B: birdnetChecked = gebruiker heeft de BirdNET-suggestie zelf gecontroleerd (standaard niet).
    const entry = { checked, match, merlin: Boolean(merlin), seen: Boolean(seen), verified: Boolean(merlin && verified),
      birdnetChecked: Boolean(match && birdnetChecked) };
    candidates.set(id, entry);
    const name = escHtml(speciesById.get(id).nameNL);
    const suggestion = match ? `<small>BirdNET-suggestie · ${elapsedLabel(match.second)}</small>` : '';
    const birdnetCheck = match ? `<label class="sound-extra__birdnet"><input type="checkbox" data-sound-birdnet-verified="${id}"
        aria-label="${name}: BirdNET-suggestie zelf gecontroleerd" ${entry.birdnetChecked ? 'checked' : ''}> Zelf gecontroleerd
        <small>eigen controle, geen wetenschappelijke verificatie</small></label>` : '';
    selection.insertAdjacentHTML('beforeend', `<li><label class="sound-pick"><input type="checkbox" value="${id}" ${checked ? 'checked' : ''}>
      <span>${name}${suggestion}</span></label>
      <div class="sound-extra">
        <label><input type="checkbox" data-sound-seen="${id}" aria-label="${name}: ook gezien" ${seen ? 'checked' : ''}> Ook gezien</label>
        ${birdnetCheck}
        <label class="sound-extra__merlin"><input type="checkbox" data-sound-merlin="${id}" aria-label="${name}: Merlin gaf deze soort" ${merlin ? 'checked' : ''}> Merlin gaf deze soort</label>
        <label class="sound-extra__merlin sound-extra__merlin-verified"><input type="checkbox" data-sound-merlin-verified="${id}" aria-label="${name}: Merlin-suggestie zelf gecontroleerd" ${entry.verified ? 'checked' : ''}> Zelf gecontroleerd</label>
      </div></li>`);
    selection.hidden = false;
    return true;
  }

  function receiveSuggestions(results, second) {
    if (closed || finishing || recorder?.state !== 'recording') return;
    const found = results.filter(({ id, score }) => addCandidate(id, { score, second }));
    if (!found.length) return;
    latestMatch.textContent = 'Mogelijk gehoord: ' + found.map(({ id }) => speciesById.get(id).nameNL).join(', ');
    updateSelection();
  }

  function updateSelection() {
    root.dataset.soundMode = clip ? 'review' : recorder?.state === 'recording' ? 'recording' : 'ready';
    const selected = [...candidates.values()].filter(entry => entry.checked).length;
    find('soundSelectionCount').textContent = selected
      ? `${selected} ${selected === 1 ? 'soort geselecteerd' : 'soorten geselecteerd'}`
      : 'Geen soorten geselecteerd';
    updateMerlin();
    const speciesOnly = attachSpecies && !attachClip && selected === 1;
    const requiresPosition = !speciesOnly;
    const wantsAudio = attachClip || attachSpecies;
    const invalidAudio = wantsAudio && (!wavFile || selected !== 1 || (attachSpecies && !verifyBox.checked));
    // Wacht bij een opgenomen clip op WAV-conversie voordat iemand per ongeluk
    // zonder de nog niet zichtbare bewaarkeuzes pint.
    save.disabled = sessionCommitted || !selected || !date.value || !time.value || invalidAudio ||
      (Boolean(clip) && wavState === 'pending') ||
      (requiresPosition && (!coordinates || locationPending || needsPlaceChoice)) ||
      starting || finishing || recorder?.state === 'recording';
    // Leg op hetzelfde scherm uit waarom opslaan nog niet mogelijk is; een verborgen
    // 'Details aanpassen' mag de enige route naar een geldige kaartpin niet zijn.
    const placeBlocked = requiresPosition && (!coordinates || locationPending || needsPlaceChoice);
    placeFix.hidden = sessionCommitted || !selected || !placeBlocked;
    placeFix.textContent = needsPlaceChoice ? 'Kies bestaande of nieuwe plek op kaart' : 'Kies een plek op de kaart';
    saveHint.textContent = sessionCommitted ? 'Opgeslagen.'
      : !selected ? 'Selecteer eerst minimaal één vogelsoort.'
      : starting || finishing || recorder?.state === 'recording' ? 'Stop de opname voordat je opslaat.'
      : clip && wavState === 'pending' ? 'Opname wordt klaargemaakt; bewaarkeuzes worden zo beschikbaar.'
      : wantsAudio && selected !== 1 ? 'Een opname kan aan één gekozen soort worden gekoppeld.'
      : wantsAudio && !wavFile ? (wavState === 'pending' ? 'Opname wordt klaargemaakt; daarna kun je bewaren.' : 'De opname is nog niet beschikbaar als WAV; probeer opnieuw op te nemen.')
      : attachSpecies && !verifyBox.checked ? 'Bevestig eerst dat je het geluid bij deze soort hebt gecontroleerd.'
      : placeBlocked ? (locationPending ? 'GPS wordt opgehaald. Je kunt ook handmatig een pin kiezen.' : 'Kies een kaartpin om de waarneming vast te leggen.')
      : '';
    save.textContent = sessionCommitted ? 'Al opgeslagen'
      : speciesOnly ? 'Bewaar bij mijn soortgeluiden'
      : attachClip && attachSpecies ? 'Bewaar bij waarneming én soort'
      : attachClip ? 'Bewaar opname bij waarneming'
      : selected > 1 ? `Pin ${selected} waarnemingen` : 'Pin je waarneming';
  }

  const names = ids => ids.map(id => speciesById.get(id).nameNL).join(', ');
  function updateMerlin() {
    const shareable = Boolean(wavFile) && canShareFile(wavFile);
    merlinShare.hidden = !shareable;
    merlinNote.textContent = !clip ? 'Neem eerst op om de opname te kunnen delen, of open Merlin zelf.'
      : wavState === 'pending' ? 'Opname wordt klaargezet voor delen…'
      : wavState === 'failed' ? 'Deze opname kan niet als WAV worden klaargezet. Open Merlin zelf.'
      : shareable ? 'Je deelt alleen het geluid (WAV), zonder plek of andere gegevens.'
      : 'Delen vanuit deze browser is niet beschikbaar. Open Merlin zelf.';
    find('soundMerlinResult').hidden = !merlinUsed;
    selection.classList.toggle('sound-merlin-off', !merlinUsed);
    const chosen = [...candidates].filter(([, entry]) => entry.checked).map(([id]) => id);
    const fromMerlin = chosen.filter(id => candidates.get(id).merlin);
    const fromBirdnet = [...candidates].filter(([, entry]) => entry.match).map(([id]) => id);
    let compare = '';
    if (merlinUsed && !fromMerlin.length) {
      compare = 'Nog geen soort van Merlin aangevinkt. Gaf Merlin geen resultaat? Kies dan zelf: de soort wordt opgeslagen als eigen herkenning.';
    } else if (merlinUsed) {
      const same = fromMerlin.filter(id => candidates.get(id).match);
      const onlyMerlin = fromMerlin.filter(id => !candidates.get(id).match);
      const onlyBirdnet = fromBirdnet.filter(id => !fromMerlin.includes(id));
      const parts = [];
      if (same.length) parts.push(`Overeenstemming: BirdNET en Merlin noemen ${names(same)}.`);
      if (!fromBirdnet.length) parts.push(`BirdNET had geen suggestie. Merlin: ${names(fromMerlin)}.`);
      else if (onlyMerlin.length || onlyBirdnet.length) {
        parts.push(`Verschil — ${[onlyMerlin.length && `alleen Merlin: ${names(onlyMerlin)}`,
          onlyBirdnet.length && `alleen BirdNET: ${names(onlyBirdnet)}`].filter(Boolean).join('; ')}. Jij kiest welke soorten je pint.`);
      }
      compare = parts.join(' ');
    }
    find('soundMerlinCompare').textContent = compare;
    const attachField = find('soundAttachField'), attachNote = find('soundAttachNote');
    const speciesField = find('soundAttachSpeciesField'), verifyField = find('soundVerifyField');
    attachField.hidden = speciesField.hidden = !clip;
    attachBox.disabled = speciesBox.disabled = chosen.length !== 1 || !wavFile;
    if (chosen.length !== 1) {
      attachBox.checked = speciesBox.checked = verifyBox.checked = false;
      attachClip = attachSpecies = false;
    }
    verifyField.hidden = !wavFile || !attachSpecies;
    if (!attachSpecies) verifyBox.checked = false;
    attachNote.hidden = !wavFile || chosen.length === 1;
    attachNote.textContent = 'Selecteer één soort om deze opname gericht op te slaan. Meerdere waarnemingen zonder geluidsbijlage blijven mogelijk.';
  }

  function prepareWav() {
    const request = ++wavRequest, source = clip;
    wavFile = null;
    wavState = source ? 'pending' : 'none';
    updateMerlin();
    if (!source) return;
    clipToWav(source).then(bytes => {
      if (closed || request !== wavRequest) return;
      if (audioBytesProblem(bytes, 'audio/wav', { totalLength: bytes.length })) throw new Error('ongeldige WAV');
      wavFile = new File([bytes], MERLIN_WAV_NAME, { type: 'audio/wav' });
      wavState = 'ready';
      try { spectrogram.review(bytes); } catch (_) { /* Audio remains available when the chart cannot render. */ }
    }).catch(() => {
      if (!closed && request === wavRequest) wavState = 'failed';
    }).finally(() => { if (!closed && request === wavRequest) updateSelection(); });
  }

  function persistDraft() {
    // Eigenaarbesluit: stoppen en terugluisteren maken NOOIT vanzelf een duurzaam concept.
    if (!draftConsent || recorder?.state === 'recording' || finishing || (!clip && !candidates.size)) return Promise.resolve(false);
    const revision = ++draftRevision;
    draftStatus.textContent = 'Sessie wordt bewaard…';
    persistWork = saveSoundDraft({
      id: sessionId, clip, seconds, levels: [...levels], candidates: [...candidates].map(([id, entry]) => [id, { ...entry }]),
      coordinates, positionOrigin, placeChoice,
      date: date.value, time: time.value, name: locationName.value, notes: find('soundNotes').value,
      merlin: { used: merlinUsed, shared: merlinShared, attach: attachClip, species: attachSpecies, confirmed: verifyBox.checked },
    }).then(() => {
      draftStored = true;
      if (revision === draftRevision) draftStatus.textContent = 'Concept bewust bewaard op dit toestel.';
      return true;
    }, () => {
      if (revision === draftRevision) {
        draftStatus.textContent = 'Sessie opslaan lukt niet. Houd dit scherm open om je bevindingen te bewaren.';
      }
      return false;
    });
    return persistWork;
  }

  function showPlace() {
    if (!coordinates) return;
    const places = loadPlaces();
    const chosen = placeChoice?.id && places.find(place => place.id === placeChoice.id);
    if (placeChoice?.id && !chosen) placeChoice = null;
    const match = chosen || placeChoice?.newPin
      ? { place: chosen, alternatives: [], needsChoice: false }
      : matchSoundPlace(places, { lat: coordinates.lat, lon: coordinates.lon,
          pinAccuracyM: coordinates.accuracyExactM ?? coordinates.pinAccuracyM }, positionOrigin === 'GPS', reuseRadiusM());
    matchedPlace = match.place;
    needsPlaceChoice = match.needsChoice;
    find('soundPlaceNameField').hidden = Boolean(matchedPlace);
    placeOptions.hidden = !needsPlaceChoice;
    placeOptions.innerHTML = needsPlaceChoice ? match.alternatives.map(({ place, distance }) =>
      `<li><button type="button" data-sound-place="${escHtml(place.id)}">${escHtml(place.name)} · ${Math.round(distance)} m</button></li>`
    ).join('') + '<li><button type="button" data-sound-new-pin>Gebruik een nieuwe pin</button></li>' : '';
    const { lat, lon, pinAccuracyM } = coordinates;
    const accuracy = positionOrigin === 'GPS' && pinAccuracyM !== null ? ` · ±${pinAccuracyM} m` : '';
    if (matchedPlace) pinStatus.textContent = `Bestaande pin · ${matchedPlace.name}`;
    else if (needsPlaceChoice) pinStatus.textContent = match.alternatives.length
      ? 'Kies een kaartpin of pas de plek aan bij Details aanpassen.'
      : 'GPS is onnauwkeurig. Controleer de plek bij Details aanpassen.';
    else pinStatus.textContent = `Nieuwe pin · ${lat.toFixed(5)}, ${lon.toFixed(5)}${accuracy}`;
    updateSelection();
  }

  function setPosition(lat, lon, accuracyM, origin, remember = true) {
    if (!validPin(lat, lon)) return false;
    // Herstel 2B (P3): afgerond voor weergave/opslag, ongerond voor de plekbeslissing.
    coordinates = { lat, lon, pinAccuracyM: Number.isFinite(accuracyM) ? Math.round(accuracyM) : null,
      accuracyExactM: Number.isFinite(accuracyM) ? accuracyM : null };
    positionOrigin = origin;
    if (remember) placeChoice = null;
    showPlace();
    if (remember) persistDraft();
    return true;
  }

  async function locate() {
    const request = ++gpsRequest;
    locationPending = true;
    pinStatus.textContent = 'GPS-locatie wordt opgehaald…';
    updateSelection();
    const { coords } = await requestPosition({ enableHighAccuracy: true, maximumAge: 0, timeout: 12000 });
    if (closed || request !== gpsRequest) return;
    locationPending = false;
    if (!coords || !setPosition(coords.latitude, coords.longitude, coords.accuracy, 'GPS')) {
      pinStatus.textContent = coordinates
        ? 'GPS bijwerken lukt niet. De eerder gevonden plek blijft staan.'
        : 'GPS is niet beschikbaar. Kies een plek via Details aanpassen.';
      updateSelection();
    }
  }

  record.addEventListener('click', async () => {
    if (recorder?.state === 'recording') { stopRecording(); return; }
    if (starting || finishing) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      captureStatus.textContent = 'Opnemen is niet beschikbaar in deze browser. Je kunt de soorten wel selecteren.';
      return;
    }
    starting = true;
    record.disabled = true;
    updateSelection();
    captureStatus.textContent = 'Wachten op de microfoon…';
    try {
      const input = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      if (closed || document.hidden) {
        input.getTracks().forEach(track => track.stop());
        if (!closed) captureStatus.textContent = 'Open dit scherm om een opname te starten.';
        return;
      }
      stream = input;
      const chunks = [];
      const active = new MediaRecorder(stream);
      recorder = active;
      completion = new Promise(resolve => { completeCapture = resolve; });
      active.addEventListener('dataavailable', event => {
        if (event.data.size) chunks.push(event.data);
      });
      // AS-01: één afrondroute voor stop-event, fout en watchdog, zodat 'finishing' nooit blijft hangen.
      // Komt het echte stop-event na de watchdog alsnog met geluid, dan wordt die opname alsnog getoond.
      let settled = false, settledEmpty = false;
      const finalize = ({ timedOut = false } = {}) => {
        const late = settled;
        if (late && !(settledEmpty && !timedOut && chunks.length && !closed && recorder === active)) return;
        settled = true;
        clearTimeout(stopWatchdog);
        clearInterval(timer);
        stopTracks();
        stopMonitoring();
        if (!late) updateElapsed();
        const audio = new Blob(chunks, { type: active.mimeType || chunks[0]?.type });
        settledEmpty = !audio.size;
        if (audio.size) {
          clip = audio;
          if (!closed) setPlayback(audio);
          captureStatus.textContent = 'Opname klaar. Luister terug en kies zelf waar je haar bewaart.';
        } else captureStatus.textContent = timedOut
          ? 'De opname kon niet worden afgerond. Probeer het opnieuw.'
          : 'Er is geen geluid opgenomen. Je kunt opnieuw proberen.';
        finishing = false;
        record.disabled = Boolean(clip);
        record.textContent = clip ? 'Opname gestopt' : 'Start opname';
        discarder.hidden = !clip && !candidates.size;
        recognitionStatus.textContent = '';
        updateSelection();
        prepareWav();
        saveDraftButton.hidden = false;
        // De uitgeschakelde opnameknop verliest focus; houd die in het menu zodat Escape/Terug blijven werken.
        if (!closed && [record, document.body].includes(document.activeElement)) focusAfterPrompt();
        persistDraft().finally(completeCapture);
        // Stopte de opname vanzelf terwijl de sluitvraag openstond, ga dan door naar de keuze.
        if (exitContinuation && !exitPrompt.hidden && exitPrompt.dataset.mode === 'recording') awaitFinishForExit();
      };
      finalizeCapture = finalize;
      active.addEventListener('error', () => {
        stopTracks();
        captureStatus.textContent = 'De opname is onderbroken.';
        if (settled || finishing) return;
        finishing = true;
        record.disabled = save.disabled = true;
        pendingFinalization = completion;
        stopMonitoring();
        armStopWatchdog();
        if (exitContinuation) awaitFinishForExit();
      });
      active.addEventListener('stop', () => finalize());
      active.start();
      clearPlayback();
      setMoment();
      levels.length = 0;
      spectrogram.reset();
      timeline.hidden = false;
      discarder.hidden = true;
      started = performance.now();
      updateElapsed();
      timer = setInterval(updateElapsed, 1000);
      captureStatus.textContent = 'Opname loopt. Houd dit scherm open.';
      record.textContent = 'Stop opname';
      if ((!coordinates || (positionOrigin === 'GPS' && !placeChoice)) && !locationPending) locate();
      try {
        stopMonitor = createSoundMonitor(input, {
          onLevel: level => { levels.push(level); paintTimeline(); },
          onSpectrum: (bins, rate) => spectrogram.live(bins, rate, (performance.now() - started) / 1000),
          onFrame: frame => recognition?.push(frame),
          onPcmReady: available => {
            if (available) recognition = startSoundRecognition(text => { recognitionStatus.textContent = text; }, receiveSuggestions);
            else recognitionStatus.textContent = 'Automatische herkenning is nu niet beschikbaar. De opname loopt door.';
          },
        });
      } catch (_) {
        recognition?.stop();
        recognitionStatus.textContent = 'De geluidsmeter of live herkenning is niet beschikbaar.';
      }
      navigator.wakeLock?.request('screen').then(lock => {
        if (closed || active.state !== 'recording') lock.release().catch(() => {});
        else wakeLock = lock;
      }).catch(() => {});
    } catch (_) {
      stopTracks();
      if (!closed) captureStatus.textContent = 'Microfoon niet beschikbaar of geen toestemming. Je kunt de soorten wel selecteren.';
    } finally {
      starting = false;
      if (!closed) {
        record.disabled = Boolean(clip);
        updateSelection();
      }
    }
  });

  function handleVisibility() {
    if (document.hidden) { stopRecording(); return; }
    if (merlinShared && !merlinUsed) {
      merlinStatus.textContent = 'Terug uit Merlin? Vink aan dat je Merlin hebt gebruikt en markeer de soort(en) die Merlin gaf.';
    }
  }
  document.addEventListener('visibilitychange', handleVisibility);
  window.addEventListener('pagehide', stopRecording);

  search.addEventListener('input', () => {
    const query = normalize(search.value.trim());
    if (!query) { matches.hidden = true; matches.replaceChildren(); return; }
    const hits = catalogue.filter(({ species, names }) =>
      !candidates.has(species.id) && names.some(name => name.includes(query))).slice(0, 8);
    matches.hidden = false;
    matches.innerHTML = hits.length ? hits.map(({ species }) =>
      `<li><button type="button" data-add-sound-species="${species.id}">${escHtml(species.nameNL)}</button></li>`).join('')
      : '<li>Geen nieuwe soorten gevonden.</li>';
  });

  matches.addEventListener('click', event => {
    const id = event.target.closest('[data-add-sound-species]')?.dataset.addSoundSpecies;
    if (!id || !addCandidate(id)) return;
    search.value = '';
    matches.hidden = true;
    matches.replaceChildren();
    search.focus();
    updateSelection();
    if (recorder?.state !== 'recording') discarder.hidden = false;
    persistDraft();
  });

  selection.addEventListener('change', event => {
    const target = event.target;
    if (target.dataset.soundSeen) candidates.get(target.dataset.soundSeen).seen = target.checked;
    else if (target.dataset.soundMerlinVerified) candidates.get(target.dataset.soundMerlinVerified).verified = target.checked;
    else if (target.dataset.soundBirdnetVerified) candidates.get(target.dataset.soundBirdnetVerified).birdnetChecked = target.checked;
    else if (target.dataset.soundMerlin) {
      const entry = candidates.get(target.dataset.soundMerlin);
      entry.merlin = target.checked;
      if (!entry.merlin) {
        entry.verified = false;
        target.closest('li').querySelector('[data-sound-merlin-verified]').checked = false;
      }
    }
    else candidates.get(target.value).checked = target.checked;
    updateSelection();
    persistDraft();
  });
  merlinUsedBox.addEventListener('change', () => {
    merlinUsed = merlinUsedBox.checked;
    if (merlinUsed) merlinStatus.textContent = '';
    updateSelection();
    persistDraft();
  });
  attachBox.addEventListener('change', () => {
    attachClip = attachBox.checked; updateSelection(); persistDraft();
  });
  speciesBox.addEventListener('change', () => {
    attachSpecies = speciesBox.checked;
    if (!attachSpecies) verifyBox.checked = false;
    updateSelection(); persistDraft();
  });
  verifyBox.addEventListener('change', () => { updateSelection(); persistDraft(); });
  saveDraftButton.addEventListener('click', async () => {
    if (!clip || recorder?.state === 'recording') return;
    draftConsent = true;
    saveDraftButton.disabled = true;
    const ok = await persistDraft();
    saveDraftButton.disabled = false;
    if (ok) saveDraftButton.hidden = true;
  });
  merlinShare.addEventListener('click', async () => {
    if (!wavFile || merlinShare.disabled) return;
    const file = wavFile;
    merlinShare.disabled = true;
    try {
      // Eerst het concept (opname, datum, tijd, plek) lokaal vastleggen; pas daarna de appwisseling.
      merlinStatus.textContent = 'Sessie wordt bewaard…';
      draftConsent = true; // expliciete actie: delen via Merlin vereist terugvindbaar concept
      const saving = persistDraft(), revision = draftRevision;
      const saved = await saving;
      if (closed || root.inert || wavFile !== file) return;
      if (!saved || revision !== draftRevision) {
        merlinStatus.textContent = 'De sessie kon niet worden bewaard. Delen is gestopt; houd dit scherm open of open Merlin zelf.';
        return;
      }
      merlinStatus.textContent = 'Kies Merlin in het deelmenu.';
      await navigator.share({ files: [file] });
      if (closed || root.inert || wavFile !== file) return;
      merlinShared = true;
      merlinStatus.textContent = 'Opname gedeeld. Kom na Merlin terug naar Aviandra en vink hieronder aan wat Merlin gaf.';
      persistDraft();
    } catch (error) {
      merlinStatus.textContent = error?.name === 'AbortError'
        ? 'Delen geannuleerd. Je sessie staat nog klaar.'
        : 'Delen lukte niet. Open Merlin zelf of ga verder in Aviandra; je sessie staat nog klaar.';
    } finally {
      merlinShare.disabled = false;
    }
  });
  search.addEventListener('keydown', event => {
    const first = matches.querySelector('button');
    if (event.key === 'Enter' && !matches.hidden && first) { event.preventDefault(); first.click(); }
  });

  placeOptions.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    placeChoice = button.dataset.soundPlace ? { id: button.dataset.soundPlace } : { newPin: true };
    showPlace();
    pinStatus.focus();
    persistDraft();
  });
  placeFix.addEventListener('click', () => {
    if (needsPlaceChoice) {
      placeOptions.hidden = false;
      placeOptions.scrollIntoView?.({ block: 'nearest' });
      const first = placeOptions.querySelector('button');
      if (first) { first.focus(); return; }
    }
    pin.click();
  });
  pin.addEventListener('click', () => {
    gpsRequest++;
    locationPending = false;
    updateSelection();
    if (!coordinates) pinStatus.textContent = 'Kies de plek voor deze waarnemingen.';
    closePicker = openPinPicker({
      lat: coordinates?.lat ?? null,
      lon: coordinates?.lon ?? null,
      onConfirm: ({ lat, lon, accuracyM }) => setPosition(lat, lon, accuracyM, 'Kaartpin'),
    });
  });

  find('soundReview').addEventListener('submit', async event => {
    event.preventDefault();
    if (save.disabled || sessionCommitted) return;
    showPlace();
    if (save.disabled) return;
    save.disabled = true;
    root.inert = true;
    const ids = [...candidates].filter(([, entry]) => entry.checked).map(([id]) => id);
    const now = new Date().toISOString();
    const shared = {
      lat: coordinates?.lat ?? null, lon: coordinates?.lon ?? null, pinAccuracyM: coordinates?.pinAccuracyM ?? null,
      placeId: matchedPlace?.id ?? null,
      date: date.value, time: time.value,
      locationName: matchedPlace?.name || locationName.value.trim() || null,
      notes: find('soundNotes').value.trim() || null,
      observationMethod: 'heard', identificationSource: 'self', merlinVerification: null,
      certainty: 'certain', count: 1, photoIds: [], soundSessionId: sessionId,
      createdAt: now, updatedAt: now,
    };
    const personalSpecies = attachSpecies && ids.length === 1;
    const speciesOnly = personalSpecies && !attachClip;
    let sightings, newPlace;
    try {
      if (!speciesOnly && (matchedPlace || placeChoice?.newPin)) {
        // IndexedDB leidend: gekozen plek alleen als die nog bestaat, anders een nieuwe (één transactie).
        const resolved = await resolvePlaceForSave({ placeId: matchedPlace?.id ?? null, name: shared.locationName, lat: shared.lat, lon: shared.lon });
        shared.placeId = resolved.place.id;
        if (resolved.created) { newPlace = resolved.place; shared.locationName = newPlace.name; }
      }
      sightings = ids.map(id => {
        const entry = candidates.get(id);
        // Ronde 4: Merlin alleen als bron wanneer de gebruiker Merlin gebruikte én deze soort aanvinkte.
        const viaMerlin = merlinUsed && entry.merlin;
        // UX-01B: een gekozen BirdNET-suggestie (zonder Merlin) is bron 'birdnet', standaard 'mogelijk';
        // alleen een expliciete eigen controle maakt haar 'zeker'. Zelf toegevoegde soorten blijven eigen herkenning.
        const viaBirdnet = !viaMerlin && Boolean(entry.match);
        const evidence = normalizeEvidence({
          observationMethod: entry.seen ? 'both' : 'heard',
          identificationSource: viaMerlin ? 'merlin' : viaBirdnet ? 'birdnet' : 'self',
          merlinVerification: viaMerlin && entry.verified ? 'checked' : 'suggested',
          birdnetVerification: viaBirdnet && entry.birdnetChecked ? 'checked' : 'suggested',
        });
        const unchecked = (viaMerlin && !entry.verified) || (viaBirdnet && !entry.birdnetChecked);
        return {
          ...shared, ...evidence, certainty: unchecked ? 'possible' : 'certain',
          id: `${sessionId}-${id}`, speciesId: id, speciesName: speciesById.get(id).nameNL,
          ...(entry.match ? { soundSuggestion: { model: 'BirdNET+ V3.0', ...entry.match } } : {}),
        };
      });
      const attachment = (attachClip || personalSpecies) && sightings.length === 1 ? wavFile : null;
      const mediaRecord = attachment && {
        id: `au_${crypto.randomUUID()}`, kind: SIGHTING_AUDIO_KIND, blob: attachment, type: 'audio/wav',
        filename: MERLIN_WAV_NAME, size: attachment.size,
        sightingId: speciesOnly ? null : sightings[0].id,
        speciesId: personalSpecies ? ids[0] : null,
        personalSpecies, addedAt: now,
      };
      if (speciesOnly) {
        // Soort-only is een bewust bewaard privébestand, geen fictieve waarneming.
        if (!mediaRecord) throw new Error('Er is geen opname gekozen');
        await withDataLock(() => changePhotos({ put: [mediaRecord] }));
      } else {
        await addSightings(sightings, {
          prepareMedia: mediaRecord && (async ([sighting]) => {
            await changePhotos({ put: [mediaRecord] });
            sighting.audioIds = [mediaRecord.id];  // één blob; tweede relatie via speciesId
            return () => changePhotos({ remove: [mediaRecord.id] });
          }),
        });
      }
      // Een geldige datawrite is afgerond: een fout bij conceptopruiming mag
      // de gebruiker NOOIT nogmaals dezelfde opname laten vastleggen.
      sessionCommitted = true;
    } catch (_) {
      if (newPlace) {
        try { await removeCreatedPlace(newPlace.id); }
        catch (_) { /* Waarnemingen zijn nog niet gepind. */ }
      }
      find('soundSaveState').textContent = 'Opslaan mislukt. Je selectie staat nog klaar.';
      root.inert = false;
      updateSelection();
      return;
    }
    if (newPlace) { placeChoice = { id: newPlace.id }; persistDraft(); }
    await persistWork;
    if (draftStored) {
      try { await deleteSoundDraft(sessionId); }
      catch (_) {
        find('soundSaveState').textContent = 'Opgeslagen. Het oude concept kon niet worden verwijderd. Sluit dit scherm; dubbel opslaan is geblokkeerd.';
        root.inert = false;
        updateSelection();
        return;
      }
    }
    sessionCommitted = true;
    onSaved(speciesOnly ? [] : sightings);
  });

  discarder.addEventListener('click', async () => {
    root.inert = true;
    try {
      await persistWork;
      if (draftStored) await deleteSoundDraft(sessionId);
      gpsRequest++;
      locationPending = needsPlaceChoice = false;
      matchedPlace = placeChoice = positionOrigin = null;
      placeOptions.replaceChildren();
      placeOptions.hidden = true;
      find('soundPlaceNameField').hidden = false;
      root.querySelector('#soundReview').reset();
      sessionId = crypto.randomUUID();
      draftStored = draftConsent = sessionCommitted = false;
      clip = coordinates = null;
      seconds = levels.length = 0;
      candidates.clear();
      merlinUsed = merlinShared = attachClip = attachSpecies = false;
      merlinUsedBox.checked = attachBox.checked = speciesBox.checked = verifyBox.checked = false;
      saveDraftButton.hidden = true;
      merlinStatus.textContent = '';
      prepareWav();
      dateEdited = timeEdited = false;
      setMoment();
      clearPlayback();
      spectrogram.reset();
      selection.replaceChildren();
      matches.replaceChildren();
      search.value = '';
      selection.hidden = matches.hidden = timeline.hidden = discarder.hidden = true;
      record.disabled = false;
      record.textContent = 'Start opname';
      captureStatus.textContent = 'Je kiest zelf of je de opname bewaart.';
      pinStatus.textContent = 'Plek bepalen…';
      find('soundSaveState').textContent = latestMatch.textContent = '';
      draftStatus.textContent = 'Sessie verwijderd.';
      paintTimeline();
      updateSelection();
      locate();
    } catch (_) {
      draftStatus.textContent = 'Sessie verwijderen lukt niet. Probeer het opnieuw.';
    } finally {
      root.inert = false;
      if (discarder.hidden) record.focus();
    }
  });

  root.inert = true;
  pendingFinalization.then(async () => {
    await ensurePlaces().catch(() => {});
    return loadSoundDraft();
  }).then(draft => {
    if (closed) return;
    if (!draft) { locate(); return; }
    sessionId = draft.id;
    draftStored = draftConsent = true; // oude automatisch bewaarde concepten blijven veilig terugvindbaar
    saveDraftButton.hidden = true;
    [date.value, time.value, locationName.value, find('soundNotes').value] = [draft.date, draft.time, draft.name, draft.notes];
    dateEdited = timeEdited = true;
    showMoment();
    clip = draft.clip;
    seconds = draft.seconds;
    levels.push(...draft.levels);
    for (const [id, entry] of draft.candidates) addCandidate(id, entry.match, entry.checked, entry);
    ({ used: merlinUsed = false, shared: merlinShared = false, attach: attachClip = false,
      species: attachSpecies = false } = draft.merlin || {});
    merlinUsedBox.checked = merlinUsed;
    attachBox.checked = attachClip;
    speciesBox.checked = attachSpecies;
    verifyBox.checked = Boolean(draft.merlin?.confirmed);
    if (merlinUsed || merlinShared) find('soundMerlin').open = true;
    placeChoice = draft.placeChoice;
    if (draft.coordinates) setPosition(draft.coordinates.lat, draft.coordinates.lon, draft.coordinates.accuracyExactM ?? draft.coordinates.pinAccuracyM, draft.positionOrigin ?? 'Bewaarde plek', false);
    else pinStatus.textContent = 'Deze sessie heeft nog geen plek. Kies er een via Details aanpassen.';
    if (clip) {
      prepareWav();
      setPlayback(clip);
      timeline.hidden = false;
      paintTimeline();
      record.disabled = true;
      record.textContent = 'Opname gestopt';
      captureStatus.textContent = 'Opname klaar om terug te luisteren. Kies zelf waar je haar bewaart.';
    }
    discarder.hidden = false;
    draftStatus.textContent = 'Bewaarde sessie geopend.';
  }).catch(() => {
    draftStatus.textContent = 'Bewaarde sessie is nu niet beschikbaar.';
    if (!closed) locate();
  }).finally(() => { if (!closed) { root.inert = false; updateSelection(); } });

  updateSelection();
  const exitPrompt = find('soundExitPrompt');
  // AS-01: sluiten tijdens opnemen/afronden toont altijd een zichtbare keuze binnen het menu, nooit alleen een statusregel.
  const EXIT_COPY = {
    recording: ['De opname loopt nog', 'Stop de opname; daarna kies je of je haar bewaart of verwijdert.'],
    finishing: ['Opname wordt afgerond…', 'Even geduld; daarna kies je wat je met de opname doet.'],
    choice: ['Wat wil je met deze opname doen?', 'De opname is nog niet definitief opgeslagen.'],
  };
  function showExitPrompt(mode) {
    exitPrompt.dataset.mode = mode;
    [find('soundExitTitle').textContent, find('soundExitText').textContent] = EXIT_COPY[mode];
    exitPrompt.querySelectorAll('[data-sound-exit-mode]').forEach(group => {
      group.hidden = group.dataset.soundExitMode !== mode;
    });
    find('soundExitState').textContent = '';
    exitPrompt.hidden = false;
    const target = mode === 'recording' ? '[data-sound-exit="stop"]' : mode === 'choice' ? '[data-sound-exit="continue"]' : null;
    (target ? exitPrompt.querySelector(target) : exitPrompt).focus();
    exitPrompt.scrollIntoView?.({ block: 'nearest' });
  }
  function hideExitPrompt() {
    exitContinuation = null;
    exitPrompt.hidden = true;
  }
  function focusAfterPrompt() {
    // De opnameknop is na een gestopte opname uitgeschakeld; focus blijft dan in het menu (Escape blijft werken).
    const target = !record.disabled ? record : !playback.hidden ? playback
      : root.closest('[role="dialog"]')?.querySelector('h2[tabindex]');
    target?.focus({ preventScroll: true });
  }
  function awaitFinishForExit() {
    showExitPrompt('finishing');
    const waiting = completion;
    waiting.then(() => {
      if (closed || !exitContinuation || waiting !== completion) return;
      if (clip) { showExitPrompt('choice'); return; }
      const done = exitContinuation;
      hideExitPrompt();
      done();
    });
  }
  function requestExit(next) {
    if (sessionCommitted) return false;
    // Microfoon nog niet gestart: niets opgenomen, dus sluiten is veilig; een late microfoon wordt direct vrijgegeven.
    if (starting && recorder?.state !== 'recording') return false;
    if (recorder?.state === 'recording') {
      exitContinuation = next;
      showExitPrompt('recording');
      return true;
    }
    if (finishing) {
      exitContinuation = next;
      if (exitPrompt.hidden || exitPrompt.dataset.mode !== 'finishing') awaitFinishForExit();
      else exitPrompt.focus();
      return true;
    }
    if (!clip) return false;
    exitContinuation = next;
    showExitPrompt('choice');
    return true;
  }
  exitPrompt.addEventListener('click', async event => {
    const action = event.target.closest('[data-sound-exit]')?.dataset.soundExit;
    if (!action) return;
    if (action === 'stop') {
      stopRecording();
      return;
    }
    if (action === 'continue' || action === 'resume') {
      hideExitPrompt();
      focusAfterPrompt();
      return;
    }
    exitPrompt.querySelectorAll('button').forEach(button => { button.disabled = true; });
    try {
      if (action === 'keep') {
        draftConsent = true;
        const ok = await persistDraft();
        if (!ok) throw new Error('conceptopslag mislukt');
      } else if (draftStored) {
        await persistWork;
        await deleteSoundDraft(sessionId);
        draftStored = false;
      }
      exitPrompt.hidden = true;
      const done = exitContinuation;
      exitContinuation = null;
      done?.();
    } catch (_) {
      find('soundExitState').textContent = 'Je opname is behouden. Kies Bewaar concept opnieuw of ga verder met bewerken.';
    } finally {
      exitPrompt.querySelectorAll('button').forEach(button => { button.disabled = false; });
    }
  });

  const dispose = () => {
    closed = true;
    document.removeEventListener('visibilitychange', handleVisibility);
    window.removeEventListener('pagehide', stopRecording);
    closePicker?.();
    stopRecording();
    stopMonitoring();
    clearInterval(timer);
    stopTracks();
    clearPlayback();
    spectrogram.reset();
  };
  dispose.requestExit = requestExit;
  return dispose;
}
