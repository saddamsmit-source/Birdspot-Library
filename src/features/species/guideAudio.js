import { th, t } from '../../services/locale.js';
import { appIcon } from '../../utils/icons.js';

const clock = seconds => Number.isFinite(seconds)
  ? Math.floor(seconds/60) + ':' + String(Math.floor(seconds%60)).padStart(2,'0') : '–:––';

/** Reuse the primary guide recording and leave the other recordings and credits in Geluid. */
export function mountGuideAudio(sheet, voice, voiceJump) {
  const first = voice.querySelector('.sd-audio');
  const current = sheet.querySelector('.guide-audio');
  if (!first || current.querySelector('.guide-audio-row')) return;
  const audio = first.querySelector('audio');
  const label = first.querySelector('strong').textContent;
  audio.preload = 'metadata';
  const player = document.createElement('div');
  player.className = 'guide-audio-row';
  player.innerHTML = `
    <button class="guide-audio-toggle" type="button" aria-label="${th("Speel opname af")}">${appIcon('play')}</button>
    <button class="guide-audio-more" type="button" aria-label="${th("Alle opnamen en credits")}">
      <span class="guide-audio-caption"><strong>${th("Zang en roep")}</strong><span></span></span>${appIcon('chevronRight')}
    </button>
    <label class="sr-only" for="guideAudioPosition">${th("Positie in opname")}</label>
    <input id="guideAudioPosition" type="range" min="0" max="1" value="0" step="any" disabled>
    <output>–:––</output>`;
  player.querySelector('.guide-audio-caption span').textContent = label;
  const play = player.querySelector('.guide-audio-toggle');
  const warning = voice.querySelector('.sd-audio-status');
  if (warning) {
    const notice = sheet.querySelector('#guideAudioWarning');
    notice.textContent = warning.textContent;
    notice.hidden = false;
    play.setAttribute('aria-describedby',notice.id);
  }
  const progress = player.querySelector('input');
  const duration = player.querySelector('output');
  const sync = () => {
    const ready = Number.isFinite(audio.duration) && audio.duration > 0;
    progress.disabled = !ready;
    if (ready) progress.max = audio.duration;
    progress.value = audio.currentTime;
    progress.style.setProperty('--audio-position', ready ? (audio.currentTime / audio.duration * 100) + '%' : '0%');
    duration.textContent = clock(audio.duration);
    const paused = audio.paused || audio.ended;
    play.innerHTML = appIcon(paused ? 'play' : 'pause');
    play.setAttribute('aria-label', paused ? t("Speel opname af") : t("Pauzeer opname"));
  };
  const error = first.querySelector('.sd-audio-error').cloneNode(true);
  error.hidden = true;
  current.replaceChildren(player,error);
  for (const event of ['timeupdate','durationchange','play','pause','ended']) audio.addEventListener(event,sync);
  progress.addEventListener('input', () => { audio.currentTime = Number(progress.value); sync(); });
  play.addEventListener('click', () => {
    if (audio.paused || audio.ended) audio.play().catch(() => { error.hidden = false; });
    else audio.pause();
  });
  player.querySelector('.guide-audio-more').addEventListener('click',voiceJump);
  audio.addEventListener('error', () => { error.hidden = false; });
  sync();
}
