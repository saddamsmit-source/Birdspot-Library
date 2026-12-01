import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

// The Artlist base determines the position of the eyelids and the folded wing.
// Both birds share the new geometry while retaining their separate bill textures.
const [source, destination] = process.argv.slice(2);
if (!source || !destination) throw new Error('Gebruik: node sculpt_artlist_kingfisher.mjs bron.glb doel.glb');

const glb = await readFile(source);
if (glb.toString('ascii', 0, 4) !== 'glTF' || glb.readUInt32LE(4) !== 2) throw new Error('GLB 2.0 verwacht.');
const jsonLength = glb.readUInt32LE(12);
const document = JSON.parse(glb.toString('utf8', 20, 20 + jsonLength));
const binary = glb.subarray(28 + jsonLength);
const sections = document.bufferViews.map(view => binary.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength));
const base = document.meshes[0].primitives[0];
function readAccessor(index, Type) {
  const accessor = document.accessors[index];
  const bytes = sections[accessor.bufferView];
  return new Type(bytes.buffer, bytes.byteOffset, bytes.byteLength / Type.BYTES_PER_ELEMENT);
}

const vertices = readAccessor(base.attributes.POSITION, Float32Array);
const coordinates = readAccessor(base.attributes.TEXCOORD_0, Float32Array);
const faces = readAccessor(base.indices, Uint16Array);
const textureView = document.images[document.textures[document.materials[base.material].pbrMetallicRoughness.baseColorTexture.index].source].bufferView;
const { data: texture, info: atlas } = await sharp(sections[textureView]).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
const mix = (a, b, t) => a + (b - a) * t;
const fade = (lo, hi, x) => { const t = clamp((x - lo) / (hi - lo)); return t * t * (3 - 2 * t); };

// Side samples use (y, z); dorsal samples use (x, z). Both use the same body mesh and UVs.
function projectSurface(across, depth) {
  const bins = new Map();
  const cell = 0.06;
  const address = (u, v) => `${u},${v}`;
  for (let index = 0; index < faces.length; index += 3) {
    const ids = faces.subarray(index, index + 3);
    const a = ids[0] * 3, b = ids[1] * 3, c = ids[2] * 3;
    const u = vertices[a + across], z = vertices[a + 2];
    const du1 = vertices[b + across] - u, dz1 = vertices[b + 2] - z;
    const du2 = vertices[c + across] - u, dz2 = vertices[c + 2] - z;
    const det = du1 * dz2 - du2 * dz1;
    if (Math.abs(det) < 1e-8) continue;
    const triangle = { ids, a, b, c, u, z, du1, dz1, du2, dz2, inv: 1 / det };
    for (let row = Math.floor((u + Math.min(0, du1, du2)) / cell);
      row <= Math.floor((u + Math.max(0, du1, du2)) / cell); row++) {
      for (let col = Math.floor((z + Math.min(0, dz1, dz2)) / cell);
        col <= Math.floor((z + Math.max(0, dz1, dz2)) / cell); col++) {
        const key = address(row, col);
        if (!bins.has(key)) bins.set(key, []);
        bins.get(key).push(triangle);
      }
    }
  }

  return (u, z, side = 1) => {
    const group = bins.get(address(Math.floor(u / cell), Math.floor(z / cell)));
    let nearest;
    for (const tri of group ?? []) {
      const du = u - tri.u, dz = z - tri.z;
      const wb = (du * tri.dz2 - dz * tri.du2) * tri.inv;
      const wc = (dz * tri.du1 - du * tri.dz1) * tri.inv;
      const wa = 1 - wb - wc;
      if (Math.min(wa, wb, wc) < -0.003) continue;
      const height = wa * vertices[tri.a + depth] + wb * vertices[tri.b + depth] + wc * vertices[tri.c + depth];
      if (nearest && nearest.height * side > height * side) continue;
      const [a, b, c] = tri.ids;
      const texU = wa * coordinates[a * 2] + wb * coordinates[b * 2] + wc * coordinates[c * 2];
      const texV = wa * coordinates[a * 2 + 1] + wb * coordinates[b * 2 + 1] + wc * coordinates[c * 2 + 1];
      const index = (Math.floor(clamp(texU, 0, 0.99999) * atlas.width) +
        Math.floor(clamp(texV, 0, 0.99999) * atlas.height) * atlas.width) * atlas.channels;
      nearest = { height, rgb: [texture[index], texture[index + 1], texture[index + 2]] };
    }
    return nearest;
  };
}
const surface = projectSurface(1, 0);
const dorsalSurface = projectSurface(0, 1);

const newMesh = () => ({ positions: [], colors: [], faces: [] });
const linear = value => {
  const channel = clamp(value / 255);
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
};
function vertex(mesh, x, y, z, color) {
  const index = mesh.positions.length / 3;
  mesh.positions.push(x, y, z);
  for (const channel of color) mesh.colors.push(Math.round(linear(channel) * 255));
  mesh.colors.push(255);
  return index;
}

function triangle(mesh, a, b, c, side) {
  if (Math.min(a, b, c) < 0 || a === b || b === c || c === a) return;
  const p = mesh.positions;
  const orientation = (p[3 * b + 1] - p[3 * a + 1]) * (p[3 * c + 2] - p[3 * a + 2]) -
    (p[3 * c + 1] - p[3 * a + 1]) * (p[3 * b + 2] - p[3 * a + 2]);
  if (Math.abs(orientation) < 1e-9) return;
  mesh.faces.push(a, orientation * side > 0 ? b : c, orientation * side > 0 ? c : b);
}

const eyes = newMesh(), lids = newMesh(), feathers = newMesh();
for (const side of [-1, 1]) {
  const segments = 30;
  const eyeY = 0.581, eyeZ = 0.522;
  const eyeCenter = surface(eyeY, eyeZ, side);
  if (!eyeCenter) throw new Error('Oogpositie valt buiten de kop.');
  const point = vertex(eyes, eyeCenter.height + side * 0.013, eyeY, eyeZ, [9, 10, 12]);
  const rings = [];
  for (const radius of [0.39, 0.66, 0.84, 1]) {
    const ring = [];
    for (let i = 0; i < segments; i++) {
      const angle = 2 * Math.PI * i / segments;
      const y = eyeY + 0.024 * Math.cos(angle) * radius;
      const z = eyeZ + 0.034 * Math.sin(angle) * radius;
      const eye = surface(y, z, side);
      if (!eye) throw new Error('Oogrand valt buiten de kop.');
      const rise = 0.003 + 0.010 * Math.sqrt(1 - radius * radius);
      const iris = fade(0.40, 0.75, radius) * (1 - 0.45 * fade(0.9, 1.0, radius));
      const radial = (Math.sin(angle * 17) + Math.cos(angle * 11)) * iris * 2.6;
      ring.push(vertex(eyes, eye.height + side * rise, y, z, [11 + iris * 23 + radial, 13 + iris * 13 + radial, 17 + iris * 9 + radial]));
    }
    for (let i = 0; i < segments; i++) {
      const next = (i + 1) % segments;
      const inner = rings.at(-1);
      triangle(eyes, inner ? inner[i] : point, ring[i], ring[next], side);
      if (inner) triangle(eyes, inner[i], ring[next], inner[next], side);
    }
    rings.push(ring);
  }
  const rim = [];
  for (const radius of [0.96, 1.035, 1.13]) {
    const row = [];
    for (let i = 0; i < segments; i++) {
      const angle = 2 * Math.PI * i / segments;
      const y = eyeY + 0.024 * Math.cos(angle) * radius;
      const z = eyeZ + 0.034 * Math.sin(angle) * radius;
      const skin = surface(y, z, side);
      if (!skin) throw new Error('Ooglid valt buiten de kop.');
      const strength = radius === 1.035 ? 0.48 : 0.24;
      const color = skin.rgb.map((v, k) => mix(v, [46, 34, 28][k], strength));
      row.push(vertex(lids, skin.height + side * (radius === 1.035 ? 0.006 : 0.0025), y, z, color));
    }
    for (let i = 0; i < segments && rim.length; i++) {
      const previous = rim.at(-1);
      const next = (i + 1) % segments;
      triangle(lids, previous[i], row[i], row[next], side);
      triangle(lids, previous[i], row[next], previous[next], side);
    }
    rim.push(row);
  }
}

// (root height, root fore-aft, tip height, tip fore-aft, half width).
// The same folded-wing design is fitted to the measured surfaces on both sides.
const flight = [
  [0.214, 0.092, -0.385, -0.527, 0.032],
  [0.222, 0.124, -0.350, -0.504, 0.032],
  [0.209, 0.162, -0.311, -0.478, 0.034],
  [0.186, 0.204, -0.273, -0.434, 0.038],
  [0.156, 0.239, -0.227, -0.387, 0.034],
  [0.121, 0.260, -0.166, -0.327, 0.034],
];
const coverts = [
  [0.267, 0.126, 0.023, -0.149, 0.044],
  [0.266, 0.166, 0.070, -0.109, 0.041],
  [0.247, 0.221, 0.035, -0.074, 0.039],
  [0.230, 0.051, -0.040, -0.240, 0.043],
  [0.187, -0.062, -0.110, -0.298, 0.042],
  [0.138, -0.128, -0.172, -0.355, 0.037],
];
const shoulders = [
  [0.300, 0.154, 0.161, 0.004, 0.028],
  [0.302, 0.201, 0.177, 0.063, 0.029],
  [0.275, 0.253, 0.155, 0.115, 0.028],
  [0.265, 0.094, 0.110, -0.054, 0.028],
];

function wingFeather(side, shape, layer, shade) {
  const [y0, z0, y1, z1, width] = shape;
  const length = Math.hypot(y1 - y0, z1 - z0);
  const axisY = (z0 - z1) / length, axisZ = (y1 - y0) / length;
  const rows = 20, columns = 6;
  const indices = [];
  for (let r = 0; r <= rows; r++) {
    const t = r / rows;
    const yc = mix(y0, y1, t), zc = mix(z0, z1, t);
    const taper = (0.57 + 0.43 * Math.sin(Math.PI * t)) * (1 - 0.94 * fade(0.77, 1, t));
    const row = [];
    for (let c = 0; c <= columns; c++) {
      const cross = 2 * c / columns - 1;
      const arc = width * cross * taper;
      const y = yc + axisY * arc, z = zc + axisZ * arc;
      const skin = surface(y, z, side);
      if (!skin || skin.rgb[2] < skin.rgb[0] + 13 || skin.height * side < 0.005) { row.push(-1); continue; }
      const lift = 0.001 + fade(0, 0.32, t) * (0.0038 + layer * 0.0036);
      const camber = (0.0022 + width * 0.11) * (1 - cross * cross) * fade(0, 0.39, t);
      const ridge = (1 - fade(0, 0.46, Math.abs(cross))) * 11;
      const barbs = Math.sin(t * (layer === 0 ? 103 : 68) - Math.abs(cross) * 4.5) * 2.2;
      const tip = (1 - fade(0.02, 0.19, Math.abs(t - 0.84))) * (15 + shade * 1.7);
      const hue = 0.8 * (shade - 2.4) + ridge + barbs + tip + t * 11;
      const palette = layer === 0 ? [17, 60, 86] : layer === 1 ? [18, 75, 101] : [21, 86, 105];
      const color = palette.map((base, k) => mix(base, skin.rgb[k], 0.26) + hue * [0.35, 0.86, 1][k]);
      row.push(vertex(feathers, skin.height + side * (lift + camber), y, z, color));
    }
    const previous = indices.at(-1);
    for (let c = 0; c < columns && previous; c++) {
      triangle(feathers, previous[c], row[c], row[c + 1], side);
      triangle(feathers, previous[c], row[c + 1], previous[c + 1], side);
    }
    indices.push(row);
  }
}
for (const side of [-1, 1]) {
  for (const [layer, row] of [flight, coverts, shoulders].entries()) {
    row.forEach((shape, shade) => wingFeather(side, shape, layer, shade));
  }
}

const tail = newMesh();
function featherGrid(mesh, rows, columns, top, pointAt) {
  let previous;
  for (let r = 0; r <= rows; r++) {
    const row = [];
    for (let c = 0; c <= columns; c++) {
      const point = pointAt(r / rows, 2 * c / columns - 1);
      row.push(point ? vertex(mesh, ...point) : -1);
    }
    for (let c = 0; previous && c < columns; c++) {
      const a = previous[c], b = previous[c + 1], d = row[c], e = row[c + 1];
      if (Math.min(a, e, d) >= 0) mesh.faces.push(a, top ? e : d, top ? d : e);
      if (Math.min(a, b, e) >= 0) mesh.faces.push(a, top ? b : e, top ? e : b);
    }
    previous = row;
  }
}

// Twelve overlapping rectrices in a closed resting tail, with slight variation in tip length.
for (const side of [-1, 1]) {
  for (const [index, end] of [-0.686, -0.688, -0.689, -0.689, -0.691, -0.678].entries()) {
    const tip = side * (0.009 + index * 0.013 + 0.0014 * Math.sin(index * 2.7 + side));
    for (const above of [true, false]) {
      featherGrid(tail, 13, 6, above, (t, a) => {
        const capsule = Math.sqrt(Math.max(0.026, 1 - ((Math.max(0, t - 0.74)) / 0.266) ** 2));
        const halfWidth = mix(0.007, 0.019 + index * 0.0007, fade(0, 0.51, t)) * capsule;
        const x = mix(tip * 0.42, tip, t) + a * halfWidth * (1 + side * a * 0.08);
        const z = mix(-0.467 - index * 0.002, end, t) + Math.abs(a) ** 2 * 0.009 * fade(0.65, 1, t);
        const shaft = (1 - fade(0, 0.33, Math.abs(a))) * (1 - 0.6 * fade(0.60, 1, t));
        const y = 0.306 + z * 1.18 + (5 - index) * 0.0032 - a * side * 0.0027 +
          (1 - a * a) * 0.0035 + (above ? 1 : -1) * (0.0007 + shaft * 0.0016);
        const striae = Math.sin(t * 128 + a * a * 7 + index * 2.7) * 3.8;
        const shade = fade(0.12, 0.62, t) * (8 + 4 * Math.sin(index * 1.64 + side));
        const edge = fade(0.73, 1, Math.abs(a)) * 8;
        const glow = shade + striae - edge + shaft * 5;
        const colors = above ? [19, 61, 93] : [25, 39, 49];
        return [x, y, z, colors.map((ch, k) => ch + glow * [0.45, 1.06, 1.36][k])];
      });
    }
  }
}

// Upper tail coverts grow from the rump, overlapping both one another and the quills.
for (const [layer, row] of [
  [-0.392, -0.033, 0.028, 5, 0.093],
  [-0.449, -0.068, 0.035, 5, 0.094],
  [-0.511, -0.047, 0.031, 4, 0.112],
].entries()) {
  const [root, left, spacing, count, length] = row;
  for (let i = 0; i < count; i++) {
    const center = left + i * spacing;
    featherGrid(tail, 8, 6, true, (t, a) => {
      const width = 0.019 + layer * 0.0015;
      const x = center * mix(1, 0.76, t) + a * width * Math.sqrt(Math.max(0.055, 1 - ((Math.max(0, t - 0.67)) / 0.34) ** 2));
      const z = root - length * t + 0.017 * Math.abs(i / (count - 1) - 0.5) + a * a * 0.005 * t;
      const skin = dorsalSurface(x, z);
      const plane = 0.323 + z * 1.18;
      const lift = fade(0.16, 0.93, t) * (0.0045 + 0.004 * (1 - a * a));
      const y = Math.max(skin?.height ?? plane, plane) + lift - 0.002 * (1 - t);
      const tint = fade(0.02, 0.88, t) * (11 + (i * 3 + layer) % 8) * (1 - 0.37 * fade(0.82, 1, Math.abs(a)));
      const ripple = 3.2 * Math.sin(72 * t - a * a * 8 + i);
      const base = [16, 93 + 6 * (2 - layer), 121 + 7 * (2 - layer)];
      return [x, y, z, base.map((value, k) => mix(value + (tint + ripple) * [0.34, 1.10, 1.17][k], skin?.rgb[k] ?? value, 0.26))];
    });
  }
}

function addAccessor(array, componentType, type, target, limits = {}) {
  const bufferView = sections.length;
  sections.push(Buffer.from(array.buffer, array.byteOffset, array.byteLength));
  document.bufferViews.push({ buffer: 0, byteLength: array.byteLength, target });
  const index = document.accessors.length;
  const dimension = { SCALAR: 1, VEC3: 3, VEC4: 4 }[type];
  document.accessors.push({ bufferView, componentType, count: array.length / dimension, type, ...limits });
  return index;
}

function addPart(mesh, material) {
  const p = mesh.positions, faces = mesh.faces;
  if (!faces.length || p.length / 3 >= 65536) throw new Error('Een detailonderdeel heeft ongeldige aantallen.');
  const normals = new Float32Array(p.length);
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < faces.length; i += 3) {
    const [a, b, c] = faces.slice(i, i + 3).map(v => v * 3);
    const px = p[b] - p[a], py = p[b + 1] - p[a + 1], pz = p[b + 2] - p[a + 2];
    const qx = p[c] - p[a], qy = p[c + 1] - p[a + 1], qz = p[c + 2] - p[a + 2];
    const n = [py * qz - pz * qy, pz * qx - px * qz, px * qy - py * qx];
    for (const v of [a, b, c]) for (let k = 0; k < 3; k++) normals[v + k] += n[k];
  }
  const positions = new Float32Array(p);
  for (let i = 0; i < normals.length; i += 3) {
    const scale = Math.hypot(normals[i], normals[i + 1], normals[i + 2]);
    // Clipped feather edges can leave a vertex without incident triangles.
    if (!scale) normals[i] = Math.sign(positions[i]) || 1;
    for (let k = 0; k < 3; k++) {
      normals[i + k] /= scale || 1;
      min[k] = Math.min(min[k], positions[i + k]);
      max[k] = Math.max(max[k], positions[i + k]);
    }
  }
  const part = {
    attributes: {
      POSITION: addAccessor(positions, 5126, 'VEC3', 34962, { min, max }),
      NORMAL: addAccessor(normals, 5126, 'VEC3', 34962),
      COLOR_0: addAccessor(new Uint8Array(mesh.colors), 5121, 'VEC4', 34962, { normalized: true }),
    },
    indices: addAccessor(new Uint16Array(faces), 5123, 'SCALAR', 34963),
    mode: 4,
    material: document.materials.push(material) - 1,
  };
  for (const variant of document.meshes) variant.primitives.push(part);
}

addPart(eyes, { name: 'Oog · lens en iris', pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 0.14 } });
addPart(lids, { name: 'Ooglid', pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 0.76 } });
addPart(feathers, {
  name: 'Gevouwen vleugel · slagpennen en dekveren',
  pbrMetallicRoughness: { metallicFactor: 0.06, roughnessFactor: 0.61 },
  extensions: {
    KHR_materials_sheen: { sheenColorFactor: [0.015, 0.11, 0.17], sheenRoughnessFactor: 0.47 },
    KHR_materials_iridescence: { iridescenceFactor: 0.08, iridescenceIor: 1.31, iridescenceThicknessMinimum: 166, iridescenceThicknessMaximum: 185 },
  },
});
addPart(tail, {
  name: 'Staart · staartpennen en dekveren',
  pbrMetallicRoughness: { metallicFactor: 0.035, roughnessFactor: 0.64 },
  extensions: {
    KHR_materials_sheen: { sheenColorFactor: [0.012, 0.10, 0.16], sheenRoughnessFactor: 0.55 },
  },
});
document.extensionsUsed = [...new Set([...(document.extensionsUsed ?? []), 'KHR_materials_sheen', 'KHR_materials_iridescence'])];
document.asset.extras.aviandra = 'TEST_ONLY · gedeeld model met gevouwen vleugels, korte staartpennen en stuitdekveren.';

const pad = (bytes, fill) => Buffer.concat([bytes, Buffer.alloc((4 - bytes.length % 4) % 4, fill)]);
let offset = 0;
const chunks = sections.map((bytes, i) => {
  Object.assign(document.bufferViews[i], { byteOffset: offset, byteLength: bytes.length });
  const chunk = pad(bytes, 0);
  offset += chunk.length;
  return chunk;
});
document.buffers[0].byteLength = offset;
const metadata = pad(Buffer.from(JSON.stringify(document)), 32);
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
