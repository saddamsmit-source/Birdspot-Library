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

function silhouette(x, y, z) {
  const bill = featherEdge(0.62, 0.94, z);
  const tail = featherEdge(0.56, 0.94, -z);
  const head = featherEdge(0.25, 0.56, y);
  const crown = featherEdge(0.68, 0.81, y) * (1 - featherEdge(0.34, 0.56, z));
  const nape = Math.exp(-(((y - 0.52) / 0.107) ** 2 + ((z - 0.172) / 0.112) ** 2));
  const shapedY = 0.6 + (y - 0.6) * (1 - 0.22 * bill) - 0.085 * head + 0.17 * tail - 0.027 * crown;
  const shapedZ = z + 0.155 * bill + 0.16 * tail - 0.042 * nape;
  const rear = Math.max(0, -shapedZ - 0.52);
  const blend = Math.min(rear, 0.064);
  const nextZ = shapedZ + 0.67 * (rear - blend + blend * blend / 0.128);
  // Taper the original shell inside the new feather roots. Keep the folded wings and rump joined.
  const taper = featherEdge(0.525, 0.696, -shapedZ);
  const tailAxis = 0.30 + shapedZ * 1.18;
  const nextY = shapedY + (nextZ - shapedZ) * 1.18 + (tailAxis - shapedY) * 0.87 * taper;
  return [x * (1 - 0.62 * taper), nextY, nextZ];
}

const positions = new Float32Array(vertices.length);
const normals = new Float32Array(vertices.length);
const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < vertices.length; i += 3) {
  const [x, y, z] = vertices.subarray(i, i + 3);
  const [nextX, nextY, nextZ] = silhouette(x, y, z);
  positions.set([nextX, nextY, nextZ], i);
  for (let axis = 0; axis < 3; axis++) {
    min[axis] = Math.min(min[axis], positions[i + axis]);
    max[axis] = Math.max(max[axis], positions[i + axis]);
  }
  // Apply the inverse transpose of the local silhouette deformation to normals.
  const h = 0.0001;
  const [xAcross] = silhouette(x + h, y, z);
  const [xUp, yUp, zUp] = silhouette(x, y + h, z);
  const [xForward, yForward, zForward] = silhouette(x, y, z + h);
  const nx = oldNormals[i] / ((xAcross - nextX) / h);
  const a = (yUp - nextY) / h, b = (yForward - nextY) / h;
  const c = (zUp - nextZ) / h, d = (zForward - nextZ) / h;
  const vertical = oldNormals[i + 1] - nx * (xUp - nextX) / h;
  const forward = oldNormals[i + 2] - nx * (xForward - nextX) / h;
  const determinant = a * d - b * c;
  const ny = (vertical * d - forward * c) / determinant;
  const nz = (forward * a - vertical * b) / determinant;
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

function maskedTone(shifts, original, color, weight) {
  for (let channel = 0; channel < 3; channel++) {
    shifts[channel] = mix(shifts[channel], color[channel] - original[channel], weight);
  }
}

function paintFace(x, y, z, noise, original, shifts) {
  const side = featherEdge(0.046, 0.103, Math.abs(x));
  const plume = cellPattern((z - y * 0.38) * 114, (y + z * 0.15) * 96 + Math.cos(x * 49) * 0.31, 35);
  const barbs = Math.sin((plume.y + Math.abs(plume.x) * 0.43) * 32);
  const stem = 1 - featherEdge(0.08, 0.38, Math.abs(plume.x));
  const grain = 3.8 * barbs + 12 * (plume.variation - 0.5) + 4 * noise + stem * 3;
  const line = y - (0.582 + 0.24 * (z - 0.39)) + grain * 0.00065;

  const nape = side * featherEdge(0.415, 0.492, y) * (1 - featherEdge(0.61, 0.72, y)) *
    (1 - featherEdge(0.277, 0.415, z));
  maskedTone(shifts, original, [19 + grain * 0.4, 69 + grain, 92 + grain], nape * 0.71);

  // Keep the orange ear coverts and the white lateral patch in the same feather tract.
  const earTaper = 0.62 + 0.38 * Math.sin(Math.PI * clamp((z - 0.29) / 0.25));
  const earLine = (line + 0.003 + Math.sin(z * 54) * 0.004) / earTaper;
  const ear = side * featherEdge(0.287, 0.32, z) * (1 - featherEdge(0.491, 0.537, z)) *
    featherEdge(-0.054, -0.036, earLine) * (1 - featherEdge(0.022, 0.044, earLine));
  const rust = 14 * featherEdge(-0.021, 0.032, earLine);
  maskedTone(shifts, original, [182 + grain - rust, 91 + grain * 0.92 - rust, 43 + grain * 0.52 - rust * 0.5], ear * 0.94);

  const whiteSpan = clamp((z - 0.154) / 0.197);
  const whiteTaper = 0.46 + 0.54 * Math.sin(Math.PI * whiteSpan);
  const patchLine = (line + 0.01 * (whiteSpan - 0.45)) / whiteTaper;
  const whiteNape = featherEdge(0.061, 0.115, Math.abs(x)) * featherEdge(0.151, 0.186, z) *
    (1 - featherEdge(0.30, 0.341, z)) * featherEdge(-0.039, -0.013, patchLine) *
    (1 - featherEdge(0.025, 0.053, patchLine));
  maskedTone(shifts, original, [215 + grain, 207 + grain, 184 + grain * 0.85], whiteNape * 0.95);

  const stripe = side * featherEdge(0.259, 0.33, z) * (1 - featherEdge(0.505, 0.579, z)) *
    featherEdge(-0.095, -0.072, line) * (1 - featherEdge(-0.052, -0.032, line));
  maskedTone(shifts, original, [24 + grain * 0.28, 99 + grain, 126 + grain * 1.08], stripe * 0.92);

  // The throat wraps under the bill; the lateral neck patch remains separate on each flank.
  const throat = featherEdge(0.442, 0.486, z) * (1 - featherEdge(0.593, 0.634, z)) *
    featherEdge(0.457, 0.496, y + x * x * 1.38 + z * 0.04) *
    (1 - featherEdge(0.557, 0.586, y + Math.abs(x) * 0.19));
  maskedTone(shifts, original, [224 + grain, 215 + grain, 190 + grain * 0.85], throat * 0.88);

  const lore = side * Math.exp(-(((z - 0.558) / 0.041) ** 2 + ((y - 0.677) / 0.030) ** 2));
  maskedTone(shifts, original, [45 + grain, 52 + grain, 55 + grain], lore * 0.74);
  return (ear + whiteNape + stripe + throat) * (barbs * 0.025 + stem * 0.034);
}

function paintBill(index, y, z, x, noise) {
  const at = index * 3;
  const section = clamp((z - 0.613) / 0.342);
  const divide = y - (0.61 - 0.010 * section + 0.008 * Math.sin(Math.PI * section));
  const seam = (1 - featherEdge(0.0015, 0.0065, Math.abs(divide))) *
    featherEdge(0.603, 0.63, z) * (1 - featherEdge(0.912, 0.958, z));
  const lip = (1 - featherEdge(0.002, 0.007, Math.abs(divide - 0.008))) * (1 - 0.54 * section);
  const lower = (1 - featherEdge(-0.006, -0.001, divide)) * (1 - featherEdge(0.775, 0.862, z));
  const grain = noise * 5 + Math.sin(z * 138 + y * 47 + x * 170) * 1.9;
  const start = featherEdge(0.603, 0.646, z);
  const warm = [139, 55, 33];
  const dark = [24, 24, 26];
  for (const [map, tint] of [[male, 0], [female, lower]]) {
    for (let channel = 0; channel < 3; channel++) {
      const base = mix(dark[channel], warm[channel], tint);
      const tone = mix(map[at + channel], base, start * 0.85) + grain + lip * 9 - seam * 13;
      map[at + channel] = Math.round(clamp(tone, 0, 255));
    }
  }
  return lip * 0.09 - seam * 0.17;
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
    const width = mix(0.13, 0.30, tip.variation);
    const length = mix(0.19, 0.38, tip.variation);
    const cross = (tip.x + tip.y * (tip.variation - 0.5) * 0.39) / width;
    const end = (tip.y + 0.085 * cross * cross) / length;
    const spot = (1 - featherEdge(0.24, 1, cross * cross + end * end)) * mix(0.45, 1, tip.variation);
    const weight = blue * head * 0.79;
    const edge = Math.sin((x * 316 + z * 104) + (y - 0.8) * 78) * 0.10;
    const shimmer = spot + noise * 0.08 + edge * (0.4 + spot * 0.6);
    shiftR += (11 + shimmer * 60 - r) * weight;
    shiftG += (62 + shimmer * 106 - g) * weight;
    shiftB += (77 + shimmer * 98 - b) * weight;
    depth += (spot * 0.31 + noise * 0.08) * weight;
  }

  if (blue > 0.005 && wing > 0.005) {
    const feather = cellPattern((z - y * 0.51) * 29 + Math.sin(y * 26 + z * 8) * 0.66,
      (-y - z * 0.30) * 20 + Math.sin(z * 19 - y * 23) * 0.34, 13);
    const vane = feather.y + 0.48 - (0.83 + feather.variation * 0.62) * feather.x * feather.x;
    const ridge = featherEdge(0.26, 0.7, vane) * (1 - featherEdge(0.74, 0.95, vane));
    const tip = (1 - featherEdge(0.025, 0.18, Math.abs(vane - 0.82))) * (0.36 + feather.variation * 0.64);
    const barb = Math.sin((vane * 51 + Math.abs(feather.x) * 16)) * 0.42;
    const weight = blue * wing * 0.82;
    const streak = ridge * 0.19 + tip * 0.32 + barb * 0.10 + feather.variation * 0.15;
    const shoulder = featherEdge(-0.32, 0.12, y);
    shiftR += (12 + streak * 49 - r) * weight;
    shiftG += (54 + streak * (107 + 31 * shoulder) - g) * weight;
    shiftB += (79 + streak * 129 - b) * weight;
    depth += (ridge * 0.27 + tip * 0.15 + barb * 0.055) * weight;
  }

  // Model the cyan feather tips across the mantle and rump, with darker blue below each overlap.
  const dorsal = (1 - featherEdge(0.064, 0.189, Math.abs(x))) * featherEdge(-0.155, 0.13, -z) *
    featherEdge(-0.02, 0.13, y - (0.18 + 1.17 * z)) * (1 - featherEdge(0.59, 0.70, -z));
  if (dorsal > 0.005) {
    const plume = cellPattern(x * 67 + Math.cos(z * 28) * 0.39,
      -z * 37 - y * 19 + Math.cos(x * 82 + z * 17) * 0.38 + Math.sin(z * 53) * 0.32, 123);
    const vane = plume.y + plume.x * plume.x * (0.51 + plume.variation * 0.27) + (plume.variation - 0.5) * 0.39;
    const edge = (1 - featherEdge(0.09, 0.45, Math.abs(plume.x))) *
      (1 - featherEdge(0.026, 0.20, Math.abs(vane - 0.24)));
    const fine = Math.sin((plume.x * 2 + vane) * 33) * 2.6;
    const variation = edge * (14 + plume.variation * 26) + fine + noise * 4;
    const weight = dorsal * 0.88;
    shiftR += (18 + variation * 0.48 - r) * weight;
    shiftG += (119 + variation - g) * weight;
    shiftB += (143 + variation * 1.14 - b) * weight;
    depth += (edge * 0.20 + fine * 0.012) * weight;
  }

  if (orange > 0.005) {
    const feather = cellPattern((x + z * 0.06) * 43 + Math.sin(y * 28) * 0.58,
      (-y + 0.29 * z) * 34 + Math.sin(x * 29 + z * 9) * 0.49, 45);
    const vane = feather.y - feather.x * feather.x * (0.61 + feather.variation * 0.34);
    const barb = Math.sin(vane * 77 + Math.abs(feather.x) * 23);
    const tuft = (1 - featherEdge(0.08, 0.84, (feather.x * 2) ** 2 + feather.y ** 2)) *
      featherEdge(-0.20, 0.39, vane);
    const softEdge = 1 - featherEdge(0.02, 0.13, Math.abs(vane - 0.41));
    const luma = (tuft - 0.24) * 21 - softEdge * 8 + barb * 4.9 + (feather.variation - 0.5) * 21 + noise * 3;
    const weight = orange * 0.73;
    shiftR += (193 + belly * 36 + luma - r) * weight;
    shiftG += (98 + belly * 64 + luma * 0.89 - g) * weight;
    shiftB += (44 + belly * 73 + luma * 0.64 - b) * weight;
    depth += (tuft * 0.19 - softEdge * 0.052 + barb * 0.052) * weight;
  }

  if (y > 0.41 && y < 0.72 && z > 0.13 && z < 0.637) {
    const shifts = [shiftR, shiftG, shiftB];
    depth += paintFace(x, y, z, noise, [r, g, b], shifts);
    [shiftR, shiftG, shiftB] = shifts;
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
  if (y > 0.557 && z > 0.603) depth += paintBill(index, y, z, x, noise);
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
  .jpeg({ quality, chromaSubsampling: '4:4:4', mozjpeg: true }).toBuffer();
const [paintedMale, paintedFemale, featherNormal] = await Promise.all([
  jpeg(male, 90), jpeg(female, 90), jpeg(normal, 89),
]);
sections[positionView] = Buffer.from(positions.buffer);
sections[normalView] = Buffer.from(normals.buffer);
if (positions.length / 3 >= 65536) throw new Error('Ongeldige vertexlimiet voor compacte indexbuffer.');
sections[indexView] = Buffer.from(Uint16Array.from(faces).buffer);
document.accessors[geometry.indices].componentType = 5123;
sections[document.images[0].bufferView] = paintedMale;
sections[document.images[3].bufferView] = paintedFemale;
sections[document.images[2].bufferView] = featherNormal;
for (const material of document.materials) {
  material.pbrMetallicRoughness.roughnessFactor = 0.88;
  material.pbrMetallicRoughness.metallicFactor = 0.16;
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
