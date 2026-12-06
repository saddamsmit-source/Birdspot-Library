import { SOUND_WAV_RATE } from './soundShare.js';

export const SPECTRUM_SIZE = 2048;
const FREQUENCY_LIMIT = 12000;
const TIME_WINDOW = 8;
const COLUMNS = 200;
const ROWS = 160;
const FLOOR_DB = -96;
const CEILING_DB = -28;
const columnSeconds = TIME_WINDOW / COLUMNS;

// Window and permute once. Reuse the FFT buffers for all times in a fragment.
export function spectrumReader() {
  const real = new Float64Array(SPECTRUM_SIZE);
  const imaginary = new Float64Array(SPECTRUM_SIZE);
  const reversed = new Uint16Array(SPECTRUM_SIZE);
  const window = real.map((_, i) => {
    const phase = 2 * Math.PI * i / (SPECTRUM_SIZE - 1);
    return 0.42 - 0.5 * Math.cos(phase) + 0.08 * Math.cos(2 * phase);
  });
  const cosine = real.map((_, i) => Math.cos(-2 * Math.PI * i / SPECTRUM_SIZE));
  const sine = real.map((_, i) => Math.sin(-2 * Math.PI * i / SPECTRUM_SIZE));
  const bins = new Uint8Array(SPECTRUM_SIZE / 2);
  for (let i = 1; i < reversed.length; i++) {
    reversed[i] = (reversed[i >> 1] >> 1) | ((i & 1) * SPECTRUM_SIZE / 2);
  }
  return (pcm, seconds, rate = SOUND_WAV_RATE) => {
    const start = Math.round(seconds * rate) - SPECTRUM_SIZE / 2;
    const samples = pcm.byteLength / 2;
    imaginary.fill(0);
    for (let i = 0; i < real.length; i++) {
      const sample = start + i;
      real[reversed[i]] = sample >= 0 && sample < samples ? pcm.getInt16(sample * 2, true) / 32768 * window[i] : 0;
    }
    for (let size = 2; size <= SPECTRUM_SIZE; size *= 2) {
      const half = size / 2;
      for (let offset = 0; offset < SPECTRUM_SIZE; offset += size) {
        for (let j = 0; j < half; j++) {
          const k = j * SPECTRUM_SIZE / size;
          const a = offset + j, b = a + half;
          const x = real[b] * cosine[k] - imaginary[b] * sine[k];
          const y = real[b] * sine[k] + imaginary[b] * cosine[k];
          real[b] = real[a] - x;
          imaginary[b] = imaginary[a] - y;
          real[a] += x;
          imaginary[a] += y;
        }
      }
    }
    for (let i = 0; i < bins.length; i++) {
      const db = 20 * Math.log10(Math.hypot(real[i], imaginary[i]) / SPECTRUM_SIZE);
      bins[i] = Math.round(255 * Math.max(0, Math.min(1, (db - FLOOR_DB) / (CEILING_DB - FLOOR_DB))));
    }
    return bins;
  };
}

// Dark ink through teal, then warm light for the strongest signal.
const palette = Array.from({ length: 256 }, (_, i) => {
  const t = i / 255;
  const low = t < 0.62;
  const from = low ? [14, 27, 39] : [60, 174, 166];
  const to = low ? [60, 174, 166] : [255, 223, 153];
  const amount = low ? (t / 0.62) ** 1.5 : (t - 0.62) / 0.38;
  return from.map((value, channel) => value + (to[channel] - value) * amount);
});

function makeColumnPainter(pen, frequencyLimit, colors) {
  const image = pen.createImageData(1, ROWS);
  return (x, bins, rate) => {
    const binsPerRow = frequencyLimit * SPECTRUM_SIZE / (rate * ROWS);
    for (let row = 0; row < ROWS; row++) {
      const low = ROWS - 1 - row;
      const first = Math.floor(low * binsPerRow);
      const end = Math.min(bins.length, Math.ceil((low + 1) * binsPerRow));
      let peak = 0;
      for (let bin = first; bin < end; bin++) peak = Math.max(peak, bins[bin]);
      const color = colors[peak], pixel = row * 4;
      image.data[pixel] = color[0];
      image.data[pixel + 1] = color[1];
      image.data[pixel + 2] = color[2];
      image.data[pixel + 3] = 255;
    }
    pen.putImageData(image, x, 0);
  };
}

const birdIdPalette = Array.from({ length: 256 }, (_, i) => {
  const density = (i / 255) ** 1.65;
  return [250, 248, 243].map((paper, channel) => paper + ([48, 47, 42][channel] - paper) * density);
});

export function createBirdIdSpectrogram(canvas, markers, ticks, label) {
  const pen = canvas.getContext('2d', { alpha: false });
  const drawColumn = pen && makeColumnPainter(pen, 8000, birdIdPalette);
  const marks = new Map();
  let lastColumn = -1;
  let cursor = 0;

  function moveMarkers() {
    const from = Math.max(0, cursor - TIME_WINDOW);
    for (const [second, mark] of marks) {
      if (second < from) {
        mark.remove();
        marks.delete(second);
      } else {
        mark.style.left = `${100 * (second - from) / TIME_WINDOW}%`;
      }
    }
    ticks.forEach((tick, index) => {
      const value = label(from + index * TIME_WINDOW / 2);
      if (tick.textContent !== value) tick.textContent = value;
    });
  }

  function reset() {
    lastColumn = -1;
    cursor = 0;
    marks.clear();
    markers.replaceChildren();
    canvas.dataset.source = 'empty';
    canvas.dataset.hasSound = 'false';
    if (pen) {
      pen.fillStyle = '#faf8f3';
      pen.fillRect(0, 0, COLUMNS, ROWS);
    }
    moveMarkers();
  }

  reset();
  return {
    reset,
    live(bins, rate, second) {
      const column = Math.floor(second / columnSeconds);
      if (column <= lastColumn) return;
      if (pen) {
        const shift = Math.min(COLUMNS, Math.max(0, column - Math.max(COLUMNS - 1, lastColumn)));
        if (shift && shift < COLUMNS) pen.drawImage(canvas, shift, 0, COLUMNS - shift, ROWS, 0, 0, COLUMNS - shift, ROWS);
        const x = Math.min(COLUMNS - 1, column);
        const cleared = Math.min(x + 1, column - lastColumn);
        pen.fillRect(x - cleared + 1, 0, cleared, ROWS);
        drawColumn(x, bins, rate);
      }
      canvas.dataset.source = 'live';
      if (canvas.dataset.hasSound === 'false' && bins.some(bin => bin > 8)) canvas.dataset.hasSound = 'true';
      cursor = second;
      lastColumn = column;
      moveMarkers();
    },
    mark(second) {
      if (marks.has(second) || second < cursor - TIME_WINDOW) return;
      const marker = document.createElement('span');
      marker.dataset.second = String(second);
      marks.set(second, marker);
      markers.append(marker);
      moveMarkers();
    },
  };
}

export function createSpectrogram(canvas, player, controls) {
  const pen = canvas.getContext('2d', { alpha: false });
  if (!pen) return { reset() {}, live() {}, review() {} };
  const drawColumn = makeColumnPainter(pen, FREQUENCY_LIMIT, palette);
  const read = spectrumReader();
  const label = value => {
    const time = Math.floor(Math.max(0, value));
    return `${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}`;
  };
  let pcm, start = 0, duration = 0, liveColumns = 0;

  function background() {
    pen.fillStyle = '#0e1b27';
    pen.fillRect(0, 0, COLUMNS, ROWS);
  }

  function updateControls(from, to) {
    controls.from.textContent = label(from);
    controls.to.textContent = label(to);
    controls.previous.disabled = start <= 0;
    controls.next.disabled = start + TIME_WINDOW >= duration;
  }

  function drawReview() {
    background();
    const end = Math.min(start + TIME_WINDOW, duration);
    for (let x = 0; x < COLUMNS; x++) {
      const second = start + x * (end - start) / COLUMNS;
      drawColumn(x, read(pcm, second), SOUND_WAV_RATE);
    }
    updateControls(start, end);
    controls.cursor.style.setProperty('--sound-cursor', `${100 * Math.max(0, Math.min(1, (player.currentTime - start) / (end - start)))}%`);
  }

  function syncReview() {
    if (!pcm || !Number.isFinite(player.currentTime)) return;
    const at = player.currentTime;
    const next = Math.floor(Math.min(at, Math.max(0, duration - 0.001)) / TIME_WINDOW) * TIME_WINDOW;
    if (next !== start) { start = next; drawReview(); }
    else controls.cursor.style.setProperty('--sound-cursor', `${100 * Math.max(0, Math.min(1, (at - start) / Math.min(TIME_WINDOW, duration - start)))}%`);
  }

  function seek(at) {
    if (!pcm) return;
    player.currentTime = Math.max(0, Math.min(at, Math.max(0, duration - 0.01)));
    syncReview();
  }

  controls.previous.addEventListener('click', () => seek(start - TIME_WINDOW));
  controls.next.addEventListener('click', () => seek(start + TIME_WINDOW));
  canvas.addEventListener('click', event => {
    const rect = canvas.getBoundingClientRect();
    seek(start + (event.clientX - rect.left) / rect.width * Math.min(TIME_WINDOW, duration - start));
  });
  player.addEventListener('timeupdate', syncReview);
  player.addEventListener('loadedmetadata', syncReview);

  function reset() {
    pcm = null;
    start = duration = liveColumns = 0;
    canvas.dataset.source = 'empty';
    controls.navigation.hidden = controls.cursor.hidden = true;
    background();
    updateControls(0, TIME_WINDOW);
  }

  reset();
  return {
    reset,
    live(bins, rate, second) {
      canvas.dataset.source = 'live';
      const target = Math.floor(second / columnSeconds);
      // Main-thread scheduling may skip several samples, so use capture time for the axis.
      if (target < liveColumns) return;
      const count = Math.min(COLUMNS, target - liveColumns + 1);
      if (target >= COLUMNS) {
        const shift = Math.min(count, target - Math.max(liveColumns, COLUMNS) + 1);
        if (shift >= COLUMNS) background();
        else pen.drawImage(canvas, shift, 0, COLUMNS - shift, ROWS, 0, 0, COLUMNS - shift, ROWS);
      }
      const end = Math.min(COLUMNS - 1, target);
      pen.fillRect(Math.max(0, end - count + 1), 0, count, ROWS);
      drawColumn(end, bins, rate);
      liveColumns = target + 1;
      updateControls(Math.max(0, second - TIME_WINDOW), Math.max(TIME_WINDOW, second));
    },
    review(bytes) {
      pcm = new DataView(bytes.buffer, bytes.byteOffset + 44, bytes.byteLength - 44);
      duration = pcm.byteLength / 2 / SOUND_WAV_RATE;
      start = 0;
      canvas.dataset.source = 'review';
      controls.navigation.hidden = duration <= TIME_WINDOW;
      controls.cursor.hidden = false;
      drawReview();
      syncReview();
    },
  };
}
