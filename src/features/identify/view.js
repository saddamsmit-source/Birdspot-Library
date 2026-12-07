import { localeId, speciesName, t, th } from '../../services/locale.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { guideThumbnail } from '../species/detailSections.js';
import { identifyBirds } from './match.js';

const sizes = [
  ['small', 'Klein', '6–20 cm'], ['medium', 'Middelgroot', '21–40 cm'],
  ['large', 'Groot', '41–80 cm'], ['veryLarge', 'Zeer groot', '81–170 cm'],
];
const colors = [
  ['white', 'Wit', '#faf1dd'], ['gray', 'Grijs', '#999b99'], ['black', 'Zwart', '#151514'],
  ['brown', 'Bruin', '#916746'], ['beige', 'Beige', '#cbb38c'], ['yellow', 'Geel', '#ffcc42'],
  ['orange', 'Oranje', '#e78b38'], ['red', 'Rood', '#b75545'], ['green', 'Groen', '#77844b'], ['blue', 'Blauw', '#82a8bf'],
];
const legs = [
  ['short', 'Kort', '1–3 cm'], ['medium', 'Middellang', '3–6 cm'],
  ['long', 'Lang', '7–15 cm'], ['veryLong', 'Zeer lang', '16–40 cm'],
];
const bills = [['fine', 'Fijn'], ['conical', 'Kegelvormig'], ['hooked', 'Gehaakt'], ['long', 'Lang']];
const tails = [['short', 'Kort'], ['long', 'Lang'], ['forked', 'Gevorkt']];
const behaviors = [['swims', 'Zwemt'], ['wades', 'Waadt'], ['soars', 'Zweeft']];
const groups = {
  size: ['Formaat', sizes], colors: ['Kleur verenkleed', colors], legs: ['Poten', legs],
  bill: ['Snavelvorm', bills], tail: ['Staart', tails], behavior: ['Gedrag', behaviors],
};
const options = Object.fromEntries(Object.entries(groups).map(([field, [, items]]) => [field, new Map(items)]));
const sizeIconPaths = {
  small:'M8 26l12-6 7-8q6-5 10 1l8 3-8 2q-3 9-14 8l-10 3Z',
  medium:'M5 26l14-6 8-11q7-6 12 1l7 3-8 2q-2 12-15 12L8 30Z',
  large:'M3 30 18 18l7-10q6-9 16-3l6 4-6 3q0 12-12 13l-12 6Z',
  veryLarge:'M6 22q7-9 16-9l7-10q3-6 8-1l4 4 9 2q2 2-1 3l-12-2-4 5q0 7-10 11l-15 2Z',
};
const billIconPaths = {
  fine: 'M26 14 13 19 26 18',
  conical: 'M26 13 13 21l15 2',
  hooked: 'M26 14c-8 0-13 5-13 12l5-6 10 1',
  long: 'M26 14 4 22l24-4',
};
function traitIcon(field, key) {
  if (field === 'size') return `<svg viewBox="0 0 52 38" aria-hidden="true"><path fill="currentColor" d="${sizeIconPaths[key]}"/><path stroke="currentColor" fill="none" stroke-width="1.5" d="M25 25v6l6 2m4-10-2 8 5 2"/></svg>`;
  if (field === 'legs') {
    const y = { short: 21, medium: 15, long: 9, veryLong: 3 }[key];
    return `<svg viewBox="0 0 52 38" aria-hidden="true"><path d="M24 ${y} 18 31m-9 3 9-3 5 3M40 ${y} 35 31m-7 3 7-3 7 3" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  }
  if (field === 'bill') return `<svg viewBox="0 0 54 38" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M26 14c6-11 18-11 25-2M28 20l5 8"/><path d="${billIconPaths[key]}"/><circle cx="34" cy="12" r="1.7" fill="currentColor" stroke="none"/></svg>`;
  return '';
}

function button(field, [key, label, detail]) {
  const art = field === 'colors'
    ? `<span class="identify-swatch" style="--swatch:${detail}"></span><span class="identify-check">${appIcon('check')}</span>`
    : traitIcon(field, key);
  return `<button class="identify-choice" type="button" aria-pressed="false" data-field="${field}" data-key="${key}">
    ${art}<span>${th(label)}</span>${field === 'size' || field === 'legs' ? `<small>${detail}</small>` : ''}
  </button>`;
}

function group(field) {
  const [label, items] = groups[field];
  const choices = `<div class="identify-grid identify-grid--${field}">${items.map(item => button(field, item)).join('')}</div>`;
  if (field === 'tail' || field === 'behavior') return `<details data-collapse="${field}">
    <summary>${th(label)}${appIcon('chevronDown')}</summary><div role="group" aria-label="${th(label)}">${choices}</div></details>`;
  return `<section class="identify-group" aria-labelledby="identify-${field}"><div class="identify-rule">
    <h2 id="identify-${field}">${th(label)}</h2>${field === 'colors' ? `<small>${th('Max. 2 kleuren')}</small>` : ''}
    </div>${choices}${field === 'legs' ? ("<p class=\"identify-estimate\">" + th("Schat de zichtbare poten. Bij twijfel tellen andere kenmerken mee.") + "</p>") : ''}
    ${field === 'size' ? ("<p class=\"identify-estimate\">" + th("Geschatte lichaamslengte, van snavelpunt tot staartpunt.") + "</p>") : ''}</section>`;
}

function normalizeChoices(saved) {
  const found = {};
  for (const field of Object.keys(groups)) {
    if (field === 'colors') {
      found.colors = Array.isArray(saved?.colors) ?
        [...new Set(saved.colors.filter(key => options.colors.has(key)))].slice(0, 2) : [];
    } else if (options[field].has(saved?.[field])) found[field] = saved[field];
  }
  return found;
}

function resultMarkup({ bird, matches, plumage }, choices) {
  const photo = guideThumbnail(bird.id);
  const placeholder = `<span class="identify-missing">${appIcon('bird')}<small>${th("Foto ontbreekt")}</small></span>`;
  const visual = photo ? `<img alt="" loading="lazy" decoding="async" src="${escHtml(assetUrl(photo.thumb || photo.preview || photo.image))}"><span class="identify-missing" hidden>${appIcon('bird')}<small>${th("Foto ontbreekt")}</small></span>` : placeholder;
  const labels = matches.map(field => field === 'colors'
    ? new Intl.ListFormat(localeId()).format(choices.colors.map(key => t(options.colors.get(key))))
    : `${t(groups[field][0])}: ${t(options[field].get(choices[field]))}`);
  return `<li><button class="identify-result" type="button" data-result-bird="${bird.id}">
    <span class="identify-result__image">${visual}</span>
    <span><strong>${escHtml(speciesName(bird))}</strong><em lang="la">${escHtml(bird.nameSci)}</em>
      <small>${escHtml(labels.join(' · '))}</small>${plumage ? `<small>${th(plumage)}</small>` : ''}
    </span>${appIcon('chevronRight')}
  </button></li>`;
}

export function renderIdentify(el, { identifyChoices, identifyOpen, identifyResults, identifyReturn, identifyScroll, rememberTarget, onSearchSelect } = {}) {
  let choices = normalizeChoices(identifyChoices);
  let showing = Boolean(identifyResults);
  el.innerHTML = `<article class="identify-screen">
    <header class="review-brand">
      <button type="button" aria-label="${th("Terug")}" data-feature-back>${appIcon('back')}</button>
      <img alt="" src="${assetUrl('icons/aviandra-emblem.svg')}" width="34" height="34">
      <span class="aviandra-wordmark">Aviandra</span>
    </header>
    <div class="identify-body">
      <div class="identify-heading"><h1 tabindex="-1">${th("Vogel vinden")}</h1><button type="button" data-identify-clear>${th("Wis keuzes")}</button>
        <p>${th("Kies wat je hebt gezien.")}</p></div>
      ${['size', 'colors', 'legs', 'bill'].map(group).join('')}
      <p class="identify-notice" role="status"></p>
      <div class="identify-folds">${group('tail')}${group('behavior')}</div>
      <section class="identify-results" aria-labelledby="identifyResultHeading" hidden></section>
    </div>
    <div class="identify-footer"><button type="button" class="identify-submit">${th("Toon mogelijke soorten")}</button></div>
  </article>`;

  const body = el.querySelector('.identify-body');
  const responses = el.querySelector('.identify-results');
  const notice = el.querySelector('.identify-notice');
  const folds = [...el.querySelectorAll('details')];
  for (const fold of folds) fold.open = identifyOpen?.includes?.(fold.dataset.collapse) ?? false;
  const persist = (returnBird = null) => rememberTarget?.({
    identifyChoices: choices, identifyResults: showing, identifyOpen: folds.filter(fold => fold.open).map(fold => fold.dataset.collapse),
    identifyReturn: returnBird, identifyScroll: body.scrollTop,
  });

  function draw(focus = false) {
    for (const control of el.querySelectorAll('[data-field]')) {
      const { field, key } = control.dataset;
      const active = field === 'colors' ? choices.colors.includes(key) : choices[field] === key;
      control.setAttribute('aria-pressed', String(active));
    }
    responses.hidden = !showing;
    if (!showing) return;
    const matches = identifyBirds(choices);
    const chosen = Object.keys(choices).length > 1 || choices.colors.length;
    const empty = th(chosen ? 'Geen onderbouwde soort gevonden. Pas je keuzes aan en probeer opnieuw.'
      : 'Kies minstens één kenmerk om mogelijke soorten te zien.');
    responses.innerHTML = `<h2 id="identifyResultHeading" tabindex="-1">${th("Mogelijke soorten")}</h2>
      ${matches.length ? `<p>${th("Op basis van gecontroleerde kenmerken uit de gids.")}</p><ul>${matches.map(m => resultMarkup(m, choices)).join('')}</ul>` : `<p>${empty}</p>`}`;
    if (focus) {
      const heading = responses.querySelector('h2');
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: 'start' });
    }
  }

  el.addEventListener('error', event => {
    if (event.target.matches('.identify-result__image img')) {
      event.target.hidden = true;
      event.target.nextElementSibling.hidden = false;
    }
  }, true);
  el.addEventListener('click', event => {
    const control = event.target.closest('button');
    if (!control) return;
    if (control.hasAttribute('data-feature-back')) { history.back(); return; }
    const { field, key, resultBird } = control.dataset;
    if (resultBird) {
      persist(resultBird);
      onSearchSelect?.({ route: 'species', speciesId: resultBird, returnToEntry: true });
      return;
    }
    notice.textContent = '';
    if (field === 'colors') {
      const picked = choices.colors.includes(key);
      if (!picked && choices.colors.length === 2) {
        notice.textContent = t("Kies maximaal twee kleuren. Wis eerst een geselecteerde kleur.");
        return;
      }
      choices.colors = picked ? choices.colors.filter(value => value !== key) : [...choices.colors, key];
      showing = false;
    } else if (field) {
      if (choices[field] === key) delete choices[field];
      else choices[field] = key;
      showing = false;
    } else if (control.hasAttribute('data-identify-clear')) {
      choices = { colors: [] };
      showing = false;
      notice.textContent = t("Keuzes gewist.");
    } else if (control.classList.contains('identify-submit')) showing = true;
    persist();
    draw(showing);
  });
  for (const fold of folds) fold.addEventListener('toggle', () => persist(identifyReturn));
  draw();
  if (Number.isFinite(identifyScroll)) body.scrollTop = identifyScroll;
  const returnTarget = identifyReturn && el.querySelector(`[data-result-bird="${CSS.escape(identifyReturn)}"]`);
  if (returnTarget) returnTarget.focus({ preventScroll: true });
  else if (!identifyResults) el.querySelector('h1').focus({ preventScroll: true });
}
