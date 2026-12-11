import { t, th } from '../../services/locale.js';
import { appIcon } from '../../utils/icons.js';
import { escHtml } from '../../utils/html.js';
import { DISTANCES, LIGHT_CHOICES, MOTIONS, photoLightLabel, photoSettings } from './settings.js';
import { adviceValues } from './learning.js';
import { photographyImage } from './photos.js';

const LEVELS = ['Beginner', 'Geoefend', 'Ervaren'];
const SUBJECTS = ['Camera-instellingen', 'Compositie'];

const EXERCISES = [
  {
    id: 'flight-shutter', subject: 0, level: 0, theme: 3, lesson: 'wings',
    scene: 'Een vogel vliegt voorbij bij daglicht. Je wilt de vleugels scherp vastleggen.',
    image: 'flight', title: 'Wat helpt om de beweging te bevriezen?',
    options: [
      ['shutter', 'Kortere sluitertijd', 'Een kortere sluitertijd beperkt bewegingsonscherpte.'],
      ['aperture', 'Kleiner diafragma', 'Een kleiner diafragma verandert vooral hoeveel er scherp is in de diepte.'],
      ['iso', 'Lagere ISO', 'Een lagere ISO houdt de beweging van de vleugels niet tegen.'],
    ],
    suitable: ['shutter'],
  },
  {
    id: 'near-depth', subject: 0, level: 1, theme: 1, lesson: 'depth',
    scene: 'Een vogel zit dichtbij in voldoende licht. Je wilt het oog en de snavel scherp.',
    image: 'perched', title: 'Wat helpt om oog én snavel scherp te krijgen?',
    options: [
      ['aperture', 'Kleiner diafragma', 'Een kleiner diafragma kan meer van kop en snavel scherp houden.'],
      ['shutter', 'Kortere sluitertijd', 'Een kortere sluitertijd helpt vooral tegen bewegingsonscherpte.'],
      ['iso', 'Lagere ISO', 'Een lagere ISO vergroot de scherptediepte niet.'],
    ],
    suitable: ['aperture'],
  },
  {
    id: 'far-eye', subject: 0, level: 0, theme: 2, lesson: 'eye',
    scene: 'Een vogel zit stil en veraf bij daglicht. Je wilt een scherp portret.',
    image: 'perched', title: 'Waar stel je scherp op bij een stilzittende vogel veraf?',
    options: [
      ['eye', 'Op het oog', 'Het oog geeft de kijker een scherp aandachtspunt.'],
      ['ground', 'Op de grond', 'De grond kan scherp worden terwijl de vogel zacht blijft.'],
      ['background', 'Op de achtergrond', 'Het scherpstelpunt komt achter de vogel te liggen.'],
    ],
    suitable: ['eye'],
  },
  {
    id: 'low-aperture', subject: 0, level: 1, theme: 1, lesson: 'lens-limit',
    scene: 'Er is weinig licht. Je wilt meer licht op de sensor bij dezelfde sluitertijd.',
    title: 'Hoe geef je de camera meer licht bij dezelfde sluitertijd?',
    options: [
      ['open', 'Groter diafragma', 'Door een grotere lensopening valt meer licht op de sensor.'],
      ['aperture', 'Kleiner diafragma', 'Bij een kleinere lensopening bereikt minder licht de sensor.'],
      ['iso', 'Lagere ISO', 'Een lagere ISO laat geen extra licht door de lens.'],
    ],
    suitable: ['open'],
  },
  {
    id: 'composition-look-room', subject: 1, level: 1, theme: 4, lesson: 'look-room',
    scene: 'De vogel kijkt naar opzij. Kies de uitsnede die zijn blik meer ruimte geeft.',
    title: 'Welk kader geeft meer kijkruimte?',
    options: [
      ['portrait', 'Kader A', 'De snavel ligt dichter bij de rand van het kader.', 'composition-portrait'],
      ['habitat', 'Kader B', 'Vóór de snavel blijft meer ruimte over in de richting waarin de vogel kijkt.', 'composition-habitat'],
    ],
    suitable: ['habitat'],
  },
];

const SITUATION = [
  { key: 'motion', title: 'Hoe beweegt de vogel?', options: MOTIONS, photos: true },
  { key: 'distance', title: 'Hoe ver is de vogel?', options: DISTANCES },
  { key: 'light', title: 'Welk licht heb je?', options: LIGHT_CHOICES.slice(1) },
  { key: 'direction', title: 'Waar staat de zon?', options: [
    ['behind', 'Achter mij'], ['side', 'Van opzij'], ['backlit', 'Tegenlicht'], ['unknown', 'Weet ik niet'],
  ] },
];

function answersMarkup(question, selected, titleId) {
  return `<div class="photography__answers${question.photos || question.options.some(option => option[3]) ? ' photography__answers--photos' : ''}"
      role="radiogroup" aria-labelledby="${titleId}">
      ${question.options.map(([value, name, , media]) => {
        const image = media || (question.photos ? value : null);
        const description = media ? `aria-labelledby="photoAnswer-${value}" aria-describedby="photoFrame-${value}"` : '';
        return `<label>
          ${image ? photographyImage(image,'photography__answer-image',{decorative:true}) : ''}
          <span class="photography__answer-label"><input type="radio" name="${titleId}" value="${value}" ${description}${selected === value ? ' checked' : ''}>
            <span${media ? ` id="photoAnswer-${value}"` : ''}>${th(name)}</span></span>
          ${media ? `<span class="sr-only" id="photoFrame-${value}">${th(value === 'portrait'
            ? 'Grote vogelkop, snavel dicht bij de beeldrand.' : 'Kleinere vogel met water en riet vóór de snavel.')}</span>` : ''}
        </label>`;
      }).join('')}
    </div>`;
}

function progressMarkup(current, total, name) {
  const dots = Array.from({length:total},(_,index) =>
    `<span${index < current ? ' class="is-complete"' : ''}></span>`).join('');
  return `<progress class="sr-only" value="${current}" max="${total}" aria-label="${th(name)}"></progress>
    <div class="photography__progress" aria-hidden="true">${dots}</div>`;
}

function sceneMarkup(key) {
  return key ? photographyImage(key,'photography__situation-image') : '';
}

function paint(panel, markup, focus) {
  panel.innerHTML = markup;
  if (focus) panel.querySelector('h2')?.focus();
}

export function exerciseFlow(panel, { state, openTheme, onState, eventOptions }) {
  const questions = () => EXERCISES.filter(question => question.subject === state.subject && question.level === state.level);
  const currentQuestion = () => questions()[state.index];
  const pick = (key, labels, name) => `<label class="photography__select-label">${th(name)}
      <select data-exercise-config="${key}">
        ${labels.map((label, index) => `<option value="${index}"${state[key] === index ? ' selected' : ''}>${th(label)}</option>`).join('')}
      </select>
    </label>`;

  function render(focus = false) {
    const question = currentQuestion();
    const heading = state.stage === 'feedback' ? 'Waarom werkt dit?' : 'Oefenquiz';
    const title = `<h2 tabindex="-1">${th(heading)}</h2>`;
    if (['start','paused','done'].includes(state.stage) || !question) {
      const completed = state.stage === 'done';
      paint(panel,`<section class="photography__question">${title}
        ${completed ? `<p>${th('Oefening afgerond.')}</p>` : ''}
        ${pick('subject', SUBJECTS, 'Onderwerp')}${pick('level', LEVELS, 'Niveau')}
        ${questions().length ? `<button type="button" class="photography__action photography__primary" data-exercise-start>${th(state.stage === 'paused' ? 'Hervat oefening' : 'Start oefening')}</button>`
          : `<p role="status">${th('Op dit niveau zijn er voor dit onderwerp nog geen oefeningen. Kies een ander niveau of onderwerp.')}</p>`}
      </section>`,focus);
    } else if (state.stage === 'feedback') {
      const selected = question.options.find(([id]) => id === state.selected);
      const suitable = question.options.filter(([id]) => question.suitable.includes(id));
      const alternative = question.options.find(([id]) => !question.suitable.includes(id));
      const matched = question.suitable.includes(state.selected);
      const example = (matched ? selected[3] : suitable[0][3]) || question.image;
      paint(panel,`<section class="photography__result">${title}${sceneMarkup(example)}
        <div class="photography__card photography__reason">
          <h3>${th(matched ? 'Deze keuze past' : 'Een andere keuze past beter')}</h3>
          <p>${th('Jouw keuze')}: <strong>${th(selected[1])}</strong>. ${th(selected[2])}</p>
          ${matched
            ? `<p>${th(alternative[1])}: ${th(alternative[2])}</p>`
            : suitable.map(([, label, reason]) => `<p>${th(label)}: ${th(reason)}</p>`).join('')}
        </div>
        <a class="photography__lesson-link" href="?photoTheme=${question.theme}&amp;photoLesson=${question.lesson}" data-exercise-lesson>${th('Bekijk het thema')}</a>
        <button type="button" class="photography__action photography__primary" data-exercise-next>${th(state.index+1 < questions().length ? 'Volgende vraag' : 'Afronden')}</button>
      </section>`,focus);
    } else {
      paint(panel,`<section class="photography__question">${title}
        <p>${th(SUBJECTS[question.subject])} · ${th(LEVELS[question.level])}</p>
        <p class="photography__step">${th('Vraag {step} van {total}',{step:state.index+1,total:questions().length})}</p>
        ${sceneMarkup(question.image)}
        <p>${th(question.scene)}</p><h3 id="photoExerciseQuestion">${th(question.title)}</h3>
        ${answersMarkup(question,state.selected,'photoExerciseQuestion')}
        <button type="button" class="photography__action photography__primary" data-exercise-confirm${state.selected ? '' : ' disabled'}>${th('Bevestig antwoord')}</button>
      </section>`,focus);
    }
    onState();
  }

  panel.addEventListener('change', event => {
    const key = event.target.dataset.exerciseConfig;
    if (key) {
      state[key] = Number(event.target.value);
      state.stage = 'start';
      render();
      panel.querySelector(`[data-exercise-config="${key}"]`).focus({preventScroll:true});
    } else if (state.stage === 'question' && event.target.matches('input[type="radio"]')) {
      state.selected = event.target.value;
      panel.querySelector('[data-exercise-confirm]').disabled = false;
    }
  },eventOptions);
  panel.addEventListener('click', event => {
    if (event.target.closest('[data-exercise-lesson]')) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const {theme,lesson} = currentQuestion();
      openTheme(theme,lesson);
      return;
    }
    if (event.target.closest('[data-exercise-start]')) {
      if (state.stage === 'paused') state.stage = 'question';
      else Object.assign(state,{stage:'question',index:0,selected:null});
    }
    else if (event.target.closest('[data-exercise-confirm]')) state.stage = 'feedback';
    else if (event.target.closest('[data-exercise-next]')) {
      state.index++;
      state.stage = currentQuestion() ? 'question' : 'done';
      state.selected = null;
    } else return;
    render(true);
  },eventOptions);

  return {
    render,
    inner: () => state.stage === 'question' || state.stage === 'feedback',
    back() {
      if (state.stage === 'feedback') state.stage = 'question';
      else if (state.stage === 'question') state.stage = 'paused';
      else return false;
      render(true);
      return true;
    },
  };
}

export function adviceFlow(panel, { profile, state, weatherContext, onState, eventOptions, goTo, goalRule }) {
  const {answers} = state;
  function questions() {
    return goalRule?.applies(answers) ? [...SITUATION, goalRule.question] : SITUATION;
  }

  let resultWarning;

  function showResult(focus = false) {
    const context = weatherContext();
    resultWarning = context.warning;
    const result = context.warning ? null : photoSettings({...profile,motion:answers.motion,light:answers.light,
      distance:answers.distance,wind:context.wind});
    const advice = result && questions().length > SITUATION.length ? goalRule.adjust(result,answers) : result;
    const situation = questions().map(({key,options}) =>
      options.find(([value]) => value === answers[key])?.[1]).filter(Boolean).map(label => t(label)).join(' · ');
    const source = state.source === 'weather' ? state.weatherLabel : t('zelf gekozen');
    const fallback = t(context.warning ? 'Wacht op veilig weer' : 'Kies de ontbrekende gegevens');
    paint(panel,`<section class="photography__result">
      <h2 tabindex="-1">${th('Jouw startadvies')}</h2>
      <div>${sceneMarkup(answers.motion)}<p class="photography__situation">${escHtml(situation)}</p></div>
      <p class="photography__light-source">${th('Lichtbron')}: ${escHtml(source)}</p>
      ${adviceValues(advice || {shutter:fallback,aperture:fallback,iso:fallback},true)}
      ${context.warning ? `<p role="status">${th(context.warning)}</p>` : ''}
      ${advice ? `<details class="photography__options photography__card photography__reason">
        <summary>${th('Scherpstellen')}${appIcon('chevronDown')}</summary><p>${th(advice.tip)}</p>
      </details>
      <details class="photography__options photography__card photography__reason">
        <summary>${th('Controleer je proefopname')}${appIcon('chevronDown')}</summary><p>${th('Vergroot de proefopname en controleer of het oog scherp is.')}</p>
      </details>` : ''}
      <button type="button" class="photography__action photography__text-action" data-advice-adjust>${th('Pas situatie aan')}</button>
    </section>`,focus);
  }

  function render(focus = false) {
    const steps = questions();
    if (steps.length === SITUATION.length && goalRule) delete answers[goalRule.question.key];
    state.step = Math.max(0,Math.min(state.step,steps.length-1));
    const missing = steps.findIndex(({key,options}) => !options.some(([value]) => value === answers[key]));
    if (missing !== -1 && (state.result || state.step > missing)) {
      state.result = false;
      state.step = missing;
    }
    if (state.result) {
      showResult(focus);
      onState();
      return;
    }
    const question = steps[state.step];
    const current = state.step + 1;
    const selected = answers[question.key];
    const context = weatherContext();
    paint(panel,`<section class="photography__question">
      <p>${th('Sneladvies')}</p>
      <p class="photography__step">${th('Stap {step} van {total}',{step:current,total:steps.length})}</p>
      ${progressMarkup(current,steps.length,'Voortgang sneladvies')}
      ${state.step ? sceneMarkup(answers.motion) : ''}
      <h2 id="photoAdviceQuestion" tabindex="-1">${th(question.title)}</h2>
      ${answersMarkup(question,selected,'photoAdviceQuestion')}
      ${question.key === 'light' ? weatherMarkup(context) : ''}
      <button type="button" class="photography__action photography__primary" data-advice-next${selected ? '' : ' disabled'}>${th(current === steps.length ? 'Bekijk advies' : 'Volgende')}</button>
      ${state.step ? `<button type="button" class="photography__action photography__text-action" data-advice-back>${th('Vorige vraag')}</button>` : ''}
    </section>`,focus);
    onState();
  }

  function weatherMarkup(context) {
    return `<div class="photography__weather-choice">
      ${context.warning ? `<p role="status">${th(context.warning)}</p>` : ''}
      ${context.light ? `<button type="button" class="photography__action photography__text-action" data-advice-weather>
        ${th('Gebruik weer: {light}',{light:t(photoLightLabel(context.light))})}</button><p>${escHtml(context.label)}</p>` : ''}
    </div>`;
  }

  function back() {
    if (!state.result && !state.step) return false;
    history.back();
    return true;
  }

  panel.addEventListener('change',event => {
    if (!event.target.matches('input[type="radio"]')) return;
    const {key} = questions()[state.step];
    answers[key] = event.target.value;
    if (key === 'light') state.source = 'manual';
    panel.querySelector('[data-advice-next]').disabled = false;
  },eventOptions);
  panel.addEventListener('click',event => {
    if (event.target.closest('[data-advice-next]')) {
      const last = state.step+1 === questions().length;
      goTo(last ? state.step : state.step+1,last);
      return;
    } else if (event.target.closest('[data-advice-weather]')) {
      const context = weatherContext();
      if (!context.light) return;
      answers.light = context.light;
      state.source = 'weather';
      state.weatherLabel = context.label;
    } else if (event.target.closest('[data-advice-back]')) {
      back();
      return;
    } else if (event.target.closest('[data-advice-adjust]')) {
      goTo(0,false);
      return;
    } else return;
    render(true);
  },eventOptions);

  return {
    render, back,
    inner: () => state.result || state.step > 0,
    refresh() {
      const choice = panel.querySelector('.photography__weather-choice');
      const context = weatherContext();
      if (choice && !choice.contains(document.activeElement)) choice.outerHTML = weatherMarkup(context);
      if (state.result && resultWarning !== context.warning) showResult(panel.contains(document.activeElement));
    },
  };
}
