import { deletePhoto, getPhoto, getPhotosBySpecies, savePhoto } from '../../data/db.js';
import { withDataLock } from '../../data/dataLock.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';

const MAX_UPLOAD = 15 * 1024 * 1024;
const MAX_JPEG = 1500000;
const MAX_SIDE = 1600;

function acceptsPhoto(file) {
  return file.size > 0 && file.size <= MAX_UPLOAD &&
    /^image\/(?:jpeg|png|webp|gif|avif|heic|heif)$/.test(file.type);
}

export function personalGuideSlot(slot, label, stock = '') {
  return `<div class="sd-guide-personal" data-guide-slot="${escHtml(slot)}" data-slot-label="${escHtml(label)}">
    <div class="sd-guide-stock">${stock}</div>
    <div class="sd-guide-own" hidden></div>
    <button type="button" class="sd-guide-action">+ Eigen foto<span class="sr-only"> · ${escHtml(label)}</span></button>
  </div>`;
}

export function personalGuidePhotoId(speciesId, slot) {
  return `guide-${speciesId}-${slot}`;
}

function isSlotPhoto(record, speciesId, slot) {
  return record?.id === personalGuidePhotoId(speciesId, slot) &&
    record.speciesId === speciesId && record.blob instanceof Blob &&
    record.blob.type === 'image/jpeg' && !record.sightingId;
}

export async function getPreferredGuideCover(speciesId) {
  const record = await getPhoto(personalGuidePhotoId(speciesId, 'hero')).catch(() => null);
  return isSlotPhoto(record, speciesId, 'hero') && record.guideCoverFirst === true ? record : null;
}

async function cleanPhoto(file) {
  if (!acceptsPhoto(file)) {
    throw new Error('Kies een foto van maximaal 15 MB, bijvoorbeeld JPG, PNG of WebP.');
  }
  let image;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw new Error('Deze foto kan op dit toestel niet worden geopend.');
  }
  try {
    if (!image.width || !image.height || image.width * image.height > 48000000) {
      throw new Error('Deze foto is te groot. Kies een kleinere versie.');
    }
    const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d', {alpha: false});
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.84));
    if (!blob || blob.size > MAX_JPEG) throw new Error('De foto kon niet worden verkleind.');
    return blob;
  } finally {
    image.close();
  }
}

function readAsDataURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export function mountPersonalGuide(sheet, species, onCoverChange) {
  const scopes = new Map([...sheet.querySelectorAll('[data-guide-slot]')].map(el => [el.dataset.guideSlot, el]));
  const photos = new Map();
  const urls = new Map();
  const dialog = document.createElement('dialog');
  dialog.className = 'sd-guide-editor';
  dialog.setAttribute('aria-labelledby', 'guidePhotoTitle');
  dialog.innerHTML = `<form>
    <div class="sd-guide-editor-head"><h2 id="guidePhotoTitle"></h2><button type="button" class="sd-guide-close" aria-label="Sluit fotovenster">×</button></div>
    <button type="button" class="sd-guide-picker" aria-labelledby="guidePhotoPickLabel" aria-describedby="guidePhotoPickHint" autofocus>
      <span class="sd-guide-preview" hidden></span>
      <span class="sd-guide-picker-row">
        <span class="sd-guide-picker-icon">${appIcon('media')}</span>
        <span class="sd-guide-picker-copy">
          <strong id="guidePhotoPickLabel">Foto toevoegen</strong>
          <span id="guidePhotoPickHint">Kies een foto die je zelf hebt gemaakt</span>
        </span>
        <span class="sd-guide-picker-cue" aria-hidden="true">+</span>
      </span>
    </button>
    <input id="guidePhotoFile" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif" hidden>
    <div class="sd-guide-local">
      <button type="submit" class="sd-guide-save" aria-describedby="guidePhotoLocalHint" disabled>${appIcon('book')}Gebruik in mijn gids</button>
      <p class="sd-guide-hint" id="guidePhotoLocalHint">Alleen op dit toestel</p>
      <button type="button" class="sd-guide-reset" hidden>${appIcon('repeat')}<span>Herstel standaardfoto</span></button>
    </div>
    <details class="sd-guide-feedback">
      <summary>${appIcon('notebook')}<span>Foto voorstellen aan de beheerder</span></summary>
      <div class="sd-guide-feedback-fields">
        <label for="guidePhotoComment">Toelichting (optioneel)</label>
        <textarea id="guidePhotoComment" maxlength="500" rows="2"></textarea>
        <label class="sd-guide-consent"><input type="checkbox"> Ik heb deze foto gemaakt en geef toestemming om die voor de gids te beoordelen.</label>
        <button type="button" class="sd-guide-submit">Stuur foto ter beoordeling</button>
        <button type="button" class="sd-guide-download" hidden>Download fotovoorstel</button>
      </div>
    </details>
    <p class="sd-guide-status" role="status"></p>
  </form>`;
  sheet.append(dialog);
  const fileInput = dialog.querySelector('input[type="file"]');
  const picker = dialog.querySelector('.sd-guide-picker');
  const pickerLabel = dialog.querySelector('#guidePhotoPickLabel');
  const pickerHint = dialog.querySelector('#guidePhotoPickHint');
  const preview = dialog.querySelector('.sd-guide-preview');
  const save = dialog.querySelector('.sd-guide-save');
  const reset = dialog.querySelector('.sd-guide-reset');
  const send = dialog.querySelector('.sd-guide-submit');
  const download = dialog.querySelector('.sd-guide-download');
  const status = dialog.querySelector('.sd-guide-status');
  const consent = dialog.querySelector('input[type="checkbox"]');
  const feedback = dialog.querySelector('.sd-guide-feedback');
  const comment = dialog.querySelector('textarea');
  const coverChoices = sheet.querySelector('.sd-guide-cover-choices');
  const coverButtons = [...coverChoices.querySelectorAll('[data-cover-first]')];
  const coverThumb = coverChoices.querySelector('[data-own-cover-thumb]');
  const coverStatus = coverChoices.querySelector('[role="status"]');
  let slot, busy = false, closed = false, draft, previewUrl;

  function redraw(key) {
    const el = scopes.get(key);
    const own = el.querySelector('.sd-guide-own');
    const stock = el.querySelector('.sd-guide-stock');
    const record = photos.get(key);
    const oldUrl = urls.get(key);
    if (oldUrl) URL.revokeObjectURL(oldUrl);
    urls.delete(key);
    own.replaceChildren();
    const hero = key === 'hero';
    const showOwn = Boolean(record && (!hero || record.guideCoverFirst === true));
    stock.hidden = showOwn;
    own.hidden = !showOwn;
    if (hero) {
      coverChoices.hidden = !record;
      coverThumb.removeAttribute('src');
      el.closest('.signature-species-detail-hero').classList.toggle('has-personal-cover', showOwn);
      for (const button of coverButtons) {
        button.setAttribute('aria-pressed', String(showOwn === (button.dataset.coverFirst === 'own')));
      }
      const count = stock.querySelectorAll('[data-guide-image]').length + Number(Boolean(record));
      const badge = el.querySelector('.sd-hero-count');
      if (count > 1) {
        const indicator = badge || document.createElement('small');
        indicator.className = 'sd-hero-count';
        indicator.setAttribute('aria-hidden', 'true');
        indicator.textContent = `1/${count}`;
        el.append(indicator);
      } else {
        badge?.remove();
      }
    }
    const label = el.dataset.slotLabel;
    el.querySelector('.sd-guide-action').innerHTML = (record ? 'Eigen foto wijzigen' : '+ Eigen foto') +
      `<span class="sr-only"> · ${escHtml(label)}</span>`;
    if (!record) return;
    const url = URL.createObjectURL(record.blob);
    urls.set(key, url);
    const button = document.createElement('button');
    button.className = 'sd-field-photo';
    if (hero) {
      button.classList.add('sd-hero-photo');
      button.dataset.photoLabel = 'Mijn foto';
      coverThumb.src = url;
    }
    button.type = 'button';
    button.dataset.guideImage = url;
    const img = document.createElement('img');
    img.alt = `${species.nameNL} · eigen foto · ${label}`;
    img.src = url;
    button.append(img);
    const caption = document.createElement('small');
    caption.textContent = 'Eigen foto';
    own.append(button, caption);
  }

  const loaded = getPhotosBySpecies(species.id).then(records => {
    if (closed) return;
    for (const [key] of scopes) {
      const record = records.find(r => isSlotPhoto(r, species.id, key));
      if (!record) continue;
      photos.set(key, record);
      redraw(key);
      if (key === 'hero' && photos.has(key)) onCoverChange?.();
    }
  }).catch(() => {});

  coverChoices.addEventListener('click', async event => {
    const button = event.target.closest('[data-cover-first]');
    if (!button || button.disabled || button.getAttribute('aria-pressed') === 'true') return;
    for (const choice of coverButtons) choice.disabled = true;
    coverStatus.textContent = '';
    try {
      const saved = await withDataLock(async () => {
        const current = await getPhoto(personalGuidePhotoId(species.id, 'hero'));
        if (!isSlotPhoto(current, species.id, 'hero')) throw new Error('Je eigen foto is intussen gewijzigd.');
        const updated = {...current, guideCoverFirst: button.dataset.coverFirst === 'own'};
        await savePhoto(updated);
        return updated;
      });
      if (closed) return;
      photos.set('hero', saved);
      redraw('hero');
      coverStatus.textContent = saved.guideCoverFirst ? 'Mijn foto staat vooraan in Soorten.' : 'De gidsfoto staat vooraan in Soorten.';
      onCoverChange?.();
    } catch {
      if (!closed) coverStatus.textContent = 'De fotovoorkeur kon niet worden opgeslagen. Probeer opnieuw.';
    } finally {
      for (const choice of coverButtons) choice.disabled = false;
    }
  });

  function toggleBusy(value) {
    busy = value;
    for (const button of [picker, reset, send, download]) button.disabled = value;
    fileInput.disabled = value;
    save.disabled = value || !fileInput.files.length;
  }

  function clearPreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = undefined;
    preview.replaceChildren();
    preview.hidden = true;
  }

  function renderSelection() {
    clearPreview();
    const file = fileInput.files[0];
    pickerLabel.textContent = file ? 'Andere foto kiezen' : 'Foto toevoegen';
    pickerHint.textContent = file ? file.name : 'Kies een foto die je zelf hebt gemaakt';
    save.disabled = busy || !file;
    if (!file || !acceptsPhoto(file)) return;

    previewUrl = URL.createObjectURL(file);
    const image = document.createElement('img');
    image.alt = '';
    image.addEventListener('load', () => {
      if (image.parentNode === preview) preview.hidden = false;
    }, {once: true});
    image.addEventListener('error', () => {
      if (image.parentNode === preview) clearPreview();
    }, {once: true});
    preview.append(image);
    image.src = previewUrl;
  }

  function closeEditor() {
    if (!busy) dialog.close();
  }

  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    closeEditor();
  });
  dialog.addEventListener('cancel', event => {
    if (busy) event.preventDefault();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    fileInput.value = '';
    clearPreview();
  });
  dialog.querySelector('.sd-guide-close').addEventListener('click', closeEditor);
  picker.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => {
    status.textContent = '';
    renderSelection();
  });
  dialog.addEventListener('input', () => {
    draft = undefined;
    download.hidden = true;
  });
  sheet.addEventListener('click', event => {
    const el = event.target.closest('.sd-guide-action')?.closest('[data-guide-slot]');
    if (!el || dialog.open) return;
    slot = el.dataset.guideSlot;
    dialog.querySelector('form').reset();
    renderSelection();
    dialog.querySelector('h2').textContent = el.dataset.slotLabel;
    status.textContent = '';
    download.hidden = true;
    draft = undefined;
    feedback.open = false;
    reset.querySelector('span').textContent = slot === 'hero' ? 'Verwijder mijn foto' : 'Herstel standaardfoto';
    reset.hidden = !photos.has(slot);
    dialog.showModal();
    loaded.then(() => { if (dialog.open) reset.hidden = !photos.has(slot); });
  });

  async function operate(task) {
    if (busy) return;
    toggleBusy(true);
    status.textContent = '';
    try {
      await loaded;
      if (!closed) await task();
    } catch (error) {
      if (!closed) status.textContent = error instanceof Error ? error.message : 'De foto kon niet worden verwerkt.';
    } finally {
      if (!closed) toggleBusy(false);
    }
  }

  dialog.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    operate(async () => {
      const file = fileInput.files[0];
      if (!file) throw new Error('Kies eerst een foto.');
      const blob = await cleanPhoto(file);
      if (closed) return;
      const record = {
        id: personalGuidePhotoId(species.id, slot), speciesId: species.id, blob, type: blob.type,
        filename: `${species.id}-${slot}.jpg`, addedAt: new Date().toISOString(),
      };
      await withDataLock(async () => {
        if (slot === 'hero') record.guideCoverFirst = (await getPhoto(record.id))?.guideCoverFirst === true;
        await savePhoto(record);
      });
      if (closed) return;
      photos.set(slot, record);
      redraw(slot);
      if (slot === 'hero') onCoverChange?.();
      dialog.close();
    });
  });

  reset.addEventListener('click', () => operate(async () => {
    await withDataLock(() => deletePhoto(personalGuidePhotoId(species.id, slot)));
    if (closed) return;
    photos.delete(slot);
    redraw(slot);
    if (slot === 'hero') onCoverChange?.();
    dialog.close();
  }));

  send.addEventListener('click', () => operate(async () => {
    download.hidden = true;
    if (!consent.checked) throw new Error('Bevestig eerst dat je de fotograaf bent.');
    if (!draft) {
      const file = fileInput.files[0];
      const blob = file ? await cleanPhoto(file) : photos.get(slot)?.blob;
      if (!blob) throw new Error('Kies eerst een foto.');
      if (closed) return;
      draft = {
        format: 'birdspot-photo-feedback', id: crypto.randomUUID(), speciesId: species.id,
        slot, consent: true, comment: comment.value.trim(), photo: await readAsDataURL(blob),
      };
    }
    try {
      const response = await fetch(assetUrl('/api/photo-feedback'), {
        method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(draft),
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok || (await response.json()).id !== draft.id) throw new Error();
    } catch {
      status.textContent = 'Ontvangst is niet bevestigd. Probeer opnieuw of download het voorstel om het zelf te delen.';
      download.hidden = false;
      return;
    }
    status.textContent = 'Foto ontvangen voor beoordeling.';
    draft = undefined;
  }));

  download.addEventListener('click', () => {
    if (!draft) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(draft)], {type: 'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = `aviandra-fotovoorstel-${species.id}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  return () => {
    closed = true;
    dialog.close();
    clearPreview();
    for (const url of urls.values()) URL.revokeObjectURL(url);
  };
}
