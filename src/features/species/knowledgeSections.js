import { activeLanguage, guideCopy, speciesName, th } from '../../services/locale.js';
/**
 * Birdspot Library — weergave van kennisprofielen (contract v0.1, proef 10-11-2026).
 * Niveau 1 "Snel herkennen": samenvatting, het belangrijkste kritische kenmerk, 3–5 veldkenmerken met
 * betrouwbaarheid en een waarschuwing. Gelijkende soorten staan op één plek: onder "Lijkt op" (similarExtra).
 * Niveau 2: uitklapbare secties.
 * Pure render-functies; soorten zonder profiel krijgen niets (de bestaande kaart blijft ongewijzigd).
 * Bronnen blijven intern per bewering traceerbaar; alleen verplichte credits worden in andere UI-onderdelen getoond.
 */
import { KNOWLEDGE } from '../../data/speciesKnowledge.js';
import { SPECIES } from '../../data/species.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byId = new Map(SPECIES.map(s => [s.id, s]));
const REL = {
  'doorslaggevend': ['Doorslaggevend', 'strong'],
  'ondersteunend': ['Helpt', 'support'],
  'onbetrouwbaar-alleen': ['Niet alleen op vertrouwen', 'weak'],
};

export const knowledgeFor = id => KNOWLEDGE[id] || null;


function relPill(rel) {
  const [label, kind] = REL[rel] || [rel, 'support'];
  return `<span class="kb-rel kb-rel--${kind}">${th(label)}</span>`;
}

function name(id) {
  return speciesName(byId.get(id)) || id;
}

/**
 * Gelijkende soorten uit het kennisprofiel die nog géén eigen vergelijkingskaart hebben (UX-besluit
 * 10-11-2026: één vergelijkingsplek onder "Lijkt op", geen dubbele kaarten of chips). Soorten die al een
 * vergelijkingskaart of vluchtvergelijking hebben worden hier overgeslagen; die kaart heeft zelf de
 * knop "Open …". Zelfde knopstijl als de bestaande vergelijkingskaarten.
 */
export function similarExtra(s, covered = new Set(), fallback = []) {
  const profile = knowledgeFor(s.id);
  const own = profile?.similar || [];
  const list = [...own, ...fallback.filter(x => !own.some(y => y.id === x.id))]
    .filter(x => !covered.has(x.id));
  if (!list.length) return '';
  const cls = profile ? 'kb-similar' : 'sd-similar-links';
  const marker = profile ? 'data-kb-similar' : 'data-text-similar';
  return `<div class="${cls}" ${marker}>${list.map(x => `<div class="${cls}__item">
      <div><strong>${esc(name(x.id))}</strong><p>${guideCopy(x.why)}</p></div>
      <button type="button" class="sd-compare-open" data-compare-species="${esc(x.id)}">${th("Open")} ${esc(name(x.id))}<span aria-hidden="true"> →</span></button>
    </div>`).join('')}</div>`;
}

function topCritical(k) {
  const list = k.critical || [];
  return list.find(c => c.reliability === 'doorslaggevend' && c.vs?.length) ||
    list.find(c => c.reliability === 'doorslaggevend') || list[0] || null;
}

// Tekst over de vergelijkingssoort. Begint die al met een eigen aanduiding ("Tjiftjaf: …",
// "Jonge Havik: …") dan wordt de soortnaam niet nog eens voorgezet.
const hasLead = text => /^[^.:]{2,40}: /.test(text);
// In de kaart staat de soortnaam al in <dt>; een gelijke voorloop in de tekst valt dan weg.
function dropName(c) {
  const lead = c.vs?.length ? `${byId.get(c.vs[0])?.nameNL}: ` : null;
  return lead && c.other.startsWith(lead) ? c.other.slice(lead.length) : c.other;
}
function otherLine(c) {
  const text = guideCopy(c.other);
  return hasLead(c.other) || !c.vs?.length ? text : `${esc(c.vs.map(name).join(', '))}: ${text}`;
}

/** Niveau 1 — staat direct onder de maten, vóór de fotosecties. Volgorde: samenvatting →
 * kritisch kenmerk → veldkenmerken → let op (kritisch kenmerk eerst, zodat
 * het op 390 px binnen het eerste scherm van de tab valt). */
export function quickPanel(s) {
  const k = knowledgeFor(s.id);
  if (!k) return '';
  const crit = topCritical(k);
  const mark = m => `<li class="kb-mark">${relPill(m.reliability)}<span>${guideCopy(m.text)}</span></li>`;
  const all = k.keyMarks || [];
  // Kwaliteitsnorm v1.10 §2.3.B.3: alleen profielen met quickPrimary tonen max. 3 primaire punten
  // (kritisch kenmerk + 1–2 keyMarks); de overige keyMarks blijven ingeklapt in hetzelfde paneel.
  // Zonder quickPrimary is de uitvoer ongewijzigd.
  const primary = Array.isArray(k.quickPrimary) ? k.quickPrimary.map(i => all[i]).filter(Boolean) : all;
  const rest = Array.isArray(k.quickPrimary) ? all.filter((_, i) => !k.quickPrimary.includes(i)) : [];
  const marks = primary.map(mark).join('');
  const more = rest.length ? `<details class="kb-more-marks" data-kb-more-marks><summary>${th("Meer kenmerken")} <span class="kb-count">${rest.length}</span></summary><ul class="kb-marks">${rest.map(mark).join('')}</ul></details>` : '';
  const critical = crit ? `<div class="kb-critical" data-kb-critical>
      <strong>${th('Kritisch kenmerk')} · ${guideCopy(crit.feature)}</strong>
      <p>${guideCopy(crit.this)}</p>
      ${crit.vs?.length && crit.other !== '—' ? `<p class="kb-vs">${otherLine(crit)}</p>` : ''}
      ${relPill(crit.reliability)}
    </div>` : '';
  const caution = k.caution ? `<p class="kb-caution"><strong>${th("Let op")}</strong> ${guideCopy(k.caution.text)}</p>` : '';
  return `<section class="kb-quick" aria-label="${th("Snel herkennen")}" data-kb="${esc(s.id)}">
    <h3 class="sd-h">${th("Snel herkennen")}</h3>
    <p class="kb-summary">${guideCopy(k.summary.text)}</p>
    ${critical}
    <ul class="kb-marks">${marks}</ul>
    ${more}${caution}
  </section>`;
}

function acc(id, title, body, count) {
  if (!body) return '';
  return `<details class="kb-acc" data-kb-section="${esc(id)}"><summary><span>${th(title)}</span>${count ? `<span class="kb-count">${count}</span>` : ''}</summary><div class="kb-acc__body">${body}</div></details>`;
}

function items(list, labels = {}) {
  if (!list?.length) return '';
  return '<ul class="kb-list">' + list.map(it =>
    `<li>${labels[it.kind || it.topic] ? `<b>${th(labels[it.kind || it.topic])}</b> ` : ''}${guideCopy(it.text)}</li>`).join('') + '</ul>';
}

function criticalCards(k, filter = () => true) {
  const list = (k.critical || []).filter(filter);
  if (!list.length) return '';
  return list.map(c => `<article class="kb-crit-card">
    <header><strong>${guideCopy(c.feature)}</strong>${relPill(c.reliability)}</header>
    <dl>
      <dt>${th("Waar kijken")}</dt><dd>${guideCopy(c.where)}</dd>
      <dt>${th("Deze soort")}</dt><dd>${guideCopy(c.this)}</dd>
      ${c.other !== '—' ? `<dt>${c.vs?.length ? esc(c.vs.map(name).join(', ')) : th('Andere soorten')}</dt><dd>${guideCopy(activeLanguage().id === 'nl' ? dropName(c) : c.other)}</dd>` : ''}
      <dt>${th("Bruikbaar als")}</dt><dd>${guideCopy(c.conditions)}</dd>
      <dt>${th("Uitzonderingen")}</dt><dd>${guideCopy(c.exceptions)}</dd>
      <dt>${th("Maakt sterker")}</dt><dd>${guideCopy(c.supporting)}</dd>
    </dl>
    
  </article>`).join('');
}

const pick = (list, topics) => (list || []).filter(it => topics.includes(it.topic));

/** Niveau 2, tab Herkenning — onder de vergelijkingen, vóór zang en roep. */
export function recognitionDetails(s) {
  const k = knowledgeFor(s.id);
  if (!k) return '';
  const parts = [
    // Kritische kenmerken mét vergelijkingssoort staan onder "Lijkt op" (criticalDetails); hier alleen de overige.
    acc('kritisch-overig', 'Kritische kenmerken', criticalCards(k, c => !c.vs?.length), (k.critical || []).filter(c => !c.vs?.length).length),
    acc('herkenning', 'Uitgebreide herkenning', items(pick(k.detail, ['bouw', 'kleed', 'gedrag', 'variatie']),
      { bouw: 'Bouw', kleed: 'Kleed', gedrag: 'Gedrag', variatie: 'Variatie' })),
    acc('geslacht-leeftijd', 'Mannetje, vrouwtje en juveniel', items(pick(k.detail, ['geslacht', 'leeftijd']),
      { geslacht: 'Geslacht', leeftijd: 'Leeftijd' })),
    acc('vlucht', 'Vluchtkenmerken', items(pick(k.detail, ['vlucht']))),
  ].join('');
  if (!parts) return '';
  return `<section class="kb-more" aria-label="${th("Determinatie in detail")}"><h3 class="sd-h">${th("Determinatie in detail")}</h3>${parts}</section>`;
}

/** FQA-03 (10-11-2026): kritische determinatieverschillen met een vergelijkingssoort, binnen de ene sectie "Lijkt op". */
export function criticalDetails(s) {
  const k = knowledgeFor(s.id);
  if (!k) return '';
  const withVs = (k.critical || []).filter(c => c.vs?.length);
  return withVs.length ? acc('kritisch', 'Kritische determinatieverschillen', criticalCards(k, c => c.vs?.length), withVs.length) : '';
}

export function guideFieldNotes(s) {
  const k = knowledgeFor(s.id);
  if (!k) return '';
  const summary = k.summary.text === s.fieldmarks ? '' : `<p>${guideCopy(k.summary.text)}</p>`;
  const caution = k.caution ? `<p class="kb-caution"><strong>${th("Let op")}</strong> ${guideCopy(k.caution.text)}</p>` : '';
  return `<details class="guide-field-notes" id="guideFieldNotes">
    <summary>${th("Meer kenmerken")}</summary><div>${summary}${items(k.keyMarks)}${caution}${criticalDetails(s)}${recognitionDetails(s)}</div>
  </details>`;
}

/** Zang en roep met bron, getoond in de bestaande sectie "Zang en roep" (één kop, geen dubbele tekst):
 * vervangt daar alleen de ongebronde veldgidsregel; de opnames blijven ongewijzigd. */
export function voiceDetails(s) {
  const k = knowledgeFor(s.id);
  if (!k?.voice?.length) return '';
  return `<div class="kb-voice" data-kb-voice>${items(k.voice, { zang: 'Zang', roep: 'Roep', contactroep: 'Contactroep', alarm: 'Alarm', vlucht: 'Vluchtroep', zitroep: 'Roep in zit', lachroep: 'Lachende roep', roffel: 'Roffel' })}</div>`;
}

/** Niveau 2, tab Leefwijze — uitsluitend inhoudelijke soortgegevens in de publieksweergave.
 * Bewijs, bron-URL's, maatberekeningen en onzekerheidsdossiers blijven volledig bewaard in
 * KNOWLEDGE, KNOWLEDGE_SOURCES en de audits; zij worden niet als optionele bronlijst getoond. */
export function lifeDetails(s) {
  const k = knowledgeFor(s.id);
  if (!k) return '';
  const parts = [
    acc('status', 'Status en trend', items(k.status, { voorkomen: 'Voorkomen', aantal: 'Aantal', trend: 'Trend', rodelijst: 'Rode Lijst', bescherming: 'Bescherming' })),
    acc('leefwijze', 'Voedsel, broeden en trek', items(k.life, { voedsel: 'Voedsel', broeden: 'Broeden', nest: 'Nest', trek: 'Trek' })),
  ].join('');
  if (!parts) return '';
  return `<section class="kb-more" aria-label="${th("Kennisprofiel")}"><h3 class="sd-h">${th("Kennisprofiel")}</h3>${parts}</section>`;
}

/** Niveau 2, tab Waar — leefgebied uit het profiel, indien onderbouwd aanwezig. */
export function whereDetails(s) {
  const k = knowledgeFor(s.id);
  if (!k?.habitat?.length) return '';
  return `<section class="kb-more" aria-label="${th("Leefgebied in detail")}">${acc('leefgebied', 'Leefgebied in detail',
    items(k.habitat, { voorkeur: 'Voorkeur', nederland: 'In Nederland', jacht: 'Jacht' }))}</section>`;
}
