import { t } from '../../services/locale.js';
export const SOUND_RATE = 32000;
export const SOUND_WINDOW_SECONDS = 3;
const WINDOW = SOUND_RATE * SOUND_WINDOW_SECONDS;
const MAX_WAITING_WINDOWS = 20;

export function createSoundResampler(sourceRate) {
  if (sourceRate === SOUND_RATE) return samples => samples;
  const ratio = sourceRate / SOUND_RATE;
  let remaining = ratio, sum = 0;
  return samples => {
    const output = new Float32Array(Math.ceil(samples.length / ratio) + 1);
    let written = 0;
    for (const sample of samples) {
      let available = 1;
      while (available > 1e-9) {
        const weight = Math.min(remaining, available);
        sum += sample * weight;
        available -= weight;
        remaining -= weight;
        if (remaining > 1e-9) continue;
        output[written++] = sum / ratio;
        remaining = ratio;
        sum = 0;
      }
    }
    return output.subarray(0, written);
  };
}

export function startSoundRecognition(onStatus, onResults) {
  const worker = new Worker(new URL('./soundRecognitionWorker.js', import.meta.url), { type: 'module' });
  let buffer = new Float32Array(WINDOW);
  let offset = 0;
  let sampled = 0;
  let inFlight;
  let ready = false;
  let closed = false;
  let generation = 0;
  let review;
  let reviewDone;
  const analyzed = new Set();
  const waiting = [];

  function send(samples, second) {
    inFlight = { second, generation };
    worker.postMessage({ samples, second }, [samples.buffer]);
  }

  function sendNext() {
    if (!ready || inFlight || closed) return;
    if (!review) {
      const next = waiting.shift();
      if (next) send(next.samples, next.second);
      return;
    }
    while (review.offset < review.samples.length) {
      const offset = review.offset;
      review.offset += WINDOW;
      const second = offset / SOUND_RATE;
      if (analyzed.has(second)) continue;
      const samples = new Float32Array(WINDOW);
      samples.set(review.samples.subarray(offset, offset + WINDOW));
      send(samples, second);
      return;
    }
    finishReview('complete');
    onStatus(t('Analyse afgerond. Kies de soorten die je wilt bewaren.'), 'complete');
  }

  function finishReview(outcome) {
    review = undefined;
    reviewDone?.(outcome);
    reviewDone = undefined;
  }

  function stop(outcome = 'partial') {
    closed = true;
    waiting.length = 0;
    finishReview(outcome);
    worker.terminate();
  }

  function unavailable() {
    if (closed) return;
    onStatus(t('Automatische herkenning is nu niet beschikbaar. De opname loopt door.'), 'unavailable');
    stop('unavailable');
  }

  worker.addEventListener('error', unavailable);
  worker.addEventListener('message', ({ data }) => {
    if (closed) return;
    if (data.type === 'unavailable') { unavailable(); return; }
    if (data.type === 'ready') {
      ready = true;
      onStatus(t(review ? 'Opname wordt geanalyseerd…' : 'Live herkenning actief zodra je opneemt.'), 'ready');
      sendNext();
      return;
    }
    if (data.type === 'results') {
      const completed = inFlight;
      inFlight = undefined;
      if (completed?.generation === generation) {
        analyzed.add(completed.second);
        onResults(data.results, completed.second, data.evidence);
      }
      sendNext();
    }
  });

  onStatus(t('Herkenning laden… De eerste keer wordt circa 82 MB gedownload.'), 'loading');
  return {
    get closed() { return closed; },
    get ready() { return ready && !closed; },
    begin() {
      generation++;
      finishReview('partial');
      analyzed.clear();
      waiting.length = 0;
      buffer = new Float32Array(WINDOW);
      offset = sampled = 0;
    },
    push(frame) {
      if (closed || !frame?.length) return;
      let read = 0;
      while (read < frame.length) {
        const amount = Math.min(WINDOW - offset, frame.length - read);
        buffer.set(frame.subarray(read, read + amount), offset);
        offset += amount;
        read += amount;
        if (offset !== WINDOW) continue;
        // Keep early calls and the newest window during a long model load.
        // After Stop, review reads any skipped windows from the complete recording.
        if (waiting.length === MAX_WAITING_WINDOWS) waiting.pop();
        waiting.push({ samples: buffer, second: (sampled + read - WINDOW) / SOUND_RATE });
        buffer = new Float32Array(WINDOW);
        offset = 0;
        sendNext();
      }
      sampled += frame.length;
    },
    finish(loadSamples) {
      if (closed) return Promise.resolve('unavailable');
      const samples = loadSamples();
      if (!samples.length) return Promise.resolve('partial');
      finishReview('partial');
      waiting.length = 0;
      return new Promise(resolve => {
        reviewDone = resolve;
        review = { samples, offset: 0 };
        if (ready) onStatus(t('Opname wordt geanalyseerd…'), 'review');
        sendNext();
      });
    },
    stop,
  };
}
