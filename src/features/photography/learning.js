import { th } from '../../services/locale.js';
import { appIcon } from '../../utils/icons.js';
import { displayValue } from './settings.js';
import { photographyImage } from './photos.js';

const LEVELS = ['Beginner', 'Geoefend', 'Ervaren'];
const THEMES = [
  { title: 'Licht & weer', icon: 'sun', photo: 'light', lessons: [
    ['Zoek zacht licht', 'Probeer een rustig portret op een bewolkte dag. Stel scherp op het oog.', 'Gelijkmatig licht laat details in de donkere en lichte veren beter zien.'],
    ['Werk met zijlicht', 'Kies vanaf het pad een kijkhoek waarbij het licht van opzij op de vogel valt.', 'Zijlicht benadrukt de structuur van de veren. Controleer ook de beschaduwde kant.'],
    ['Bewaar detail in witte veren', 'Bekijk het histogram na een proefopname. Verlaag de belichting als grote delen van het witte kleed uitbijten.', 'Witte veren verliezen hun tekening wanneer de hooglichten verzadigen.'],
  ] },
  { title: 'Camera-instellingen', icon: 'camera', photo: 'camera', lessons: [
    ['Begin met de beweging', 'Kies Stilzittend of In vlucht en probeer de sluitertijd uit het startadvies.', 'Een kortere sluitertijd beperkt bewegingsonscherpte en vraagt meer licht.'],
    ['Kies hoeveel van de vogel scherp moet zijn', 'Sluit bij een dichtbij zittende vogel het diafragma één stap en vergelijk oog en snavel.', 'Een kleinere lensopening vergroot de scherptediepte. Auto ISO kan daarbij oplopen.'],
    ['Controleer de grens van je lens', 'Vergelijk twee sluitertijden voor dezelfde vliegroute en beoordeel de vleugels op ware grootte.', 'De bruikbare balans tussen beweging en ruis verschilt per lichtsituatie en camera.'],
  ] },
  { title: 'Scherpstellen', icon: 'eye', photo: 'focus', lessons: [
    ['Richt op het oog', 'Kies één scherpstelpunt op het zichtbare oog van een stilzittende vogel.', 'Een scherp oog geeft het portret een helder aandachtspunt.'],
    ['Volg de kop', 'Gebruik continue autofocus als de vogel beweegt. Houd het scherpstelgebied rond de kop.', 'Continue autofocus werkt de scherpstelafstand tijdens de beweging bij.'],
    ['Verklein het zoekgebied tussen takken', 'Wissel naar een klein scherpstelgebied als de camera steeds het riet of een tak kiest.', 'Minder voorgrond in het scherpstelgebied verkleint de kans dat de camera daarop scherpstelt.'],
  ] },
  { title: 'Vlucht & actie', icon: 'bird', photo: 'action', lessons: [
    ['Kader de vlucht ruim', 'Volg een passerende vogel en houd ruimte vóór de snavel en rond de vleugelpunten.', 'Een ruimer kader geeft je meer tijd om de vogel te blijven volgen.'],
    ['Volg vóór je afdrukt', 'Volg de vogel met continue autofocus. Maak pas een korte serie als je de beweging volgt.', 'Bij een gelijkmatige volgbeweging blijft de vogel makkelijker in het kader.'],
    ['Kies een sluitertijd voor de vleugels', 'Maak twee korte series bij gelijk licht. Gebruik voor de tweede een kortere sluitertijd.', 'De vleugelpunten bewegen sneller dan de kop. Vergelijk beide series op het gewenste effect.'],
  ] },
  { title: 'Compositie & omgeving', icon: 'camera', photo: 'composition', lessons: [
    ['Zoek een rustige achtergrond', 'Verplaats je een stap op het pad en kijk of lichte takken achter de kop uit beeld gaan.', 'Een rustige achtergrond maakt de vorm van de vogel beter zichtbaar.'],
    ['Geef de vogel kijkruimte', 'Maak vanaf dezelfde plek een krap en een ruim kader. Vergelijk wat de omgeving toevoegt.', 'Ruimte vóór de snavel leidt de blik het beeld in. Een ruimer kader toont ook het leefgebied.'],
    ['Laat het leefgebied meedoen', 'Neem water, riet of een tak mee als die iets vertellen over het gedrag van de vogel.', 'Een herkenbaar element uit de omgeving geeft de foto context.'],
  ] },
  { title: 'In het veld', icon: 'binoculars', photo: 'field', lessons: [
    ['Wacht op de vogel', 'Blijf op een openbaar pad of in een kijkhut en fotografeer van afstand.', 'Een vogel die ongestoord blijft, houdt vaker zijn natuurlijke houding.'],
    ['Kies één plek en observeer', 'Let op welke tak of oever een vogel zelf geregeld gebruikt. Wacht daar op afstand.', 'Je kunt je kader voorbereiden en hoeft de vogel niet te volgen.'],
    ['Geef een alarmerende vogel ruimte', 'Stop en vergroot de afstand zodra een vogel op je aanwezigheid reageert.', 'Door ruimte te geven kan de vogel zijn natuurlijke gedrag hervatten.'],
  ] },
];

export const CAMERA_THEME = 1;

const SUBTOPICS = [
  [['soft-light', 'Zacht licht'], ['sidelight', 'Zijlicht'], ['white-feathers', 'Detail in witte veren']],
  [['movement', 'Sluitertijd'], ['depth', 'Diafragma'], ['lens-limit', 'Lensgrenzen']],
  [['eye', 'Oog'], ['head', 'Volgen'], ['foreground', 'Voorgrond']],
  [['frame', 'Kader'], ['tracking', 'Timing'], ['wings', 'Vleugelbeweging']],
  [['background', 'Achtergrond'], ['look-room', 'Kijkruimte'], ['habitat', 'Vogel in zijn omgeving']],
  [['distance', 'Afstand'], ['observation', 'Observeren'], ['disturbance', 'Verstoring']],
];

export function themeTitle(theme) {
  return THEMES[theme]?.title;
}

export function levelForLesson(theme, id) {
  return SUBTOPICS[theme]?.findIndex(([lessonId]) => lessonId === id) ?? -1;
}

function levelsMarkup(selected) {
  return `<div class="photography__choices" role="group" aria-label="${th("Niveau")}">
    ${LEVELS.map((label, index) => `<button type="button" value="${index}" data-photo-level
      aria-pressed="${index === selected}">${th(label)}</button>`).join('')}
  </div>`;
}

export function overviewMarkup(level) {
  return `${photographyImage('intro','photography__hero')}
  <section class="photography__learning" aria-labelledby="photoLearningTitle">
    <h2 id="photoLearningTitle">${th("Niveau")}</h2>${levelsMarkup(level)}
    <h2 id="photoThemesTitle">${th("Thema’s")}</h2>
    <div class="photography__themes" role="group" aria-labelledby="photoThemesTitle">
      ${THEMES.map(({ title, photo }, index) => `<button type="button" value="${index}" data-photo-theme>
        ${photographyImage(photo,'photography__theme-image',{decorative:true,lazy:true})}<span>${th(title)}</span></button>`).join('')}
    </div>
  </section>`;
}

export function themeMarkup(theme, level, openedLesson) {
  const {title, icon, photo, lessons} = THEMES[theme];
  const [lesson, practice, reason] = lessons[level];
  const subtopics = SUBTOPICS[theme].map(([id, label], index) => ({id, label, index}));
  if (theme === 4) [subtopics[0], subtopics[1]] = [subtopics[1], subtopics[0]];
  return `<section class="photography__lesson" aria-label="${th(title)}">
    <h2 id="photoLessonLevel">${th("Niveau")}</h2>
    ${levelsMarkup(level)}
    ${theme === 4 ? `<div class="photography__frames">
      <figure>${photographyImage('composition-portrait','photography__frame')}<figcaption>${th('Vogelportret')}</figcaption></figure>
      <figure>${photographyImage('composition-habitat','photography__frame')}<figcaption>${th('Vogel in zijn omgeving')}</figcaption></figure>
    </div>` : `<figure class="photography__theme-feature">${photographyImage(photo,'photography__hero photography__hero--lesson')}<figcaption>${th(title)}</figcaption></figure>`}
    <h2>${th('Subonderwerpen')}</h2>
    <div class="photography__subtopics">
      ${subtopics.map(({id, label, index}) => `<button type="button" class="photography__action photography__text-action" value="${id}" data-photo-lesson
        aria-current="${index === level}" aria-controls="photoFieldTask">${th(label)}
        ${index === level ? '' : `<small>${th(LEVELS[index])}</small>`}${appIcon('chevronRight')}</button>`).join('')}
    </div>
    <details id="photoFieldTask" class="photography__field-task"${openedLesson ? ' open' : ''}>
      <summary class="photography__action photography__primary">${appIcon('binoculars')}${th("Probeer in het veld")}</summary>
      <section class="photography__card photography__exercise" aria-labelledby="photoExerciseTitle">
        ${appIcon(icon)}
        <div><h3 id="photoExerciseTitle" tabindex="-1">${th(lesson)}</h3><p>${th(practice)}</p></div>
      </section>
      <details class="photography__options photography__card photography__why"${openedLesson ? ' open' : ''}>
        <summary>${th('Waarom dit werkt')} ${appIcon('chevronDown')}</summary><p>${th(reason)}</p>
      </details>
    </details>
  </section>`;
}

export function adviceValues(advice, fallback = false) {
  const values = [['shutter','Sluitertijd'],['aperture','Diafragma'],['iso','ISO']];
  return `<dl class="photography__values" aria-label="${th("Startadvies")}">${values.map(([key,label]) =>
    `<div><dt>${th(label)}</dt><dd data-photo-${key}>${th(fallback && !advice.tip ? advice[key] : displayValue(key,advice[key]))}</dd></div>`).join('')}</dl>`;
}
