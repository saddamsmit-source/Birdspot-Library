// Aviandra 3D-bouwproef (TEST_ONLY) — viewer voor "Bekijk in 3D" (soort) en "Vergelijk in 3D" (Lijkt op).
// - three.js (zelf gehost) en GLB-modellen laden pas na openen; één WebGL-renderer, ook voor het paar.
// - Wisselen tussen varianten vervangt alleen het model: camera, hoek en zoom blijven gelijk.
// - Kenmerkchips: een aanwijzer maakt het kenmerk vindbaar zonder kleur of omvang te veranderen;
//   is het kenmerk niet goed zichtbaar, dan biedt de chip direct het juiste aanzicht.
// - Terugval: foto's en herkenningstekst bij geen netwerk, laadfout of geen WebGL.
// - Offline alleen na "Bewaar offline" in een eigen cache (los van de gidsmedia).

const base = new URL('../../../', import.meta.url);
const THREE_URL = new URL('vendor/three/aviandra-three.min.js', base).href;
const MANIFEST_URL = new URL('assets/models3d/manifest.json', base).href;
export const MODELS_CACHE = 'aviandra-models-v1';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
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

function modelUrls(model) {
  const files = model.mode === 'pair'
    ? [...model.a.variants, ...model.b.variants].map(v => v.file)
    : model.variants.map(v => v.file);
  return [THREE_URL, MANIFEST_URL, ...files.map(asset)];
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
  for (const url of modelUrls(model)) {
    const response = await fetch(url, { cache: 'no-cache' });
    if (!response.ok) throw new Error(url + ' ' + response.status);
    await cache.put(url, response);
  }
}

async function removeOffline(model) {
  const cache = await caches.open(MODELS_CACHE);
  await Promise.all(modelUrls(model).filter(u => u !== THREE_URL && u !== MANIFEST_URL).map(u => cache.delete(u)));
  const left = (await cache.keys()).filter(r => /\/assets\/models3d\/.+\.glb$/.test(new URL(r.url).pathname));
  if (!left.length) await caches.delete(MODELS_CACHE);
}

// ── Overlay ───────────────────────────────────────────────────────────────────────────────
function overlayShell(title, testOnly) {
  const el = document.createElement('div');
  el.className = 'm3d-overlay';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', title);
  el.innerHTML = `
    <div class="m3d-sheet">
      <header class="m3d-head">
        <h2 class="m3d-title">${esc(title)}</h2>
        ${testOnly ? '<span class="m3d-badge" data-m3d-badge>Testmodel · niet goedgekeurd</span>' : ''}
        <button type="button" class="m3d-close" data-m3d-close aria-label="Sluiten">×</button>
      </header>
      <div class="m3d-body"></div>
    </div>`;
  return el;
}

function fallbackHtml(fallback, reason) {
  const photos = (fallback?.photos || []).map(p => `<figure class="m3d-fb-photo"><img src="${esc(asset(p.src))}" alt="${esc(p.alt || p.label)}" loading="lazy" decoding="async"><figcaption>${esc(p.label)}${p.credit ? `<small>${esc(p.credit)}</small>` : ''}</figcaption></figure>`).join('');
  const texts = (fallback?.texts || []).map(t => `<li>${esc(t)}</li>`).join('');
  return `<div class="m3d-fallback" data-m3d-fallback>
    <p class="m3d-fb-reason" role="status">${esc(reason)}</p>
    <div class="m3d-fb-photos">${photos}</div>
    ${texts ? `<ul class="m3d-fb-texts">${texts}</ul>` : ''}
  </div>`;
}

export async function open3D({ kind, speciesId, pair, title, fallback, returnFocus, initialVariant = null, allowedPairs = null, onViewed = null }) {
  const overlay = overlayShell(title, true);
  document.body.appendChild(overlay);
  const body = overlay.querySelector('.m3d-body');
  const close = () => { viewer?.dispose(); overlay.remove(); document.removeEventListener('keydown', onKey, true); returnFocus?.focus?.({ preventScroll: true }); };
  const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } else viewer?.key(e); };
  document.addEventListener('keydown', onKey, true);
  overlay.addEventListener('click', e => { if (e.target.closest('[data-m3d-close]')) close(); });
  overlay.querySelector('[data-m3d-close]').focus({ preventScroll: true });
  let viewer = null;

  const showFallback = reason => {
    body.innerHTML = fallbackHtml(fallback, reason);
    overlay.dataset.m3dState = 'fallback';
  };
  if (!webglAvailable()) { showFallback('3D is op dit toestel niet beschikbaar (geen WebGL). Gebruik de foto\'s en kenmerken hieronder.'); return { close, state: 'fallback' }; }

  body.innerHTML = '<p class="m3d-loading" role="status">3D-model laden…</p>';
  overlay.dataset.m3dState = 'loading';
  let manifest, THREE, model;
  try {
    [manifest, THREE] = await Promise.all([loadManifest(), import(THREE_URL)]);
    model = manifest.models.find(m => (kind === 'pair' ? m.mode === 'pair' && [m.a.species, m.b.species].sort().join('|') === [...pair].sort().join('|') : m.mode === 'single' && m.species === speciesId));
    if (!model) throw new Error('geen model');
    viewer = await createViewer({ THREE, model, body, overlay, initialVariant, allowedPairs, onViewed, onFail: () => {
      // Laadfout bij wisselen van model: zelfde terugval als bij openen (gidsfoto's en kenmerken).
      viewer?.dispose(); viewer = null;
      showFallback(navigator.onLine === false
        ? '3D niet beschikbaar zonder netwerk. Bewaar het model offline als je het in het veld wilt gebruiken.'
        : 'Dit 3D-model kon niet laden. Gebruik de foto\'s en kenmerken hieronder.');
    } });
    overlay.dataset.m3dState = 'ready';
  } catch (err) {
    console.warn('[3D] terugval', err?.message);
    viewer?.dispose();
    viewer = null;
    showFallback(navigator.onLine === false
      ? '3D niet beschikbaar zonder netwerk. Bewaar het model offline als je het in het veld wilt gebruiken.'
      : '3D-model kon niet laden. Gebruik de foto\'s en kenmerken hieronder.');
  }
  return { close, get state() { return overlay.dataset.m3dState; } };
}

// ── Viewer ────────────────────────────────────────────────────────────────────────────────
async function createViewer({ THREE, model, body, overlay, initialVariant = null, allowedPairs = null, onViewed = null, onFail = () => {} }) {
  // Meetinstrument: arm B alleen ronde 1, arm C alleen ronde 2 (andere paren niet aanbieden).
  const pairs = model.mode === 'pair' ? (allowedPairs?.length ? model.pairs.filter(p => allowedPairs.includes(p.key)) : model.pairs) : [];
  if (model.mode === 'pair' && !pairs.length) throw new Error('geen toegestaan paar');
  const pairMode = model.mode === 'pair';
  body.innerHTML = `
    <div class="m3d-stage" data-m3d-stage>
      <canvas class="m3d-canvas" tabindex="0" aria-label="3D-model. Sleep of gebruik de pijltjestoetsen om te draaien, plus en min om te zoomen."></canvas>
      ${pairMode ? '<div class="m3d-vplabel" data-vp="a"></div><div class="m3d-vplabel" data-vp="b"></div>' : ''}
      <div class="m3d-pointer" data-pointer="a" hidden></div>
      ${pairMode ? '<div class="m3d-pointer" data-pointer="b" hidden></div>' : ''}
    </div>
    <div class="m3d-controls">
      <div class="m3d-seg" role="group" aria-label="${pairMode ? 'Kleed' : 'Geslacht'}" data-m3d-variants></div>
      ${pairMode ? `<div class="m3d-seg" role="group" aria-label="Aanzicht">
          <button type="button" data-view="under">Onderaanzicht</button>
          <button type="button" data-view="top">Bovenaanzicht</button>
          <button type="button" data-view="side">Zijaanzicht</button>
          <button type="button" data-view="front">Vooraanzicht</button></div>
        <div class="m3d-seg" role="group" aria-label="Staart" data-tail-group>
          <button type="button" data-tail="fanned" aria-pressed="true">Staart gespreid</button>
          <button type="button" data-tail="closed" aria-pressed="false">Staart gesloten</button></div>` : ''}
      <div class="m3d-chips" role="group" aria-label="Kenmerken">
        ${model.chips.map(c => `<button type="button" class="m3d-chip" data-chip="${esc(c.key)}" aria-pressed="false">${esc(c.label)}</button>`).join('')}
      </div>
      <div class="m3d-chip-panel" data-chip-panel aria-live="polite" hidden></div>
      <div class="m3d-actions">
        <button type="button" data-m3d-reset>Hoek herstellen</button>
        <button type="button" data-m3d-offline></button>
      </div>
      <p class="m3d-note">${esc(model.guideStatus === 'TEST_ONLY' ? 'Testmodel voor de bouwproef: intern gemaakt, schematisch, nog niet onafhankelijk getoetst. Gebruik het niet als enig bewijs.' : '')}</p>
      <details class="m3d-open"><summary>Bekende afwijkingen</summary><ul>${(model.openPoints || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul></details>
    </div>`;
  const canvas = body.querySelector('canvas');
  const stage = body.querySelector('[data-m3d-stage]');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setScissorTest(pairMode);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.005, 50);
  const controls = new THREE.OrbitControls(camera, canvas);
  controls.enableDamping = false;
  controls.enablePan = false;
  const loader = new THREE.GLTFLoader();

  const makeScene = () => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#dfe6e8');
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8c8478, 1.6));
    const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(0.6, 1, 0.8); scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 0.9); fill.position.set(-0.5, -1, -0.4); scene.add(fill);
    return scene;
  };
  const slots = pairMode ? { a: { scene: makeScene(), spec: model.a }, b: { scene: makeScene(), spec: model.b } }
    : { a: { scene: makeScene(), spec: model } };
  const glbCache = new Map();
  const loadGlb = file => {
    if (!glbCache.has(file)) glbCache.set(file, loader.loadAsync(asset(file)).then(g => g.scene));
    return glbCache.get(file);
  };

  const pick = (list, key) => (list.some(x => x.key === initialVariant) ? initialVariant : list[0].key);
  let pairKey = pairMode ? pick(pairs) : null;
  let variantKey = pairMode ? null : pick(model.variants);
  let tail = 'fanned';
  let pendingViewed = null;
  let activeChip = null;
  let radius = 0.1;
  const target = new THREE.Vector3();
  const centre = new THREE.Vector3();

  async function setVariant(slotKey, variant) {
    const slot = slots[slotKey];
    const root = await loadGlb(variant.file);
    if (slot.root) slot.scene.remove(slot.root);
    slot.root = root;
    slot.variant = variant;
    slot.scene.add(root);
    root.traverse(o => { if (o.name === 'tail_fanned') o.visible = tail === 'fanned'; if (o.name === 'tail_closed') o.visible = tail === 'closed'; });
  }

  async function applyVariants() {
    if (pairMode) {
      const p = pairs.find(x => x.key === pairKey);
      await Promise.all([
        setVariant('a', model.a.variants.find(v => v.key === p.a)),
        setVariant('b', model.b.variants.find(v => v.key === p.b)),
      ]);
      // AI-gegenereerde modellen altijd als zodanig benoemen (Artlist-licentie: AI-output duidelijk vermelden).
      const vpLabel = v => v.label + (v.aiGenerated ? ' · AI-model' : '');
      body.querySelector('[data-vp="a"]').textContent = vpLabel(slots.a.variant);
      body.querySelector('[data-vp="b"]').textContent = vpLabel(slots.b.variant);
    } else {
      await setVariant('a', model.variants.find(v => v.key === variantKey));
    }
    overlay.dataset.m3dVariant = pairMode ? pairKey : variantKey;
    // Welk model is werkelijk bekeken (meetinstrument): pas melden nadat het model echt is getekend (zie draw()).
    pendingViewed = { pair: pairMode ? pairKey : null, variant: pairMode ? null : variantKey,
      models: Object.values(slots).map(s => ({ key: s.variant.key, label: s.variant.label, file: s.variant.file, sha256: s.variant.sha256 || null, aiGenerated: !!s.variant.aiGenerated })) };
    // Staartstanden alleen tonen als beide getoonde modellen ze hebben (Artlist-modellen: één stand).
    const tailGroup = body.querySelector('[data-tail-group]');
    if (tailGroup) tailGroup.hidden = !Object.values(slots).every(s => s.variant?.tailStates !== false);
    renderVariantButtons();
    updateChipPanel();
    render();
  }

  function renderVariantButtons() {
    const host = body.querySelector('[data-m3d-variants]');
    const items = pairMode ? pairs.map(p => [p.key, p.label]) : model.variants.map(v => [v.key, v.label.replace('Volwassen ', '').replace(/^./, c => c.toUpperCase())]);
    const current = pairMode ? pairKey : variantKey;
    host.innerHTML = items.map(([k, l]) => `<button type="button" data-variant="${esc(k)}" aria-pressed="${k === current}">${esc(l)}</button>`).join('');
  }

  function frame() {
    const box = new THREE.Box3();
    for (const s of Object.values(slots)) if (s.root) box.expandByObject(s.root);
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    radius = sphere.radius;
    centre.copy(pairMode ? new THREE.Vector3(0, sphere.center.y, 0) : sphere.center);
    target.copy(centre);
    controls.target.copy(target);
    controls.minDistance = radius * 0.35;
    controls.maxDistance = radius * 6;
  }

  function setView({ azimuth, elevation, distanceFactor, exact = false }, focus = null) {
    // Kenmerkaanzicht: draai rond een punt tussen modelcentrum en kenmerk, zodat het kenmerk in beeld blijft
    // (exact: precies op het kenmerk, voor close-ups).
    target.copy(focus ? centre.clone().lerp(focus, exact ? 1 : 0.7) : centre);
    controls.target.copy(target);
    // Past op de smalste kant van de (eerste) viewport, ook in staande telefoonweergave.
    const vp0 = viewports()[0];
    const aspect = vp0 && vp0.h ? vp0.w / vp0.h : 1;
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
    const d = (radius / Math.sin(Math.min(vfov, hfov) / 2)) * (distanceFactor ?? 1);
    const az = THREE.MathUtils.degToRad(azimuth), el = THREE.MathUtils.degToRad(Math.max(-89.5, Math.min(89.5, elevation)));
    camera.position.set(target.x + d * Math.cos(el) * Math.sin(az), target.y + d * Math.sin(el), target.z + d * Math.cos(el) * Math.cos(az));
    camera.up.set(0, 1, 0);
    controls.update();
    render();
  }
  const defaultView = pairMode ? { azimuth: 25, elevation: -55, distanceFactor: 1.0 } : { azimuth: 18, elevation: 6, distanceFactor: 1.0 };

  function viewports() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!pairMode) return [{ key: 'a', x: 0, y: 0, w, h }];
    return w >= 560
      ? [{ key: 'a', x: 0, y: 0, w: w / 2, h }, { key: 'b', x: w / 2, y: 0, w: w / 2, h }]
      : [{ key: 'a', x: 0, y: 0, w, h: h / 2 }, { key: 'b', x: 0, y: h / 2, w, h: h / 2 }];
  }

  let raf = 0;
  function render() {
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; draw(); });
  }
  function draw() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    const viewedNow = pendingViewed; pendingViewed = null;
    if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio())) renderer.setSize(w, h, false);
    for (const vp of viewports()) {
      camera.aspect = vp.w / vp.h;
      camera.updateProjectionMatrix();
      if (pairMode) { renderer.setViewport(vp.x, h - vp.y - vp.h, vp.w, vp.h); renderer.setScissor(vp.x, h - vp.y - vp.h, vp.w, vp.h); }
      else renderer.setViewport(0, 0, w, h);
      renderer.render(slots[vp.key].scene, camera);
      placePointer(vp);
    }
    overlay.dataset.m3dFrames = String(Number(overlay.dataset.m3dFrames || 0) + 1);
    // Het model stond nu op het scherm: pas nu telt het als bekeken.
    if (viewedNow && overlay.isConnected && overlay.open !== false) { try { onViewed?.(viewedNow); } catch (_) {} }
  }

  function anchorFor(slotKey, chip) {
    const { spec, variant } = slots[slotKey];
    if (!chip || variant?.unreliable?.[chip.anchor]) return null; // kenmerk niet natuurgetrouw in dit model: niet aanwijzen
    const anchor = (variant?.anchors || spec.anchors)?.[chip.anchor];
    return anchor && anchor.verified !== false && anchor.position ? anchor : null; // alleen gecontroleerde kenmerken
  }
  function anchorVisible(anchor) {
    const p = new THREE.Vector3(...anchor.position);
    const n = new THREE.Vector3(...anchor.normal).normalize();
    const toCam = camera.position.clone().sub(p).normalize();
    return n.dot(toCam) > 0.2;
  }
  // Afscherming: straal van de camera naar het kenmerk. Raakt die eerder ander (zichtbaar) modeloppervlak dan het
  // kenmerk zelf, dan ligt het kenmerk achter geometrie (vleugel, romp, staart) en blijft de aanwijzer verborgen.
  const raycaster = new THREE.Raycaster();
  const shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
  function occluded(slotKey, anchor) {
    const root = slots[slotKey]?.root;
    if (!root) return false;
    const p = new THREE.Vector3(...anchor.position);
    const dir = p.clone().sub(camera.position);
    const dist = dir.length();
    raycaster.set(camera.position, dir.normalize());
    raycaster.far = dist + radius;
    const hit = raycaster.intersectObject(root, true).find(h => shown(h.object));
    return !!hit && hit.distance < dist - 0.025 * radius;
  }
  function visibleAnchor(slotKey, anchor) {
    const sides = [anchor];
    if (anchor.mirror) {
      const [x, y, z] = anchor.position, [nx, ny, nz] = anchor.normal;
      sides.push({ position: [x, y, -z], normal: [nx, ny, -nz] });
    }
    // Symmetrisch kenmerk: de kant die naar de camera wijst én niet afgeschermd is.
    for (const a of sides) if (anchorVisible(a) && !occluded(slotKey, a)) return { anchor: a, occluded: false };
    const facing = sides.find(anchorVisible);
    return { anchor: facing || sides[0], occluded: !!facing };
  }
  function placePointer(vp) {
    const el = body.querySelector(`[data-pointer="${vp.key}"]`);
    const chip = activeChip && model.chips.find(c => c.key === activeChip);
    const base = anchorFor(vp.key, chip);
    if (!el) return;
    if (!base) { el.hidden = true; el.dataset.visible = 'false'; el.dataset.occluded = 'false'; return; }
    const { anchor, occluded: hiddenBehind } = visibleAnchor(vp.key, base);
    const p = new THREE.Vector3(...anchor.position).project(camera);
    const sx = vp.x + (p.x + 1) / 2 * vp.w, sy = vp.y + (1 - p.y) / 2 * vp.h;
    const inside = p.z < 1 && sx >= vp.x && sx <= vp.x + vp.w && sy >= vp.y && sy <= vp.y + vp.h;
    const visible = inside && anchorVisible(anchor) && !hiddenBehind;
    el.hidden = !visible;
    el.style.transform = `translate(${sx}px, ${sy}px)`;
    el.dataset.visible = String(visible);
    el.dataset.occluded = String(hiddenBehind);
  }

  function chipText(chip) {
    if (!chip) return '';
    if (typeof chip.text === 'string') return chip.text;
    return chip.text[pairMode ? 'male' : variantKey] || '';
  }
  function updateChipPanel() {
    const panel = body.querySelector('[data-chip-panel]');
    const chip = activeChip && model.chips.find(c => c.key === activeChip);
    body.querySelectorAll('[data-chip]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.chip === activeChip)));
    if (!chip) { panel.hidden = true; panel.innerHTML = ''; return; }
    panel.hidden = false;
    panel.innerHTML = `<p><strong>${esc(chip.label)}</strong> · ${esc(chipText(chip))}</p>
      ${chip.together ? `<p class="m3d-together">${esc(chip.together)}</p>` : ''}
      ${chip.uncertain ? `<p class="m3d-uncertain"><strong>Onzeker is terecht:</strong> ${esc(chip.uncertain)}</p>` : ''}
      ${chip.caution ? `<p class="m3d-uncertain"><strong>Let op:</strong> ${esc(chip.caution)}</p>` : ''}
      ${Object.values(slots).map(s => s.variant?.unreliable?.[chip.anchor]).filter(Boolean).map(t => `<p class="m3d-uncertain" data-unreliable><strong>Model:</strong> ${esc(t)}</p>`).join('')}
      <button type="button" class="m3d-goto" data-chip-view hidden>Toon het juiste aanzicht</button>`;
    requestAnimationFrame(() => {
      draw();
      const anyVisible = [...body.querySelectorAll('.m3d-pointer')].some(p => p.dataset.visible === 'true');
      panel.querySelector('[data-chip-view]').hidden = anyVisible;
    });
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

  body.addEventListener('click', async e => {
    const v = e.target.closest('[data-variant]');
    if (v) {
      if (pairMode) pairKey = v.dataset.variant; else variantKey = v.dataset.variant;
      try { await applyVariants(); } catch (err) { console.warn('[3D] variant niet geladen', err?.message); onFail(); return; }
      body.querySelector(`[data-variant="${v.dataset.variant}"]`)?.focus({ preventScroll: true });
      return;
    }
    const c = e.target.closest('[data-chip]');
    if (c) { activeChip = activeChip === c.dataset.chip ? null : c.dataset.chip; updateChipPanel(); return; }
    if (e.target.closest('[data-chip-view]')) { const chip = model.chips.find(x => x.key === activeChip); if (chip?.view) { const a = !pairMode && slots.a.spec.anchors?.[chip.anchor]; setView(chip.view, a ? new THREE.Vector3(...a.position) : null); } updateChipPanel(); return; }
    const view = e.target.closest('[data-view]')?.dataset.view;
    if (view) { setView(view === 'under' ? { azimuth: 0, elevation: -89, distanceFactor: 1.0 } : view === 'top' ? { azimuth: 0, elevation: 89, distanceFactor: 1.0 } : view === 'side' ? { azimuth: 0, elevation: 0, distanceFactor: 1.0 } : { azimuth: 90, elevation: 4, distanceFactor: 1.0 }); updateChipPanel(); return; }
    const t = e.target.closest('[data-tail]')?.dataset.tail;
    if (t) {
      tail = t;
      body.querySelectorAll('[data-tail]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tail === tail)));
      for (const s of Object.values(slots)) s.root?.traverse(o => { if (o.name === 'tail_fanned') o.visible = tail === 'fanned'; if (o.name === 'tail_closed') o.visible = tail === 'closed'; });
      updateChipPanel(); render(); return;
    }
    if (e.target.closest('[data-m3d-reset]')) { setView(defaultView); updateChipPanel(); return; }
    const off = e.target.closest('[data-m3d-offline]');
    if (off) {
      off.disabled = true;
      try { if (off.dataset.state === 'saved') await removeOffline(model); else await saveOffline(model); }
      catch (err) { off.dataset.error = err?.message || 'fout'; }
      off.disabled = false;
      await refreshOffline();
    }
  });

  async function refreshOffline() {
    const btn = body.querySelector('[data-m3d-offline]');
    const state = await offlineState(model);
    btn.dataset.state = state;
    btn.hidden = state === 'unsupported';
    btn.textContent = state === 'saved' ? 'Wis offline 3D' : 'Bewaar offline';
  }

  controls.addEventListener('change', () => { render(); if (activeChip) requestAnimationFrame(() => { const anyVisible = [...body.querySelectorAll('.m3d-pointer')].some(p => p.dataset.visible === 'true'); const b = body.querySelector('[data-chip-view]'); if (b) b.hidden = anyVisible; }); });
  const ro = new ResizeObserver(() => render());
  ro.observe(stage);

  await applyVariants();
  frame();
  setView(defaultView);
  await refreshOffline();

  // Testhaken (alleen lezen): camera-stand en aanwijzerstatus voor geautomatiseerde controles.
  overlay.m3d = {
    camera: () => { const o = camera.position.clone().sub(target); const r = o.length(); return { azimuth: THREE.MathUtils.radToDeg(Math.atan2(o.x, o.z)), elevation: THREE.MathUtils.radToDeg(Math.asin(o.y / r)), distance: r }; },
    setView, render: draw,
    occludedAt: (slotKey, position) => occluded(slotKey, { position }),
    pointers: () => [...body.querySelectorAll('.m3d-pointer')].map(p => ({ key: p.dataset.pointer, visible: p.dataset.visible === 'true', occluded: p.dataset.occluded === 'true' })),
    tail: () => tail,
  };

  return {
    key,
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      for (const s of Object.values(slots)) s.scene.traverse(o => { o.geometry?.dispose?.(); if (o.material) [].concat(o.material).forEach(m => m.dispose?.()); });
      renderer.dispose();
      renderer.forceContextLoss?.();
    },
  };
}
