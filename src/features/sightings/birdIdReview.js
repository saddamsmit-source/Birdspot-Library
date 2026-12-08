import { speciesName, t, th } from '../../services/locale.js';
import { birdIdReviewRows, saveBirdIdReview } from '../../data/birdId.js';
import { getSightingsSnapshot } from '../../data/sightings.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { speciesById } from '../species/guideViews.js';
import { birdIdPicture } from './birdIdCapture.js';
import { choiceDialog } from './choiceDialog.js';
import { countsForList, OBSERVATION_METHODS } from './evidence.js';

const reviewSpeciesName = row => speciesName(speciesById.get(row.speciesId)) || row.speciesName || t('Onbekende soort');

/**
 * 1.27.183 (akkoordbeeld 06): afrondscherm na Bird ID. Per soort staan Bevestig soort en Ook gezien in dezelfde
 * rij; één opslagactie legt beide vast op de bestaande waarnemingen. Opname en registratie-ID's blijven gelijk.
 * Zonder onbevestigde soorten is het scherm gelijk aan het akkoordbeeld: alleen de kolom Ook gezien.
 */
export function mountBirdIdReview(root, { recordingId, interrupted, onClose, onView, onChanged }) {
  let rows = [];
  let readFailed = false;
  try {
    rows = birdIdReviewRows(getSightingsSnapshot({ strict: true }), recordingId);
  } catch (_) { readFailed = true; }
  const storedConfirmed = new Set(rows.filter(countsForList).map(row => row.id));
  const storedSeen = new Set(rows.filter(row => countsForList(row) && row.observationMethod === 'both').map(row => row.id));
  const confirmColumn = rows.some(row => !storedConfirmed.has(row.id));
  const pendingConfirm = new Set();
  const pending = new Set();
  const savedHere = new Set();
  let busy = false;
  let prompting = false;
  const changed = () => pending.size + pendingConfirm.size;
  const choice = (kind, row, label) => `<span class="bird-id-review-choice" data-choice="${kind}">
              <input type="checkbox" aria-label="${th(label, { species:reviewSpeciesName(row) })}"
                data-bird-id-${kind}="${escHtml(row.id)}">
              <span class="bird-id-review-box" aria-hidden="true">${appIcon('check')}</span>
            </span>`;
  const rowMarkup = row => confirmColumn
    ? `<li><div class="bird-id-review-row has-confirm" data-review-row="${escHtml(row.id)}">
            ${birdIdPicture(row.speciesId)}
            <span class="bird-id-review-species"><strong>${escHtml(reviewSpeciesName(row))}</strong><small hidden></small></span>
            <label>${choice('confirm', row, '{species} bevestigen')}</label>
            <label>${choice('review', row, '{species} ook gezien')}</label>
          </div></li>`
    : `<li>
          <label class="bird-id-review-row" data-review-row="${escHtml(row.id)}">
            ${birdIdPicture(row.speciesId)}
            <span class="bird-id-review-species"><strong>${escHtml(reviewSpeciesName(row))}</strong><small hidden></small></span>
            ${choice('review', row, '{species} ook gezien')}
          </label></li>`;

  root.innerHTML = `
    <div class="bird-id-review-scroll">
      ${rows.length ? `<p class="bird-id-review-saved" id="birdIdReviewSaved"><span>${appIcon('check')}</span>
        ${th(rows.length === 1 ? '{count} soort opgeslagen' : '{count} soorten opgeslagen', { count:rows.length })}</p>` : ''}
      <h3 id="birdIdReviewTitle" tabindex="-1">${th("Welke heb je ook gezien?")}</h3>
      ${rows.length ? `<p id="birdIdReviewSummary" role="status" aria-atomic="true"></p>
        <p class="bird-id-review-label${confirmColumn ? ' has-confirm' : ''}" aria-hidden="true">${confirmColumn
          ? ("<span>" + th("Bevestig soort") + "</span><span>" + th("Ook gezien") + "</span>") : th('Ook gezien')}</p>
        <ul class="bird-id-review-rows" aria-labelledby="birdIdReviewTitle">${rows.map(rowMarkup).join('')}</ul>` :
        `<p class="bird-id-review-empty" id="birdIdReviewEmpty">${th(readFailed ? 'De waarnemingen konden niet worden gelezen.' :
          'Geen geverifieerde soorten in deze opname')}</p>`}
      ${interrupted ? ("<p class=\"bird-id-review-empty\">" + th("Onderbroken opname bewaard") + "</p>") : ''}
      <button class="bird-id-secondary bird-id-review-view" id="birdIdView" type="button">${appIcon('book')}
        <span>${th(rows.length ? 'Bekijk opname en waarnemingen' : 'Bekijk opname')}</span></button>
    </div>
    <div class="bird-id-dock bird-id-review-dock">
      <p class="bird-id-review-message" id="birdIdReviewMessage" role="status" aria-atomic="true"></p>
      <button class="btn-primary bird-id-primary" id="birdIdReviewSave" type="button">${th("Klaar")}</button>
    </div>`;

  const header = root.querySelector('#birdIdReviewTitle');
  const summary = root.querySelector('#birdIdReviewSummary');
  const message = root.querySelector('#birdIdReviewMessage');
  const button = root.querySelector('#birdIdReviewSave');
  const view = root.querySelector('#birdIdView');
  const seenInputs = new Map([...root.querySelectorAll('input[data-bird-id-review]')].map(input => [input.dataset.birdIdReview, input]));
  const confirmInputs = new Map([...root.querySelectorAll('input[data-bird-id-confirm]')].map(input => [input.dataset.birdIdConfirm, input]));
  const isConfirmed = id => storedConfirmed.has(id) || pendingConfirm.has(id);
  const isSeen = id => storedSeen.has(id) || pending.has(id);

  function paint() {
    for (const row of rows) {
      const { id } = row;
      const seen = seenInputs.get(id);
      const confirm = confirmInputs.get(id);
      seen.checked = isSeen(id);
      seen.disabled = busy || storedSeen.has(id);
      if (confirm) {
        confirm.checked = isConfirmed(id);
        confirm.disabled = busy || storedConfirmed.has(id);
      }
      const status = root.querySelector(`[data-review-row="${CSS.escape(id)}"] small`);
      status.textContent = !isConfirmed(id) ? t("Onbevestigd") : isSeen(id) ? t(OBSERVATION_METHODS.both) : '';
      status.hidden = !status.textContent;
    }
    if (summary) {
      const confirmed = rows.filter(row => isConfirmed(row.id)).length;
      const seen = rows.filter(row => isSeen(row.id)).length;
      const open = rows.length - confirmed;
      summary.textContent = t('{heard} gehoord · {seen} gezien en gehoord', { heard:confirmed - seen, seen }) +
        (open ? ' · ' + t('{count} onbevestigd', { count:open }) : '');
    }
    if (rows.length) view.querySelector('span').textContent = rows.some(row => !storedConfirmed.has(row.id))
      ? t("Bekijk opname en suggesties") : t("Bekijk opname en waarnemingen");
    button.textContent = busy ? t("Wijzigingen opslaan…") : changed() ? t("Wijzigingen opslaan") : t("Klaar");
    button.disabled = busy;
    view.hidden = changed() > 0;
  }

  async function save() {
    if (busy) return false;
    if (!changed()) return true;
    busy = true;
    paint();
    message.textContent = t("Wijzigingen worden opgeslagen…");
    const selected = rows.filter(row => pending.has(row.id) || pendingConfirm.has(row.id))
      .map(({ id, speciesId }) => ({ id, speciesId, confirm: pendingConfirm.has(id), seen: pending.has(id) }));
    const attempted = new Set(selected.map(row => row.id));
    let saved;
    try { saved = await saveBirdIdReview(recordingId, selected); }
    catch (_) { saved = new Set(); }
    for (const id of saved) {
      if (pendingConfirm.delete(id)) storedConfirmed.add(id);
      if (pending.delete(id)) storedSeen.add(id);
      savedHere.add(id);
    }
    busy = false;
    paint();
    if (saved.size) onChanged();
    const open = new Set([...attempted].filter(id => !saved.has(id)));
    message.classList.toggle('is-error', open.size > 0);
    if (open.size) {
      const names = ids => rows.filter(row => ids.has(row.id)).map(reviewSpeciesName).join(', ');
      const done = savedHere.size ? t('Bewaard voor {species}.', { species:names(savedHere) }) : t('Opslaan lukt niet.');
      message.textContent = done + ' ' + t('Nog niet bewaard voor {species}. Probeer opnieuw.', { species:names(open) });
    } else {
      message.textContent = savedHere.size === 1 ? t("1 waarneming bijgewerkt.") : t('{count} waarnemingen bijgewerkt.', { count:savedHere.size });
    }
    button.focus({ preventScroll: true });
    return open.size === 0;
  }

  function requestExit(exit) {
    if (busy || prompting) return true;
    if (!changed()) return false;
    prompting = true;
    choiceDialog({
      id: 'birdIdReviewExit',
      title: t('Je hebt wijzigingen die nog niet zijn opgeslagen'),
      body: t('Wil je vastleggen welke van deze vogels je ook hebt gezien?'),
      choices: [
        { value: 'save', label: t('Opslaan'), kind: 'primary' },
        { value: 'stay', label: t('Verder bewerken'), cancel: true },
        { value: 'discard', label: t('Wijzigingen verwerpen'), kind: 'danger' },
      ],
    }).then(async choice => {
      prompting = false;
      if (choice === 'discard' || (choice === 'save' && await save())) exit();
    });
    return true;
  }

  function onChange(event) {
    const { birdIdReview: seenId, birdIdConfirm: confirmId } = event.target.dataset;
    if (seenId) {
      if (event.target.checked) {
        pending.add(seenId);
        // Ook gezien legt ook de soort vast: zonder eigen bevestiging telt de waarneming niet mee.
        if (!storedConfirmed.has(seenId)) pendingConfirm.add(seenId);
      } else pending.delete(seenId);
    } else if (confirmId) {
      if (event.target.checked) pendingConfirm.add(confirmId);
      else { pendingConfirm.delete(confirmId); pending.delete(confirmId); }
    } else return;
    paint();
  }
  root.addEventListener('change', onChange);
  function fallback(event) {
    if (event.target.matches('.bird-id-picture img')) event.target.remove();
  }
  root.addEventListener('error', fallback, true);
  button.addEventListener('click', () => { if (changed()) save(); else onClose(); });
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
