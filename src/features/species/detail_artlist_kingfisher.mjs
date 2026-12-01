import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

// Bake feather relief into the original Artlist UVs. Both variants keep one
// geometry and receive the same finish. The colours on the bill remain separate.
const SIZE = 1536;
const [source, destination] = process.argv.slice(2);
if (!source || !destination) throw new Error('Gebruik: node detail_artlist_kingfisher.mjs bron.glb doel.glb');

const glb = await readFile(source);
if (glb.toString('ascii', 0, 4) !== 'glTF' || glb.readUInt32LE(4) !== 2) throw new Error('GLB 2.0 verwacht.');
const jsonLength = glb.readUInt32LE(12);
const document = JSON.parse(glb.toString('utf8', 20, 20 + jsonLength));
const binary = glb.subarray(28 + jsonLength);
const sections = document.bufferViews.map(view => binary.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength));
const geometry = document.meshes[0].primitives[0];
const positionView = document.accessors[geometry.attributes.POSITION].bufferView;
const normalView = document.accessors[geometry.attributes.NORMAL].bufferView;
const uvView = document.accessors[geometry.attributes.TEXCOORD_0].bufferView;
const indexView = document.accessors[geometry.indices].bufferView;
const typed = (view, Type) => new Type(sections[view].buffer, sections[view].byteOffset, sections[view].byteLength / Type.BYTES_PER_ELEMENT);
const vertices = typed(positionView, Float32Array);
const oldNormals = typed(normalView, Float32Array);
const uv = typed(uvView, Float32Array);
const faces = typed(indexView, Uint32Array);
const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const featherEdge = (lo, hi, value) => {
  const x = clamp((value - lo) / (hi - lo));
  return x * x * (3 - 2 * x);
};
const mix = (a, b, weight) => a + (b - a) * weight;
const frac = value => value - Math.floor(value);
function grain(x, y, seed = 0) {
  let n = Math.imul(x + seed * 31, 0x27d4eb2d) ^ Math.imul(y - seed * 19, 0x165667b1);
  n = Math.imul(n ^ (n >>> 15), 0x85ebca6b);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296;
}

function silhouette(y, z) {
  const bill = featherEdge(0.62, 0.94, z);
  const tail = featherEdge(0.56, 0.94, -z);
  const head = featherEdge(0.25, 0.56, y);
  return [0.6 + (y - 0.6) * (1 - 0.22 * bill) - 0.085 * head + 0.17 * tail,
    z + 0.155 * bill + 0.16 * tail];
}

const positions = new Float32Array(vertices.length);
const normals = new Float32Array(vertices.length);
const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < vertices.length; i += 3) {
  const [x, y, z] = vertices.subarray(i, i + 3);
  const [nextY, nextZ] = silhouette(y, z);
  positions.set([x, nextY, nextZ], i);
  for (let axis = 0; axis < 3; axis++) {
    min[axis] = Math.min(min[axis], positions[i + axis]);
    max[axis] = Math.max(max[axis], positions[i + axis]);
  }
  // Apply the inverse transpose of the local silhouette deformation to normals.
  const h = 0.0001;
  const [yUp, zUp] = silhouette(y + h, z);
  const [yForward, zForward] = silhouette(y, z + h);
  const a = (yUp - nextY) / h, b = (yForward - nextY) / h;
  const c = (zUp - nextZ) / h, d = (zForward - nextZ) / h;
  const det = a * d - b * c;
  const nx = oldNormals[i];
  const ny = (d * oldNormals[i + 1] - c * oldNormals[i + 2]) / det;
  const nz = (a * oldNormals[i + 2] - b * oldNormals[i + 1]) / det;
  const length = Math.hypot(nx, ny, nz) || 1;
  normals.set([nx / length, ny / length, nz / length], i);
}
Object.assign(document.accessors[geometry.attributes.POSITION], { min, max });

function getImage(index) {
  return sharp(sections[document.images[index].bufferView])
    .removeAlpha().resize(SIZE, SIZE).raw().toBuffer();
}
const [male, female, normal] = await Promise.all([getImage(0), getImage(3), getImage(2)]);
const painted = new Uint8Array(SIZE * SIZE);
const relief = new Float32Array(SIZE * SIZE);

function cellPattern(u, v, seed) {
  const row = Math.floor(v);
  u += row % 2 * 0.5;
  const column = Math.floor(u);
  const variation = grain(column, row, seed);
  const x = frac(u) - 0.5 + (variation - 0.5) * 0.19;
  const y = frac(v) - 0.5 + (grain(column, row, seed + 1) - 0.5) * 0.21;
  return { x, y, variation };
}

function paint(index, x, y, z, px, py) {
  const at = index * 3;
  const r = male[at], g = male[at + 1], b = male[at + 2];
  const blue = featherEdge(8, 39, b - r) * featherEdge(38, 101, b + g * 0.34);
  const head = featherEdge(0.51, 0.68, y) * (1 - featherEdge(0.565, 0.66, z));
  const wing = (1 - featherEdge(0.36, 0.50, y)) * featherEdge(0.10, 0.21, Math.abs(x));
  const orange = featherEdge(-0.41, -0.32, y) * (1 - featherEdge(0.22, 0.38, y)) *
    featherEdge(0.13, 0.33, z) * (1 - blue);
  const belly = Math.exp(-((x / 0.117) ** 2 + ((y + 0.18) / 0.16) ** 2));
  const noise = grain(px, py) - 0.5;
  let shiftR = 0, shiftG = 0, shiftB = 0;
  let depth = 0;

  if (blue > 0.005 && head > 0.005) {
    // Break up the rows with unequal feather tips that follow the crown.
    const tip = cellPattern(x * (42 + (0.74 - y) * 14) + Math.sin(z * 32) * 0.47,
      (z - 0.2) * 38 + (0.78 - y) * 15 + Math.cos(x * 31 + z * 9) * 0.37, 84);
    const width = mix(0.17, 0.31, tip.variation);
    const length = mix(0.22, 0.39, tip.variation);
    const cross = (tip.x + tip.y * (tip.variation - 0.5) * 0.39) / width;
    const end = (tip.y + 0.085 * cross * cross) / length;
    const spot = (1 - featherEdge(0.24, 1, cross * cross + end * end)) * mix(0.55, 1, tip.variation);
    const weight = blue * head * 0.82;
    const edge = Math.sin((x * 316 + z * 104) + (y - 0.8) * 78) * 0.08;
    const shimmer = spot + noise * 0.08 + edge * (0.4 + spot * 0.6);
    shiftR += (13 + shimmer * 78 - r) * weight;
    shiftG += (64 + shimmer * 99 - g) * weight;
    shiftB += (87 + shimmer * 114 - b) * weight;
    depth += (spot * 0.31 + noise * 0.08) * weight;
  }

  if (y > 0.39 && y < 0.68 && z > 0.13 && z < 0.60 && r > 94) {
    const cheek = featherEdge(0.39, 0.49, y) * (1 - featherEdge(0.57, 0.68, y)) *
      featherEdge(0.13, 0.23, z) * (1 - featherEdge(0.54, 0.60, z)) * (1 - blue);
    const plume = cellPattern((z - y * 0.46) * 92, (y + z * 0.24) * 73 + Math.cos(x * 42) * 0.22, 35);
    const vane = Math.sin((plume.y + Math.abs(plume.x) * 0.40) * 28) * 0.55 + plume.variation - 0.5;
    const trace = vane * cheek;
    shiftR += trace * 9;
    shiftG += trace * 8;
    shiftB += trace * 7;
    depth += trace * 0.11;
  }

  if (blue > 0.005 && wing > 0.005) {
    const feather = cellPattern((z - y * 0.55) * 23 + Math.sin(y * 16) * 0.38,
      (-y - z * 0.30) * 16 + Math.sin(z * 12) * 0.28, 13);
    const vane = feather.y + 0.50 - 1.16 * feather.x * feather.x;
    const ridge = featherEdge(0.27, 0.87, vane) * (1 - featherEdge(0.86, 0.98, vane));
    const edge = 1 - featherEdge(0.01, 0.20, Math.abs(vane - 0.92));
    const fine = Math.sin((feather.x + feather.y * 0.32) * 61) * 0.5;
    const weight = blue * wing * 0.79;
    const streak = ridge * 0.19 + edge * 0.23 + fine * 0.10 + feather.variation * 0.20;
    shiftR += (11 + streak * 69 - r) * weight;
    shiftG += (46 + streak * 136 - g) * weight;
    shiftB += (76 + streak * 146 - b) * weight;
    depth += (ridge * 0.29 + edge * 0.16 + fine * 0.07) * weight;
  }

  if (orange > 0.005) {
    const feather = cellPattern((x + z * 0.06) * 41 + Math.sin(y * 28) * 0.53,
      (-y + 0.28 * z) * 27 + Math.sin(x * 25 + z * 2) * 0.43, 45);
    const barb = Math.sin((feather.x + Math.abs(feather.y) * 0.37) * 72);
    const tuft = (1 - featherEdge(0.1, 0.8, (feather.x * 2) ** 2 + feather.y ** 2)) *
      featherEdge(-0.32, 0.50, feather.y);
    const luma = (tuft - 0.24) * 15 + barb * 4.9 + (feather.variation - 0.5) * 18 + noise * 4;
    const weight = orange * 0.70;
    shiftR += (197 + belly * 32 + luma - r) * weight;
    shiftG += (109 + belly * 60 + luma - g) * weight;
    shiftB += (54 + belly * 77 + luma * 0.86 - b) * weight;
    depth += (tuft * 0.13 + barb * 0.05) * weight;
  }

  // Keep the eye on the original dark area at each side of the head, just behind the bill.
  if (y > 0.52 && z < 0.61) {
    const eyeSpan = ((y - 0.646) / 0.032) ** 2 + ((z - 0.518) / 0.037) ** 2;
    const eye = (1 - featherEdge(0.60, 1.18, eyeSpan)) * featherEdge(0.08, 0.12, Math.abs(x));
    const glintSpan = ((y - 0.656) / 0.008) ** 2 + ((z - 0.530) / 0.011) ** 2;
    const glint = (1 - featherEdge(0, 1, glintSpan)) * eye * 0.55;
    shiftR += (14 - r) * eye + glint * 85;
    shiftG += (16 - g) * eye + glint * 105;
    shiftB += (20 - b) * eye + glint * 120;
  }

  if (y < -0.24 && z > 0.10 && r > g + 55 && r > b + 52) {
    const ring = 1 - featherEdge(0.03, 0.19, Math.abs(frac((z + y * 0.8) * 83) - 0.77));
    shiftR -= ring * 22;
    shiftG -= ring * 14;
    shiftB -= ring * 9;
    depth -= ring * 0.06;
  }

  for (const map of [male, female]) {
    map[at] = Math.round(clamp(map[at] + shiftR, 0, 255));
    map[at + 1] = Math.round(clamp(map[at + 1] + shiftG, 0, 255));
    map[at + 2] = Math.round(clamp(map[at + 2] + shiftB, 0, 255));
  }
  relief[index] = depth;
  painted[index] = 1;
}

// Project the surface positions onto the existing UV atlas. Shared seams keep
// the same 3D feather position. The original unpainted margins are retained.
for (let face = 0; face < faces.length; face += 3) {
  const a = faces[face], b = faces[face + 1], c = faces[face + 2];
  const x0 = uv[2 * a] * SIZE - 0.5, y0 = uv[2 * a + 1] * SIZE - 0.5;
  const dx1 = uv[2 * b] * SIZE - 0.5 - x0, dy1 = uv[2 * b + 1] * SIZE - 0.5 - y0;
  const dx2 = uv[2 * c] * SIZE - 0.5 - x0, dy2 = uv[2 * c + 1] * SIZE - 0.5 - y0;
  const inv = 1 / (dx1 * dy2 - dx2 * dy1);
  if (!Number.isFinite(inv)) continue;
  const right = Math.min(SIZE - 1, Math.ceil(x0 + Math.max(0, dx1, dx2)));
  const bottom = Math.min(SIZE - 1, Math.ceil(y0 + Math.max(0, dy1, dy2)));
  for (let py = Math.max(0, Math.floor(y0 + Math.min(0, dy1, dy2))); py <= bottom; py++) {
    for (let px = Math.max(0, Math.floor(x0 + Math.min(0, dx1, dx2))); px <= right; px++) {
      const index = py * SIZE + px;
      if (painted[index]) continue;
      const wa = ((px - x0) * dy2 - (py - y0) * dx2) * inv;
      const wb = (dx1 * (py - y0) - dy1 * (px - x0)) * inv;
      const wc = 1 - wa - wb;
      if (Math.min(wa, wb, wc) < -0.003) continue;
      const i = a * 3, j = b * 3, k = c * 3;
      paint(index,
        vertices[i] * wc + vertices[j] * wa + vertices[k] * wb,
        vertices[i + 1] * wc + vertices[j + 1] * wa + vertices[k + 1] * wb,
        vertices[i + 2] * wc + vertices[j + 2] * wa + vertices[k + 2] * wb, px, py);
    }
  }
}

for (let y = 1; y < SIZE - 1; y++) {
  for (let x = 1; x < SIZE - 1; x++) {
    const i = y * SIZE + x;
    if (!painted[i] || !painted[i - 1] || !painted[i + 1] || !painted[i - SIZE] || !painted[i + SIZE]) continue;
    const dx = clamp((relief[i - 1] - relief[i + 1]) * 2.6, -0.35, 0.35);
    const dy = clamp((relief[i - SIZE] - relief[i + SIZE]) * 2.6, -0.35, 0.35);
    normal[i * 3] = Math.round(clamp(normal[i * 3] + dx * 127, 0, 255));
    normal[i * 3 + 1] = Math.round(clamp(normal[i * 3 + 1] + dy * 127, 0, 255));
  }
}

// Fill the texels just outside each UV island so mipmapping doesn't expose the
// original, lighter texture between adjacent painted areas.
for (let ring = 1; ring <= 7; ring++) {
  for (let y = 1; y < SIZE - 1; y++) {
    for (let x = 1; x < SIZE - 1; x++) {
      const i = y * SIZE + x;
      if (painted[i]) continue;
      let neighbor = i - 1;
      if (painted[neighbor] !== ring) neighbor = i + 1;
      if (painted[neighbor] !== ring) neighbor = i - SIZE;
      if (painted[neighbor] !== ring) neighbor = i + SIZE;
      if (painted[neighbor] !== ring) continue;
      for (const map of [male, female, normal]) map.copy(map, i * 3, neighbor * 3, neighbor * 3 + 3);
      painted[i] = ring + 1;
    }
  }
}

const jpeg = (rgb, quality) => sharp(rgb, { raw: { width: SIZE, height: SIZE, channels: 3 } })
  .jpeg({ quality, chromaSubsampling: '4:4:4' }).toBuffer();
const [paintedMale, paintedFemale, featherNormal] = await Promise.all([
  jpeg(male, 90), jpeg(female, 90), jpeg(normal, 90),
]);
sections[positionView] = Buffer.from(positions.buffer);
sections[normalView] = Buffer.from(normals.buffer);
sections[document.images[0].bufferView] = paintedMale;
sections[document.images[3].bufferView] = paintedFemale;
sections[document.images[2].bufferView] = featherNormal;
for (const material of document.materials) {
  material.pbrMetallicRoughness.roughnessFactor = 0.84;
  material.pbrMetallicRoughness.metallicFactor = 0.28;
}
document.asset.extras.aviandra = 'TEST_ONLY · Artlist-basismodel met fijnere veren, aangepaste snavelvorm en kortere staart.';
const padded = (bytes, pad) => Buffer.concat([bytes, Buffer.alloc((4 - bytes.length % 4) % 4, pad)]);
let offset = 0;
const chunks = sections.map((bytes, i) => {
  Object.assign(document.bufferViews[i], { byteOffset: offset, byteLength: bytes.length });
  const chunk = padded(bytes, 0);
  offset += chunk.length;
  return chunk;
});
document.buffers[0].byteLength = offset;
const metadata = padded(Buffer.from(JSON.stringify(document)), 32);
const header = Buffer.alloc(20);
header.write('glTF', 0);
header.writeUInt32LE(2, 4);
header.writeUInt32LE(28 + metadata.length + offset, 8);
header.writeUInt32LE(metadata.length, 12);
header.writeUInt32LE(0x4e4f534a, 16);
const binaryHeader = Buffer.alloc(8);
binaryHeader.writeUInt32LE(offset, 0);
binaryHeader.writeUInt32LE(0x004e4942, 4);
await writeFile(destination, Buffer.concat([header, metadata, binaryHeader, ...chunks]));
