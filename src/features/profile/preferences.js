import { APPEARANCES, LANGUAGES } from '../../data/settings.js';
import { activeAppearance, selectAppearance } from '../../services/appearance.js';
import { activeLanguage, selectLanguage, t } from '../../services/locale.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';

const flag = language => `<span class="profile-language__flag flag-${language.flag}" aria-hidden="true"></span>`;

export function languageMarkup(open) {
  const active = activeLanguage();
  return `<details class="profile-language" id="profileLanguage"${open ? ' open' : ''}>
    <summary id="profileLanguageToggle">${appIcon('globe')}
      <strong><span lang="nl">Taal</span> · <span lang="en">Language</span> · <span lang="de">Sprache</span></strong>
      <span class="profile-language__value" lang="${active.id}">${flag(active)}${active.label}</span>
      ${appIcon('chevronDown')}
    </summary>
    <div role="radiogroup" aria-labelledby="profileLanguageToggle">
      ${LANGUAGES.map(language => `<label class="profile-language__option" lang="${language.id}">
        <input type="radio" name="profile-language" value="${language.id}"${active.id === language.id ? ' checked' : ''}>
        ${flag(language)}<span>${language.label}</span>${appIcon('check')}
      </label>`).join('')}
    </div>
  </details>`;
}

export function appearanceMarkup() {
  return `<fieldset class="profile-setting profile-appearance">
    <legend class="profile-card__label">${escHtml(t('Weergave'))}</legend>
    <div class="profile-segment">
      ${APPEARANCES.map(appearance => `<label>
        <input type="radio" name="profile-appearance" value="${appearance.id}"${activeAppearance() === appearance.id ? ' checked' : ''}>
        <span>${escHtml(t(appearance.label))}</span>
      </label>`).join('')}
    </div>
  </fieldset>`;
}

export function bindPreferences(root, onLanguageChange, focusLanguage) {
  const menu = root.querySelector('#profileLanguage');
  menu.addEventListener('change', event => {
    const option = event.target;
    if (option.name !== 'profile-language') return;
    selectLanguage(option.value);
    onLanguageChange?.(option.value);
  });
  menu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return;
    event.stopPropagation();
    menu.open = false;
    menu.querySelector('summary').focus();
  });
  if (focusLanguage) menu.querySelector('input:checked')?.focus({ preventScroll: true });
  const display = root.querySelector('.profile-appearance');
  const chooseAppearance = event => {
    if (event.target.name === 'profile-appearance') selectAppearance(event.target.value);
  };
  display.addEventListener('change', chooseAppearance);
  display.addEventListener('click', chooseAppearance);
}
