import { t } from './locale.js';
/** Controleer automatisch op updates. De gebruiker kiest wanneer de app herlaadt. */
import { isObservationExample } from '../features/sightings/observationExample.js';

const UPDATE_INTERVAL_MS = 60_000;
const UPDATE_COOLDOWN_MS = 30_000;
const ACTIVATION_TIMEOUT_MS = 15_000;
const INSTALLATION_TIMEOUT_MS = 45_000;
const UPDATE_SPACE_TIMEOUT_MS = 12_000;
const AVAILABLE_MESSAGE = 'Nieuwe versie beschikbaar';
const INPUT_MESSAGE = 'Sla je invoer op of sluit het formulier en tik daarna opnieuw.';
const OFFLINE_MESSAGE = 'Je bent offline. Maak verbinding om op updates te controleren.';

function hasActiveInput() {
  return Boolean(document.querySelector(
    '#addSightingSheet, .manual-pin-dialog, ' +
    '#mapPinPanel:not([hidden]), #mapDetailSheet.open, #confirmOverlay:not([hidden]), ' +
    '#btnImport:disabled, #btnExport:disabled, #filmEditor:not([hidden]), .sd-guide-editor[open]'
  ));
}

const profileStatus = () => document.getElementById('profileUpdateStatus');

function showProfileStatus(text) {
  const status = profileStatus();
  if (status && status.textContent !== text) status.textContent = text;
}

function waitForInstallation(worker) {
  if (!worker || ['installed', 'activated', 'redundant'].includes(worker.state)) return;
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      worker.removeEventListener('statechange', onStateChange);
      reject(new Error('Installatietijd overschreden'));
    }, INSTALLATION_TIMEOUT_MS);
    function onStateChange() {
      if (!['installed', 'activated', 'redundant'].includes(worker.state)) return;
      window.clearTimeout(timer);
      worker.removeEventListener('statechange', onStateChange);
      resolve();
    }
    worker.addEventListener('statechange', onStateChange);
  });
}

function prepareUpdateSpace(worker) {
  if (!worker) return Promise.resolve(false);
  return new Promise(resolve => {
    const channel = new MessageChannel();
    const finish = ready => {
      window.clearTimeout(timer);
      channel.port1.close();
      resolve(ready);
    };
    const timer = window.setTimeout(() => finish(false), UPDATE_SPACE_TIMEOUT_MS);
    channel.port1.onmessage = event => finish(event.data === true);
    try {
      worker.postMessage({ type: 'prepare-update-space' }, [channel.port2]);
    } catch {
      finish(false);
    }
  });
}

const ready = (async () => {
  const url = new URL(location.href);
  if (!('serviceWorker' in navigator) || isObservationExample(url)) return null;
  if (url.searchParams.get('proef') === 'inzichten-indigo') {
    const exampleModule = await import('../features/sightings/observationExample.js');
    if (exampleModule.isInsightsExample?.(url)) return null;
  }
  const serviceWorker = navigator.serviceWorker;
  // Relatief (i.p.v. vast "/sw.js") zodat registratie en scope ook onder een
  // subpad kloppen (bv. een GitHub Pages-projectpagina) — zie sw.js SCOPE_PATH.
  return serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(reg => {
    let controller = serviceWorker.controller;
    let activationTimer;
    let activationWorker;
    let reloadAvailable = false;
    let updateCheck;
    let lastUpdateCheck = -Infinity;
    const popup = document.createElement('aside');
    popup.id = 'appUpdatePopup';
    popup.className = 'toast show app-update';
    popup.setAttribute('aria-label', t("App-update"));
    popup.hidden = true;
    const message = document.createElement('strong');
    message.id = 'appUpdateMessage';
    message.textContent = AVAILABLE_MESSAGE;
    const button = document.createElement('button');
    button.id = 'appUpdate';
    button.type = 'button';
    button.textContent = t("Nu bijwerken");
    button.setAttribute('aria-describedby', message.id);
    popup.append(message, button);
    const announcement = document.createElement('span');
    announcement.className = 'sr-only';
    announcement.setAttribute('role', 'status');
    document.body.append(announcement, popup);

    function showMessage(text) {
      if (message.textContent !== text) message.textContent = text;
      if (announcement.textContent !== text) announcement.textContent = text;
    }

    function showAvailableUpdate() {
      const available = Boolean(reloadAvailable || (controller && reg.waiting));
      if (available && popup.hidden) showMessage(AVAILABLE_MESSAGE);
      popup.hidden = !available && !activationTimer;
    }

    function applyUpdate() {
      if (activationTimer) return;
      if (hasActiveInput()) {
        showMessage(INPUT_MESSAGE);
        showProfileStatus(INPUT_MESSAGE);
        return;
      }
      if (reloadAvailable) {
        showProfileStatus('Aviandra wordt bijgewerkt…');
        location.reload();
      } else if (reg.waiting) {
        const waiting = reg.waiting;
        activationWorker = waiting;
        button.disabled = true;
        showMessage('Aviandra wordt bijgewerkt…');
        showProfileStatus('Aviandra wordt bijgewerkt…');
        document.getElementById('profileUpdate')?.setAttribute('aria-busy', 'true');
        activationTimer = window.setTimeout(() => {
          activationTimer = undefined;
          activationWorker = undefined;
          button.disabled = false;
          showAvailableUpdate();
          if (!popup.hidden) showMessage('Bijwerken duurde te lang. Probeer opnieuw.');
          document.getElementById('profileUpdate')?.removeAttribute('aria-busy');
          showProfileStatus('Bijwerken duurde te lang. Probeer opnieuw.');
        }, ACTIVATION_TIMEOUT_MS);
        waiting.postMessage({ type: 'apply-update' });
      }
    }
    button.addEventListener('click', applyUpdate);

    serviceWorker.addEventListener('controllerchange', () => {
      const previousController = controller;
      controller = serviceWorker.controller;
      // A manually requested worker can be the first to control this page.
      if (controller && previousController !== controller && (previousController || controller === activationWorker)) {
        const reloadRequested = Boolean(activationTimer);
        window.clearTimeout(activationTimer);
        activationTimer = undefined;
        activationWorker = undefined;
        reloadAvailable = true;
        button.disabled = false;
        document.getElementById('profileUpdate')?.removeAttribute('aria-busy');
        if (reloadRequested && !hasActiveInput()) {
          location.reload();
          return;
        }
        showAvailableUpdate();
        const status = hasActiveInput() ? INPUT_MESSAGE : AVAILABLE_MESSAGE;
        showMessage(status);
        showProfileStatus(status);
      }
    });

    function watchInstalling() {
      reg.installing?.addEventListener('statechange', showAvailableUpdate);
    }

    function fetchUpdate() {
      if (!updateCheck) {
        lastUpdateCheck = performance.now();
        updateCheck = reg.update().finally(() => {
          updateCheck = undefined;
          showAvailableUpdate();
        });
      }
      return updateCheck;
    }

    function checkForUpdate(reconnected = false) {
      showAvailableUpdate();
      const now = performance.now();
      if (!reg.active || reg.installing || reg.waiting || reloadAvailable || updateCheck ||
          !navigator.onLine || document.visibilityState !== 'visible' ||
          (!reconnected && now - lastUpdateCheck < UPDATE_COOLDOWN_MS)) return;

      fetchUpdate().catch(() => {});
    }

    async function checkInstallation() {
      if (!reg.installing) await fetchUpdate();
      const worker = reg.installing;
      await waitForInstallation(worker);
      if (worker?.state === 'redundant' && !reg.waiting && !reloadAvailable) {
        throw new Error('Installatie mislukt');
      }
    }

    async function manualUpdate() {
      if (activationTimer) return true;
      if (!reg.waiting && !reloadAvailable) {
        if (!navigator.onLine) { showProfileStatus(OFFLINE_MESSAGE); return false; }
        try {
          await checkInstallation().catch(async error => {
            if (reg.installing || !navigator.onLine || !await prepareUpdateSpace(reg.active)) throw error;
            if (!reg.waiting && !reloadAvailable) await checkInstallation();
          });
        } catch (error) {
          console.warn('[SW] Handmatige updatecontrole mislukt:', error.message);
          showProfileStatus(navigator.onLine ? 'Update controleren mislukt. Probeer opnieuw.' : OFFLINE_MESSAGE);
          return false;
        }
      }
      if (!reg.waiting && !reloadAvailable) {
        showProfileStatus('Je gebruikt de nieuwste versie.');
        return false;
      }
      applyUpdate();
      return Boolean(activationTimer || (reloadAvailable && !hasActiveInput()));
    }

    reg.addEventListener('updatefound', watchInstalling);
    watchInstalling();
    window.addEventListener('online', () => checkForUpdate(true));
    window.addEventListener('focus', () => checkForUpdate());
    document.addEventListener('visibilitychange', () => checkForUpdate());
    window.setInterval(() => checkForUpdate(), UPDATE_INTERVAL_MS);
    checkForUpdate();
    return manualUpdate;
  }).catch(err => {
    console.warn('[SW] Registratie mislukt:', err.message);
    return null;
  });
})();

let manualCheck;
document.addEventListener('click', async event => {
  const button = event.target.closest?.('#profileUpdate');
  if (!button || manualCheck) return;
  button.setAttribute('aria-busy', 'true');
  showProfileStatus('Controleren op updates…');
  manualCheck = ready.then(update => {
    if (update) return update();
    showProfileStatus('Bijwerken is niet beschikbaar. Open Aviandra opnieuw in je browser.');
    return false;
  });
  try {
    if (!await manualCheck) button.removeAttribute('aria-busy');
  } finally {
    manualCheck = undefined;
  }
});
