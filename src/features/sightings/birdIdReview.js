import { birdIdReviewRows, markBirdIdSightingsSeen } from '../../data/birdId.js';
import { getSightingsSnapshot } from '../../data/sightings.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { speciesById } from '../species/guideViews.js';
import { birdIdPicture } from './birdIdCapture.js';
import { choiceDialog } from './choiceDialog.js';
import { countsForList, OBSERVATION_METHODS } from './evidence.js';

const speciesName = row => speciesById.get(row.speciesId)?.nameNL || row.speciesName || 'Onbekende soort';

export function mountBirdIdReview(root, { recordingId, interrupted, onClose, onView, onChanged }) {
  let rows = [];
  let hasSuggestions = false;
  let readFailed = false;
  try {
    const stored = getSightingsSnapshot({ strict: true });
    rows = birdIdReviewRows(stored, recordingId);
    hasSuggestions = stored.some(row => row?.birdId?.recordingId === recordingId && !countsForList(row));
  } catch (_) { readFailed = true; }
  const pending = new Set();
  const storedSeen = new Set(rows.filter(row => row.observationMethod === 'both').map(row => row.id));
  const savedHere = new Set();
  let busy = false;
  let prompting = false;

  root.innerHTML = `
    <div class="bird-id-review-scroll">
      ${rows.length ? `<p class="bird-id-review-saved" id="birdIdReviewSaved"><span>${appIcon('check')}</span>
        ${rows.length} ${rows.length === 1 ? 'soort' : 'soorten'} opgeslagen</p>` : ''}
      <h3 id="birdIdReviewTitle" tabindex="-1">Welke heb je ook gezien?</h3>
      ${rows.length ? `<p id="birdIdReviewSummary" role="status" aria-atomic="true"></p>
        <p class="bird-id-review-label" aria-hidden="true">Ook gezien</p>
        <ul class="bird-id-review-rows" aria-labelledby="birdIdReviewTitle">${rows.map(row => `<li>
          <label class="bird-id-review-row">
            ${birdIdPicture(row.speciesId)}
            <span class="bird-id-review-species"><strong>${escHtml(speciesName(row))}</strong>
              <small hidden>${OBSERVATION_METHODS.both}</small></span>
            <span class="bird-id-review-choice">
              <input type="checkbox" aria-label="${escHtml(speciesName(row))} ook gezien"
                data-bird-id-review="${escHtml(row.id)}">
              <span class="bird-id-review-box" aria-hidden="true">${appIcon('check')}</span>
            </span>
          </label></li>`).join('')}</ul>` :
        `<p class="bird-id-review-empty" id="birdIdReviewEmpty">${readFailed ? 'De waarnemingen konden niet worden gelezen.' :
          'Geen geverifieerde soorten in deze opname'}</p>`}
      ${interrupted ? '<p class="bird-id-review-empty">Onderbroken opname bewaard</p>' : ''}
      <button class="bird-id-secondary bird-id-review-view" id="birdIdView" type="button">${appIcon('book')}
        ${hasSuggestions ? 'Bekijk opname en suggesties' : rows.length ? 'Bekijk opname en waarnemingen' : 'Bekijk opname'}</button>
    </div>
    <div class="bird-id-dock bird-id-review-dock">
      <p class="bird-id-review-message" id="birdIdReviewMessage" role="status" aria-atomic="true"></p>
      <button class="btn-primary bird-id-primary" id="birdIdReviewSave" type="button">Klaar</button>
    </div>`;

  const header = root.querySelector('#birdIdReviewTitle');
  const summary = root.querySelector('#birdIdReviewSummary');
  const message = root.querySelector('#birdIdReviewMessage');
  const button = root.querySelector('#birdIdReviewSave');
  const view = root.querySelector('#birdIdView');
  const controls = [...root.querySelectorAll('input[data-bird-id-review]')];

  function paint() {
    for (const input of controls) {
      const id = input.dataset.birdIdReview;
      input.checked = pending.has(id) || storedSeen.has(id);
      input.disabled = busy || storedSeen.has(id);
      input.closest('label').querySelector('small').hidden = !input.checked;
    }
    if (summary) {
      const seen = storedSeen.size + pending.size;
      summary.textContent = `${rows.length - seen} gehoord · ${seen} gezien en gehoord`;
    }
    button.textContent = busy ? 'Wijzigingen opslaan…' : pending.size ? 'Wijzigingen opslaan' : 'Klaar';
    button.disabled = busy;
    view.hidden = pending.size > 0;
  }

  async function save() {
    if (busy) return false;
    if (!pending.size) return true;
    busy = true;
    paint();
    message.textContent = 'Wijzigingen worden opgeslagen…';
    const selected = rows.filter(row => pending.has(row.id));
    let saved;
    try { saved = await markBirdIdSightingsSeen(recordingId, selected); }
    catch (_) { saved = new Set(); }
    for (const id of saved) {
      pending.delete(id);
      storedSeen.add(id);
      savedHere.add(id);
    }
    busy = false;
    paint();
    if (saved.size) onChanged();
    message.classList.toggle('is-error', pending.size > 0);
    if (pending.size) {
      const names = ids => rows.filter(row => ids.has(row.id)).map(speciesName).join(', ');
      const done = savedHere.size ? `Bewaard voor ${names(savedHere)}. ` : 'Opslaan lukt niet. ';
      message.textContent = `${done}Nog niet bewaard voor ${names(pending)}. Probeer opnieuw.`;
    } else {
      message.textContent = savedHere.size === 1 ? '1 waarneming bijgewerkt.' : `${savedHere.size} waarnemingen bijgewerkt.`;
    }
    button.focus({ preventScroll: true });
    return pending.size === 0;
  }

  function requestExit(exit) {
    if (busy || prompting) return true;
    if (!pending.size) return false;
    prompting = true;
    choiceDialog({
      id: 'birdIdReviewExit',
      title: 'Je hebt wijzigingen die nog niet zijn opgeslagen',
      body: 'Wil je vastleggen welke van deze vogels je ook hebt gezien?',
      choices: [
        { value: 'save', label: 'Opslaan', kind: 'primary' },
        { value: 'stay', label: 'Verder bewerken', cancel: true },
        { value: 'discard', label: 'Wijzigingen verwerpen', kind: 'danger' },
      ],
    }).then(async choice => {
      prompting = false;
      if (choice === 'discard' || (choice === 'save' && await save())) exit();
    });
    return true;
  }

  function onChange(event) {
    const id = event.target.dataset.birdIdReview;
    if (!id) return;
    if (event.target.checked) pending.add(id); else pending.delete(id);
    paint();
  }
  root.addEventListener('change', onChange);
  function fallback(event) {
    if (event.target.matches('.bird-id-picture img')) event.target.remove();
  }
  root.addEventListener('error', fallback, true);
  button.addEventListener('click', () => { if (pending.size) save(); else onClose(); });
  view.addEventListener('click', onView);
  paint();
  header.focus({ preventScroll: true });

  const dispose = () => {
    root.removeEventListener('change', onChange);
    root.removeEventListener('error', fallback, true);
  };
  dispose.requestExit = requestExit;
  return dispose;
}
