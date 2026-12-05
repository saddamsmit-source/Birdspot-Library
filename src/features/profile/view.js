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
import { appIcon } from '../../utils/icons.js';
import { mountProfileAvatar } from './avatar.js';

const SPECIES_BY_ID = new Map(SPECIES.map(s => [s.id, s]));
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dayLabel = d => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || ''));
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';
};

export async function renderProfile(el, { onSearchSelect, rememberTarget, allSpeciesOpen, profileYear } = {}) {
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
    <div class="profile-screen">
      <div class="profile-header">
        <div class="profile-header__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="12" cy="8" r="3"/>
            <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
          </svg>
        </div>
        <div>
          <h1 class="profile-header__title">Accountinstellingen</h1>
          <p class="profile-header__sub">Jouw waarnemingen, foto's en back-up</p>
        </div>
      </div>

      <section class="profile-update" aria-label="App bijwerken">
        <button type="button" class="btn btn--secondary" id="profileUpdate" aria-describedby="appVersion profileUpdateStatus">
          ${appIcon('repeat')} Nu bijwerken
        </button>
        <p id="appVersion" class="profile-card__desc">versie ophalen…</p>
        <p id="profileUpdateStatus" class="profile-update__status" role="status"></p>
      </section>

      <section class="profile-section profile-photo" aria-labelledby="profileAvatarHeading">
        <h2 class="profile-section__title" id="profileAvatarHeading">Profielfoto</h2>
        <div class="profile-photo__preview" aria-hidden="true"></div>
        <div class="profile-photo__actions">
          <button type="button" class="btn btn--secondary" id="profileAvatarChoose">Afbeelding kiezen</button>
          <button type="button" class="btn btn--secondary" id="profileAvatarRemove" hidden>Afbeelding verwijderen</button>
        </div>
        <p id="profileAvatarStatus" role="status"></p>
      </section>

      <!-- UX-03A: back-up, herstel en instellingen direct bereikbaar (geen zoeken door het hele profiel) -->
      <nav class="profile-jump" aria-label="Snel naar">
        <button type="button" data-profile-jump="backupHeading">Back-up &amp; herstel</button>
        <button type="button" data-profile-jump="settingsHeading">Instellingen</button>
      </nav>

      ${renderOverview(sightings)}

      ${renderLists(lists, years, year, renderListYear(lists, sightings, places, year))}

      <!-- Back-up sectie -->
      <section class="profile-section" aria-labelledby="backupHeading">
        <h2 class="profile-section__title" id="backupHeading">Back-up & herstel</h2>

        <!-- Status -->
        <div class="backup-status" id="backupStatus" aria-live="polite">
          ${renderBackupStatus(backupStatus, sightings.length, settings.backupReminderDays)}
        </div>

        <!-- Alles bewaren -->
        <div class="profile-card">
          <div class="profile-card__info">
            <div class="profile-card__label">Alles bewaren</div>
            <div class="profile-card__desc">ZIP met alle waarnemingen en foto's</div>
          </div>
          <button class="btn btn--primary" id="btnExport" aria-label="Back-up maken">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M12 3v13M8 12l4 4 4-4"/>
              <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"/>
            </svg>
            Bewaren
          </button>
        </div>

        <!-- Herstellen -->
        <div class="profile-card">
          <div class="profile-card__info">
            <div class="profile-card__label">Herstellen</div>
            <div class="profile-card__desc">Samenvoegen met een eerder gemaakte back-up</div>
          </div>
          <button class="btn btn--secondary" id="btnImport" aria-label="Back-up herstellen">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M12 21V8M8 12l4-4 4 4"/>
              <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"/>
            </svg>
            Herstellen
          </button>
          <input type="file" id="importFile" accept=".zip" class="visually-hidden" aria-label="Kies een back-upbestand">
        </div>

        <!-- Terugzetten (alleen zichtbaar als er een veiligheidskopie is) -->
        <div class="profile-card profile-card--warn ${safetyCopy ? '' : 'profile-card--hidden'}" id="restoreCard">
          <div class="profile-card__info">
            <div class="profile-card__label">Terugzetten</div>
            <div class="profile-card__desc">Herstel de toestand van vóór de laatste import</div>
            ${hasWebLocks() ? '' : '<div class="profile-card__desc" id="restoreUnsupported">Deze browser ondersteunt veilig terugzetten niet (Web Locks ontbreken). Je gegevens en veiligheidskopie blijven bewaard.</div>'}
          </div>
          <button class="btn btn--danger" id="btnRestore" aria-label="Terug naar vorige toestand">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M3 12a9 9 0 019-9 9 9 0 016.36 2.64L21 9"/>
              <path d="M21 3v6h-6"/>
            </svg>
            Terugzetten
          </button>
        </div>
      </section>

      <!-- Exporteren (K7) -->
      <section class="profile-section" aria-labelledby="exportHeading">
        <h2 class="profile-section__title" id="exportHeading">Exporteren</h2>
        <div class="profile-card">
          <div class="profile-card__info">
            <div class="profile-card__label">Waarnemingen als CSV</div>
            <div class="profile-card__desc">Alle waarnemingen met datum, soort, aantal, coördinaten en plek. Voor waarneming.nl of een spreadsheet.</div>
          </div>
          <button class="btn btn--secondary" id="btnCsv" ${sightings.length ? '' : 'disabled'}>CSV</button>
        </div>
      </section>

      <!-- Instellingen (K7) -->
      <section class="profile-section" aria-labelledby="settingsHeading">
        <h2 class="profile-section__title" id="settingsHeading">Instellingen</h2>
        <div class="profile-setting">
          <div class="profile-card__label" id="layerLabel">Standaard kaartlaag</div>
          <div class="profile-segment" role="radiogroup" aria-labelledby="layerLabel">
            ${Object.entries(LAYERS).map(([key, l]) => `<button type="button" role="radio" data-layer="${key}" aria-checked="${savedLayer() === key}">${esc(l.label)}</button>`).join('')}
          </div>
        </div>
        <div class="profile-setting">
          <div class="profile-card__label" id="reminderLabel">Back-upherinnering</div>
          <div class="profile-segment" role="radiogroup" aria-labelledby="reminderLabel">
            ${BACKUP_REMINDER_OPTIONS.map(d => `<button type="button" role="radio" data-reminder="${d}" aria-checked="${settings.backupReminderDays === d}">${d ? `Na ${d} dagen` : 'Uit'}</button>`).join('')}
          </div>
        </div>
        <div class="profile-setting">
          <div class="profile-card__label" id="placeRadiusLabel">Bekende vogelspot binnen</div>
          <div class="profile-segment" role="radiogroup" aria-labelledby="placeRadiusLabel">
            ${PLACE_RADIUS_OPTIONS.map(m => `<button type="button" role="radio" data-place-radius="${m}" aria-checked="${settings.placeRadiusM === m}">${m} m</button>`).join('')}
          </div>
          <p class="profile-card__desc">Een nieuwe waarneming binnen deze afstand krijgt dezelfde kaartpin. De eigen positie van elke waarneming blijft bewaard.</p>
        </div>
      </section>

    </div>

    <!-- Bevestig-dialoog (import) -->
    <div class="confirm-overlay" id="confirmOverlay" role="dialog" aria-modal="true"
         aria-labelledby="confirmTitle" hidden>
      <div class="confirm-dialog">
        <h3 class="confirm-dialog__title" id="confirmTitle">Back-up herstellen</h3>
        <div class="confirm-dialog__body" id="confirmBody"></div>
        <div class="confirm-dialog__actions">
          <button class="btn btn--secondary" id="confirmCancel">Annuleren</button>
          <button class="btn btn--primary" id="confirmOk">Samenvoegen</button>
        </div>
      </div>
    </div>
  `;

  mountProfileAvatar(el.querySelector('.profile-photo'));
  attachEvents(el, sightings, places, lists, { onSearchSelect, rememberTarget, allSpeciesOpen });

  // Versie ophalen bij de service worker (enige versiebron, L-027)
  const versionEl = el.querySelector('#appVersion');
  const show = info => {
    if (!info) {
      versionEl.textContent = 'Versie niet te bepalen · controleer de verbinding';
      return;
    }
    // R18: versie en offlinebeschikbaarheid zijn twee aparte feiten.
    const offlineStatus = info.offlineReady === true ? 'basis offline beschikbaar'
      : info.offlineReady === false ? 'offlinebasis onvolledig'
      : 'offline-modus wordt nog ingesteld';
    versionEl.textContent = `Versie ${info.version} · ${offlineStatus}`;
    versionEl.dataset.version = info.version;
    versionEl.dataset.offline = String(info.offlineReady ?? 'pending');
  };
  show(await askVersion());
  // Eerste bezoek: zodra de service worker de pagina overneemt, de offline-status opnieuw bevragen.
  navigator.serviceWorker?.addEventListener?.('controllerchange', async () => {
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

  el.querySelectorAll('[data-profile-jump]').forEach(btn => btn.addEventListener('click', () => {
    const target = el.querySelector('#' + btn.dataset.profileJump);
    if (!target) return;
    target.tabIndex = -1;
    target.scrollIntoView({ block: 'start' });
    target.focus({ preventScroll: true });
  }));

  // UX-02C: duidelijke ingang naar Mijn waarnemingen
  el.querySelector('#profileOpenSightings')?.addEventListener('click', () =>
    onSearchSelect?.({ route: 'sightings' }));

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
  btn.textContent = 'Bezig…';

  try {
    const result = await exportBackup();
    updateStatus(el, getBackupStatus(), getBackupStatus()?.sightingCount ?? 0);
    showToast(`Back-up opgeslagen: ${result.sightingCount} waarnemingen, ${result.photoCount} foto's`, 'success');
  } catch (e) {
    showToast(`Back-up mislukt: ${e.message}`, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M12 3v13M8 12l4 4 4-4"/>
        <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"/>
      </svg>
      Bewaren`;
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
      showToast(check.error || 'Ongeldig back-upbestand', 'error');
      return;
    }

    // Vraag bevestiging
    const confirmed = await showConfirm(el,
      `<strong>${check.sightingCount}</strong> waarnemingen${check.photoCount ? ` en <strong>${check.photoCount}</strong> bestanden` : ''}${check.placeCount ? `, <strong>${check.placeCount}</strong> plekken` : ''}${check.envPhotoCount ? ` (waarvan <strong>${check.envPhotoCount}</strong> omgevingsfoto's)` : ''} worden samengevoegd met je huidige data.<br><br>
      Bestaande waarnemingen worden bijgewerkt waar de back-up nieuwer is. Je huidige data blijft bewaard.`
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
    showToast('Teruggezet naar vorige toestand', 'success');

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

    body.innerHTML = html;
    overlay.hidden = false;
    okBtn.focus();

    function cleanup(result) {
      overlay.hidden = true;
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      resolve(result);
    }

    const onOk     = () => cleanup(true);
    const onCancel = () => cleanup(false);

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
      <h2 class="profile-section__title" id="overviewHeading">Overzicht</h2>
      <p class="profile-empty">Nog geen waarnemingen. Tik op <b>+ Waarnemen</b> om je eerste vogel vast te leggen.</p>
    </section>`;
  }
  const tile = (n, label) => `<div class="profile-stat"><strong>${n}</strong><span>${label}</span></div>`;
  return `<section class="profile-section" aria-labelledby="overviewHeading">
    <h2 class="profile-section__title" id="overviewHeading">Overzicht</h2>
    <div class="profile-stats">
      ${tile(st.sightings, st.sightings === 1 ? 'waarneming' : 'waarnemingen')}
      ${tile(st.species, st.species === 1 ? 'soort geregistreerd' : 'soorten geregistreerd')}
      ${st.places ? tile(st.places, st.places === 1 ? 'plek' : 'plekken') : ''}
      ${st.photos ? tile(st.photos, st.photos === 1 ? 'foto' : "foto's") : ''}
    </div>
    <button type="button" class="profile-row profile-row--sightings" id="profileOpenSightings" data-action-tone="sightings">
      <span class="profile-row__name">${appIcon('observations')} Mijn waarnemingen</span>
      <span class="profile-row__meta">Zoeken, filteren en beheren ›</span>
    </button>
  </section>`;
}

// ── K7: lijsten ─────────────────────────────────────────────────────────────
function speciesRows(rows) {
  return rows.map(r => `<li><button type="button" class="profile-row" data-open-species="${esc(r.speciesId)}">
      <span class="profile-row__name">${esc(r.name)}</span>
      <span class="profile-row__meta">${r.count}× · sinds ${esc(dayLabel(r.first))}</span>
    </button></li>`).join('');
}

// "Alle soorten": zelfde rijen/telling/klikgedrag als speciesRows(), alleen
// gegroepeerd op soortgroep (familie) A-Z met de naam A-Z binnen de groep.
function speciesRowsGrouped(list, speciesById) {
  return groupSpeciesByFamily(list, speciesById).map(({ family, rows }) =>
    `<li class="profile-group-label" role="presentation">${esc(family)}</li>${speciesRows(rows)}`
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
      <button type="button" class="profile-stat profile-stat--link" data-profile-all-species>${tile(l.list.length, l.list.length === 1 ? 'soort op je lijst' : 'soorten op je lijst')}</button>
      <button type="button" class="profile-stat profile-stat--link" data-open-year="${year}">${tile(speciesCount, `jaarlijst ${year}`)}</button>
      <div class="profile-stat">${tile(newSpecies.length, `nieuw in ${year}`)}</div>
    </div>
    <h3 class="profile-subtitle" id="profileYearStatsHeading">Statistieken ${year}</h3>
    <div class="profile-stats profile-year-stats" role="group" aria-labelledby="profileYearStatsHeading">
      ${[
        ['', total, 'Waarnemingen'],
        ['location', locationsCount, 'Locaties'],
        ['media', fieldwork.mediaCount, 'Met beeld of geluid'],
      ].map(([filter, count, label]) => `<button type="button" class="profile-stat profile-stat--link"
        data-profile-stat="${filter}" data-year="${year}">${tile(count, label)}</button>`).join('')}
    </div>
    ${newRows.length ? `<h3 class="profile-subtitle">Nieuwe soorten in ${year}</h3>
      <ul class="profile-list">${speciesRows(newRows)}</ul>` : ''}
    ${top.length ? `<h3 class="profile-subtitle">Topplekken in ${year}</h3>
      <ol class="profile-list profile-list--places">${top.map(t => {
        const meta = `${t.sightings} ${t.sightings === 1 ? 'waarneming' : 'waarnemingen'} · ${t.species} ${t.species === 1 ? 'soort' : 'soorten'} geregistreerd`;
        return t.placeId
          ? `<li><button type="button" class="profile-row" data-open-place="${esc(t.placeId)}"><span class="profile-row__name">${esc(t.name)}</span><span class="profile-row__meta">${meta}</span></button></li>`
          : `<li><div class="profile-row"><span class="profile-row__name">${esc(t.name)}</span><span class="profile-row__meta">${meta}</span></div></li>`;
      }).join('')}</ol>` : ''}
    <button type="button" class="profile-link" data-insights="${year}">Meer per jaar in Mijn Inzichten ↗</button>`;
}

function renderLists(l, years, year, yearDetails) {
  if (!l.list.length && !years.length && !l.skipped) return '';
  return `<section class="profile-section" aria-labelledby="listsHeading">
    <div class="profile-lists-head">
      <h2 class="profile-section__title" id="listsHeading">Mijn lijsten</h2>
      ${years.length > 1 ? `<label>Jaar<select id="profileYear" aria-label="Jaar voor Mijn lijsten" aria-controls="profileYearDetails">
        ${years.map(value => `<option value="${value}"${value === year ? ' selected' : ''}>${value}</option>`).join('')}
      </select></label>` : ''}
    </div>
    <div id="profileYearDetails" aria-live="polite">${yearDetails}</div>
    ${l.years.length > 1 ? `<h3 class="profile-subtitle">Jaarlijsten</h3>
      <table class="profile-years"><thead><tr><th scope="col">Jaar</th><th scope="col">Soorten</th></tr></thead>
        <tbody>${l.years.map(y => `<tr><td><button class="profile-year-link" type="button" data-open-year="${y.year}" aria-label="Open jaarlijst ${y.year}">${y.year} <span aria-hidden="true">›</span></button></td><td>${y.species}</td></tr>`).join('')}</tbody></table>` : ''}
    <details class="profile-all" id="profileAllSpecies">
      <summary>Alle soorten <span>(${l.list.length})</span></summary>
      <ul class="profile-list"></ul>
    </details>
    ${l.skipped ? `<p class="profile-note" id="profileSkippedNote">${l.skipped} onzekere ${l.skipped === 1 ? 'waarneming telt' : 'waarnemingen tellen'} niet mee: ${SKIP_REASON}. De waarnemingen zelf blijven bewaard.</p>` : ''}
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
      ? `<p class="backup-status__warn">Nog geen back-up. Bewaar je ${currentCount} ${currentCount === 1 ? 'waarneming' : 'waarnemingen'} met "Bewaren".</p>`
      : `<p class="backup-status__none">Nog geen back-up nodig: er zijn nog geen waarnemingen.</p>`;
  }
  const ageDays = Math.floor((Date.now() - new Date(status.lastBackup).getTime()) / 86400000);
  const newSince = Math.max(0, currentCount - (status.sightingCount ?? currentCount));
  const reminder = newSince
    ? `<p class="backup-status__warn">${newSince} ${newSince === 1 ? 'nieuwe waarneming' : 'nieuwe waarnemingen'} sinds de laatste back-up.</p>`
    : reminderDays && ageDays > reminderDays
      ? `<p class="backup-status__warn">Laatste back-up is ${ageDays} dagen oud.</p>` : '';

  const date = new Date(status.lastBackup).toLocaleString('nl-NL', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  return `
    <div class="backup-status__row">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"
           class="backup-status__icon backup-status__icon--ok">
        <path d="M20 6L9 17l-5-5"/>
      </svg>
      <div>
        <div class="backup-status__label">Laatste back-up</div>
        <div class="backup-status__value">${date} · ${status.sightingCount ?? '?'} waarnemingen</div>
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
