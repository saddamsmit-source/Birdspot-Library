import { appIcon } from '../../utils/icons.js';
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

export function learningMarkup() {
  return `<section class="photography__card photography__learning" aria-labelledby="photoLearningTitle">
    <h2 id="photoLearningTitle">Tips oefenen</h2>
    <div class="photography__choices" role="group" aria-label="Niveau">
      ${LEVELS.map((label, index) => `<button type="button" value="${index}" data-photo-level aria-pressed="${index === 0}">${label}</button>`).join('')}
    </div>
    <div class="photography__themes" role="group" aria-label="Thema’s">
      ${THEMES.map(({ title, icon }, index) => `<button type="button" value="${index}" data-photo-theme
        aria-expanded="false" aria-controls="photoLesson">${appIcon(icon)} <span>${title}</span></button>`).join('')}
    </div>
    <div id="photoLesson" hidden></div>
  </section>`;
}

export function mountLearning(page, { profile, picture, eventOptions }) {
  const [tipsTab, quizTab] = page.querySelectorAll('.photography__tabs [role="tab"]');
  const [tips, quiz] = [page.querySelector('#photoTipsPanel'), page.querySelector('#photoQuizPanel')];
  const lesson = tips.querySelector('#photoLesson');
  let level = 0;
  let theme = null;
  let step = 0;
  const answers = {};

  function showTab(tab) {
    const inQuiz = tab === quizTab;
    for (const button of [tipsTab, quizTab]) {
      button.setAttribute('aria-selected', String(button === tab));
      button.tabIndex = button === tab ? 0 : -1;
    }
    tips.hidden = inQuiz;
    quiz.hidden = !inQuiz;
  }

  function showLesson() {
    tips.querySelectorAll('[data-photo-level]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.value) === level)));
    tips.querySelectorAll('[data-photo-theme]').forEach(button => button.setAttribute('aria-expanded', String(Number(button.value) === theme)));
    lesson.hidden = theme === null;
    if (lesson.hidden) return;
    const [title, practice, reason] = THEMES[theme].lessons[level];
    lesson.innerHTML = `<h3 tabindex="-1">${THEMES[theme].title}</h3>
      ${theme === 4 ? `<div class="photography__frames">
        <figure><img src="${picture}" alt="IJsvogel in een krap kader"><figcaption>Vogelportret</figcaption></figure>
        <figure><img src="${picture}" alt="IJsvogel met tak en water in beeld"><figcaption>Vogel en omgeving</figcaption></figure>
      </div>` : ''}
      <h4>${title}</h4><p>${practice}</p>
      <details class="photography__options"><summary>Waarom dit werkt ${appIcon('chevronDown')}</summary><p>${reason}</p></details>`;
  }

  function lastQuestion() { return answers.motion === 'flight' ? FLIGHT_QUESTION : PERCHED_QUESTION; }

  function showQuestion(focus = false) {
    const question = [...QUESTIONS, lastQuestion()][step];
    const selected = answers[question.key];
    quiz.innerHTML = `<section class="photography__card">
      <p class="photography__step">Vraag ${step + 1} van 4</p>
      <progress value="${step + 1}" max="4" aria-label="Quizvoortgang"></progress>
      <h2 tabindex="-1" id="photoQuestion">${question.title}</h2>
      <div class="photography__answers" role="group" aria-labelledby="photoQuestion">
        ${question.options.map(([value, name]) => `<button type="button" value="${value}" data-quiz-answer aria-pressed="${selected === value}">${name}</button>`).join('')}
      </div>
      <button type="button" class="photography__action photography__primary" data-quiz-next ${selected ? '' : 'disabled'}>
        ${step === 3 ? 'Bekijk advies' : 'Volgende vraag'}
      </button>
      ${step > 0 ? '<button type="button" class="photography__action" data-quiz-back>Vorige vraag</button>' : ''}
    </section>`;
    if (focus) quiz.querySelector('h2').focus();
  }

  function showResult() {
    const advice = photoSettings({ ...profile, ...answers });
    const question = lastQuestion();
    const labels = QUESTIONS.map(({ key, options }) => options.find(([value]) => value === answers[key])[1]);
    quiz.innerHTML = `<section class="photography__card">
      <h2 tabindex="-1">Jouw startadvies</h2><p>${labels.join(' · ')}</p>
      <dl class="photography__values">
        <div><dt>Sluitertijd</dt><dd>${advice.shutter}</dd></div>
        <div><dt>Diafragma</dt><dd>${displayValue('aperture', advice.aperture)}</dd></div>
        <div><dt>ISO</dt><dd>${displayValue('iso', advice.iso)}</dd></div>
      </dl>
      <div class="photography__reason"><h3>Waarom deze keuze?</h3>
        <p>${answers.technique === question.correct ? question.explanation : `Probeer ${question.options.find(([key]) => key === question.correct)[1].toLowerCase()}. ${question.explanation}`}</p>
        <p>${advice.tip}</p>
      </div>
      <button type="button" class="photography__action photography__primary" data-quiz-lesson>Bekijk ${THEMES[question.theme].title}</button>
      <button type="button" class="photography__action" data-quiz-reset>Pas situatie aan</button>
    </section>`;
    quiz.querySelector('h2').focus();
  }

  for (const tab of [tipsTab, quizTab]) {
    tab.addEventListener('click', () => showTab(tab), eventOptions);
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? tipsTab : event.key === 'End' ? quizTab : tab === tipsTab ? quizTab : tipsTab;
      showTab(next);
      next.focus();
    }, eventOptions);
  }
  tips.addEventListener('click', event => {
    const levelButton = event.target.closest('[data-photo-level]');
    const themeButton = event.target.closest('[data-photo-theme]');
    if (levelButton) { level = Number(levelButton.value); showLesson(); }
    if (themeButton) {
      const selected = Number(themeButton.value);
      theme = theme === selected ? null : selected;
      showLesson();
      if (theme !== null) lesson.querySelector('h3').focus();
    }
  }, eventOptions);
  quiz.addEventListener('click', event => {
    const answer = event.target.closest('[data-quiz-answer]');
    if (answer) {
      const key = [...QUESTIONS, lastQuestion()][step].key;
      if (key === 'motion' && answers.motion !== answer.value) delete answers.technique;
      answers[key] = answer.value;
      quiz.querySelectorAll('[data-quiz-answer]').forEach(button => button.setAttribute('aria-pressed', String(button === answer)));
      quiz.querySelector('[data-quiz-next]').disabled = false;
    } else if (event.target.closest('[data-quiz-next]')) {
      if (step === 3) showResult();
      else { step++; showQuestion(true); }
    } else if (event.target.closest('[data-quiz-back], [data-quiz-reset]')) {
      step = event.target.matches('[data-quiz-back]') ? step - 1 : 0;
      showQuestion(true);
    } else if (event.target.closest('[data-quiz-lesson]')) {
      theme = lastQuestion().theme;
      showTab(tipsTab);
      showLesson();
      lesson.querySelector('h3').focus();
    }
  }, eventOptions);
  showQuestion();
}
