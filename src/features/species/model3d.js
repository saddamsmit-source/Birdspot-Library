import { guideCopy, th, t } from '../../services/locale.js';
// Aviandra 3D-viewer voor vergelijkingen op de soortkaart.
// - three.js (zelf gehost) en GLB-modellen laden pas na openen; één WebGL-renderer, ook voor het paar.
// - Wisselen tussen varianten vervangt alleen het model: camera, hoek en zoom blijven gelijk.
// - Kenmerkchips: een aanwijzer maakt het kenmerk vindbaar zonder kleur of omvang te veranderen;
//   is het kenmerk niet goed zichtbaar, dan biedt de chip direct het juiste aanzicht.
// - Terugval: foto's en herkenningstekst bij geen netwerk, laadfout of geen WebGL.
// - Offline alleen na "Bewaar offline" in een eigen cache (los van de gidsmedia).

import { egretModel } from './model3dEgret.js';
import { disposePreparedModel, egretPoint, replaceAlbedo, sculptEgret } from './model3dEgretShape.js';
import { comparisonModel } from './model3dEntry.js';

const base = new URL('../../../', import.meta.url);
const THREE_URL = new URL('src/vendor/three/aviandra-three.min.js', base).href;
const MANIFEST_URL = new URL('assets/models3d/manifest.json', base).href;
export const MODELS_CACHE = 'aviandra-models-v1';
let engineAttempt = 0;

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const vpLabel = variant => t(variant.label) + (variant.aiGenerated ? ' · ' + t('AI-model') : '');
const hasTailStates = root => { let f = false, c = false; root?.traverse(o => { if (o.name === 'tail_fanned') f = true; if (o.name === 'tail_closed') c = true; }); return f && c; };
const asset = path => new URL(String(path).replace(/^\//, ''), base).href;

export function webglAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch (_) { return false; }
}

async function loadManifest() {
  const response = await fetch(MANIFEST_URL);
  if (!response.ok) throw new Error('manifest ' + response.status);
  return response.json();
}

async function loadEngine() {
  // Browsers onthouden een mislukte module-import op hetzelfde URL tot de pagina herlaadt.
  const url = engineAttempt ? `${THREE_URL}?retry=${engineAttempt}` : THREE_URL;
  try {
    return await import(url);
  } catch (error) {
    engineAttempt += 1;
    throw error;
  }
}

function modelUrls(model, includeFallback = false) {
  const variants = model.mode === 'pair'
    ? [...model.a.variants, ...model.b.variants]
    : model.variants;
  const files = variants.flatMap(variant => variant.albedo ? [variant.file, variant.albedo] : [variant.file]);
  for (const option of model.sexes ?? []) {
    if (option.file) files.push(option.file);
    if (option.albedo) files.push(option.albedo);
  }
  if (includeFallback && model.fallbackImage) files.push(model.fallbackImage);
  return [THREE_URL, MANIFEST_URL, ...new Set(files.map(asset))];
}

async function offlineState(model) {
  try {
    if (!('caches' in window)) return 'unsupported';
    if (!(await caches.has(MODELS_CACHE))) return 'none'; // niet openen: dat zou een lege cache aanmaken
    const hits = await Promise.all(modelUrls(model).map(u => caches.match(u, { cacheName: MODELS_CACHE })));
    return hits.every(Boolean) ? 'saved' : 'none';
  } catch (_) { return 'unsupported'; }
}

async function saveOffline(model) {
  const cache = await caches.open(MODELS_CACHE);
  await cache.addAll(modelUrls(model, true).map(url => new Request(url, { cache: 'no-cache' })));
}

async function removeOffline(model) {
  const cache = await caches.open(MODELS_CACHE);
  const urls = [...modelUrls(model, true), ...(model.legacyFiles || []).map(asset)];
  await Promise.all(urls.filter(u => u !== THREE_URL && u !== MANIFEST_URL).map(u => cache.delete(u)));
  const left = (await cache.keys()).filter(r => /\/assets\/models3d\/.+\.glb$/.test(new URL(r.url).pathname));
  if (!left.length) await caches.delete(MODELS_CACHE);
}

// ── Overlay ───────────────────────────────────────────────────────────────────────────────
function overlayShell(title) {
  const el = document.createElement('dialog');
  el.className = 'm3d-overlay';
  el.setAttribute('aria-label', title);
  el.innerHTML = `
    <div class="m3d-sheet">
      <header class="m3d-head">
        <h2 class="m3d-title">${esc(title)}</h2>
        <button type="button" class="m3d-close" data-m3d-close aria-label="${th("Sluit 3D")}">×</button>
      </header>
      <div class="m3d-body"></div>
    </div>`;
  return el;
}

function fallbackHtml(fallback, reason) {
  const photos = (fallback?.photos || []).map(p => `<figure class="m3d-fb-photo"><img src="${esc(asset(p.src))}" alt="${th(p.alt || p.label)}" loading="lazy" decoding="async"><figcaption>${th(p.label)}${p.credit ? `<small>${esc(p.credit)}</small>` : ''}</figcaption></figure>`).join('');
  const texts = (fallback?.texts || []).map(text => `<li>${guideCopy(text)}</li>`).join('');
  return `<div class="m3d-fallback" data-m3d-fallback>
    <p class="m3d-fb-reason" role="status">${th(reason)}</p>
    <div class="m3d-fb-photos">${photos}</div>
    ${texts ? `<ul class="m3d-fb-texts">${texts}</ul>` : ''}
  </div>`;
}

export function open3D({ id, title, returnFocus }) {
  const overlay = overlayShell(title);
  const body = overlay.querySelector('.m3d-body');
  const speciesSheet = returnFocus?.closest('.guide-detail');
  const previouslyInert = speciesSheet?.inert;
  const previousAriaHidden = speciesSheet?.getAttribute('aria-hidden');
  let closed = false;
  let viewer;
  const close = () => {
    if (closed) return;
    closed = true;
    viewer?.dispose();
    overlay.close();
    overlay.remove();
    if (speciesSheet) {
      speciesSheet.inert = previouslyInert;
      if (previousAriaHidden === null) speciesSheet.removeAttribute('aria-hidden');
      else speciesSheet.setAttribute('aria-hidden',previousAriaHidden);
    }
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  };

  overlay.addEventListener('cancel', event => { event.preventDefault(); close(); });
  overlay.addEventListener('keydown', event => viewer?.key(event));
  overlay.addEventListener('click', event => {
    if (event.target === overlay || event.target.closest('[data-m3d-close]')) close();
  });
  document.body.appendChild(overlay);
  overlay.showModal();
  overlay.querySelector('[data-m3d-close]').focus({ preventScroll: true });
  if (speciesSheet) {
    speciesSheet.inert = true;
    speciesSheet.setAttribute('aria-hidden','true');
  }
  body.innerHTML = ("<p class=\"m3d-loading\" role=\"status\">" + th("3D-model laden…") + "</p>");
  overlay.dataset.m3dState = 'loading';

  async function load() {
    let model;
    try {
      const manifest = await loadManifest();
      if (closed) return;
      model = manifest.models.find(item => item.id === id) || egretModel(manifest.models, id);
      if (!model) throw new Error('Model ontbreekt');
      const engine = await loadEngine();
      if (closed) return;
      const hardware = webglAvailable();
      const THREE = hardware
        ? engine
        : { ...engine, WebGLRenderer: (await import('./model3dSoftware.js')).SoftwareRenderer };
      if (closed) return;
      viewer = await createViewer({ THREE, model, body, overlay });
      if (closed) { viewer.dispose(); return; }
      overlay.dataset.renderMode = hardware ? 'webgl' : 'canvas';
      overlay.dataset.m3dState = 'ready';
      if (!hardware) {
        body.querySelector('.m3d-controls').insertAdjacentHTML('beforeend',
          ("<p class=\"m3d-note\">" + th("Dit toestel gebruikt software voor 3D. Met WebGL zie je fijner veerreliëf.") + "</p>"));
      }
    } catch (error) {
      if (closed) return;
      console.warn('3D-weergave niet beschikbaar:', error);
      const photos = [{ src: model?.fallbackImage ?? `assets/models3d/${id}.jpg`, label: title, alt: t('Aanzicht van het 3D-model · {model}', { model:title }) }];
      body.innerHTML = fallbackHtml({ photos, texts: model?.fallback }, navigator.onLine === false
        ? 'Dit 3D-model is offline niet beschikbaar.'
        : 'Dit 3D-model kon niet worden geopend. Sluit het venster om het opnieuw te proberen.');
      overlay.dataset.m3dState = 'fallback';
    }
  }

  void load();
  return close;
}

export async function mountComparison3D({ host, left, right, signal, onUnavailable }) {
  if (!webglAvailable()) {
    onUnavailable('Deze browser ondersteunt geen WebGL voor 3D-vergelijking. Gebruik Foto’s.');
    return;
  }
  const manifest = await loadManifest();
  if (signal.aborted) return;
  const [a,b] = [left,right].map(bird => {
    const choice = comparisonModel(bird.id);
    const entry = manifest.models.find(item => item.id === choice?.manifestId &&
      item.guideStatus === 'RELEASED' && item.pose === choice.pose);
    if (!entry) return null;
    const sources = entry.mode === 'pair' ? [entry.a,entry.b] : [entry];
    const variant = sources.filter(source => source?.species === bird.id)
      .flatMap(source => source.variants || []).find(item => item.key === choice.variant && item.file);
    return variant && { pose:entry.pose, variants:[{ ...variant, label:choice.label || variant.label }] };
  });
  if (!a || !b || a.pose !== b.pose) {
    onUnavailable('Voor dit paar ontbreken volwassen 3D-modellen. Gebruik Foto’s.');
    return;
  }
  const THREE = await loadEngine();
  if (signal.aborted) return;
  const model = {
    mode:'pair', pose:a.pose, comparison:true, a, b,
    pairs:[{key:'adult',a:a.variants[0].key,b:b.variants[0].key}], chips:[],
  };
  host.querySelector('[data-m3d-stage]').hidden = false;
  host.querySelector('[data-m3d-ai]').hidden = ![a,b].some(slot => slot.variants[0].aiGenerated);
  host.querySelector('canvas').addEventListener('webglcontextlost',event => {
    event.preventDefault();
    onUnavailable('De 3D-weergave is onderbroken. Gebruik Foto’s of open 3D opnieuw.');
  },{signal});
  const viewer = await createViewer({ THREE, model, body:host, overlay:host, signal });
  if (signal.aborted) return;
  host.addEventListener('keydown',viewer.key,{signal});
  host.querySelector('[data-m3d-comparison-controls]').hidden = false;
  host.dataset.renderMode = 'webgl';
}

/** Eén OrbitControls en één renderer. Elke vogel kan zijn eigen stand onthouden. */
function comparisonOrbit(THREE, camera, controls, body) {
  const positions = {a:new THREE.Vector3(), b:new THREE.Vector3()};
  let active = 'a';
  let linked = true;
  let settingView = false;
  let preset = 'side';

  function showPreset(view) {
    preset = view;
    body.querySelectorAll('[data-view]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.view === preset)));
  }

  function copyBoth() {
    positions.a.copy(camera.position);
    positions.b.copy(camera.position);
  }

  return {
    position: key => positions[key ?? active],
    preset: () => preset,
    move() {
      if (settingView) return;
      positions[active].copy(camera.position);
      if (linked) copyBoth();
      showPreset(null);
    },
    select(key) {
      if (linked || key === active) return;
      active = key;
      settingView = true;
      camera.position.copy(positions[key]);
      controls.update();
      settingView = false;
      body.querySelectorAll('[data-m3d-target]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.m3dTarget === active)));
    },
    toggle(button) {
      linked = !linked;
      if (linked) copyBoth();
      button.setAttribute('aria-pressed',String(linked));
      body.querySelector('[data-m3d-targets]').hidden = linked;
    },
    set(view, reset) {
      settingView = true;
      reset();
      settingView = false;
      copyBoth();
      showPreset(view);
    },
  };
}

// ── Viewer ────────────────────────────────────────────────────────────────────────────────
async function createViewer({ THREE, model, body, overlay, signal }) {
  const pairMode = model.mode === 'pair';
  const comparison = model.comparison === true;
  const standingPair = pairMode && model.pose === 'staand';
  let sex = model.sexes?.[0];
  const flight = model.pose === 'vlucht';
  const standing = model.pose === 'staand' || Boolean(sex && !flight);
  const standingViews = {
    side: { azimuth: 0, elevation: 5, distanceFactor: .93 },
    quarter: model.standingQuarterView ?? { azimuth: 30, elevation: 9, distanceFactor: .93 },
    front: { azimuth: 90, elevation: 4, distanceFactor: .93 },
    top: { azimuth: 0, elevation: 89, distanceFactor: .88, level: true },
  };
  const hideVariants = standingPair
    ? model.pairs.length === 1
    : !pairMode && (flight || standing) && model.variants.length === 1;
  const variants = `<div class="m3d-seg" role="group" aria-label="${th(pairMode || standing || sex ? 'Kleed' : 'Geslacht')}" data-m3d-variants ${hideVariants ? 'hidden' : ''}></div>`;
  const variantError = '<p class="m3d-note" data-m3d-variant-error role="status" hidden></p>';
  const sexPicker = sex ? `<div class="m3d-plumage-picker m3d-seg" role="group" aria-label="${th("Geslacht")}">
    ${model.sexes.map(choice => `<button type="button" data-m3d-sex="${esc(choice.key)}" aria-pressed="${choice === sex}">${th(choice.label)}</button>`).join('')}
  </div>` : '';
  if (!comparison) body.innerHTML = `
    ${sexPicker}
    ${standingPair ? `<div class="m3d-plumage-picker">${variants}${variantError}</div>` : ''}
    <div class="m3d-stage${standing ? ' m3d-stage-standing' : ''}" data-m3d-stage>
      <canvas class="m3d-canvas" tabindex="0" aria-label="${th("3D-model. Sleep of gebruik de pijltjestoetsen om te draaien, plus en min om te zoomen.")}"></canvas>
      ${pairMode || sex ? '<div class="m3d-vplabel" data-vp="a"></div>' : ''}
      ${pairMode ? '<div class="m3d-vplabel" data-vp="b"></div>' : ''}
      ${standingPair ? '' : '<div class="m3d-pointer" data-pointer="a" hidden></div>'}
      ${pairMode && !standingPair ? '<div class="m3d-pointer" data-pointer="b" hidden></div>' : ''}
    </div>
    <div class="m3d-controls">
      ${!standingPair ? variants : ''}
      ${!standingPair ? variantError : ''}
      ${standing ? `<div class="m3d-seg" role="group" aria-label="${th("Aanzicht")}">
          <button type="button" data-view="side">${th("Zijaanzicht")}</button>
          <button type="button" data-view="quarter">${th("Driekwart")}</button>
          <button type="button" data-view="front">${th("Vooraanzicht")}</button>
          ${model.standingTopView ? ("<button type=\"button\" data-view=\"top\">" + th("Bovenaanzicht") + "</button>") : ''}</div>`
        : flight ? `<div class="m3d-seg" role="group" aria-label="${th("Aanzicht")}">
          <button type="button" data-view="under">${th("Onder")}</button>
          <button type="button" data-view="top">${th("Boven")}</button>
          <button type="button" data-view="side">${th("Zij")}</button>
          <button type="button" data-view="quarter">${th("Driekwart")}</button></div>` : ''}
      ${flight && pairMode ? `<div class="m3d-seg" role="group" aria-label="${th("Staart")}" data-tail-group>
          <button type="button" data-tail="fanned" aria-pressed="true">${th("Staart gespreid")}</button>
          <button type="button" data-tail="closed" aria-pressed="false">${th("Staart gesloten")}</button></div>` : ''}
      <div class="m3d-chips" role="group" aria-label="${th("Kenmerken")}">
        ${model.chips.map(c => `<button type="button" class="m3d-chip" data-chip="${esc(c.key)}" aria-pressed="false">${th(c.label)}</button>`).join('')}
      </div>
      <div class="m3d-chip-panel" data-chip-panel aria-live="polite" hidden></div>
      <div class="m3d-actions">
        <button type="button" data-m3d-reset>${th("Hoek herstellen")}</button>
        <button type="button" data-m3d-offline hidden></button>
      </div>
      <p class="m3d-note" role="status" data-m3d-offline-error hidden></p>
      ${model.note ? `<p class="m3d-note">${guideCopy(model.note)}</p>` : ''}
      ${model.openPoints?.length ? `<details class="m3d-open"><summary>${th("Over deze 3D-modellen")}</summary><ul>${model.openPoints.map(p => `<li>${guideCopy(p)}</li>`).join('')}</ul></details>` : ''}
    </div>`;
  const canvas = body.querySelector('canvas');
  const stage = body.querySelector('[data-m3d-stage]');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: comparison, preserveDrawingBuffer: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setScissorTest(pairMode);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.005, 50);
  const controls = new THREE.OrbitControls(camera, canvas);
  controls.enableDamping = false;
  controls.enablePan = false;
  const orbit = comparison ? comparisonOrbit(THREE,camera,controls,body) : null;
  const viewCamera = comparison ? camera.clone() : camera;
  const frames = comparison ? [...stage.querySelectorAll('[data-m3d-viewport]')] : [];
  const loader = new THREE.GLTFLoader();

  const makeScene = () => {
    const scene = new THREE.Scene();
    if (!comparison) scene.background = new THREE.Color(standing ? '#29383e' : '#dfe6e8');
    if (standing) {
      scene.add(new THREE.HemisphereLight(0xfff6e8, 0xa4a79a, .95));
      const key = new THREE.DirectionalLight(0xffffff, 2.0);
      key.position.set(1, 2, 3);
      const fill = new THREE.DirectionalLight(0xffffff, .75);
      fill.position.set(-1.6, 1.3, -2.5);
      scene.add(key, fill);
      return scene;
    }
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8c8478, 1.6));
    const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(0.6, 1, 0.8); scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 0.9); fill.position.set(-0.5, -1, -0.4); scene.add(fill);
    return scene;
  };
  const slots = pairMode ? { a: { scene: makeScene(), spec: model.a }, b: { scene: makeScene(), spec: model.b } }
    : { a: { scene: makeScene(), spec: model } };
  const glbCache = new Map();
  const preparedModels = new Map();
  const textureImages = new Map();
  const loadGlb = file => {
    if (!glbCache.has(file)) {
      glbCache.set(file, loader.loadAsync(asset(file)).then(g => g.scene).catch(error => {
        glbCache.delete(file);
        throw error;
      }));
    }
    return glbCache.get(file);
  };

  async function loadIndividual(variant, choice) {
    const key = `${variant.key}:${choice.key}`;
    if (!preparedModels.has(key)) {
      const map = choice.albedo || variant.albedo;
      if (map && !textureImages.has(map)) {
        const image = new Image();
        image.src = asset(map);
        textureImages.set(map, image.decode().then(() => image).catch(error => {
          textureImages.delete(map);
          throw error;
        }));
      }
      const prepared = Promise.all([loadGlb(choice.file ?? variant.file), textureImages.get(map)])
        .then(([source, albedo]) => {
          if (model.egretGeometry) return sculptEgret(source, model.species, choice.key, variant.key, albedo);
          const root = source.clone(true);
          root.scale.setScalar(choice.scale ?? 1);
          if (albedo) root.traverse(mesh => {
            if (mesh.isMesh) replaceAlbedo(mesh, albedo);
          });
          return root;
        })
        .catch(error => {
          preparedModels.delete(key);
          throw error;
        });
      preparedModels.set(key, prepared);
    }
    return preparedModels.get(key);
  }

  let pairKey = pairMode ? model.pairs[0].key : null;
  let variantKey = pairMode ? null : model.variants[0].key;
  let tail = 'fanned';
  let activeChip = null;
  let radius = 0.1;
  let switching = false;
  let disposed = false;
  let featureOffsets = null;
  const target = new THREE.Vector3();
  const centre = new THREE.Vector3();

  function setVariant(slotKey, variant, root) {
    const slot = slots[slotKey];
    if (slot.root) slot.scene.remove(slot.root);
    if (comparison) {
      // Frame each mesh around its own centre. Model units are not physical measurements.
      const bounds = new THREE.Box3().setFromObject(root, true);
      const sphere = bounds.getBoundingSphere(new THREE.Sphere());
      if (!Number.isFinite(sphere.radius) || sphere.radius <= 0) throw new Error('Empty model bounds');
      const framed = new THREE.Group();
      framed.add(root);
      framed.scale.setScalar(1 / sphere.radius);
      framed.position.copy(sphere.center).multiplyScalar(-1 / sphere.radius);
      slot.bounds = new THREE.Box3(
        bounds.min.sub(sphere.center).divideScalar(sphere.radius),
        bounds.max.sub(sphere.center).divideScalar(sphere.radius)
      );
      root = framed;
    }
    slot.root = root;
    slot.variant = variant;
    slot.scene.add(root);
    root.traverse(o => { if (o.name === 'tail_fanned') o.visible = tail === 'fanned'; if (o.name === 'tail_closed') o.visible = tail === 'closed'; });
  }

  function showIndividual() {
    overlay.dataset.m3dSex = sex.key;
    body.querySelector('[data-vp="a"]').textContent = vpLabel({
      label: sex.label,
      aiGenerated: slots.a.variant.aiGenerated,
    });
    for (const button of body.querySelectorAll('[data-m3d-sex]')) {
      button.setAttribute('aria-pressed', String(button.dataset.m3dSex === sex.key));
    }
  }

  async function applyVariants(selected = pairKey ?? variantKey, choice = sex) {
    if (pairMode) {
      const p = model.pairs.find(x => x.key === selected);
      const left = model.a.variants.find(v => v.key === p.a);
      const right = model.b.variants.find(v => v.key === p.b);
      const [leftRoot, rightRoot] = await Promise.all([loadGlb(left.file), loadGlb(right.file)]);
      if (disposed) return;
      setVariant('a', left, leftRoot);
      setVariant('b', right, rightRoot);
      pairKey = selected;
      body.querySelector('[data-vp="a"]').textContent = comparison || standingPair ? t(left.label) : vpLabel(left);
      body.querySelector('[data-vp="b"]').textContent = comparison || standingPair ? t(right.label) : vpLabel(right);
      // Staartknoppen alleen als beide modellen een gespreide én gesloten staart hebben.
      const tailGroup = body.querySelector('[data-tail-group]');
      if (tailGroup) tailGroup.hidden = !Object.values(slots).every(sl => hasTailStates(sl.root));
    } else {
      const variant = model.variants.find(v => v.key === selected);
      const root = choice ? await loadIndividual(variant, choice) : await loadGlb(variant.file);
      if (disposed) return;
      setVariant('a', variant, root);
      variantKey = selected;
      sex = choice;
      overlay.dataset.m3dSpecies = model.species;
      if (sex) showIndividual();
    }
    overlay.dataset.m3dVariant = pairMode ? pairKey : variantKey;
    renderVariantButtons();
    updateChipPanel();
    render();
  }

  function renderVariantButtons() {
    const host = body.querySelector('[data-m3d-variants]');
    if (!host) return;
    const items = pairMode ? model.pairs.map(p => [p.key, p.label]) : model.variants.map(v => [v.key, v.label.replace('Volwassen ', '').replace(/^./, c => c.toUpperCase())]);
    const current = pairMode ? pairKey : variantKey;
    host.innerHTML = items.map(([k, l]) => `<button type="button" data-variant="${esc(k)}" aria-pressed="${k === current}">${th(l)}</button>`).join('');
  }

  function frame() {
    if (comparison) {
      radius = 1;
      controls.minDistance = .45;
      controls.maxDistance = 12;
      return;
    }
    const box = new THREE.Box3();
    for (const s of Object.values(slots)) if (s.root) box.expandByObject(s.root);
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const largestScale = flight && sex ? Math.max(...model.sexes.map(option => option.scale ?? 1)) / (sex.scale ?? 1) : 1;
    radius = sphere.radius * largestScale;
    centre.copy(pairMode ? new THREE.Vector3(0, sphere.center.y, 0) : sphere.center);
    target.copy(centre);
    controls.target.copy(target);
    controls.minDistance = radius * 0.35;
    controls.maxDistance = radius * 6;
  }

  function setView({ azimuth, elevation, distanceFactor, level = false }, focus = null) {
    featureOffsets = null;
    // Kenmerkaanzicht: draai rond een punt tussen modelcentrum en kenmerk, zodat het kenmerk in beeld blijft.
    target.copy(focus ? centre.clone().lerp(focus, 0.7) : centre);
    controls.target.copy(target);
    // Past op de smalste kant van de (eerste) viewport, ook in staande telefoonweergave.
    const vp0 = viewports()[0];
    const aspect = vp0 && vp0.h ? vp0.w / vp0.h : 1;
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
    const az = THREE.MathUtils.degToRad(azimuth), el = THREE.MathUtils.degToRad(Math.max(-89.5, Math.min(89.5, elevation)));
    const direction = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
    const d = comparison ? comparisonDistance(direction, vfov, aspect)
      : (radius / Math.sin(Math.min(vfov, hfov) / 2)) * (distanceFactor ?? 1);
    camera.position.copy(target).addScaledVector(direction,d);
    camera.up.set(level ? 1 : 0, level ? 0 : 1, 0);
    controls.update();
    render();
  }
  // Show the wings level from above and below. Frame the shorter body more tightly from the side.
  const flightViews = {
    under: { azimuth: 0, elevation: -89, distanceFactor: 1.02, level: true },
    top: { azimuth: 0, elevation: 89, distanceFactor: 1.02, level: true },
    side: { azimuth: 0, elevation: 0, distanceFactor: .56 },
    quarter: { azimuth: 35, elevation: -30, distanceFactor: .86 },
    front: { azimuth: 90, elevation: 4, distanceFactor: 1.0 },
  };
  const defaultView = standing ? standingViews.quarter : flight ? flightViews.quarter : { azimuth: 18, elevation: 6, distanceFactor: 1.0 };

  function comparisonDistance(direction, vfov, aspect) {
    const right = new THREE.Vector3(0,1,0).cross(direction).normalize();
    const up = direction.clone().cross(right);
    const vertical = .90 * Math.tan(vfov / 2);
    const horizontal = vertical * aspect;
    const corner = new THREE.Vector3();
    let distance = 1.01;
    // Fit both bounding boxes at a shared distance in this preset, with an edge margin.
    for (const {bounds} of Object.values(slots)) {
      for (const x of [bounds.min.x,bounds.max.x]) {
        for (const y of [bounds.min.y,bounds.max.y]) {
          for (const z of [bounds.min.z,bounds.max.z]) {
            corner.set(x,y,z);
            distance = Math.max(distance, corner.dot(direction) + Math.max(
              Math.abs(corner.dot(right)) / horizontal, Math.abs(corner.dot(up)) / vertical
            ));
          }
        }
      }
    }
    return distance;
  }

  function setComparisonView(name) {
    orbit.set(name,() => setView({ ...(flight ? flightViews : standingViews)[name], level:false }));
  }

  function viewports() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!pairMode) return [{ key: 'a', x: 0, y: 0, w, h }];
    if (comparison) {
      const stageBox = stage.getBoundingClientRect();
      return frames.map(frame => {
        const box = frame.getBoundingClientRect();
        return {key:frame.dataset.m3dViewport, x:box.left - stageBox.left, y:box.top - stageBox.top, w:box.width, h:box.height};
      });
    }
    return w >= 560
      ? [{ key: 'a', x: 0, y: 0, w: w / 2, h }, { key: 'b', x: w / 2, y: 0, w: w / 2, h }]
      : [{ key: 'a', x: 0, y: 0, w, h: h / 2 }, { key: 'b', x: 0, y: h / 2, w, h: h / 2 }];
  }

  let raf = 0;
  function render() {
    if (raf || disposed) return;
    raf = requestAnimationFrame(() => { raf = 0; draw(); });
  }
  function draw() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (disposed || !w || !h) return;
    if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio())) renderer.setSize(w, h, false);
    if (standingPair && !comparison) stage.classList.toggle('m3d-stage-stacked', w < 560);
    if (comparison) {
      renderer.setScissorTest(false);
      renderer.clear();
      renderer.setScissorTest(true);
    }
    for (const vp of viewports()) {
      if (comparison) {
        viewCamera.position.copy(orbit.position(vp.key));
        viewCamera.lookAt(target);
      }
      viewCamera.aspect = vp.w / vp.h;
      viewCamera.updateProjectionMatrix();
      if (pairMode) { renderer.setViewport(vp.x, h - vp.y - vp.h, vp.w, vp.h); renderer.setScissor(vp.x, h - vp.y - vp.h, vp.w, vp.h); }
      else renderer.setViewport(0, 0, w, h);
      const offset = featureOffsets?.[vp.key];
      if (offset) camera.position.add(offset);
      renderer.render(slots[vp.key].scene, viewCamera);
      placePointer(vp); // met dezelfde (eventueel verschoven) camera als de weergave
      if (offset) camera.position.sub(offset);
    }
    overlay.dataset.m3dFrames = String(Number(overlay.dataset.m3dFrames || 0) + 1);
  }

  function anchorFor(slotKey, chip) {
    if (!chip?.anchor) return;
    const spec = slots[slotKey].spec;
    const baseAnchor = spec.anchors?.[chip.anchor];
    const variantAnchor = slots[slotKey].variant?.anchors?.[chip.anchor];
    if (!sex) return variantAnchor || baseAnchor;
    const anchor = { ...baseAnchor, ...variantAnchor, ...sex.anchors?.[chip.anchor] };
    if (anchor.position && anchor.normal) {
      if (model.egretGeometry) {
        return { ...anchor, position: egretPoint(model.species, sex.key, variantKey, ...anchor.position) };
      }
      return { ...anchor, position: anchor.position.map(value => value * (sex.scale ?? 1)) };
    }
  }
  function anchorVisible(anchor) {
    const p = new THREE.Vector3(...anchor.position);
    const n = new THREE.Vector3(...anchor.normal).normalize();
    const toCam = camera.position.clone().sub(p).normalize();
    return n.dot(toCam) > 0.2;
  }
  // Aanwijzer alleen als het kenmerk niet achter het eigen model ligt: straal camera → kenmerk mag niets eerder raken.
  const useOcclusion = flight || (standing && !pairMode && !model.egretGeometry);
  const raycaster = useOcclusion && THREE.Raycaster ? new THREE.Raycaster() : null;
  const shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
  function occluded(slotKey, anchor) {
    const root = slots[slotKey]?.root;
    if (!root || !raycaster) return false;
    const p = new THREE.Vector3(...anchor.position);
    const dir = p.clone().sub(camera.position);
    const dist = dir.length();
    raycaster.set(camera.position, dir.normalize());
    raycaster.far = dist + radius;
    const hit = raycaster.intersectObject(root, true).find(h => shown(h.object));
    return !!hit && hit.distance < dist - 0.025 * radius;
  }
  function placePointer(vp) {
    const el = body.querySelector(`[data-pointer="${vp.key}"]`);
    const chip = activeChip && model.chips.find(c => c.key === activeChip);
    let anchor = anchorFor(vp.key, chip);
    if (!el) return;
    if (!anchor) { el.hidden = true; el.dataset.visible = 'false'; el.dataset.occluded = 'false'; return; }
    // Symmetrisch kenmerk: gebruik de kant die naar de camera wijst en niet bedekt is.
    const mirrored = a => ({ position: [a.position[0], a.position[1], -a.position[2]], normal: [a.normal[0], a.normal[1], -a.normal[2]] });
    const candidates = anchor.mirror ? [anchor, mirrored(anchor)] : [anchor];
    let best = null;
    for (const c of candidates) {
      const facing = anchorVisible(c);
      const hidden = facing && occluded(vp.key, c);
      if (facing && !hidden) { best = { a: c, occluded: false }; break; }
      if (!best || (facing && !best.facing)) best = { a: c, occluded: hidden, facing };
    }
    anchor = best.a;
    const p = new THREE.Vector3(...anchor.position).project(camera);
    const sx = vp.x + (p.x + 1) / 2 * vp.w, sy = vp.y + (1 - p.y) / 2 * vp.h;
    const inside = p.z < 1 && sx >= vp.x && sx <= vp.x + vp.w && sy >= vp.y && sy <= vp.y + vp.h;
    const visible = inside && anchorVisible(anchor) && !best.occluded;
    el.hidden = !visible;
    el.style.transform = `translate(${sx}px, ${sy}px)`;
    el.dataset.visible = String(visible);
    el.dataset.occluded = String(!!best.occluded);
  }

  function chipText(chip) {
    if (!chip) return '';
    if (typeof chip.text === 'string') return chip.text;
    if (sex && chip.text[sex.key]) return chip.text[sex.key];
    return chip.text[pairMode ? (chip.text[pairKey] !== undefined ? pairKey : 'male') : variantKey] || '';
  }
  function updateChipPanel() {
    const panel = body.querySelector('[data-chip-panel]');
    if (!panel) return;
    const chip = activeChip && model.chips.find(c => c.key === activeChip);
    body.querySelectorAll('[data-chip]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.chip === activeChip)));
    if (!chip) { panel.hidden = true; panel.innerHTML = ''; return; }
    panel.hidden = false;
    panel.innerHTML = `<p><strong>${th(chip.label)}</strong> · ${guideCopy(chipText(chip))}</p>
      ${chip.together ? `<p class="m3d-together">${guideCopy(chip.together)}</p>` : ''}
      ${chip.uncertain ? `<p class="m3d-uncertain"><strong>${th("Onzeker is terecht:")}</strong> ${guideCopy(chip.uncertain)}</p>` : ''}
      ${chip.caution ? `<p class="m3d-uncertain"><strong>${th("Let op:")}</strong> ${guideCopy(chip.caution)}</p>` : ''}
      <button type="button" class="m3d-goto" data-chip-view hidden>${th("Toon het juiste aanzicht")}</button>`;
    requestAnimationFrame(() => {
      draw();
      const anyVisible = [...body.querySelectorAll('.m3d-pointer')].some(p => p.dataset.visible === 'true');
      const button = panel.querySelector('[data-chip-view]');
      if (button) button.hidden = anyVisible || standingPair;
    });
  }

  function centrePairFeature(chip) {
    const first = anchorFor('a', chip);
    const second = anchorFor('b', chip);
    if (!first || !second) return;
    featureOffsets = {
      a: new THREE.Vector3(...first.position).sub(target),
      b: new THREE.Vector3(...second.position).sub(target),
    };
  }

  function showFeature(chip) {
    if (!chip?.view) return;
    const first = !pairMode && anchorFor('a', chip);
    setView(chip.view, first ? new THREE.Vector3(...first.position) : null);
    if (pairMode) centrePairFeature(chip); // close-up: kenmerk in het midden van beide beelden
  }

  function key(e) {
    if (!overlay.contains(document.activeElement) || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '-', '='].includes(e.key)) return;
    if (document.activeElement !== canvas) return;
    e.preventDefault();
    const offset = camera.position.clone().sub(target);
    const sph = new THREE.Sphere(); void sph;
    const r = offset.length();
    let az = Math.atan2(offset.x, offset.z), el = Math.asin(offset.y / r);
    const step = THREE.MathUtils.degToRad(15);
    if (e.key === 'ArrowLeft') az -= step;
    if (e.key === 'ArrowRight') az += step;
    if (e.key === 'ArrowUp') el = Math.min(el + step, 1.56);
    if (e.key === 'ArrowDown') el = Math.max(el - step, -1.56);
    const nr = e.key === '+' || e.key === '=' ? Math.max(r * 0.85, controls.minDistance) : e.key === '-' ? Math.min(r * 1.18, controls.maxDistance) : r;
    camera.position.set(target.x + nr * Math.cos(el) * Math.sin(az), target.y + nr * Math.sin(el), target.z + nr * Math.cos(el) * Math.cos(az));
    controls.update();
    render();
  }

  if (comparison) {
    const selectViewport = event => {
      if (event.isPrimary === false) return;
      const frame = frames.find(el => {
        const box = el.getBoundingClientRect();
        return event.clientX >= box.left && event.clientX < box.right;
      });
      if (frame) orbit.select(frame.dataset.m3dViewport);
    };
    canvas.addEventListener('pointerdown',selectViewport,{capture:true,signal});
    canvas.addEventListener('wheel',selectViewport,{capture:true,passive:true,signal});
  }
  body.addEventListener('click', async e => {
    const sync = e.target.closest('[data-m3d-sync]');
    if (sync) { orbit.toggle(sync); render(); return; }
    const targetKey = e.target.closest('[data-m3d-target]')?.dataset.m3dTarget;
    if (targetKey) { orbit.select(targetKey); return; }
    const sexKey = e.target.closest('button[data-m3d-sex]')?.dataset.m3dSex;
    const v = e.target.closest('[data-variant]');
    if (sexKey || v) {
      const current = pairKey ?? variantKey;
      const selected = v?.dataset.variant ?? current;
      const choice = sexKey ? model.sexes.find(option => option.key === sexKey) : sex;
      if (switching || (current === selected && choice === sex)) return;
      const error = body.querySelector('[data-m3d-variant-error]');
      switching = true;
      error.hidden = true;
      body.querySelectorAll('[data-variant], [data-m3d-sex]').forEach(button => { button.disabled = true; });
      try {
        await applyVariants(selected, choice);
        if (featureOffsets && activeChip) centrePairFeature(model.chips.find(chip => chip.key === activeChip));
      } catch {
        renderVariantButtons();
        error.textContent = sexKey ? t("Deze vogel kon niet laden. Probeer het opnieuw.") : t("Dit kleed kon niet laden. Probeer het opnieuw.");
        error.hidden = false;
      } finally {
        switching = false;
        body.querySelectorAll('[data-m3d-sex]').forEach(button => { button.disabled = false; });
        const focus = sexKey ? `[data-m3d-sex="${sex.key}"]` : `[data-variant="${pairKey ?? variantKey}"]`;
        body.querySelector(focus)?.focus({ preventScroll: true });
      }
      return;
    }
    const c = e.target.closest('[data-chip]');
    if (c) {
      activeChip = activeChip === c.dataset.chip ? null : c.dataset.chip;
      if ((pairMode || standing || sex) && activeChip) showFeature(model.chips.find(chip => chip.key === activeChip));
      updateChipPanel();
      return;
    }
    if (e.target.closest('[data-chip-view]')) { showFeature(model.chips.find(x => x.key === activeChip)); updateChipPanel(); return; }
    const view = e.target.closest('[data-view]')?.dataset.view;
    if (view) {
      if (comparison) setComparisonView(view);
      else { setView(standing ? standingViews[view] : flightViews[view]); updateChipPanel(); }
      return;
    }
    const tailChoice = e.target.closest('[data-tail]')?.dataset.tail;
    if (tailChoice) {
      tail = tailChoice;
      body.querySelectorAll('[data-tail]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tail === tail)));
      for (const s of Object.values(slots)) s.root?.traverse(o => { if (o.name === 'tail_fanned') o.visible = tail === 'fanned'; if (o.name === 'tail_closed') o.visible = tail === 'closed'; });
      updateChipPanel(); render(); return;
    }
    if (e.target.closest('[data-m3d-reset]')) { setView(defaultView); updateChipPanel(); return; }
    const off = e.target.closest('[data-m3d-offline]');
    if (off) {
      const error = body.querySelector('[data-m3d-offline-error]');
      off.disabled = true;
      error.hidden = true;
      const remove = !comparison && off.dataset.state === 'saved';
      try {
        if (remove) await removeOffline(model);
        else await saveOffline(model);
      } catch {
        error.textContent = remove ? t("Offline modellen wissen is mislukt.") : t("Offline bewaren is mislukt. Probeer het opnieuw.");
        error.hidden = false;
      } finally {
        await refreshOffline();
        off.disabled = comparison && off.dataset.state === 'saved';
      }
    }
  },{signal});

  async function refreshOffline() {
    const btn = body.querySelector('[data-m3d-offline]');
    const state = await offlineState(model);
    if (disposed) return;
    btn.dataset.state = state;
    btn.hidden = state === 'unsupported';
    btn.disabled = comparison && state === 'saved';
    btn.textContent = state === 'saved' ? (comparison ? t("Offline beschikbaar") : t("Wis offline 3D")) : t("Bewaar offline");
  }

  controls.addEventListener('change', () => {
    orbit?.move();
    render();
    if (activeChip) requestAnimationFrame(() => {
      const anyVisible = [...body.querySelectorAll('.m3d-pointer')].some(p => p.dataset.visible === 'true');
      const button = body.querySelector('[data-chip-view]');
      if (button) button.hidden = anyVisible || standingPair;
    });
  });
  const ro = new ResizeObserver(() => {
    if (disposed) return;
    const preset = orbit?.preset();
    if (preset && slots.a.root && slots.b.root) setComparisonView(preset);
    else render();
  });
  ro.observe(stage);
  signal?.addEventListener('abort',dispose,{once:true});

  try {
    await applyVariants();
    if (disposed) return {key,dispose};
    frame();
    if (comparison) setComparisonView('side');
    else setView(defaultView);
    await refreshOffline();
  } catch (error) {
    dispose();
    throw error;
  }

  // Testhaken (alleen lezen): camera-stand en aanwijzerstatus voor geautomatiseerde controles.
  overlay.m3d = {
    camera: slotKey => {
      const o = (orbit ? orbit.position(slotKey) : camera.position).clone().sub(target);
      const r = o.length();
      return { azimuth:THREE.MathUtils.radToDeg(Math.atan2(o.x,o.z)), elevation:THREE.MathUtils.radToDeg(Math.asin(o.y / r)), distance:r };
    },
    setView, render: draw,
    pointers: () => [...body.querySelectorAll('.m3d-pointer')].map(p => ({ key: p.dataset.pointer, visible: p.dataset.visible === 'true', occluded: p.dataset.occluded === 'true' })),
    occludedAt: (slotKey, position) => occluded(slotKey, { position }),
    tail: () => tail,
  };

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
    controls.dispose();
    for (const prepared of preparedModels.values()) prepared.then(disposePreparedModel, () => {});
    for (const asset of glbCache.values()) {
      asset.then(root => root.traverse(object => {
        object.geometry?.dispose?.();
        for (const material of [].concat(object.material || [])) {
          material.map?.dispose();
          material.normalMap?.dispose();
          material.roughnessMap?.dispose();
          material.metalnessMap?.dispose();
          material.dispose?.();
        }
      }), () => {});
    }
    renderer.dispose();
    renderer.forceContextLoss?.();
  }

  return { key, dispose };
}
