# three.js (zelf gehost, alleen voor de 3D-bouwproef)

- Bron: npm `three@0.170.0` (MIT, © three.js authors; zie `LICENSE`).
- Bundel: `aviandra-three.min.js`, gemaakt met esbuild 0.24.0. Bevat alleen wat de viewer gebruikt: renderer, scène, camera, lichten, Raycaster, GLTFLoader en OrbitControls.
- Omvang: 581.548 bytes geminificeerd, ca. 147 kB gzip (met Raycaster sinds 1.27.94, om aanwijzers achter geometrie te verbergen).
- Wordt pas geladen na een tik op "Bekijk in 3D". Staat niet in de precache en wordt nooit automatisch gecachet; alleen in `aviandra-models-v1` na "Bewaar offline".

Opnieuw maken:

```
npm install three@0.170.0 esbuild@0.24.0
npx esbuild entry.js --bundle --format=esm --minify --legal-comments=eof --outfile=aviandra-three.min.js
```

`entry.js`:

```
export { WebGLRenderer, Scene, PerspectiveCamera, Color, HemisphereLight, DirectionalLight, AmbientLight, Vector3, Box3, Sphere, MathUtils, SRGBColorSpace, ACESFilmicToneMapping, Group, Raycaster } from 'three';
export { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
export { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
```
