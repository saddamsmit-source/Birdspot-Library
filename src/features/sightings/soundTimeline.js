import { SPECTRUM_SIZE } from './soundSpectrogram.js';
import { createSoundResampler, SOUND_RATE } from './soundRecognition.js';

export const LEVELS_PER_SECOND = 8;
const QUIET_LEVEL = 0.005;

export function elapsedLabel(seconds) {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function drawSoundTimeline(canvas, levels, seconds, hits = []) {
  const pen = canvas.getContext('2d');
  const { width, height } = canvas;
  const middle = height / 2;
  const bins = Math.max(1, Math.floor(width / 4));
  const stride = Math.max(1, Math.ceil(levels.length / bins));
  const displayLength = Math.max(24, levels.length);
  pen.clearRect(0, 0, width, height);
  const design = getComputedStyle(canvas);
  const baseColor = design.color;
  const peakColor = design.getPropertyValue('--sound-peak').trim();
  pen.fillStyle = baseColor;
  pen.globalAlpha = 0.2;
  pen.fillRect(0, middle, width, 1);
  if (peakColor) {
    for (let x = width / 8; x < width; x += width / 8) {
      for (let y = height * .08; y < height * .93; y += 6) pen.fillRect(x, y, 1, 3);
    }
  }
  let audible = false;
  for (let i = 0; i < levels.length; i += stride) {
    let peak = 0;
    for (let j = i; j < Math.min(i + stride, levels.length); j++) peak = Math.max(peak, levels[j]);
    const active = peak >= QUIET_LEVEL;
    audible ||= active;
    const size = active ? Math.min(height * 0.9, 8 + Math.sqrt(peak) * height * 2) : 2;
    pen.fillStyle = peakColor && peak > 0.025 ? peakColor : baseColor;
    pen.globalAlpha = active ? 0.95 : 0.36;
    pen.fillRect(i / displayLength * width, middle - size / 2, Math.max(1.5, 0.65 * stride / displayLength * width), size);
  }
  pen.globalAlpha = 0.9;
  pen.fillStyle = design.getPropertyValue('--sound-hit');
  for (const time of hits) {
    const x = Math.min(width - 2, time * LEVELS_PER_SECOND / displayLength * width);
    pen.fillRect(x, 2, 2, height - 4);
  }
  pen.globalAlpha = 1;
  canvas.dataset.hasSound = String(audible);
  canvas.dataset.seconds = String(seconds);
}

export function createSoundMonitor(stream, { onLevel, onFrame, onPcmReady, onSpectrum }) {
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine) { onPcmReady(false); return () => {}; }
  let context;
  try { context = new AudioEngine({ sampleRate: SOUND_RATE }); }
  catch (_) { context = new AudioEngine(); }
  const source = context.createMediaStreamSource(stream);
  const analyser = context.createAnalyser();
  analyser.fftSize = SPECTRUM_SIZE;
  analyser.smoothingTimeConstant = 0;
  analyser.minDecibels = -96;
  analyser.maxDecibels = -28;
  const spectrum = new Uint8Array(analyser.frequencyBinCount);
  const frame = new Float32Array(analyser.fftSize);
  source.connect(analyser);
  let stopped = false;
  let processor;
  const meter = onLevel && setInterval(() => {
    if (processor || context.state !== 'running') return;
    analyser.getFloatTimeDomainData(frame);
    onLevel(frameLevel(frame));
  }, 1000 / LEVELS_PER_SECOND);
  const graphics = setInterval(() => {
    if (context.state !== 'running' || !onSpectrum) return;
    analyser.getByteFrequencyData(spectrum);
    onSpectrum(spectrum, context.sampleRate);
  }, 40);

  context.resume().catch(() => {});
  if (context.audioWorklet) {
    const resample = createSoundResampler(context.sampleRate);
    context.audioWorklet.addModule(new URL('./soundPcmWorklet.js', import.meta.url))
      .then(() => {
        if (stopped) return;
        const size = Math.round(context.sampleRate / LEVELS_PER_SECOND);
        const node = new AudioWorkletNode(context, 'birdspot-pcm', { processorOptions: { size } });
        const silent = context.createGain();
        silent.gain.value = 0;
        node.port.onmessage = ({ data }) => {
          if (stopped) return;
          onLevel?.(frameLevel(data));
          onFrame(resample(data));
        };
        source.connect(node);
        node.connect(silent).connect(context.destination);
        processor = node;
        onPcmReady(true);
      }).catch(() => { if (!stopped) onPcmReady(false); });
  } else onPcmReady(false);

  return () => {
    stopped = true;
    clearInterval(meter);
    clearInterval(graphics);
    processor?.port.close();
    context.close().catch(() => {});
  };
}

function frameLevel(samples) {
  let energy = 0;
  for (const sample of samples) energy += sample * sample;
  return Math.sqrt(energy / samples.length);
}
