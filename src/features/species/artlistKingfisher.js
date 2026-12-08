import { t, th } from '../../services/locale.js';
const THREE_URL = new URL('../../vendor/three/aviandra-three.min.js', import.meta.url).href;
const MODEL_URL = new URL('../../../assets/models3d/ijsvogel-artlist-test.glb', import.meta.url).href;

export function showArtlistKingfisher(speciesId, host = globalThis.location?.hostname ?? '') {
  if (speciesId !== 'sp075') return false;
  return host === 'localhost' || host === '127.0.0.1' ||
    host === 'birdspot-f2-24-private-preview.vercel.app' ||
    (host.startsWith('birdspot-f2-24-private-preview-') && host.endsWith('-smittoe.vercel.app'));
}

export const artlistKingfisherButton = `
  <div class="artlist-kingfisher-entry">
    <button type="button" class="sd-action" data-open-artlist-kingfisher>Bekijk IJsvogel in 3D</button>
    <span>Artlist-proef</span>
  </div>`;

const dialogMarkup = () => `
  <header class="artlist-kingfisher-heading">
    <h3 id="artlistKingfisherTitle">${th('IJsvogel in 3D')}</h3>
    <form method="dialog"><button type="submit" class="sd-action" aria-label="${th('Sluit 3D')}" autofocus>×</button></form>
  </header>
  <div class="artlist-kingfisher-stage" data-artlist-stage>
    <p role="status" data-artlist-status>${th('3D-model laden…')}</p>
  </div>
  <div class="artlist-kingfisher-options" role="group" aria-label="${th('Toon in 3D')}" data-artlist-options hidden>
    <button type="button" class="sd-action" data-variant="both" aria-pressed="true">${th('Naast elkaar')}</button>
    <button type="button" class="sd-action" data-variant="male" aria-pressed="false">${th('Mannetje')}</button>
    <button type="button" class="sd-action" data-variant="female" aria-pressed="false">${th('Vrouwtje')}</button>
    <button type="button" class="sd-action" data-artlist-bill>${th('Bekijk snavels')}</button>
  </div>
  <p class="artlist-kingfisher-note" data-artlist-note hidden>
    ${th('Links staat het mannetje, rechts het vrouwtje. Vergelijk bij het vrouwtje de oranjerode basis van de ondersnavel.')}
  </p>
  <p class="artlist-kingfisher-note">${th('Artlist-proef voor visuele beoordeling. Sleep om te draaien en knijp of scroll om te zoomen.')}</p>`;

export function mountArtlistKingfisher(sheet) {
  const button = sheet.querySelector('[data-open-artlist-kingfisher]');
  if (!button) return;
  let dismiss;
  button.addEventListener('click', () => {
    if (!dismiss) dismiss = openViewer(sheet, button, () => { dismiss = undefined; });
  });
  return () => dismiss?.(false);
}

function disposeModel(scene) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  scene.traverse(object => {
    if (object.geometry) geometries.add(object.geometry);
    for (const material of [].concat(object.material ?? [])) materials.add(material);
  });
  for (const material of materials) {
    for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
    material.dispose();
  }
  for (const geometry of geometries) geometry.dispose();
  for (const texture of textures) {
    texture.dispose();
    texture.source?.data?.close?.();
  }
}

function openViewer(sheet, opener, onDismiss) {
  const dialog = document.createElement('dialog');
  dialog.className = 'artlist-kingfisher';
  dialog.setAttribute('aria-labelledby', 'artlistKingfisherTitle');
  dialog.innerHTML = dialogMarkup();
  sheet.append(dialog);
  dialog.showModal();

  const stage = dialog.querySelector('[data-artlist-stage]');
  const status = dialog.querySelector('[data-artlist-status]');
  const options = dialog.querySelector('[data-artlist-options]');
  const note = dialog.querySelector('[data-artlist-note]');
  const loading = new AbortController();
  const deadline = setTimeout(() => loading.abort(), 15000);
  let live = true;
  let model;
  let renderer;
  let controls;
  let resize;
  let handledClose = false;

  function releaseScene() {
    resize?.disconnect();
    controls?.dispose();
    controls = undefined;
    if (renderer) {
      renderer.domElement.removeEventListener('webglcontextlost', showFallback);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
      renderer = undefined;
    }
    if (model) {
      disposeModel(model);
      model = undefined;
    }
  }

  function showFallback() {
    if (!live) return;
    releaseScene();
    status.hidden = false;
    status.textContent = t("3D is hier tijdelijk niet beschikbaar. Sluit dit venster om de gidsfoto’s te bekijken.");
    options.hidden = true;
    note.hidden = true;
  }

  function dismiss(restoreFocus = true) {
    if (handledClose) return;
    handledClose = true;
    live = false;
    clearTimeout(deadline);
    loading.abort();
    releaseScene();
    if (dialog.open) dialog.close();
    dialog.remove();
    if (restoreFocus && opener.isConnected) opener.focus({ preventScroll: true });
    onDismiss();
  }
  dialog.addEventListener('close', () => dismiss());
  dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });

  async function load() {
    try {
      const probe = document.createElement('canvas');
      const context = probe.getContext('webgl2');
      if (!context) { showFallback(); return; }
      context.getExtension('WEBGL_lose_context')?.loseContext();

      const [three, response] = await Promise.all([
        import(THREE_URL),
        fetch(MODEL_URL, { cache: 'no-store', signal: loading.signal }),
      ]);
      if (!response.ok) throw new Error('Modelbestand kon niet worden geladen.');
      const bytes = await response.arrayBuffer();
      if (!live || !dialog.open) return;
      const gltf = await new three.GLTFLoader().parseAsync(bytes, '');
      if (!live || !dialog.open) { disposeModel(gltf.scene); return; }
      model = gltf.scene;
      const [male, female] = model.children;
      if (model.children.length !== 2 || !/mannetje/i.test(male?.name) || !/vrouwtje/i.test(female?.name)) {
        throw new Error('Het proefbestand moet beide IJsvogels bevatten.');
      }

      renderer = new three.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      const canvas = renderer.domElement;
      canvas.tabIndex = 0;
      canvas.setAttribute('aria-label', t("Draaibaar 3D-model. Gebruik pijltoetsen en plus of min."));
      canvas.addEventListener('webglcontextlost', showFallback);
      stage.append(canvas);

      const world = new three.Scene();
      world.add(model, new three.HemisphereLight(0xfff6e8, 0xb5c6e4, 2.2));
      const light = new three.DirectionalLight(0xffffff, 2.7);
      light.position.set(1, 2, 3);
      world.add(light);
      const camera = new three.PerspectiveCamera(42, 1, 0.01, 100);
      const framing = new three.Box3().setFromObject(model).getBoundingSphere(new three.Sphere());
      const normalView = new three.Vector3(1.56, 0.24, 3).normalize();
      const screenRight = new three.Vector3(0, 1, 0).cross(normalView).normalize();
      const screenUp = normalView.clone().cross(screenRight);
      const projected = [];
      const point = new three.Vector3();
      model.updateWorldMatrix(true, true);
      model.traverse(object => {
        const vertices = object.geometry?.attributes.position;
        if (!vertices) return;
        for (let index = 0; index < vertices.count; index++) {
          point.fromBufferAttribute(vertices, index).applyMatrix4(object.matrixWorld).sub(framing.center);
          projected.push([Math.abs(point.dot(screenRight)), Math.abs(point.dot(screenUp)), point.dot(normalView)]);
        }
      });
      const originalX = [male.position.x, female.position.x];
      const render = () => renderer?.render(world, camera);
      controls = new three.OrbitControls(camera, canvas);
      controls.enablePan = false;
      controls.minDistance = framing.radius * 0.32;
      controls.maxDistance = framing.radius * 8;
      controls.addEventListener('change', render);

      function fit() {
        const halfY = three.MathUtils.degToRad(camera.fov / 2);
        const vertical = Math.tan(halfY) * 0.83;
        const horizontal = vertical * camera.aspect;
        let distance = 0;
        for (const [x, y, depth] of projected) {
          distance = Math.max(distance, depth + Math.max(x / horizontal, y / vertical));
        }
        return distance;
      }

      function resizeStage() {
        const { clientWidth, clientHeight } = stage;
        if (!renderer || !clientWidth || !clientHeight) return;
        camera.aspect = clientWidth / clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(clientWidth, clientHeight, false);
        render();
      }
      resize = new ResizeObserver(resizeStage);
      resize.observe(stage);
      controls.target.copy(framing.center);
      resizeStage();
      camera.position.copy(framing.center).addScaledVector(normalView, fit());
      controls.update();
      render();

      options.addEventListener('click', event => {
        if (!controls || !renderer) return;
        const variant = event.target.closest('[data-variant]')?.dataset.variant;
        if (variant) {
          male.visible = variant !== 'female';
          female.visible = variant !== 'male';
          male.position.x = variant === 'both' ? originalX[0] : 0;
          female.position.x = variant === 'both' ? originalX[1] : 0;
          note.textContent = variant === 'both'
            ? t("Links staat het mannetje, rechts het vrouwtje. Vergelijk bij het vrouwtje de oranjerode basis van de ondersnavel.")
            : variant === 'male' ? t("Mannetje · donkere ondersnavel.") : t("Vrouwtje · oranjerode basis aan de ondersnavel.");
          for (const option of options.querySelectorAll('[data-variant]')) {
            option.setAttribute('aria-pressed', String(option.dataset.variant === variant));
          }
          render();
        } else if (event.target.closest('[data-artlist-bill]')) {
          const compare = male.visible && female.visible;
          controls.target.set(0, 0.54, compare ? 0.59 : 0.76);
          const direction = new three.Vector3(1.9, -0.12, 2.1).normalize();
          const distance = compare
            ? Math.max(2.08, 1.94 / camera.aspect)
            : Math.max(1.48, 1.25 / camera.aspect);
          camera.position.copy(controls.target).addScaledVector(direction, distance);
          controls.update();
          render();
        }
      });
      canvas.addEventListener('keydown', event => {
        const step = 0.17;
        const changes = {
          ArrowLeft: [-step, 0, 1], ArrowRight: [step, 0, 1],
          ArrowUp: [0, -step, 1], ArrowDown: [0, step, 1],
          '+': [0, 0, 0.9], '=': [0, 0, 0.9], '-': [0, 0, 1.11],
        };
        if (!Object.hasOwn(changes, event.key)) return;
        event.preventDefault();
        const [theta, phi, zoom] = changes[event.key];
        const offset = camera.position.clone().sub(controls.target);
        const radius = offset.length();
        const azimuth = Math.atan2(offset.x, offset.z) + theta;
        const polar = Math.acos(three.MathUtils.clamp(offset.y / radius, -1, 1)) + phi;
        const angle = three.MathUtils.clamp(polar, 0.001, Math.PI - 0.001);
        const distance = three.MathUtils.clamp(radius * zoom, controls.minDistance, controls.maxDistance);
        const horizontal = distance * Math.sin(angle);
        camera.position.set(horizontal * Math.sin(azimuth), distance * Math.cos(angle), horizontal * Math.cos(azimuth))
          .add(controls.target);
        controls.update();
        render();
      });

      status.hidden = true;
      options.hidden = false;
      note.hidden = false;
    } catch (_) {
      if (live && dialog.open) showFallback();
    } finally {
      clearTimeout(deadline);
      if (!loading.signal.aborted) loading.abort();
    }
  }

  load();
  return dismiss;
}
