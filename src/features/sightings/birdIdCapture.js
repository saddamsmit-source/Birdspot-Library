import { mergeBirdIdMoment, recordingLocation, saveBirdIdRecording } from '../../data/birdId.js';
import { requestPosition } from '../../services/location.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { guideDisplaySource, guideImageSource, speciesById } from '../species/guideViews.js';
import { GUIDE_PHOTOS } from '../species/guidePhotos.js';
import { guideHeroPhoto } from '../species/detailSections.js';
import { createSoundResampler, SOUND_WINDOW_SECONDS, startSoundRecognition } from './soundRecognition.js';
import { clipToWav, SOUND_WAV_RATE } from './soundShare.js';
import { createBirdIdSpectrogram } from './soundSpectrogram.js';
import { createSoundMonitor, elapsedLabel } from './soundTimeline.js';

const LIVE_MS = 3600;
const STOP_TIMEOUT_MS = 5000;
const REVIEW_TIMEOUT_MS = 45000;
const plural = (number, singular, multiple) => `${number} ${number === 1 ? singular : multiple}`;

export function birdIdPicture(id, large = false) {
  const photo = GUIDE_PHOTOS[id] || guideHeroPhoto(id);
  const source = photo && (large ? guideDisplaySource(photo) : guideImageSource(photo));
  return `<span class="bird-id-picture${large ? ' bird-id-picture--cover' : ''}">${appIcon('bird')}
    ${source ? `<img alt="" src="${escHtml(source)}" decoding="async">` : ''}</span>`;
}

export function mountBirdIdCapture(root, { onSaved, onLegacy }) {
  root.innerHTML = `
    <div class="bird-id-capture">
      <div class="bird-id-meter">
        <div class="bird-id-meter-header">
          <p class="bird-id-meter-label"><span class="bird-id-dot" aria-hidden="true"></span><span id="birdIdMeterState">Klaar om op te nemen</span></p>
          <time class="bird-id-timer" id="birdIdElapsed" aria-label="Opnameduur">00:00</time>
        </div>
        <div class="bird-id-spectrum">
          <div class="bird-id-frequencies" aria-hidden="true"><span>8 kHz</span><span>4</span><span>0</span></div>
          <div class="bird-id-markers" id="birdIdMarkers" aria-hidden="true"></div>
          <canvas id="birdIdSpectrogram" width="200" height="160" role="img"
            aria-label="Live spectrogram. Tijd van links naar rechts, frequentie van 0 tot 8 kilohertz. Oranje streepjes markeren herkende geluidsfragmenten."></canvas>
          <div class="bird-id-times" aria-hidden="true"><span></span><span></span><span></span></div>
        </div>
      </div>
      <p class="bird-id-privacy" id="birdIdPrivacy">Je opname blijft privé op dit toestel.</p>
      <p class="bird-id-signal" id="birdIdSignal" role="status" hidden>
        <span class="bird-id-signal-icon" aria-hidden="true">${appIcon('bird')}${appIcon('audioBars')}</span>
        <span id="birdIdSignalLabel"></span>
      </p>
      <p class="bird-id-status" id="birdIdStatus" role="status"></p>
      <p class="bird-id-model" id="birdIdModel" role="status"></p>
      <section id="birdIdResults" aria-labelledby="birdIdSpeciesHeading" hidden>
        <h3 id="birdIdSpeciesHeading">Herkende soorten</h3>
        <p id="birdIdCount" class="sr-only" role="status"></p>
        <ul class="bird-id-detections"></ul>
      </section>
      <button class="bird-id-secondary" id="birdIdLegacy" type="button">${appIcon('soundwave')} Handmatige geluidsinvoer en eerdere concepten ${appIcon('chevronRight')}</button>
      <div class="bird-id-exit" role="alertdialog" aria-label="Opname stoppen" hidden>
        <p data-exit-text>Stop de opname om haar op te slaan. Je kunt ook doorgaan met opnemen.</p>
        <button type="button" class="bird-id-secondary" data-exit-stop>Stop opname</button>
        <button type="button" class="bird-id-secondary" data-exit-drop hidden>Opname verwijderen</button>
        <button type="button" class="bird-id-secondary" data-exit-stay>Doorgaan</button>
      </div>
    </div>
    <div class="bird-id-dock">
      <button class="btn-primary bird-id-primary" id="birdIdRecord" type="button">${appIcon('mic')} Start opname</button>
      <button class="btn-primary bird-id-primary" id="birdIdView" type="button" hidden>${appIcon('book')} Bekijk mijn waarnemingen</button>
    </div>`;
  const find = id => root.querySelector('#' + id);
  const recordButton = find('birdIdRecord');
  const results = find('birdIdResults');
  const list = results.querySelector('ul');
  const status = find('birdIdStatus');
  const modelStatus = find('birdIdModel');
  const meter = root.querySelector('.bird-id-meter');
  const timer = find('birdIdElapsed');
  const meterState = find('birdIdMeterState');
  const spectrogram = createBirdIdSpectrogram(find('birdIdSpectrogram'), find('birdIdMarkers'),
    root.querySelectorAll('.bird-id-times span'), second => elapsedLabel(Math.floor(second)));
  const signal = find('birdIdSignal');
  const signalLabel = find('birdIdSignalLabel');
  const privacy = find('birdIdPrivacy');
  const prompt = root.querySelector('.bird-id-exit');
  const legacy = find('birdIdLegacy');
  const view = find('birdIdView');
  const stopHere = prompt.querySelector('[data-exit-stop]');
  const drop = prompt.querySelector('[data-exit-drop]');
  let exit;
  const hits = new Map();
  let modelCondition = 'loading';
  let audioEvidence;
  let state = 'ready';
  let closed = false;
  let active;
  let recognition;
  let readyAudio;
  let recordingId;
  let interrupted = false;

  function showModel(message, condition) {
    modelCondition = condition;
    modelStatus.textContent = {
      complete: '',
      ready: '',
      unavailable: navigator.onLine ?
        'Herkenningsmodel niet beschikbaar. Je kunt de opname wel bewaren.' :
        'Herkenningsmodel is offline niet beschikbaar. Je kunt de opname wel bewaren.',
    }[condition] ?? message;
    paintRows();
  }

  function prepareModel() {
    if (recognition && !recognition.closed) return;
    try { recognition = startSoundRecognition(showModel, receive); }
    catch (_) { showModel('', 'unavailable'); }
  }

  function setCount() {
    find('birdIdCount').textContent = plural(hits.size, 'soort gedetecteerd', 'soorten gedetecteerd');
    root.dataset.birdIdSpecies = String(hits.size);
    results.hidden = hits.size === 0;
  }

  function paintRows() {
    let recognized = false;
    const now = performance.now();
    for (const { row, current, previous, heardUntil } of hits.values()) {
      const audible = state === 'recording' && heardUntil > now;
      row.classList.toggle('is-heard', audible);
      current.hidden = !audible;
      previous.hidden = audible || state !== 'recording';
      recognized ||= audible;
    }
    signal.hidden = state !== 'recording';
    const mode = recognized ? 'recognized' : audioEvidence?.until > now ? audioEvidence.kind : modelCondition;
    if (signal.dataset.mode === mode) return;
    signal.dataset.mode = mode;
    signalLabel.textContent = {
      recognized: 'Soort herkend',
      unknown: 'Vogelgeluid · soort onbekend',
      possible: 'Mogelijk vogelgeluid',
      loading: 'Herkenning laden…',
      unavailable: 'Opname loopt',
    }[mode] ?? 'Luistert naar vogels…';
  }

  function receive(suggestions, second, evidence) {
    if (closed || !['recording', 'finishing'].includes(state)) return;
    let recognized = false;
    for (const { id, score } of suggestions) {
      const species = speciesById.get(id);
      if (!species) continue;
      recognized = true;
      let hit = hits.get(id);
      if (!hit) {
        const row = document.createElement('li');
        row.dataset.species = id;
        row.innerHTML = `${birdIdPicture(id)}<div class="bird-id-species"><strong>${escHtml(species.nameNL)}</strong>
          <time class="bird-id-last-heard" aria-label="Laatst gedetecteerd"></time></div>
          <div class="bird-id-row-status">
            <span class="bird-id-heard" hidden>Nu hoorbaar ${appIcon('audioBars')}</span>
            <span class="bird-id-previous" hidden>Eerder gehoord ${appIcon('audioBars')}</span>
          </div>`;
        hit = { speciesId: id, speciesName: species.nameNL, row, current: row.querySelector('.bird-id-heard'),
          previous: row.querySelector('.bird-id-previous'), time: row.querySelector('.bird-id-last-heard'), lastAt: 0, moments: [] };
        hits.set(id, hit);
        list.append(row);
        setCount();
      } else if (state === 'recording' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        hit.row.animate?.([{ opacity: .76 }, { opacity: 1 }], 230);
      }
      hit.moments = mergeBirdIdMoment(hit.moments, { start: second, end: second + SOUND_WINDOW_SECONDS, score });
      hit.lastAt = Math.max(hit.lastAt, Math.min(second + SOUND_WINDOW_SECONDS, (performance.now() - active.clock) / 1000));
      hit.time.textContent = elapsedLabel(Math.floor(hit.lastAt));
      hit.heardUntil = performance.now() + LIVE_MS;
    }
    if (state === 'recording') {
      if (evidence === 'unknown' || evidence === 'possible') {
        audioEvidence = { kind: evidence, until: performance.now() + LIVE_MS };
      }
      if (recognized || evidence === 'unknown') spectrogram.mark(second + SOUND_WINDOW_SECONDS / 2);
    }
    paintRows();
  }

  function paintMeter() {
    if (!active) return;
    const seconds = Math.floor((performance.now() - active.clock) / 1000);
    timer.textContent = elapsedLabel(seconds);
    paintRows();
  }

  function release(session) {
    if (session.released) return;
    session.released = true;
    clearInterval(session.timer);
    session.monitor?.();
    session.stream.getTracks().forEach(track => track.stop());
    session.wakeLock?.release().catch(() => {});
  }

  function fail(message) {
    state = 'ready';
    meter.hidden = false;
    meter.classList.remove('is-recording');
    meterState.textContent = 'Klaar om op te nemen';
    timer.textContent = '00:00';
    spectrogram.reset();
    signal.hidden = true;
    privacy.hidden = false;
    results.hidden = true;
    status.textContent = message;
    recordButton.disabled = false;
    recordButton.innerHTML = `${appIcon('mic')} Start opname`;
    legacy.hidden = false;
  }

  async function persist() {
    state = 'saving';
    recordButton.disabled = true;
    status.textContent = 'Opname wordt opgeslagen…';
    try {
      const location = readyAudio.location;
      recordingId = await saveBirdIdRecording(readyAudio);
      readyAudio = null;
      if (closed) return;
      state = 'saved';
      status.innerHTML = `<strong>Opname afgerond</strong><span>${appIcon('shield')}
        ${hits.size ? 'Detecties opgeslagen' : 'Opname opgeslagen · Geen soorten gedetecteerd'}</span>`;
      const position = {
        gps: `Opnamepositie van je toestel · ±${Math.round(location.accuracyM)} m`,
        imprecise: 'GPS te onnauwkeurig voor gebiedsgroepering',
        denied: 'Geen locatietoestemming',
        unknown: 'Locatie onbekend',
      }[location.status];
      status.insertAdjacentHTML('beforeend', `<small>${position}${interrupted ? ' · Onderbroken opname bewaard' : ''}</small>`);
      recordButton.hidden = true;
      view.hidden = false;
      view.focus();
    } catch (error) {
      if (closed) return;
      state = 'retry';
      status.textContent = error?.name === 'QuotaExceededError' ?
        'Onvoldoende opslagruimte. Maak ruimte en kies Opnieuw opslaan. Je opname staat nog klaar.' :
        'Opslaan lukt niet. Je opname staat nog klaar. Kies Opnieuw opslaan.';
      recordButton.textContent = 'Opnieuw opslaan';
      recordButton.disabled = false;
      recordButton.focus();
    }
  }

  async function finalize(session) {
    if (session.done) return;
    session.done = true;
    clearTimeout(session.watchdog);
    release(session);
    state = 'finishing';
    if (!closed) {
      meter.hidden = true;
      prompt.hidden = true;
      recordButton.disabled = true;
      status.textContent = interrupted ? 'Opname onderbroken. Het opgenomen deel wordt verwerkt…' : 'Opname wordt afgerond…';
      paintRows();
    }
    try {
      const clip = new Blob(session.chunks, { type: session.recorder.mimeType || session.chunks[0]?.type });
      if (!clip.size) throw new Error('Geen opgenomen geluid');
      const bytes = await clipToWav(clip);
      const duration = (bytes.byteLength - 44) / (2 * SOUND_WAV_RATE);
      let analysis = 'unavailable';
      if (recognition && !recognition.closed && (navigator.onLine || recognition.ready)) {
        let timeout;
        try {
          analysis = await Promise.race([
            recognition.finish(() => {
              const pcm = new Int16Array(bytes.buffer, bytes.byteOffset + 44, (bytes.byteLength - 44) / 2);
              return createSoundResampler(SOUND_WAV_RATE)(Float32Array.from(pcm, sample => sample / 32768));
            }),
            new Promise(resolve => { timeout = setTimeout(() => resolve('partial'), REVIEW_TIMEOUT_MS); }),
          ]);
        } finally { clearTimeout(timeout); }
      }
      recognition?.stop();
      if (analysis !== 'complete') showModel(analysis === 'partial' ?
        'Niet alle fragmenten zijn geanalyseerd. De beschikbare resultaten worden bewaard.' : '', analysis);
      const detections = [...hits.values()].flatMap(({ speciesId, speciesName, moments }) => {
        const available = moments.filter(hit => hit.start < duration).map(hit => ({ ...hit, end: Math.min(duration, hit.end) }));
        return available.length ? [{ speciesId, speciesName, moments: available }] : [];
      });
      for (const [id, hit] of hits) if (!detections.some(row => row.speciesId === id)) { hit.row.remove(); hits.delete(id); }
      setCount();
      readyAudio = {
        sessionId: session.id, blob: new Blob([bytes], { type: 'audio/wav' }),
        startedAt: session.startedAt, duration, location: session.location, analysis, detections,
      };
      await persist();
    } catch (_) {
      recognition?.stop();
      if (!closed) fail('De opname kon niet worden afgerond. Probeer opnieuw op te nemen.');
    } finally { if (active === session) active = undefined; }
  }

  function stop(wasInterrupted = false) {
    if (state !== 'recording' || !active) return;
    state = 'finishing';
    interrupted ||= wasInterrupted;
    recordButton.disabled = true;
    prompt.hidden = true;
    status.textContent = 'Opname wordt afgerond…';
    const session = active;
    session.watchdog = setTimeout(() => finalize(session), STOP_TIMEOUT_MS);
    try {
      if (session.recorder.state !== 'inactive') session.recorder.stop();
    } catch (_) { /* The same watchdog finalizes any audio already delivered. */ }
    release(session);
  }

  async function start() {
    state = 'starting';
    recordButton.disabled = true;
    legacy.hidden = true;
    status.textContent = 'Wachten op de microfoon…';
    let stream;
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw new Error('unsupported');
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      if (closed || document.hidden) {
        stream.getTracks().forEach(track => track.stop());
        if (!closed) fail('Open dit scherm om een opname te starten.');
        return;
      }
      hits.clear();
      list.replaceChildren();
      spectrogram.reset();
      audioEvidence = undefined;
      interrupted = false;
      const recorder = new MediaRecorder(stream);
      const session = { recorder, stream, chunks: [], id: crypto.randomUUID(), clock: performance.now(),
        startedAt: new Date().toISOString(), location: recordingLocation() };
      active = session;
      recorder.addEventListener('dataavailable', event => { if (!session.done && event.data.size) session.chunks.push(event.data); });
      recorder.addEventListener('stop', () => finalize(session), { once: true });
      recorder.addEventListener('error', () => stop(true), { once: true });
      for (const track of stream.getTracks()) track.addEventListener('ended', () => stop(true), { once: true });
      prepareModel();
      recognition?.begin();
      recorder.start(1000);
      state = 'recording';
      status.textContent = '';
      meter.hidden = false;
      meter.classList.add('is-recording');
      meterState.textContent = 'Opname loopt';
      privacy.hidden = true;
      paintMeter();
      setCount();
      recordButton.innerHTML = '<span class="bird-id-stop" aria-hidden="true"></span> Stop opname';
      recordButton.disabled = false;
      recordButton.focus();
      session.timer = setInterval(paintMeter, 250);
      requestPosition({ enableHighAccuracy: true, maximumAge: 0, timeout: 12000 })
        .then(position => { if (active === session) session.location = recordingLocation(position); }).catch(() => {});
      try {
        session.monitor = createSoundMonitor(stream, {
          onSpectrum: (bins, rate) => spectrogram.live(bins, rate, (performance.now() - session.clock) / 1000),
          onFrame: frame => recognition?.push(frame),
          onPcmReady: available => { if (!available) modelStatus.textContent = 'Live-analyse is beperkt. Bird ID analyseert het geluid na stoppen.'; },
        });
      } catch (_) { modelStatus.textContent = 'Live-analyse is beperkt. Bird ID analyseert het geluid na stoppen.'; }
      navigator.wakeLock?.request('screen').then(lock => {
        if (state === 'recording' && active === session) session.wakeLock = lock;
        else lock.release().catch(() => {});
      }).catch(() => {});
    } catch (error) {
      stream?.getTracks().forEach(track => track.stop());
      if (!closed) fail(error?.name === 'NotAllowedError' || error?.name === 'SecurityError' ?
        'Microfoontoegang geweigerd. Geef Aviandra toestemming en probeer opnieuw.' : 'Microfoon niet beschikbaar. Probeer opnieuw.');
    }
  }

  recordButton.addEventListener('click', () => {
    if (state === 'recording') stop();
    else if (state === 'retry') persist();
    else if (state === 'ready') start();
  });
  view.addEventListener('click', () => { if (recordingId) onSaved(recordingId); });
  legacy.addEventListener('click', onLegacy);
  const visibility = () => { if (document.hidden) stop(true); };
  const pageHide = () => stop(true);
  document.addEventListener('visibilitychange', visibility);
  addEventListener('pagehide', pageHide);
  stopHere.addEventListener('click', () => stop());
  drop.addEventListener('click', () => {
    readyAudio = null;
    state = 'ready';
    exit?.();
  });
  prompt.querySelector('[data-exit-stay]').addEventListener('click', () => { prompt.hidden = true; recordButton.focus(); });
  prepareModel();

  const dispose = () => {
    closed = true;
    document.removeEventListener('visibilitychange', visibility);
    removeEventListener('pagehide', pageHide);
    recognition?.stop();
  };
  dispose.requestExit = onExit => {
    if (state === 'recording' || state === 'retry') {
      exit = onExit;
      const retry = state === 'retry';
      prompt.querySelector('[data-exit-text]').textContent = retry
        ? 'De opname is nog niet opgeslagen. Wil je haar verwijderen of verdergaan?'
        : 'Stop de opname om haar op te slaan. Je kunt ook doorgaan met opnemen.';
      stopHere.hidden = retry;
      drop.hidden = !retry;
      prompt.hidden = false;
      (retry ? drop : stopHere).focus();
      prompt.scrollIntoView({ block: 'nearest' });
      return true;
    }
    return ['finishing', 'saving'].includes(state);
  };
  return dispose;
}
