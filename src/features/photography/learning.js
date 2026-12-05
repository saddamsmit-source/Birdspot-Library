import { appIcon } from '../../utils/icons.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { escHtml } from '../../utils/html.js';
import { DISTANCES, LIGHT_CHOICES, MOTIONS, displayValue, photoSettings } from './settings.js';

const LEVELS = ['Beginner', 'Geoefend', 'Ervaren'];
const THEMES = [
  { title: 'Licht & weer', icon: 'sun', lessons: [
    ['Zoek zacht licht', 'Probeer een rustig portret op een bewolkte dag. Stel scherp op het oog.', 'Gelijkmatig licht laat details in de donkere en lichte veren beter zien.'],
    ['Werk met zijlicht', 'Kies vanaf het pad een kijkhoek waarbij het licht van opzij op de vogel valt.', 'Zijlicht benadrukt de structuur van de veren. Controleer ook de beschaduwde kant.'],
    ['Bewaar detail in witte veren', 'Bekijk het histogram na een proefopname. Verlaag de belichting als grote delen van het witte kleed uitbijten.', 'Witte veren verliezen hun tekening wanneer de hooglichten verzadigen.'],
  ] },
  { title: 'Camera-instellingen', icon: 'camera', lessons: [
    ['Begin met de beweging', 'Kies Stilzittend of In vlucht en probeer de sluitertijd uit het startadvies.', 'Een kortere sluitertijd beperkt bewegingsonscherpte en vraagt meer licht.'],
    ['Kies hoeveel van de vogel scherp moet zijn', 'Sluit bij een dichtbij zittende vogel het diafragma één stap en vergelijk oog en snavel.', 'Een kleinere lensopening vergroot de scherptediepte. Auto ISO kan daarbij oplopen.'],
    ['Controleer de grens van je lens', 'Vergelijk twee sluitertijden voor dezelfde vliegroute en beoordeel de vleugels op ware grootte.', 'De bruikbare balans tussen beweging en ruis verschilt per lichtsituatie en camera.'],
  ] },
  { title: 'Scherpstellen', icon: 'eye', lessons: [
    ['Richt op het oog', 'Kies één scherpstelpunt op het zichtbare oog van een stilzittende vogel.', 'Een scherp oog geeft het portret een helder aandachtspunt.'],
    ['Volg de kop', 'Gebruik continue autofocus als de vogel beweegt. Houd het scherpstelgebied rond de kop.', 'Continue autofocus werkt de scherpstelafstand tijdens de beweging bij.'],
    ['Verklein het zoekgebied tussen takken', 'Wissel naar een klein scherpstelgebied als de camera steeds het riet of een tak kiest.', 'Minder voorgrond in het scherpstelgebied verkleint de kans dat de camera daarop scherpstelt.'],
  ] },
  { title: 'Vlucht & actie', icon: 'bird', lessons: [
    ['Kader de vlucht ruim', 'Volg een passerende vogel en houd ruimte vóór de snavel en rond de vleugelpunten.', 'Een ruimer kader geeft je meer tijd om de vogel te blijven volgen.'],
    ['Volg vóór je afdrukt', 'Volg de vogel met continue autofocus. Maak pas een korte serie als je de beweging volgt.', 'Bij een gelijkmatige volgbeweging blijft de vogel makkelijker in het kader.'],
    ['Kies een sluitertijd voor de vleugels', 'Maak twee korte series bij gelijk licht. Gebruik voor de tweede een kortere sluitertijd.', 'De vleugelpunten bewegen sneller dan de kop. Vergelijk beide series op het gewenste effect.'],
  ] },
  { title: 'Compositie & omgeving', icon: 'field', lessons: [
    ['Zoek een rustige achtergrond', 'Verplaats je een stap op het pad en kijk of lichte takken achter de kop uit beeld gaan.', 'Een rustige achtergrond maakt de vorm van de vogel beter zichtbaar.'],
    ['Geef de vogel kijkruimte', 'Maak vanaf dezelfde plek een krap en een ruim kader. Vergelijk wat de omgeving toevoegt.', 'Ruimte vóór de snavel leidt de blik het beeld in. Een ruimer kader toont ook het leefgebied.'],
    ['Laat het leefgebied meedoen', 'Neem water, riet of een tak mee als die iets vertellen over het gedrag van de vogel.', 'Een herkenbaar element uit de omgeving geeft de foto context.'],
  ] },
  { title: 'In het veld', icon: 'binoculars', lessons: [
    ['Wacht op de vogel', 'Blijf op een openbaar pad of in een kijkhut en fotografeer van afstand.', 'Een vogel die ongestoord blijft, houdt vaker zijn natuurlijke houding.'],
    ['Kies één plek en observeer', 'Let op welke tak of oever een vogel zelf geregeld gebruikt. Wacht daar op afstand.', 'Je kunt je kader voorbereiden en hoeft de vogel niet te volgen.'],
    ['Geef een alarmerende vogel ruimte', 'Stop en vergroot de afstand zodra een vogel op je aanwezigheid reageert.', 'Door ruimte te geven kan de vogel zijn natuurlijke gedrag hervatten.'],
  ] },
];

const QUESTIONS = [
  { key: 'motion', title: 'Hoe beweegt de vogel?', options: MOTIONS },
  { key: 'light', title: 'Welk licht heb je?', options: LIGHT_CHOICES.slice(1) },
  { key: 'distance', title: 'Hoe ver is de vogel?', options: DISTANCES },
];
const FLIGHT_QUESTION = {
  key: 'technique', title: 'Wat helpt om de beweging te bevriezen?',
  options: [['shutter', 'Kortere sluitertijd'], ['aperture', 'Kleiner diafragma'], ['iso', 'Lagere ISO']],
  correct: 'shutter', explanation: 'Een kortere sluitertijd beperkt bewegingsonscherpte.', theme: 3,
};
const PERCHED_QUESTION = {
  key: 'technique', title: 'Wat helpt om oog én snavel scherp te krijgen?',
  options: [['aperture', 'Kleiner diafragma'], ['shutter', 'Kortere sluitertijd'], ['iso', 'Lagere ISO']],
  correct: 'aperture', explanation: 'Een kleiner diafragma kan meer van kop en snavel scherp houden.', theme: 1,
};

export const COMPOSITION_PHOTO = 'assets/aviandra-intro-still.avif';
const FLIGHT_PHOTO = 'assets/species/sp081.webp';
export const CAMERA_THEME = 1;

function levelsMarkup(selected) {
  return `<div class="photography__choices" role="group" aria-label="Niveau">
    ${LEVELS.map((label, index) => `<button type="button" value="${index}" data-photo-level
      aria-pressed="${index === selected}">${label}</button>`).join('')}
  </div>`;
}

export function overviewMarkup(level) {
  return `<img class="photography__hero" src="${assetUrl(COMPOSITION_PHOTO)}" width="720" height="1280"
    alt="IJsvogel op een tak boven water">
  <section class="photography__learning" aria-labelledby="photoLearningTitle">
    <h2 id="photoLearningTitle">Niveau</h2>${levelsMarkup(level)}
    <h2 id="photoThemesTitle">Thema’s</h2>
    <div class="photography__themes" role="group" aria-labelledby="photoThemesTitle">
      ${THEMES.map(({ title, icon }, index) => `<button type="button" value="${index}" data-photo-theme>
        ${appIcon(icon)}<span>${title}</span></button>`).join('')}
    </div>
  </section>`;
}

export function themeMarkup(theme, level) {
  const {title, icon, lessons} = THEMES[theme];
  const [lesson, practice, reason] = lessons[level];
  const photo = assetUrl(COMPOSITION_PHOTO);
  return `<section class="photography__lesson" aria-labelledby="photoLessonTitle">
    <h2 id="photoLessonTitle" tabindex="-1">${title}</h2>
    ${levelsMarkup(level)}
    ${theme === 4 ? `<div class="photography__frames">
      <figure><div><img src="${photo}" alt="IJsvogel in een krap kader"></div><figcaption>Vogelportret</figcaption></figure>
      <figure><div><img src="${photo}" alt="Dezelfde ijsvogel met tak en water in beeld"></div><figcaption>Vogel in zijn omgeving</figcaption></figure>
    </div>` : ''}
    <section class="photography__card photography__exercise" aria-labelledby="photoExerciseTitle">
      <p class="photography__exercise-label">${appIcon(icon)} Probeer in het veld</p>
      <h3 id="photoExerciseTitle">${lesson}</h3><p>${practice}</p>
      <details class="photography__options"><summary>Waarom dit werkt ${appIcon('chevronDown')}</summary><p>${reason}</p></details>
    </section>
  </section>`;
}

export function adviceValues(advice) {
  const values = [['shutter','Sluitertijd'],['aperture','Diafragma'],['iso','ISO']];
  return `<dl class="photography__values" aria-label="Startadvies">${values.map(([key,label]) =>
    `<div><dt>${label}</dt><dd data-photo-${key}>${escHtml(displayValue(key,advice[key]))}</dd></div>`).join('')}</dl>`;
}

function situation(answers) {
  return QUESTIONS.map(({ key, options }) => options.find(([value]) => value === answers[key])?.[1]).filter(Boolean).join(' · ');
}

function situationMarkup(answers, speciesId) {
  const flying = answers.motion === 'flight';
  const name = flying ? 'Blauwe Reiger' : 'IJsvogel';
  const differentSpecies = speciesId && speciesId !== (flying ? 'sp081' : 'sp075');
  return `<figure class="photography__situation-image">
    <img src="${assetUrl(flying ? FLIGHT_PHOTO : COMPOSITION_PHOTO)}" alt="${name} ${flying ? 'in vlucht boven water' : 'op een tak'}">
    ${differentSpecies ? `<figcaption>Voorbeeld · ${name}</figcaption>` : ''}
  </figure><p class="photography__situation">${situation(answers)}</p>`;
}

export function mountQuiz(quiz, { profile, state, openTheme, eventOptions }) {
  const {answers} = state;
  const lastQuestion = () => answers.motion === 'flight' ? FLIGHT_QUESTION : PERCHED_QUESTION;
  const currentQuestion = () => [...QUESTIONS, lastQuestion()][state.step];

  function showQuestion(focus = false) {
    const question = currentQuestion();
    const selected = answers[question.key];
    quiz.innerHTML = `<section class="photography__question">
      <p class="photography__step">Vraag ${state.step + 1} van 4</p>
      <progress value="${state.step + 1}" max="4" aria-label="Quizvoortgang"></progress>
      ${state.step === 3 ? situationMarkup(answers,profile.speciesId) : ''}
      <h2 tabindex="-1" id="photoQuestion">${question.title}</h2>
      <div class="photography__answers" role="radiogroup" aria-labelledby="photoQuestion">
        ${question.options.map(([value, name]) => `<label><input type="radio" name="aviandra-photo-answer" value="${value}"
          data-quiz-answer${selected === value ? ' checked' : ''}><span>${name}</span></label>`).join('')}
      </div>
      <button type="button" class="photography__action photography__primary" data-quiz-next ${selected ? '' : 'disabled'}>
        ${state.step === 3 ? 'Bekijk advies' : 'Volgende vraag'}
      </button>
      ${state.step > 0 ? '<button type="button" class="photography__action photography__text-action" data-quiz-back>Vorige vraag</button>' : ''}
    </section>`;
    if (focus) quiz.querySelector('h2').focus();
  }

  function showResult(focus = false) {
    const advice = photoSettings({ ...profile, ...answers });
    const question = lastQuestion();
    quiz.innerHTML = `<section class="photography__result">
      <h2 tabindex="-1">Jouw startadvies</h2><p class="photography__situation">${situation(answers)}</p>
      ${adviceValues(advice)}
      <div class="photography__card photography__reason"><h3>Waarom deze keuze?</h3>
        <p>${answers.technique === question.correct ? question.explanation : `Probeer ${question.options.find(([key]) => key === question.correct)[1].toLowerCase()}. ${question.explanation}`}</p>
      </div>
      <button type="button" class="photography__action photography__primary" data-quiz-lesson>Bekijk ${THEMES[question.theme].title}</button>
      <button type="button" class="photography__action photography__text-action" data-quiz-reset>Pas situatie aan</button>
    </section>`;
    if (focus) quiz.querySelector('h2').focus();
  }

  quiz.addEventListener('change', event => {
    if (!event.target.matches('[data-quiz-answer]')) return;
    const {key} = currentQuestion();
    const {value} = event.target;
    if (key === 'motion' && answers.motion !== value) delete answers.technique;
    answers[key] = value;
    quiz.querySelector('[data-quiz-next]').disabled = false;
  }, eventOptions);
  quiz.addEventListener('click', event => {
    if (event.target.closest('[data-quiz-next]')) {
      if (state.step === 3) {
        state.result = true;
        showResult(true);
      } else {
        state.step++;
        showQuestion(true);
      }
    } else if (event.target.closest('[data-quiz-back], [data-quiz-reset]')) {
      state.step = event.target.closest('[data-quiz-back]') ? state.step - 1 : 0;
      state.result = false;
      showQuestion(true);
    } else if (event.target.closest('[data-quiz-lesson]')) {
      openTheme(lastQuestion().theme);
    }
  }, eventOptions);
  if (state.result) showResult();
  else showQuestion();
}
