import { t } from '../../services/locale.js';
import { privatePhoto } from '../../data/placeEnv.js';
import { withDataWrite } from '../../data/opJournal.js';
import { loadSettings, SETTINGS_KEY, isProfileAvatar } from '../../data/settings.js';
import { escHtml } from '../../utils/html.js';
import { createMediaPicker } from '../../utils/validateMedia.js';

const personIcon = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="3"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>';

export function avatarMarkup(avatar = loadSettings().profileAvatar) {
  return avatar ? `<img alt="" src="${escHtml(avatar)}">` : personIcon;
}

export function drawAccountButton() {
  const button = document.getElementById('appAccountButton');
  if (button) button.innerHTML = avatarMarkup();
}

function dataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export function mountProfileAvatar(section) {
  const preview = section.querySelector('.profile-photo__preview');
  const choose = section.querySelector('#profileAvatarChoose');
  const remove = section.querySelector('#profileAvatarRemove');
  const status = section.querySelector('#profileAvatarStatus');
  const input = createMediaPicker({ id: 'profileAvatarFile' });
  section.append(input);
  const paint = () => {
    const avatar = loadSettings().profileAvatar;
    preview.innerHTML = avatarMarkup(avatar);
    const label = t(avatar ? 'Afbeelding vervangen' : 'Afbeelding kiezen');
    choose.setAttribute('aria-label', label);
    if (!choose.querySelector('svg')) choose.textContent = label;
    remove.hidden = !avatar;
    drawAccountButton();
  };
  const update = async file => {
    choose.disabled = remove.disabled = true;
    status.textContent = '';
    try {
      const avatar = file ? await dataUrl(await privatePhoto(file, 256)) : null;
      if (avatar && !isProfileAvatar(avatar)) throw new Error('Deze afbeelding kan niet worden bewaard.');
      await withDataWrite(() => {
        const settings = loadSettings();
        if (avatar) settings.profileAvatar = avatar;
        else delete settings.profileAvatar;
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      });
      paint();
      status.textContent = avatar ? t("Profielfoto opgeslagen.") : t("Profielfoto verwijderd.");
    } catch (error) {
      status.textContent = error?.name === 'QuotaExceededError' ?
        t("Onvoldoende opslagruimte. Je huidige profielfoto blijft bewaard.") :
        t("Afbeelding kon niet worden opgeslagen. Je huidige profielfoto blijft bewaard.");
    } finally { choose.disabled = remove.disabled = false; }
  };
  choose.addEventListener('click', () => { input.value = ''; input.click(); });
  input.addEventListener('change', () => { if (input.files[0]) update(input.files[0]); });
  remove.addEventListener('click', () => update(null));
  paint();
}
