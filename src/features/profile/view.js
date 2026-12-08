import { localeId, speciesName, t, th } from '../../services/locale.js';
/**
 * Profiel & instellingen — Stap 7 (Fase F)
 *
 * K7: lijsten (soortenlijst, jaarlijst, nieuwe soorten, topplekken), CSV-export en snelinstellingen.
 *
 * Back-up & herstel UI:
 *   - "Alles bewaren" → ZIP export
 *   - "Herstellen" → ZIP import met samenvoegen
 *   - "Terugzetten" → herstel naar veiligheidskopie
 *   - Back-upstatus zichtbaar (wanneer, hoeveel)
 */

import {
  exportBackup,
  importBackup,
  validateBackupFile,
  getBackupStatus,
  hasSafetyCopy,
  restoreFromSafetyCopy,
} from '../../storage/backup.js';
import { getSightings } from '../../data/sightings.js';
import { SPECIES } from '../../data/species.js';
import { loadPlaces } from '../../data/places.js';
import { loadSettings, saveSetting, BACKUP_REMINDER_OPTIONS, PLACE_RADIUS_OPTIONS } from '../../data/settings.js';
import { LAYERS, savedLayer, saveLayer } from '../map/centerPin.js';
import { profileLists, groupSpeciesByFamily, newSpeciesInYear, topPlaces } from './stats.js';
import { availableYears, calculateInsights, validDay } from '../insights/analytics.js';
import { downloadCsv } from './exportCsv.js';
import { hasWebLocks } from '../../data/dataLock.js';
import { assetUrl } from '../../utils/assetUrl.js';
import { appIcon } from '../../utils/icons.js';
import { mountProfileAvatar } from './avatar.js';
import { appearanceMarkup, bindPreferences, languageMarkup } from './preferences.js';

const SPECIES_BY_ID = new Map(SPECIES.map(s => [s.id, s]));
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dayLabel = d => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || ''));
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toLocaleDateString(localeId(), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';
};

const profileShortcuts = [
  ['profileOpenSightings', 'Mijn waarnemingen', 'book', { route: 'sightings' }],
  ['profileOpenLists', 'Mijn lijsten', 'checklist', { route: 'profile', profilePane: 'lists', section: 'listsHeading' }],
  ['profileOpenInsights', 'Mijn inzichten', 'freq', { route: 'insights' }],
  ['profileOpenFavorites', 'Favorieten', 'heart', { route: 'species', guideState: { favorites: true } }],
];

const exportLabel = () => `${appIcon('repeat')} ${th('Back-up maken')}`;

export async function renderProfile(el, { onSearchSelect, rememberTarget, allSpeciesOpen, profileYear, profilePane,
  profileLanguageOpen, onLanguageChange } = {}) {
  const sightings   = (await getSightings()).filter(Boolean);
  const backupStatus = getBackupStatus();
  const safetyCopy  = hasSafetyCopy();
  const places      = loadPlaces();
  const settings    = loadSettings();
  const lists       = profileLists(sightings, { places, speciesById: SPECIES_BY_ID });
  const years       = availableYears(sightings).map(String);
  const year        = years.includes(profileYear) ? profileYear
    : years.includes(lists.year) ? lists.year : (years[0] ?? lists.year);

  el.innerHTML = `
    <div class="profile-screen profile-review">
      <header class="review-brand">
        <button type="button" class="profile-back" aria-label="${th("Terug")}">${appIcon('back')}</button>
        <img alt="" src="${assetUrl('icons/aviandra-emblem.webp')}" width="34" height="34">
        <span class="aviandra-wordmark">Aviandra</span>
      </header>

      <div class="profile-review__main"${profilePane ? ' hidden' : ''}>
        <section class="profile-review__intro profile-photo" aria-labelledby="profileAvatarHeading">
          <h1 id="profileAvatarHeading">${th("Profiel & instellingen")}</h1>
          <div class="profile-review__avatar">
            <div class="profile-photo__preview" aria-hidden="true"></div>
            <button type="button" id="profileAvatarChoose" aria-label="${th("Afbeelding kiezen")}">${appIcon('edit')}</button>
          </div>
          <button type="button" class="btn btn--secondary profile-review__remove" id="profileAvatarRemove" hidden>${th("Afbeelding verwijderen")}</button>
          <p id="profileAvatarStatus" role="status"></p>
        </section>

        ${languageMarkup(profileLanguageOpen)}

        <nav class="profile-review__links" aria-label="${th("Snelkoppelingen")}">
          ${profileShortcuts.map(([id, label, icon]) => `<button type="button" class="profile-review__link" id="${id}">
            ${appIcon(icon)}<span>${th(label)}</span>${appIcon('chevronRight')}</button>`).join('')}
        </nav>

        <section class="profile-section profile-review__card" aria-labelledby="backupHeading">
          <h2 class="profile-section__title" id="backupHeading">${th("Mijn gegevens")}</h2>
          <div class="backup-status" id="backupStatus" aria-live="polite">
            ${renderBackupStatus(backupStatus, sightings.length, settings.backupReminderDays)}
          </div>
          <div class="profile-review__backup-actions">
            <button type="button" class="btn btn--primary" id="btnExport">${exportLabel()}</button>
            <button type="button" class="btn btn--secondary" id="btnImport" aria-label="${th("Back-up herstellen")}">${appIcon('download')} ${th("Herstellen")}</button>
          </div>
          <p class="profile-review__note">${th("ZIP voor volledig herstel van je gegevens en media.")}</p>
          <input type="file" id="importFile" accept=".zip" class="visually-hidden" tabindex="-1" aria-label="${th("Kies een back-upbestand")}">

          <div class="profile-card profile-card--warn ${safetyCopy ? '' : 'profile-card--hidden'}" id="restoreCard">
            <div class="profile-card__info">
              <div class="profile-card__label">${th("Terugzetten")}</div>
              <div class="profile-card__desc">${th("Herstel de toestand van vóór de laatste import")}</div>
              ${hasWebLocks() ? '' : ("<div class=\"profile-card__desc\" id=\"restoreUnsupported\">" + th("Deze browser ondersteunt veilig terugzetten niet (Web Locks ontbreken). Je gegevens en veiligheidskopie blijven bewaard.") + "</div>")}
            </div>
            <button type="button" class="btn btn--danger" id="btnRestore" aria-label="${th("Terug naar vorige toestand")}">${appIcon('repeat')} ${th("Terugzetten")}</button>
          </div>

          <button type="button" class="profile-review__link profile-review__csv" id="btnCsv" ${sightings.length ? '' : 'disabled'}>
            ${appIcon('archive')}<span>${th("CSV exporteren")} <small>${th("Waarnemingen als tabel")}</small></span>${appIcon('chevronRight')}
          </button>
        </section>

        <section class="profile-section profile-review__card" aria-labelledby="profileStatusHeading">
          <h2 class="profile-section__title" id="profileStatusHeading">${th("Appstatus")}</h2>
          <div class="profile-review__status">
            ${appIcon('phone')}<div><p id="appVersion" class="profile-card__desc">${th("Versie ophalen…")}</p>
              <p id="profileUpdateStatus" class="profile-update__status" role="status"></p></div>
            <button type="button" class="btn btn--secondary" id="profileUpdate"
              aria-describedby="appVersion profileUpdateStatus">${appIcon('repeat')} ${th("Nu bijwerken")}</button>
          </div>
        </section>

        <button type="button" class="profile-review__link profile-review__settings" id="profileOpenSettings">
          ${appIcon('settings')}<span>${th("Instellingen")}</span>${appIcon('chevronRight')}
        </button>
      </div>

      <div class="profile-review__main"${profilePane === 'lists' ? '' : ' hidden'}>
        ${renderLists(lists, years, year, renderListYear(lists, sightings, places, year))}
        ${renderOverview(sightings)}
      </div>

      <section class="profile-section profile-review__card profile-review__preferences" aria-labelledby="settingsHeading"${profilePane === 'settings' ? '' : ' hidden'}>
        <h1 class="profile-section__title" id="settingsHeading">${th("Instellingen")}</h1>
        ${appearanceMarkup()}
        <div class="profile-setting">
          <div class="profile-card__label" id="layerLabel">${th("Standaard kaartlaag")}</div>
          <div class="profile-segment" role="radiogroup" aria-labelledby="layerLabel">
            ${Object.entries(LAYERS).map(([key, l]) => `<button type="button" role="radio" data-layer="${key}" aria-checked="${savedLayer() === key}">${th(l.label)}</button>`).join('')}
          </div>
        </div>
        <div class="profile-setting">
          <div class="profile-card__label" id="reminderLabel">${th("Back-upherinnering")}</div>
          <div class="profile-segment" role="radiogroup" aria-labelledby="reminderLabel">
            ${BACKUP_REMINDER_OPTIONS.map(d => `<button type="button" role="radio" data-reminder="${d}" aria-checked="${settings.backupReminderDays === d}">${d ? th('Na {count} dagen', { count: d }) : th('Uit')}</button>`).join('')}
          </div>
        </div>
        <div class="profile-setting">
          <div class="profile-card__label" id="placeRadiusLabel">${th("Bekende vogelspot binnen")}</div>
          <div class="profile-segment" role="radiogroup" aria-labelledby="placeRadiusLabel">
            ${PLACE_RADIUS_OPTIONS.map(m => `<button type="button" role="radio" data-place-radius="${m}" aria-checked="${settings.placeRadiusM === m}">${m} m</button>`).join('')}
          </div>
          <p class="profile-card__desc">${th("Een nieuwe waarneming binnen deze afstand krijgt dezelfde kaartpin. De eigen positie van elke waarneming blijft bewaard.")}</p>
        </div>
      </section>

    </div>

    <!-- Bevestig-dialoog (import) -->
    <div class="confirm-overlay" id="confirmOverlay" role="dialog" aria-modal="true"
         aria-labelledby="confirmTitle" hidden>
      <div class="confirm-dialog">
        <h3 class="confirm-dialog__title" id="confirmTitle">${th("Back-up herstellen")}</h3>
        <div class="confirm-dialog__body" id="confirmBody"></div>
        <div class="confirm-dialog__actions">
          <button class="btn btn--secondary" id="confirmCancel">${th("Annuleren")}</button>
          <button class="btn btn--primary" id="confirmOk">${th("Samenvoegen")}</button>
        </div>
      </div>
    </div>
  `;

  if (!el.isConnected) return;
  bindPreferences(el, onLanguageChange, profileLanguageOpen);
  mountProfileAvatar(el.querySelector('.profile-photo'));
  attachEvents(el, sightings, places, lists, { onSearchSelect, rememberTarget, allSpeciesOpen });

  // Versie ophalen bij de service worker (enige versiebron, L-027)
  const versionEl = el.querySelector('#appVersion');
  const show = info => {
    if (!info) {
      versionEl.textContent = t("Versie niet te bepalen · controleer de verbinding");
      return;
    }
    // R18: versie en offlinebeschikbaarheid zijn twee aparte feiten.
    const offlineStatus = info.offlineReady === true ? 'basis offline beschikbaar'
      : info.offlineReady === false ? 'offlinebasis onvolledig'
      : 'offline-modus wordt nog ingesteld';
    const version = document.createElement('strong');
    version.textContent = t('Versie {version}', { version: info.version });
    const detail = document.createElement('span');
    detail.textContent = t(offlineStatus);
    versionEl.replaceChildren(version, detail);
    versionEl.dataset.version = info.version;
    versionEl.dataset.offline = String(info.offlineReady ?? 'pending');
  };
  askVersion().then(info => { if (versionEl.isConnected) show(info); });
  // Eerste bezoek: zodra de service worker de pagina overneemt, de offline-status opnieuw bevragen.
  if (versionEl.isConnected && !navigator.serviceWorker?.controller) navigator.serviceWorker?.addEventListener?.('controllerchange', async () => {
    if (versionEl.isConnected) show(await askVersion());
  }, { once: true });
}

// ── Event handlers ─────────────────────────────────────────────────────────

function attachEvents(el, sightings, places, lists, { onSearchSelect, rememberTarget, allSpeciesOpen }) {
  // Export
  el.querySelector('#btnExport').addEventListener('click', () => handleExport(el));

  // Import — trigger file picker
  const importBtn  = el.querySelector('#btnImport');
  const importFile = el.querySelector('#importFile');
  importBtn.addEventListener('click',  () => importFile.click());
  importFile.addEventListener('change', (e) => {
    if (e.target.files?.[0]) handleImport(el, e.target.files[0]);
  });

  // Terugzetten
  el.querySelector('#btnRestore').addEventListener('click', () => handleRestore(el));

  // K7: CSV-export
  el.querySelector('#btnCsv')?.addEventListener('click', () => {
    try {
      const r = downloadCsv(sightings, { speciesById: SPECIES_BY_ID, places });
      showToast(`CSV opgeslagen: ${r.count} ${r.count === 1 ? 'waarneming' : 'waarnemingen'}`, 'success');
    } catch (e) {
      showToast(`CSV maken mislukt: ${e.message}`, 'error');
    }
  });

  // K7: instellingen (direct opgeslagen)
  el.querySelectorAll('[data-layer]').forEach(btn => btn.addEventListener('click', () => {
    saveLayer(btn.dataset.layer);
    el.querySelectorAll('[data-layer]').forEach(b => b.setAttribute('aria-checked', String(b === btn)));
    showToast(`Kaart opent voortaan met ${btn.textContent.toLowerCase()}`, 'success');
  }));
  el.querySelectorAll('[data-reminder]').forEach(btn => btn.addEventListener('click', () => {
    const days = Number(btn.dataset.reminder);
    saveSetting('backupReminderDays', days);
    el.querySelectorAll('[data-reminder]').forEach(b => b.setAttribute('aria-checked', String(b === btn)));
    updateStatus(el, getBackupStatus(), sightings.length);
  }));

  el.querySelectorAll('[data-place-radius]').forEach(btn => btn.addEventListener('click', () => {
    saveSetting('placeRadiusM', Number(btn.dataset.placeRadius));
    el.querySelectorAll('[data-place-radius]').forEach(b => b.setAttribute('aria-checked', String(b === btn)));
    showToast(`Bekende vogelspot: binnen ${btn.dataset.placeRadius} m`, 'success');
  }));

  el.querySelector('#profileYear')?.addEventListener('change', ({ currentTarget }) => {
    const profileYear = currentTarget.value;
    rememberTarget?.({ profileYear });
    el.querySelector('#profileYearDetails').innerHTML = renderListYear(lists, sightings, places, profileYear);
  });

  el.querySelector('.profile-back').addEventListener('click', () => {
    if (history.state?.birdspotDepth > 0) history.back();
    else onSearchSelect?.({ route: 'home' });
  });
  for (const [id, , , target] of profileShortcuts) {
    el.querySelector('#' + id).addEventListener('click', () => onSearchSelect?.(target));
  }
  el.querySelector('#profileOpenSettings').addEventListener('click', () =>
    onSearchSelect?.({ route: 'profile', profilePane: 'settings', section: 'settingsHeading' }));

  // K7: van lijst naar soort of plek
  el.addEventListener('click', e => {
    const sp = e.target.closest('[data-open-species]');
    const pl = e.target.closest('[data-open-place]');
    const year = e.target.closest('[data-open-year]');
    const allSpecies = e.target.closest('[data-profile-all-species]');
    const yearStat = e.target.closest('[data-profile-stat]');
    const insights = e.target.closest('[data-insights]');
    if (sp) onSearchSelect?.({ route: 'species', speciesId: sp.dataset.openSpecies });
    else if (pl) onSearchSelect?.({ route: 'map', placeId: pl.dataset.openPlace });
    else if (year) onSearchSelect?.({ route: 'species', listYear: Number(year.dataset.openYear) });
    else if (allSpecies) onSearchSelect?.({ route: 'species', listAll: true });
    else if (yearStat) onSearchSelect?.({
      route: 'journal', year: Number(yearStat.dataset.year),
      filter: yearStat.dataset.profileStat || undefined, resultsFirst: true,
    });
    else if (insights) onSearchSelect?.({ route: 'insights', year: Number(insights.dataset.insights) });
  });

  // K7: volledige soortenlijst pas opbouwen bij openen (L-053)
  const all = el.querySelector('#profileAllSpecies');
  if (all) all.open = Boolean(allSpeciesOpen);
  all?.addEventListener('toggle', () => {
    rememberTarget?.({ allSpeciesOpen: all.open });
    if (!all.open || all.dataset.built) return;
    all.dataset.built = '1';
    all.querySelector('.profile-list').innerHTML = speciesRowsGrouped(lists?.list || [], SPECIES_BY_ID);
  });
}

// ── Export ─────────────────────────────────────────────────────────────────

async function handleExport(el) {
  const btn = el.querySelector('#btnExport');
  btn.disabled = true;
  btn.textContent = t("Bezig…");

  try {
    const result = await exportBackup();
    updateStatus(el, getBackupStatus(), getBackupStatus()?.sightingCount ?? 0);
    showToast(`Back-up opgeslagen: ${result.sightingCount} waarnemingen, ${result.photoCount} foto's`, 'success');
  } catch (e) {
    showToast(`Back-up mislukt: ${e.message}`, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = exportLabel();
  }
}

// ── Import ─────────────────────────────────────────────────────────────────

async function handleImport(el, file) {
  const btn = el.querySelector('#btnImport');
  btn.disabled = true;

  try {
    // Valideer eerst zonder te importeren
    const check = await validateBackupFile(file);
    if (!check.valid) {
      showToast(check.error || t("Ongeldig back-upbestand"), 'error');
      return;
    }

    // Vraag bevestiging
    const confirmed = await showConfirm(el,
      `<strong>${check.sightingCount}</strong> ${th("waarnemingen")}${check.photoCount ? ` en <strong>${check.photoCount}</strong> ${th("bestanden")}` : ''}${check.placeCount ? `, <strong>${check.placeCount}</strong> ${th("plekken")}` : ''}${check.envPhotoCount ? ` (waarvan <strong>${check.envPhotoCount}</strong> ${th("omgevingsfoto's)")}` : ''} worden samengevoegd met je huidige data.<br><br>
      ${th("Bestaande waarnemingen worden bijgewerkt waar de back-up nieuwer is. Je huidige data blijft bewaard.")}`
    );
    if (!confirmed) return;

    // Import uitvoeren
    const result = await importBackup(file);
    updateStatus(el, getBackupStatus());

    // Terugzetten-knop tonen (er is nu een veiligheidskopie)
    const restoreCard = el.querySelector('#restoreCard');
    restoreCard?.classList.toggle('profile-card--hidden', !hasSafetyCopy());

    showToast(`Hersteld: ${result.merged} waarnemingen in je bibliotheek`, 'success');

    // Herlaad data na korte vertraging zodat toast zichtbaar is
    setTimeout(async () => {
      const { navigate } = await import('../../app.js');
      if (el.isConnected) navigate('profile', { force: true });
    }, 1500);

  } catch (e) {
    showToast(`Herstel mislukt: ${e.message}`, 'error');
  } finally {
    btn.disabled = false;
    // Reset file input zodat hetzelfde bestand opnieuw gekozen kan worden
    const input = el.querySelector('#importFile');
    if (input) input.value = '';
    if (btn.isConnected && !el.contains(document.activeElement)) btn.focus({ preventScroll: true });
  }
}

// ── Terugzetten ────────────────────────────────────────────────────────────

async function handleRestore(el) {
  const confirmed = await showConfirm(el,
    'Dit zet je bibliotheek terug naar de toestand van vóór de laatste import. Alle wijzigingen daarna gaan verloren.'
  );
  if (!confirmed) return;

  try {
    await restoreFromSafetyCopy();
    showToast(t("Teruggezet naar vorige toestand"), 'success');

    // Terugzetten-knop verbergen
    const restoreCard = el.querySelector('#restoreCard');
    if (restoreCard) restoreCard.classList.add('profile-card--hidden');

    setTimeout(async () => {
      const { navigate } = await import('../../app.js');
      if (el.isConnected) navigate('profile', { force: true });
    }, 1200);
  } catch (e) {
    showToast(`Terugzetten mislukt: ${e.message}`, 'error');
  }
}

// ── Bevestig-dialoog ───────────────────────────────────────────────────────

function showConfirm(el, html) {
  return new Promise(resolve => {
    const overlay = el.querySelector('#confirmOverlay');
    const body    = el.querySelector('#confirmBody');
    const okBtn   = el.querySelector('#confirmOk');
    const cancelBtn = el.querySelector('#confirmCancel');

    const trigger = document.activeElement;
    body.innerHTML = html;
    overlay.hidden = false;
    okBtn.focus();

    function cleanup(result) {
      overlay.hidden = true;
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      overlay.removeEventListener('keydown', onKey);
      if (trigger?.isConnected && !trigger.disabled) trigger.focus({ preventScroll: true });
      resolve(result);
    }

    const onOk     = () => cleanup(true);
    const onCancel = () => cleanup(false);
    const onKey = event => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onCancel(); }
      if (event.key === 'Tab') {
        event.preventDefault();
        (document.activeElement === cancelBtn ? okBtn : cancelBtn).focus();
      }
    };
    overlay.addEventListener('keydown', onKey);

    okBtn.addEventListener('click', onOk);
    cancelBtn.addEventListener('click', onCancel);
  });
}

// ── Versie via MessageChannel; null als er (nog) geen service worker is ──────
async function askVersion() {
  const fromController = await askController();
  if (fromController) return fromController;
  // R18: zonder controller (eerste bezoek) dezelfde bron lezen: het versienummer in sw.js.
  try {
    const res = await fetch('sw.js', { cache: 'no-store' });
    const version = res.ok ? ((await res.text()).match(/APP_VERSION\s*=\s*'([^']+)'/) || [])[1] : null;
    return version ? { version, offlineReady: null } : null;
  } catch (_) { return null; }
}

async function askController() {
  try {
    const sw = navigator.serviceWorker?.controller;
    if (!sw) return null;
    return await new Promise(resolve => {
      const ch = new MessageChannel();
      const finish = info => {
        clearTimeout(timer);
        ch.port1.close();
        resolve(info);
      };
      const timer = setTimeout(() => finish(null), 1500);
      ch.port1.onmessage = e => finish(e.data?.version ? e.data : null);
      sw.postMessage({ type: 'get-version' }, [ch.port2]);
    });
  } catch (_) { return null; }
}

// ── Overzicht: tegels met aantallen; 0-tegels krijgen uitleg (D11) ─────────
// UX-03R: het overzicht toont ruwe registraties; het soortaantal heet daarom 'geregistreerd'.
// Soorten die meetellen staan onder Mijn lijsten (centrale telregel).
export function overviewStats(sightings) {
  const species = new Set(sightings.map(s => s.speciesId).filter(Boolean));
  // Vaste plek (K4) telt op id; zonder vaste plek telt de vrije plaatsnaam (zelfde regel als Topplekken)
  const places = new Set(sightings.map(s => s.placeId ? `id:${s.placeId}` : (s.locationName || '').trim().toLowerCase()).filter(Boolean));
  const photos = sightings.reduce((n, s) => n + (Array.isArray(s.photoIds) ? s.photoIds.length : 0), 0);
  return { sightings: sightings.length, species: species.size, places: places.size, photos };
}

// UX-03B: één uitleg voor de telregel, met dezelfde woorden als de statuslabels.
const SKIP_REASON = 'zekerheid ‘mogelijk’, een suggestie van BirdNET of Merlin zonder eigen controle, of ‘controle onbekend’';

function renderOverview(sightings) {
  const st = overviewStats(sightings);
  if (!st.sightings) {
    return `<section class="profile-section" aria-labelledby="overviewHeading">
      <h2 class="profile-section__title" id="overviewHeading">${th("Overzicht")}</h2>
      <p class="profile-empty">${th('Nog geen waarnemingen. Tik op + Waarnemen om je eerste vogel vast te leggen.')}</p>
    </section>`;
  }
  const tile = (n, label) => `<div class="profile-stat"><strong>${n}</strong><span>${th(label)}</span></div>`;
  return `<section class="profile-section" aria-labelledby="overviewHeading">
    <h2 class="profile-section__title" id="overviewHeading">${th("Overzicht")}</h2>
    <div class="profile-stats">
      ${tile(st.sightings, st.sightings === 1 ? 'waarneming' : 'waarnemingen')}
      ${tile(st.species, st.species === 1 ? 'soort geregistreerd' : 'soorten geregistreerd')}
      ${st.places ? tile(st.places, st.places === 1 ? 'plek' : 'plekken') : ''}
      ${st.photos ? tile(st.photos, st.photos === 1 ? 'foto' : "foto's") : ''}
    </div>
  </section>`;
}

// ── K7: lijsten ─────────────────────────────────────────────────────────────
function speciesRows(rows) {
  return rows.map(r => `<li><button type="button" class="profile-row" data-open-species="${esc(r.speciesId)}">
      <span class="profile-row__name">${esc(speciesName(SPECIES_BY_ID.get(r.speciesId)) || r.name)}</span>
      <span class="profile-row__meta">${r.count}× · ${th('sinds {date}', { date: dayLabel(r.first) })}</span>
    </button></li>`).join('');
}

// "Alle soorten": zelfde rijen/telling/klikgedrag als speciesRows(), alleen
// gegroepeerd op soortgroep (familie) A-Z met de naam A-Z binnen de groep.
function speciesRowsGrouped(list, speciesById) {
  return groupSpeciesByFamily(list, speciesById).map(({ family, rows }) =>
    `<li class="profile-group-label" role="presentation">${th(family)}</li>${speciesRows(rows)}`
  ).join('');
}

function renderListYear(l, sightings, places, year) {
  const { speciesCount, total, locationsCount, fieldwork } = calculateInsights(sightings, Number(year));
  const newSpecies = newSpeciesInYear(l.list, year);
  const newRows = newSpecies.slice(0, 5);
  const top = topPlaces(sightings.filter(s => validDay(s.date)?.slice(0, 4) === year), places);
  const tile = (n, label) => `<strong>${n}</strong><span>${label}</span>`;
  return `
    <div class="profile-stats profile-stats--lists">
      <button type="button" class="profile-stat profile-stat--link" data-profile-all-species>${tile(l.list.length, th(l.list.length === 1 ? 'soort op je lijst' : 'soorten op je lijst'))}</button>
      <button type="button" class="profile-stat profile-stat--link" data-open-year="${year}">${tile(speciesCount, th('jaarlijst {year}', { year }))}</button>
      <div class="profile-stat">${tile(newSpecies.length, th('nieuw in {year}', { year }))}</div>
    </div>
    <h3 class="profile-subtitle" id="profileYearStatsHeading">${th("Statistieken")} ${year}</h3>
    <div class="profile-stats profile-year-stats" role="group" aria-labelledby="profileYearStatsHeading">
      ${[
        ['', total, 'Waarnemingen'],
        ['location', locationsCount, 'Locaties'],
        ['media', fieldwork.mediaCount, 'Met beeld of geluid'],
      ].map(([filter, count, label]) => `<button type="button" class="profile-stat profile-stat--link"
        data-profile-stat="${filter}" data-year="${year}">${tile(count, th(label))}</button>`).join('')}
    </div>
    ${newRows.length ? `<h3 class="profile-subtitle">${th("Nieuwe soorten in")} ${year}</h3>
      <ul class="profile-list">${speciesRows(newRows)}</ul>` : ''}
    ${top.length ? `<h3 class="profile-subtitle">${th("Topplekken in")} ${year}</h3>
      <ol class="profile-list profile-list--places">${top.map(t => {
        const meta = `${t.sightings} ${t.sightings === 1 ? 'waarneming' : 'waarnemingen'} · ${t.species} ${t.species === 1 ? 'soort' : 'soorten'} geregistreerd`;
        return t.placeId
          ? `<li><button type="button" class="profile-row" data-open-place="${esc(t.placeId)}"><span class="profile-row__name">${esc(t.name)}</span><span class="profile-row__meta">${meta}</span></button></li>`
          : `<li><div class="profile-row"><span class="profile-row__name">${esc(t.name)}</span><span class="profile-row__meta">${meta}</span></div></li>`;
      }).join('')}</ol>` : ''}
    <button type="button" class="profile-link" data-insights="${year}">${th("Meer per jaar in Mijn Inzichten ↗")}</button>`;
}

function renderLists(l, years, year, yearDetails) {
  if (!l.list.length && !years.length && !l.skipped) return `<section class="profile-section" aria-labelledby="listsHeading">
    <h1 class="profile-section__title" id="listsHeading">${th("Mijn lijsten")}</h1>
    <p class="profile-empty">${th("Je hebt nog geen soorten op je lijsten.")}</p></section>`;
  return `<section class="profile-section" aria-labelledby="listsHeading">
    <div class="profile-lists-head">
      <h1 class="profile-section__title" id="listsHeading">${th("Mijn lijsten")}</h1>
      ${years.length > 1 ? `<label>${th("Jaar")}<select id="profileYear" aria-label="${th("Jaar voor Mijn lijsten")}" aria-controls="profileYearDetails">
        ${years.map(value => `<option value="${value}"${value === year ? ' selected' : ''}>${value}</option>`).join('')}
      </select></label>` : ''}
    </div>
    <div id="profileYearDetails" aria-live="polite">${yearDetails}</div>
    ${l.years.length > 1 ? `<h3 class="profile-subtitle">${th("Jaarlijsten")}</h3>
      <table class="profile-years"><thead><tr><th scope="col">${th("Jaar")}</th><th scope="col">${th("Soorten")}</th></tr></thead>
        <tbody>${l.years.map(y => `<tr><td><button class="profile-year-link" type="button" data-open-year="${y.year}" aria-label="${th('Open jaarlijst {year}', { year: y.year })}">${y.year} <span aria-hidden="true">›</span></button></td><td>${y.species}</td></tr>`).join('')}</tbody></table>` : ''}
    <details class="profile-all" id="profileAllSpecies">
      <summary>${th("Alle soorten")} <span>(${l.list.length})</span></summary>
      <ul class="profile-list"></ul>
    </details>
    ${l.skipped ? `<p class="profile-note" id="profileSkippedNote">${th(l.skipped === 1 ? '{count} onzekere waarneming telt niet mee: {reason}. De waarnemingen zelf blijven bewaard.' : '{count} onzekere waarnemingen tellen niet mee: {reason}. De waarnemingen zelf blijven bewaard.', { count: l.skipped, reason: t(SKIP_REASON) })}</p>` : ''}
  </section>`;
}

// ── Back-upstatus bijwerken ────────────────────────────────────────────────

function updateStatus(el, status, currentCount = status?.sightingCount ?? 0) {
  const statusEl = el.querySelector('#backupStatus');
  if (statusEl) statusEl.innerHTML = renderBackupStatus(status, currentCount, loadSettings().backupReminderDays);
}

function renderBackupStatus(status, currentCount = 0, reminderDays = 30) {
  if (!status?.lastBackup) {
    return currentCount
      ? `<p class="backup-status__warn">${th('Nog geen back-up. Bewaar je {count} {records} met "Back-up maken".', { count: currentCount, records: t(currentCount === 1 ? 'waarneming' : 'waarnemingen') })}</p>`
      : `<p class="backup-status__none">${th("Nog geen back-up gemaakt.")}</p>`;
  }
  const backupDate = new Date(status.lastBackup);
  if (!Number.isFinite(backupDate.getTime())) return ("<p>" + th("Datum van laatste back-up onbekend.") + "</p>");
  const ageDays = Math.floor((Date.now() - backupDate.getTime()) / 86400000);
  const newSince = Math.max(0, currentCount - (status.sightingCount ?? currentCount));
  const reminder = newSince
    ? `<p class="backup-status__warn">${th('{count} {records} sinds de laatste back-up.', { count: newSince, records: t(newSince === 1 ? 'nieuwe waarneming' : 'nieuwe waarnemingen') })}</p>`
    : reminderDays && ageDays > reminderDays
      ? `<p class="backup-status__warn">${th('Laatste back-up is {days} dagen oud.', { days: ageDays })}</p>` : '';

  const date = backupDate.toLocaleString(localeId(), {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  return `
    <div class="backup-status__row">
${appIcon('archive')}
      <div>
        <div class="backup-status__label">${th("Laatste back-up")}</div>
        <div class="backup-status__value">${date} · ${status.sightingCount ?? '?'} ${th('waarnemingen')}</div>
      </div>
    </div>${reminder}`;
}

// ── Toast helper ───────────────────────────────────────────────────────────

function showToast(msg, type = 'success') {
  // Gebruik de feedbacklaag als die beschikbaar is
  if (window.__birdspot?.toast) {
    window.__birdspot.toast(msg, type);
    return;
  }

  // Fallback interne toast voor de profielpagina
  let toast = document.getElementById('profileToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'profileToast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.className = `profile-toast profile-toast--${type}`;
  toast.textContent = msg;
  toast.hidden = false;

  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.hidden = true; }, 4000);
}
