import { localeId, speciesName, t, th } from '../../services/locale.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { escHtml } from '../../utils/html.js';
import { appIcon } from '../../utils/icons.js';
import { guideThumbnail } from '../species/detailSections.js';
import { identifyBirds, supportedTraitValues } from './match.js';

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
const tailLengths = [['short', 'Kort'], ['medium', 'Middellang'], ['long', 'Lang']];
const tailShapes = [['straight', 'Recht'], ['rounded', 'Afgerond'], ['pointed', 'Puntig'], ['forked', 'Gevorkt']];
const habitats = [
  ['woods', 'Bos'], ['parksGardens', 'Park & tuin'], ['towns', 'Stad & dorp'], ['farmland', 'Weide & akker'],
  ['freshwater', 'Zoet water & oever'], ['reedMarsh', 'Riet & moeras'], ['coast', 'Kust & wad'], ['heathDunes', 'Heide & duin'],
];
const behaviors = [
  ['swims', 'Zwemt'], ['wades', 'Waadt'], ['soars', 'Zweeft'], ['dives', 'Duikt'],
  ['climbsTrunk', 'Klimt langs een boomstam'], ['hovers', 'Hangt stil in de lucht (bidt)'],
  ['groundFeeds', 'Zoekt voedsel op de grond'], ['aerialInsects', 'Vangt insecten in de vlucht'],
];
const groups = {
  size: ['Formaat', sizes], colors: ['Kleur verenkleed', colors], legs: ['Poten', legs],
  bill: ['Snavelvorm', bills], tailLength: ['Staartlengte', tailLengths], tailShape: ['Staartvorm', tailShapes],
  habitat: ['Habitat', habitats], behavior: ['Gedrag', behaviors],
};
for (const field of ['tailLength', 'tailShape', 'habitat', 'behavior']) {
  const [label, items] = groups[field];
  const supported = supportedTraitValues(field);
  groups[field] = [label, items.filter(([key]) => supported.has(key))];
}
const options = Object.fromEntries(Object.entries(groups).map(([field, [, items]]) => [field, new Map(items)]));
const multiChoiceNotices = {
  colors: 'Kies maximaal twee kleuren. Wis eerst een geselecteerde kleur.',
  habitat: 'Kies maximaal twee habitats. Wis eerst een geselecteerd habitat.',
  behavior: 'Kies maximaal twee gedragingen. Wis eerst een geselecteerd gedrag.',
};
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
const tailIconPaths = {
  straight: 'M20 5H28L36 24H12Z',
  rounded: 'M20 5H28L36 22Q24 31 12 22Z',
  pointed: 'M20 5H28L35 19L24 28L13 19Z',
  forked: 'M20 5H28L36 26L24 19L12 26Z',
};
function traitIcon(field, key) {
  if (field === 'size') return `<svg viewBox="0 0 52 38" aria-hidden="true"><path fill="currentColor" d="${sizeIconPaths[key]}"/><path stroke="currentColor" fill="none" stroke-width="1.5" d="M25 25v6l6 2m4-10-2 8 5 2"/></svg>`;
  if (field === 'legs') {
    const y = { short: 21, medium: 15, long: 9, veryLong: 3 }[key];
    return `<svg viewBox="0 0 52 38" aria-hidden="true"><path d="M24 ${y} 18 31m-9 3 9-3 5 3M40 ${y} 35 31m-7 3 7-3 7 3" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  }
  if (field === 'bill') return `<svg viewBox="0 0 54 38" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M26 14c6-11 18-11 25-2M28 20l5 8"/><path d="${billIconPaths[key]}"/><circle cx="34" cy="12" r="1.7" fill="currentColor" stroke="none"/></svg>`;
  if (field === 'tailShape') return `<svg viewBox="0 0 48 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="${tailIconPaths[key]}"/></svg>`;
  return '';
}

function button(field, [key, label, detail]) {
  const art = field === 'colors'
    ? `<span class="identify-swatch" style="--swatch:${detail}"></span>`
    : traitIcon(field, key);
  const check = multiChoiceNotices[field] ? `<span class="identify-check">${appIcon('check')}</span>` : '';
  return `<button class="identify-choice" type="button" aria-pressed="false" data-field="${field}" data-key="${key}">
    ${art}${check}<span>${th(label)}</span>${field === 'size' || field === 'legs' ? `<small>${detail}</small>` : ''}
  </button>`;
}

function choiceGrid(field, items, wrap = false) {
  return `<div class="identify-grid identify-grid--${field}${wrap ? ' identify-grid--wrap' : ''}">${items.map(item => button(field, item)).join('')}</div>`;
}

function group(field) {
  const [label, items] = groups[field];
  return `<section class="identify-group" aria-labelledby="identify-${field}"><div class="identify-rule">
    <h2 id="identify-${field}">${th(label)}</h2>${field === 'colors' ? `<small>${th('Max. 2 kleuren')}</small>` : ''}
    </div>${choiceGrid(field, items)}${field === 'legs' ? ("<p class=\"identify-estimate\">" + th("Schat de zichtbare poten. Bij twijfel tellen andere kenmerken mee.") + "</p>") : ''}
    ${field === 'size' ? ("<p class=\"identify-estimate\">" + th("Geschatte lichaamslengte, van snavelpunt tot staartpunt.") + "</p>") : ''}</section>`;
}

function fold(id, label, content) {
  return `<details data-collapse="${id}"><summary>${th(label)}${appIcon('chevronDown')}</summary>
    <div>${content}</div></details>`;
}

function contextGroup(field) {
  const [label, items] = groups[field];
  if (!items.length) return '';
  return fold(field, label, `<div role="group" aria-label="${th(label)}">
    <p class="identify-fold-hint">${th('Max. 2 keuzes')}</p>${choiceGrid(field, items, true)}
    <p class="identify-limit" data-limit-notice="${field}" role="status"></p></div>`);
}

function tailGroup() {
  const sections = ['tailLength', 'tailShape'].map(field => {
    const [label, items] = groups[field];
    if (!items.length) return '';
    return `<section class="identify-tail-part" aria-labelledby="identify-${field}">
      <h3 id="identify-${field}">${th(label)}</h3>${choiceGrid(field, items)}</section>`;
  }).join('');
  return sections ? fold('tail', 'Staart', sections) : '';
}

function normalizeChoices(saved) {
  const found = {};
  for (const field of Object.keys(groups)) {
    const previousTail = field === 'tailLength' || field === 'tailShape' ? saved?.tail : undefined;
    const value = saved?.[field] ?? previousTail;
    if (multiChoiceNotices[field]) {
      const selected = [].concat(value ?? []);
      found[field] = [...new Set(selected.filter(key => options[field].has(key)))].slice(0, 2);
    } else if (options[field].has(value)) found[field] = value;
  }
  return found;
}

function resultMarkup({ bird, matches, contextMatches, plumage }, choices) {
  const photo = guideThumbnail(bird.id);
  const placeholder = `<span class="identify-missing">${appIcon('bird')}<small>${th("Foto ontbreekt")}</small></span>`;
  const visual = photo ? `<img alt="" loading="lazy" decoding="async" src="${escHtml(assetUrl(photo.thumb || photo.preview || photo.image))}"><span class="identify-missing" hidden>${appIcon('bird')}<small>${th("Foto ontbreekt")}</small></span>` : placeholder;
  const listFormat = new Intl.ListFormat(localeId());
  const labels = matches.map(field => {
    const matchedKeys = field === 'colors' ? choices.colors : contextMatches[field] ?? [choices[field]];
    const values = listFormat.format(matchedKeys.map(key => t(options[field].get(key))));
    return field === 'colors' ? values : `${t(groups[field][0])}: ${values}`;
  });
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
      <p class="identify-notice" data-limit-notice="colors" role="status"></p>
      <div class="identify-folds">${contextGroup('habitat')}${tailGroup()}${contextGroup('behavior')}</div>
      <section class="identify-results" aria-labelledby="identifyResultHeading" hidden></section>
    </div>
    <div class="identify-footer"><button type="button" class="identify-submit">${th("Toon mogelijke soorten")}</button></div>
  </article>`;

  const body = el.querySelector('.identify-body');
  const responses = el.querySelector('.identify-results');
  const notices = Object.fromEntries([...el.querySelectorAll('[data-limit-notice]')].map(element => [element.dataset.limitNotice, element]));
  const folds = [...el.querySelectorAll('details')];
  for (const fold of folds) fold.open = identifyOpen?.includes?.(fold.dataset.collapse) ?? false;
  const persist = (returnBird = null) => rememberTarget?.({
    identifyChoices: choices, identifyResults: showing, identifyOpen: folds.filter(fold => fold.open).map(fold => fold.dataset.collapse),
    identifyReturn: returnBird, identifyScroll: body.scrollTop,
  });

  function draw(focus = false) {
    for (const control of el.querySelectorAll('[data-field]')) {
      const { field, key } = control.dataset;
      const active = multiChoiceNotices[field] ? choices[field].includes(key) : choices[field] === key;
      control.setAttribute('aria-pressed', String(active));
    }
    responses.hidden = !showing;
    if (!showing) return;
    const matches = identifyBirds(choices);
    const chosen = Object.values(choices).some(value => Array.isArray(value) ? value.length : Boolean(value));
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
    for (const notice of Object.values(notices)) notice.textContent = '';
    if (multiChoiceNotices[field]) {
      const selection = choices[field];
      const picked = selection.includes(key);
      if (!picked && selection.length === 2) {
        notices[field].textContent = t(multiChoiceNotices[field]);
        return;
      }
      choices[field] = picked ? selection.filter(value => value !== key) : [...selection, key];
      showing = false;
    } else if (field) {
      if (choices[field] === key) delete choices[field];
      else choices[field] = key;
      showing = false;
    } else if (control.hasAttribute('data-identify-clear')) {
      choices = normalizeChoices();
      showing = false;
      notices.colors.textContent = t("Keuzes gewist.");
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
