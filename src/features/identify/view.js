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
  ['white', 'Wit', '#f4f4f1'], ['gray', 'Grijs', '#9c9e9d'], ['black', 'Zwart', '#101111'],
  ['brown', 'Bruin', '#874625'], ['beige', 'Beige', '#e3c696'], ['yellow', 'Geel', '#ffcf2d'],
  ['orange', 'Oranje', '#ff871c'], ['red', 'Rood', '#c63532'], ['green', 'Groen', '#44872a'], ['blue', 'Blauw', '#3294e9'],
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

const steps = [
  { label: 'Formaat en poten', fields: ['size', 'legs'] },
  { label: 'Kleur verenkleed', fields: ['colors'] },
  { label: 'Snavel en staart', fields: ['bill', 'tailLength', 'tailShape'] },
  { label: 'Habitat', fields: ['habitat'] },
  { label: 'Gedrag', fields: ['behavior'] },
];
const allFields = steps.flatMap(step => step.fields);
const estimates = {
  size: 'Geschatte lichaamslengte, van snavelpunt tot staartpunt.',
  legs: 'Schat de zichtbare poten. Bij twijfel tellen andere kenmerken mee.',
};

function button(field, [key, label, detail]) {
  const art = field === 'colors'
    ? `<span class="identify-swatch" aria-hidden="true" style="--swatch:${detail}"></span>`
    : `<img class="identify-art" alt="" decoding="async" src="${assetUrl(`assets/identify/${field}-${key}.webp`)}">`;
  return `<button class="identify-choice" type="button" aria-pressed="false" data-field="${field}" data-key="${key}">
    ${art}<span class="identify-check" aria-hidden="true">${appIcon('check')}</span>
    <span class="identify-label">${th(label)}</span>${field === 'size' || field === 'legs' ? `<small>${detail}</small>` : ''}
  </button>`;
}

function choiceGrid(field, items, context = false) {
  return `<div class="identify-grid identify-grid--${field}${context ? ' identify-grid--context' : ''}">${items.map(item => button(field, item)).join('')}</div>`;
}

function group(field) {
  const [label, items] = groups[field];
  if (!items.length) return '';
  const isContext = field === 'habitat' || field === 'behavior';
  const limit = multiChoiceNotices[field];
  const heading = isContext ? '' : `<div class="identify-rule"><h3 id="identify-${field}">${th(label)}</h3>
    ${field === 'colors' ? `<small>${th('Max. 2 kleuren')}</small>` : ''}</div>`;
  const estimate = estimates[field] ? `<p class="identify-estimate">${th(estimates[field])}</p>` : '';
  return `<div class="identify-group" role="group" ${isContext ? `aria-label="${th(label)}"` : `aria-labelledby="identify-${field}"`}>
    ${heading}${isContext ? `<p class="identify-fold-hint">${th('Max. 2 keuzes')}</p>` : ''}
    ${choiceGrid(field, items, isContext)}${estimate}
    ${limit ? `<p class="identify-notice" data-limit-notice="${field}" role="status"></p>` : ''}</div>`;
}

function stepMarkup({ label, fields }, step) {
  const name = stepName(step);
  return `<section class="identify-step">
    <h2><button class="identify-step__toggle" id="identify-step-${step}" type="button" data-identify-step="${step}"
      aria-label="${th('{progress}: {name}', { progress: name, name: t(label) })}"
      aria-controls="identify-step-panel-${step}" aria-describedby="identify-step-summary-${step}" aria-expanded="false">
      <span class="identify-step__number" aria-hidden="true">${step + 1}</span>
      <span class="identify-step__label">${th(label)}<span class="identify-step__summary" id="identify-step-summary-${step}" hidden></span></span>
      ${appIcon('chevronDown')}
    </button></h2>
    <div class="identify-step__panel" id="identify-step-panel-${step}" role="region" aria-labelledby="identify-step-${step}" hidden>
      ${fields.map(group).join('')}
    </div>
  </section>`;
}

function stepName(step) {
  return t('Stap {step} van {total}', { step: step + 1, total: steps.length });
}

function selectedTraits(choices, fields) {
  return fields.flatMap(field => {
    const keys = [].concat(choices[field] ?? []);
    return keys.map(key => ({ field, key, label: t(options[field].get(key)) }));
  });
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

export function renderIdentify(el, { identifyChoices, identifyStep, identifyResults, identifyReturn, identifyScroll, rememberTarget, onSearchSelect } = {}) {
  let choices = normalizeChoices(identifyChoices);
  let step = Number.isInteger(identifyStep) && steps[identifyStep] ? identifyStep : 0;
  let showing = Boolean(identifyResults);
  el.innerHTML = `<article class="identify-screen">
    <header class="review-brand">
      <button type="button" aria-label="${th('Terug')}" data-feature-back>${appIcon('back')}</button>
      <img alt="" src="${assetUrl('icons/aviandra-emblem.webp')}" width="34" height="34">
      <span class="aviandra-wordmark">Aviandra</span>
    </header>
    <div class="identify-heading">
      <h1 tabindex="-1"></h1><button type="button" data-identify-clear>${th('Wis keuzes')}</button>
      <p class="identify-progress" aria-live="polite" aria-atomic="true"></p>
    </div>
    <div class="identify-body">
      <div class="identify-steps">${steps.map(stepMarkup).join('')}</div>
      <div class="identify-selection" hidden>
        <h2 hidden>${th('Jouw kenmerken')}</h2>
        <ul class="identify-chips" aria-label="${th('Jouw kenmerken')}"></ul>
      </div>
      <section class="identify-results" aria-label="${th('Mogelijke soorten')}" hidden></section>
    </div>
    <div class="identify-status sr-only" role="status"></div>
    <div class="identify-footer">
      <button type="button" class="identify-previous" data-identify-previous>${th('Terug')}</button>
      <button type="button" class="identify-submit" data-identify-next></button>
    </div>
  </article>`;

  const body = el.querySelector('.identify-body');
  const heading = el.querySelector('.identify-heading h1');
  const progress = el.querySelector('.identify-progress');
  const stepsList = el.querySelector('.identify-steps');
  const stepRows = [...stepsList.children];
  const selection = el.querySelector('.identify-selection');
  const chips = selection.querySelector('.identify-chips');
  const responses = el.querySelector('.identify-results');
  const status = el.querySelector('.identify-status');
  const previous = el.querySelector('[data-identify-previous]');
  const next = el.querySelector('[data-identify-next]');
  const notices = Object.fromEntries([...el.querySelectorAll('[data-limit-notice]')].map(element => [element.dataset.limitNotice, element]));
  const persist = (returnBird = null) => rememberTarget?.({
    identifyChoices: choices, identifyResults: showing, identifyStep: step,
    identifyReturn: returnBird, identifyScroll: body.scrollTop,
  });

  function focusInView(target) {
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function drawChoices() {
    for (const control of el.querySelectorAll('button[data-field]')) {
      const { field, key } = control.dataset;
      const active = multiChoiceNotices[field] ? choices[field].includes(key) : choices[field] === key;
      control.setAttribute('aria-pressed', String(active));
    }
    const selected = selectedTraits(choices, allFields);
    const listFormat = new Intl.ListFormat(localeId());
    for (const [index, row] of stepRows.entries()) {
      const summary = row.querySelector('.identify-step__summary');
      const labels = selected.filter(item => steps[index].fields.includes(item.field)).map(traitLabel);
      summary.hidden = index === step || labels.length === 0;
      summary.textContent = listFormat.format(labels);
    }
    chips.innerHTML = selected.map(trait => `<li><button type="button" class="identify-chip"
      data-remove-field="${trait.field}" data-remove-key="${trait.key}"
      aria-label="${th('Wis kenmerk {field}: {trait}', { field: t(groups[trait.field][0]), trait: trait.label })}">
      ${escHtml(traitLabel(trait))}<span aria-hidden="true">×</span></button></li>`).join('');
    selection.hidden = selected.length === 0;
    if (showing) drawResults(selected.length > 0);
  }

  function traitLabel({ field, label }) {
    return ['legs', 'bill', 'tailLength', 'tailShape'].includes(field) ? `${t(groups[field][0])}: ${label}` : label;
  }

  function drawResults(hasChoices) {
    const matches = identifyBirds(choices);
    status.textContent = t(matches.length === 1 ? '{count} mogelijke soort' : '{count} mogelijke soorten', { count: matches.length });
    if (matches.length) {
      responses.innerHTML = `<ul>${matches.map(match => resultMarkup(match, choices)).join('')}</ul>`;
      return;
    }
    const empty = hasChoices ? 'Geen onderbouwde soort gevonden. Pas je keuzes aan en probeer opnieuw.'
      : 'Kies minstens één kenmerk om mogelijke soorten te zien.';
    responses.innerHTML = `<p class="identify-empty" tabindex="-1">${th(empty)}</p>`;
  }

  function drawScreen() {
    heading.textContent = t(showing ? 'Mogelijke soorten' : 'Vogel vinden');
    progress.hidden = showing;
    progress.textContent = stepName(step);
    stepsList.hidden = showing;
    responses.hidden = !showing;
    selection.querySelector('h2').hidden = !showing;
    if (showing) responses.before(selection);
    else stepRows[step].after(selection);
    previous.hidden = showing || step === 0;
    next.textContent = t(showing ? 'Kenmerken aanpassen' : step === steps.length - 1 ? 'Toon mogelijke soorten' : 'Volgende');
    for (const [index, row] of stepRows.entries()) {
      const open = index === step;
      const toggle = row.querySelector('.identify-step__toggle');
      toggle.setAttribute('aria-expanded', String(open));
      if (open) toggle.setAttribute('aria-disabled', 'true');
      else toggle.removeAttribute('aria-disabled');
      row.querySelector('.identify-step__panel').hidden = !open;
    }
    drawChoices();
  }

  function goToStep(index) {
    showing = false;
    step = index;
    drawScreen();
    body.scrollTop = 0;
    const target = stepRows[index].querySelector('.identify-step__toggle');
    focusInView(target);
    persist();
  }

  function updateChoice(field, key, remove = false) {
    if (multiChoiceNotices[field]) {
      const selected = choices[field];
      const picked = selected.includes(key);
      if (!picked && selected.length === 2) {
        notices[field].textContent = t(multiChoiceNotices[field]);
        return;
      }
      choices[field] = remove || picked ? selected.filter(value => value !== key) : [...selected, key];
    } else if (remove || choices[field] === key) delete choices[field];
    else choices[field] = key;
    drawChoices();
    persist();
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
    const { field, key, resultBird, identifyStep: requestedStep, removeField, removeKey } = control.dataset;
    if (control.hasAttribute('data-feature-back')) {
      if (showing) goToStep(step);
      else history.back();
      return;
    }
    if (resultBird) {
      persist(resultBird);
      onSearchSelect?.({ route: 'species', speciesId: resultBird, returnToEntry: true });
      return;
    }
    for (const notice of Object.values(notices)) notice.textContent = '';
    status.textContent = '';
    if (requestedStep !== undefined) {
      if (Number(requestedStep) !== step) goToStep(Number(requestedStep));
    } else if (field) {
      updateChoice(field, key);
    } else if (removeField) {
      const position = [...chips.children].indexOf(control.parentElement);
      updateChoice(removeField, removeKey, true);
      const replacement = chips.children[Math.min(position, chips.children.length - 1)]?.firstElementChild;
      focusInView(replacement ?? (showing ? responses.querySelector('.identify-empty') ?? heading
        : stepRows[step].querySelector('.identify-step__toggle')));
    } else if (control.hasAttribute('data-identify-clear')) {
      choices = normalizeChoices();
      goToStep(0);
      status.textContent = t('Keuzes gewist.');
    } else if (control === previous) {
      goToStep(step - 1);
    } else if (control === next) {
      if (showing) goToStep(step);
      else if (step < steps.length - 1) goToStep(step + 1);
      else {
        showing = true;
        drawScreen();
        body.scrollTop = 0;
        heading.focus({ preventScroll: true });
        persist();
      }
    }
  });

  drawScreen();
  if (Number.isFinite(identifyScroll)) body.scrollTop = identifyScroll;
  const returnTarget = identifyReturn && el.querySelector(`[data-result-bird="${CSS.escape(identifyReturn)}"]`);
  if (returnTarget) returnTarget.focus({ preventScroll: true });
  else if (showing) heading.focus({ preventScroll: true });
  else focusInView(stepRows[step].querySelector('.identify-step__toggle'));
}
