#!/usr/bin/env python3
"""Aviandra 3D-bouwproef (TEST_ONLY): procedureel, intern gemaakte vogelmodellen als GLB.

Geen externe 3D-assets. Vorm en kleur zijn handmatig gekozen op basis van de referenties in
docs/3d/REFERENTIES_3D_PROEF.md (alleen visueel vergeleken; geen pixels uit foto's overgenomen).

Modellen
  sp075-adult-{male,female}.glb   IJsvogel, volwassen, zittend. Eén basisgeometrie; man en vrouw
                                  verschillen alleen in de kleur van de ondersnavel(basis).
  sp005-flight-{adult,light-juv}.glb   Buizerd in glijvlucht: typisch volwassen en licht juveniel.
  sp253-flight-{adult-f,juv}.glb       Ruigpootbuizerd in glijvlucht: volwassen vrouwtje en juveniel.
Elk vluchtmodel bevat twee staartnodes: tail_fanned en tail_closed (viewer wisselt zichtbaarheid).

Gebruik: python3 tools/models3d/build_models.py  (schrijft assets/models3d/ en manifest.json)
Deterministisch: vaste ruisfunctie zonder random seed-afhankelijkheid.
"""
import hashlib
import json
import math
import struct
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'assets' / 'models3d'
CM = 0.01  # modeleenheid: meter (glTF), maten in cm opgegeven


def hexrgb(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])


def srgb_to_linear(c):
    c = np.asarray(c, dtype=float)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def hash_noise(x, y, z, scale):
    """Deterministische waarderuis 0..1 (geen RNG)."""
    v = np.sin(x * 12.9898 * scale + y * 78.233 * scale + z * 37.719 * scale) * 43758.5453
    return v - np.floor(v)


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


# ── Geometrie ─────────────────────────────────────────────────────────────────────────────
class Part:
    def __init__(self, name, material):
        self.name, self.material = name, material
        self.pos, self.idx, self.uv = [], [], []

    def add_grid(self, P, closed_ring=True, cap_start=False, cap_end=False, uv=None):
        """P: (nT, nA, 3). Ringen langs T, punten rond A."""
        nT, nA, _ = P.shape
        base = sum(len(p) for p in self.pos)
        self.pos.append(P.reshape(-1, 3))
        self.uv.append((uv if uv is not None else np.zeros((nT, nA, 2))).reshape(-1, 2))
        aw = nA if closed_ring else nA - 1
        for i in range(nT - 1):
            for j in range(aw):
                a = base + i * nA + j
                b = base + i * nA + (j + 1) % nA
                c = base + (i + 1) * nA + j
                d = base + (i + 1) * nA + (j + 1) % nA
                self.idx += [a, c, b, b, c, d]
        for cap, ring in ((cap_start, 0), (cap_end, nT - 1)):
            if not cap:
                continue
            centre = P[ring].mean(axis=0)
            ci = sum(len(p) for p in self.pos)
            self.pos.append(centre[None])
            self.uv.append(np.zeros((1, 2)) + (0 if ring == 0 else 1))
            for j in range(aw):
                a = base + ring * nA + j
                b = base + ring * nA + (j + 1) % nA
                self.idx += ([ci, a, b] if ring == 0 else [ci, b, a])

    def add_tris(self, V, F, uv=None):
        base = sum(len(p) for p in self.pos)
        self.pos.append(np.asarray(V, float))
        self.uv.append(np.zeros((len(V), 2)) if uv is None else np.asarray(uv, float))
        self.idx += [base + int(i) for i in np.asarray(F).reshape(-1)]

    def arrays(self):
        return np.concatenate(self.pos), np.array(self.idx, dtype=np.uint32), np.concatenate(self.uv)


def loft(centres, ry, rz, nA=40, power=2.0, start_angle=0.0):
    """Ellips/superellips-doorsneden rond lokale x-as. Hoek 0 = boven (+y), 90° = +z."""
    nT = len(centres)
    ang = start_angle + np.linspace(0, 2 * np.pi, nA, endpoint=False)
    s, c = np.sin(ang), np.cos(ang)
    e = 2.0 / power
    sy = np.sign(c) * np.abs(c) ** e
    sz = np.sign(s) * np.abs(s) ** e
    P = np.zeros((nT, nA, 3))
    for i in range(nT):
        P[i, :, 0] = centres[i][0]
        P[i, :, 1] = centres[i][1] + ry[i] * sy
        P[i, :, 2] = centres[i][2] + rz[i] * sz
    return P


def rot_z(P, deg, pivot=(0, 0, 0)):
    a = math.radians(deg)
    R = np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]])
    pv = np.array(pivot)
    return (P - pv) @ R.T + pv


def rot_x(P, deg, pivot=(0, 0, 0)):
    a = math.radians(deg)
    R = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]])
    pv = np.array(pivot)
    return (P - pv) @ R.T + pv


def normals(pos, idx):
    n = np.zeros_like(pos)
    tri = idx.reshape(-1, 3)
    fn = np.cross(pos[tri[:, 1]] - pos[tri[:, 0]], pos[tri[:, 2]] - pos[tri[:, 0]])
    for k in range(3):
        np.add.at(n, tri[:, k], fn)
    ln = np.linalg.norm(n, axis=1)
    ln[ln == 0] = 1
    return n / ln[:, None]


# ── GLB-schrijver (positions, normals, COLOR_0, indices; meerdere nodes/primitieven) ────────
class GLB:
    def __init__(self):
        self.bin = bytearray()
        self.accessors, self.views, self.meshes, self.nodes, self.materials = [], [], [], [], []
        self.matidx = {}

    def _view(self, data, target):
        while len(self.bin) % 4:
            self.bin += b'\0'
        off = len(self.bin)
        self.bin += data
        self.views.append({'buffer': 0, 'byteOffset': off, 'byteLength': len(data), 'target': target})
        return len(self.views) - 1

    def _acc(self, arr, ctype, typ, target, minmax=False, normalized=False):
        v = self._view(arr.tobytes(), target)
        a = {'bufferView': v, 'componentType': ctype, 'count': int(arr.shape[0]), 'type': typ}
        if normalized:
            a['normalized'] = True
        if minmax:
            a['min'] = arr.min(axis=0).tolist()
            a['max'] = arr.max(axis=0).tolist()
        self.accessors.append(a)
        return len(self.accessors) - 1

    def material(self, name, rough, metal):
        if name not in self.matidx:
            self.materials.append({'name': name, 'pbrMetallicRoughness': {
                'baseColorFactor': [1, 1, 1, 1], 'metallicFactor': metal, 'roughnessFactor': rough},
                'doubleSided': True})
            self.matidx[name] = len(self.materials) - 1
        return self.matidx[name]

    def node(self, name, prims, extras=None):
        """prims: list of (pos, idx, rgb, material_name)."""
        P = []
        for pos, idx, rgb, mat in prims:
            nrm = normals(pos, idx)
            col = srgb_to_linear(rgb)
            P.append({'attributes': {
                'POSITION': self._acc(pos.astype(np.float32), 5126, 'VEC3', 34962, True),
                'NORMAL': self._acc(nrm.astype(np.float32), 5126, 'VEC3', 34962),
                # Vertexkleur als genormaliseerde uint8 RGBA (4 bytes per vertex in plaats van 12).
                'COLOR_0': self._acc(np.concatenate([np.round(np.clip(col, 0, 1) * 255), np.full((len(col), 1), 255)], 1).astype(np.uint8), 5121, 'VEC4', 34962, normalized=True)},
                'indices': self._acc(idx.astype(np.uint32), 5125, 'SCALAR', 34963),
                'material': self.material(*MATERIALS[mat])})
        self.meshes.append({'name': name, 'primitives': P})
        n = {'name': name, 'mesh': len(self.meshes) - 1}
        if extras:
            n['extras'] = extras
        self.nodes.append(n)

    def write(self, path, extras):
        gltf = {'asset': {'version': '2.0', 'generator': 'Aviandra build_models.py (TEST_ONLY)'},
                'scene': 0, 'scenes': [{'nodes': list(range(len(self.nodes))), 'extras': extras}],
                'nodes': self.nodes, 'meshes': self.meshes, 'materials': self.materials,
                'accessors': self.accessors, 'bufferViews': self.views,
                'buffers': [{'byteLength': len(self.bin)}]}
        extensions = list(getattr(self, 'extensions', ()))
        if extensions:
            gltf.update(extensionsUsed=extensions, extensionsRequired=extensions)
        js = json.dumps(gltf, separators=(',', ':')).encode()
        js += b' ' * ((4 - len(js) % 4) % 4)
        binb = bytes(self.bin) + b'\0' * ((4 - len(self.bin) % 4) % 4)
        total = 12 + 8 + len(js) + 8 + len(binb)
        data = struct.pack('<III', 0x46546C67, 2, total) + struct.pack('<II', len(js), 0x4E4F534A) + js + \
            struct.pack('<II', len(binb), 0x004E4942) + binb
        path.write_bytes(data)
        return data


# naam → (materiaalnaam, roughness, metallic)
MATERIALS = {
    'structural': ('veren-structuurkleur', 0.32, 0.25),  # benadering; geen hoekafhankelijke iridescentie
    'plumage': ('veren-mat', 0.85, 0.0),
    'bill': ('snavel', 0.45, 0.0),
    'skin': ('poten', 0.6, 0.0),
    'eye': ('oog', 0.08, 0.0),
    'perch': ('tak', 0.95, 0.0),
}


def geom_hash(arrs):
    h = hashlib.sha256()
    for a in arrs:
        h.update(np.ascontiguousarray(a, dtype=np.float32).tobytes())
    return h.hexdigest()


# ══ IJsvogel ══════════════════════════════════════════════════════════════════════════════
# Maten (cm) uit referenties: totaal ca. 17,5 (VB 17–19,5), snavel ≈ koplengte+, korte staart.
IJ = dict(tail=3.4, body=6.8, bill=4.3, pitch=56)

C_IJ = {
    'crown': hexrgb('#18797f'), 'crown_spot': hexrgb('#62cfd8'),
    'back': hexrgb('#22c4dc'), 'wing': hexrgb('#16857f'), 'wing_spot': hexrgb('#5ccfd2'),
    'tail': hexrgb('#1f7fbf'), 'orange': hexrgb('#d3662a'), 'orange_dark': hexrgb('#b9521f'),
    'white': hexrgb('#f3ede0'), 'malar': hexrgb('#167f86'), 'bill': hexrgb('#1c1e23'),
    'bill_red': hexrgb('#c9422a'), 'leg': hexrgb('#df4a2c'), 'eye': hexrgb('#0b0b0d'), 'perch': hexrgb('#7a6a58'),
}


def ijsvogel(sex):
    """Zittende volwassen IJsvogel. Lichaam ca. 40° opgericht, kop en snavel vrijwel horizontaal (iets omlaag),
    zoals op de zijaanzicht-referenties. Eén geometrie voor man en vrouw; alleen de kleur van de ondersnavel verschilt."""
    g = GLB()
    T, B, L = IJ['tail'], IJ['body'], IJ['bill']
    PITCH = IJ['pitch']
    bc = (B * 0.5, 0.0, 0.0)  # draaipunt lichaam
    to_world = lambda Q: rot_z(Q, PITCH, bc)
    to_body = lambda Q: rot_z(Q, -PITCH, bc)

    # ── Lichaam (lichaamsframe: x=0 anaal/staartbasis → x=B hals) ──
    n = 36
    t = np.linspace(0, 1, n)
    xs = t * B
    prof = np.sin(np.pi * np.clip(0.06 + 0.8 * t, 0, 1)) ** 0.7   # volle borst, dikke hals (geen dunne nek)
    ry = 0.5 + 1.6 * prof         # halve hoogte tot ca. 2,1 cm
    rz = 0.45 + 1.35 * prof       # halve breedte tot ca. 1,8 cm
    cy = -0.15 * np.sin(np.pi * t)
    body_b = loft(list(zip(xs, cy, 0 * xs)), ry, rz, nA=48)
    # ── Staart (lichaamsframe, kort en vlak, iets afhangend) ──
    tx = np.linspace(0.6, -T, 12)
    tt = (tx[0] - tx) / (tx[0] - tx[-1])
    tail_b = loft(list(zip(tx, 0.25 - 0.35 * tt, 0 * tx)), 0.14 + 0.06 * tt, 0.5 + 0.35 * tt, nA=24, power=4)
    # ── Gevouwen vleugels (lichaamsframe) ──
    wings_b = []
    for side in (1, -1):
        wx = np.linspace(B * 0.86, -0.9, 26)
        wt = (wx[0] - wx) / (wx[0] - wx[-1])
        wy = 0.55 - 0.1 * wt
        wz = side * (1.42 - 0.75 * wt)
        h = 1.25 * np.sin(np.pi * np.clip(0.1 + 0.9 * (1 - wt) ** 0.8, 0, 1)) ** 0.6 + 0.05
        wings_b.append(loft(list(zip(wx, wy, wz)), h, 0.22 + 0 * wt, nA=28))
    # ── Kop (wereldframe, horizontaal) ──
    neck = to_world(np.array([[B, 0.45, 0.0]]))[0]
    hc = neck + np.array([0.35, 0.2, 0.0])
    ax, ay, az = 1.7, 1.6, 1.5
    hx = np.linspace(hc[0] - ax, hc[0] + ax, 26)
    u = (hx - hc[0]) / ax
    rr = np.sqrt(np.clip(1 - u ** 2, 0, 1)) + 0.002
    head_w = loft(list(zip(hx, hc[1] + 0 * hx, 0 * hx)), ay * rr, az * rr, nA=48)
    # ── Snavel (wereldframe): recht, dolkvormig, ca. 4 cm, iets omlaag ──
    bx0 = hc[0] + ax * 0.7
    yc = hc[1] - 0.25
    nb, na = 28, 18
    bt = np.linspace(0, 1, nb)
    bxs = bx0 + bt * L
    bh = 0.74 * (1 - bt) ** 0.95 + 0.004   # diepe snavelbasis, dolkvormig
    bw = 0.52 * (1 - bt) ** 1.1 + 0.004
    ang = np.linspace(0, np.pi, na)
    up = np.zeros((nb, na, 3)); lo = np.zeros((nb, na, 3))
    for i in range(nb):
        up[i, :, 0] = bxs[i]; lo[i, :, 0] = bxs[i]
        up[i, :, 1] = yc + bh[i] * 0.55 * np.sin(ang); up[i, :, 2] = bw[i] * np.cos(ang)
        lo[i, :, 1] = yc - bh[i] * 0.45 * np.sin(ang); lo[i, :, 2] = -bw[i] * np.cos(ang)
    tilt = -9
    up = rot_z(up, tilt, (bx0, yc, 0)); lo = rot_z(lo, tilt, (bx0, yc, 0))
    # ── Ogen ──
    eyes = []
    for side in (1, -1):
        ex, ey = hc[0] + 0.55, hc[1] + 0.3
        ez = az * math.sqrt(max(0.0, 1 - (0.55 / ax) ** 2 - (0.3 / ay) ** 2))
        k = np.linspace(-1, 1, 8)
        r = np.sqrt(1 - k ** 2) + 0.01
        eyes.append(loft([(ex + 0.2 * kk, ey, side * (ez + 0.02)) for kk in k], 0.24 * r, 0.08 * r, nA=14))
    # ── Poten en tak ──
    belly = to_world(np.array([[B * 0.45, -1.9, 0.0]]))[0]
    perch_y = belly[1] - 0.75
    legs = []
    for side in (1, -1):
        legs.append(loft([(belly[0], belly[1] + 0.3 - k * (0.3 + belly[1] - perch_y - 0.25) / 5, side * 0.45) for k in range(6)], [0.12] * 6, [0.12] * 6, nA=10))
        legs.append(loft([(belly[0] - 0.25 + k * 0.22, perch_y + 0.28, side * 0.45) for k in range(5)], [0.08] * 5, [0.09] * 5, nA=10))
    px = np.linspace(belly[0] - 4.5, belly[0] + 4.0, 10)
    perch = loft(list(zip(px, perch_y + 0 * px, 0 * px)), [0.36] * 10, [0.36] * 10, nA=16)

    body_w, tail_w = to_world(body_b), to_world(tail_b)
    wings_w = [to_world(w) for w in wings_b]

    # ── Kleuren ──
    def color_body(Q):
        q = to_body(Q); x, y, z = q[:, 0], q[:, 1], q[:, 2]
        col = np.tile(C_IJ['orange'], (len(q), 1))
        upper = y > 0.15 + 0.25 * np.abs(z)
        col[upper] = C_IJ['wing']
        stripe = (np.abs(z) < 0.8) & (y > 0.3)
        col[stripe] = C_IJ['back']
        shade = smooth(-0.4, -1.8, y)[:, None] * (~upper)[:, None]
        return col * (1 - 0.12 * shade) + C_IJ['orange_dark'] * 0.12 * shade

    def color_head(Q):
        dx, dy, dz = Q[:, 0] - hc[0], Q[:, 1] - hc[1], np.abs(Q[:, 2])
        col = np.tile(C_IJ['crown'], (len(Q), 1))
        bars = (np.sin(dx * 15.0) * np.sin(Q[:, 2] * 15.0) > 0.45) & (dy > 0.45)   # fijne lichtblauwe kruinbandering
        col[bars] = C_IJ['crown_spot']
        orange = (dy > -0.28) & (dy < 0.5) & (dz > 0.5) & (dx > -0.95)
        col[orange] = C_IJ['orange']
        neck = (dx <= -0.95) & (dx > -1.6) & (dy > -0.3) & (dy < 0.55) & (dz > 0.45)
        col[neck] = C_IJ['white']
        malar = (dy <= -0.28) & (dy > -0.72) & (dz > 0.4) & (dx > -1.1)
        col[malar] = C_IJ['malar']
        throat = (dy <= -0.6) & (dz <= 0.75) & (dx > -0.6)
        col[throat] = C_IJ['white']
        chest = (dy <= -0.72) & (dx <= -0.6)
        col[chest] = C_IJ['orange']
        return col

    def color_wing(Q):
        q = to_body(Q); x, y, z = q[:, 0], q[:, 1], q[:, 2]
        col = np.tile(C_IJ['wing'], (len(q), 1))
        coverts = x > B * 0.32
        spots = coverts & (hash_noise(x, y, z, 5.0) > 0.78)
        col[spots] = C_IJ['wing_spot']
        col[x < B * 0.1] = C_IJ['wing'] * 0.8
        return col

    def color_lower(Q):
        x = Q[:, 0]
        col = np.tile(C_IJ['bill'], (len(Q), 1))
        if sex == 'female':
            f = 1 - smooth(bx0 + 0.5 * L, bx0 + 0.7 * L, x)
            col = col * (1 - f[:, None]) + C_IJ['bill_red'] * f[:, None]
        return col

    solid = lambda c: (lambda Q: np.tile(c, (len(Q), 1)))

    def gridprim(Pn, colfn, mat, closed=True):
        part = Part('x', mat)
        part.add_grid(Pn, closed_ring=closed, cap_start=closed, cap_end=closed)
        pos, idx, _ = part.arrays()
        return pos * CM, idx, colfn(pos), mat

    def split_struct(pos, idx, col):
        blue = col[:, 2] > col[:, 0] + 0.08
        tri = idx.reshape(-1, 3)
        tb = blue[tri].sum(axis=1) >= 2
        return [(pos, tri[tb].reshape(-1), col, 'structural'), (pos, tri[~tb].reshape(-1), col, 'plumage')]

    prims = []
    for Pn, fn in ((body_w, color_body), (head_w, color_head)):
        pos, idx, col, _ = gridprim(Pn, fn, 'plumage')
        prims += split_struct(pos / CM * CM, idx, col)
    prims.append(gridprim(tail_w, solid(C_IJ['tail']), 'structural'))
    g.node('lichaam', prims)
    g.node('vleugels', [gridprim(w, color_wing, 'structural') for w in wings_w])
    g.node('bovensnavel', [gridprim(up, solid(C_IJ['bill']), 'bill', closed=False)])
    g.node('ondersnavel', [gridprim(lo, color_lower, 'bill', closed=False)], extras={'diagnostic': 'snavelbasis', 'sexDifference': True})
    g.node('ogen', [gridprim(e, solid(C_IJ['eye']), 'eye') for e in eyes])
    g.node('poten', [gridprim(l, solid(C_IJ['leg']), 'skin') for l in legs])
    g.node('tak', [gridprim(perch, solid(C_IJ['perch']), 'perch')])

    a = rot_z(np.array([[bx0 + 0.25 * L, yc - 0.18, 0.36]]), tilt, (bx0, yc, 0))[0] * CM
    anchors = {'snavelbasis': {'position': a.round(5).tolist(), 'normal': [0.0, -0.32, 0.95], 'mirror': True}}
    geom = geom_hash([body_w, head_w, tail_w, up, lo] + wings_w + eyes + legs + [perch])
    return g, anchors, geom


# ══ Buizerd / Ruigpootbuizerd in glijvlucht ══════════════════════════════════════════════
# Maten (cm): VB Buizerd 40–52 lang, spanwijdte 109–136; VB Ruigpoot 45–63, 120–153.
# Gekozen modelmaten binnen die bereiken: Buizerd 50 / 120, Ruigpoot 55 / 136 (langere vleugels, iets langere staart).
SPEC = {
    # half: halve spanwijdte (cm); chord: armbreedte; hand: handbreedte bij de vingers; tail: staartlengte;
    # body: kop+romp; fingers: lengte (fractie van de spanwijdte) van de 5 buitenste handpennen, buiten→binnen.
    'sp005': dict(length=50, half=60, chord=29, hand=21, tail=20, tail_w=7.5, body=30, wrist=0.44,
                  finger_start=0.8, fingers=[0.94, 1.0, 0.99, 0.95, 0.9], arm_dihedral=9, hand_dihedral=4),
    'sp253': dict(length=55, half=68, chord=27, hand=19, tail=23, tail_w=7.5, body=32, wrist=0.42,
                  finger_start=0.8, fingers=[0.94, 1.0, 0.99, 0.95, 0.9], arm_dihedral=8, hand_dihedral=1),
}

C = lambda h: hexrgb(h)
PAL = {
    # Buizerd, volwassen middelkleed (refs: Roy Lowry onderzijde; Simone Bocca onderzijde)
    'sp005-adult': dict(top=C('#5b4130'), top_rem=C('#45322a'), top_window=None, head=C('#5e4331'), head_top=C('#56402f'),
                        breast=C('#e8dcc4'), belly=C('#5f432f'), streak=C('#4a3426'), coverts=C('#5e4330'), coverts_streak=None,
                        rem=C('#dcd7cf'), bar=C('#8d857b'), trailing=C('#2f241d'), trailing_sharp=True, carpal=C('#2c2119'),
                        carpal_size=0.8, tip=C('#241c17'), tail_top=C('#7d5f48'), tail_under=C('#cdc2b3'), tail_bar=C('#5f4c3e'),
                        tail_white=0.0, tail_band='buizerd-adult', breast_band=True, belly_patch=False, rump_white=False),
    # Buizerd, licht kleed juveniel (ref: rober025): de valkuil richting Ruigpoot
    'sp005-light-juv': dict(top=C('#6b4e3a'), top_rem=C('#4f3b2e'), top_window=C('#8b735f'), head=C('#efe7d8'), head_top=C('#bba68e'),
                            breast=C('#f3ede2'), belly=C('#efe7da'), streak=C('#7a5a42'), coverts=C('#efe6d6'), coverts_streak=C('#9a7b62'),
                            rem=C('#eeebe6'), bar=C('#aaa298'), trailing=C('#9a9187'), trailing_sharp=False, carpal=C('#3b2b20'),
                            carpal_size=0.75, tip=C('#2e241d'), tail_top=C('#9a7e66'), tail_under=C('#e7e1d7'), tail_bar=C('#a79a8c'),
                            tail_white=0.0, tail_band='buizerd-juv', breast_band=False, belly_patch=False, rump_white=False, flank_streaks=True),
    # Ruigpootbuizerd, volwassen vrouwtje (ref: dfaulder 'female', Noord-Amerikaanse populatie)
    'sp253-adult-f': dict(top=C('#5d4433'), top_rem=C('#45332a'), top_window=C('#8a7764'), head=C('#efe6d4'), head_top=C('#d9c9ad'),
                          breast=C('#ebdec6'), belly=C('#352519'), streak=C('#6b4e38'), coverts=C('#e6d8bf'), coverts_streak=C('#8f735b'),
                          rem=C('#f4f2ee'), bar=C('#bdb6ad'), trailing=C('#2a201a'), trailing_sharp=True, carpal=C('#1c1510'),
                          carpal_size=1.25, tip=C('#1c1510'), tail_top=C('#f0ece4'), tail_under=C('#f5f2ec'), tail_bar=C('#2c221b'),
                          tail_white=0.55, tail_band='rpb-adult', breast_band=False, belly_patch=True, rump_white=True),
    # Ruigpootbuizerd, juveniel (ref: Radek Ošlejšek)
    'sp253-juv': dict(top=C('#5f4636'), top_rem=C('#473529'), top_window=C('#9a8672'), head=C('#ede3d0'), head_top=C('#d6c5a8'),
                      breast=C('#e7dac2'), belly=C('#45311f'), streak=C('#6e5039'), coverts=C('#e2d3b8'), coverts_streak=C('#8e735b'),
                      rem=C('#f1eee9'), bar=C('#c3bcb3'), trailing=C('#8e877e'), trailing_sharp=False, carpal=C('#201812'),
                      carpal_size=1.15, tip=C('#211912'), tail_top=C('#ece7dd'), tail_under=C('#f1ede6'), tail_bar=C('#54443a'),
                      tail_white=0.5, tail_band='rpb-juv', breast_band=False, belly_patch=True, rump_white=True),
}


def planform(sp, s):
    """Voorrand en vleugelbreedte (cm) langs de spanwijdte s=0 (romp) … 1 (vleugelpunt)."""
    S = SPEC[sp]
    w = S['wrist']
    le = 6.0 + 3.0 * smooth(0, w, s) - 7.0 * smooth(w, 1.0, s) ** 1.3
    arm = S['chord'] + 1.2 * np.sin(np.pi * np.clip(s / w, 0, 1))          # licht bolle achterrand (armpennen)
    chord = np.where(s < w, arm, S['chord'] + (S['hand'] - S['chord']) * smooth(w, S['finger_start'], s))
    chord = np.where(s > S['finger_start'], S['hand'] * (1 - 0.35 * smooth(S['finger_start'], 1.0, s)), chord)
    return le, chord


def wing_mesh(sp, side):
    """Glijvlucht-vleugel als dunne schaal (boven- en onderzijde). Vijf gescheiden 'vingers' (handpennen) aan de punt.
    Retourneert top_pos, top_idx, bot_pos, bot_idx, uv (u=spanwijdte 0..1, v=voorrand 0 → achterrand 1)."""
    S = SPEC[sp]
    z0, z1 = 4.5, S['half']
    ns, nv = 64, 44
    s = np.linspace(0, 1, ns)
    v = np.linspace(0, 1, nv)
    Sg, Vg = np.meshgrid(s, v, indexing='ij')
    le, chord = planform(sp, Sg)
    x = le - Vg * chord
    z = side * (z0 + Sg * (z1 - z0))
    span = z1 - z0
    w = S['wrist']
    rise = np.where(Sg < w, Sg * span * math.tan(math.radians(S['arm_dihedral'])),
                    w * span * math.tan(math.radians(S['arm_dihedral'])) + (Sg - w) * span * math.tan(math.radians(S['hand_dihedral'])))
    camber = 1.1 * np.sin(np.pi * Vg) * (1 - 0.6 * Sg)
    y = rise + camber
    th = (0.7 * (1 - Sg) ** 0.6 + 0.08) * np.sin(np.pi * np.clip(Vg, 0.02, 0.98)) ** 0.5
    top = np.stack([x, y + th, z], -1)
    bot = np.stack([x, y - th * 0.6, z], -1)
    # Vingers: in de handzone is v verdeeld in 5 banden met smalle spleten; elke band eindigt op zijn eigen lengte.
    fs = S['finger_start']
    band = np.minimum((Vg * 5).astype(int), 4)
    phase = Vg * 5 - band
    gap = (phase > 0.86) & (band < 4)
    keep = np.ones_like(Sg, dtype=bool)
    flen = np.array(S['fingers'])
    keep &= ~((Sg > fs + 0.01) & gap)
    keep &= ~(Sg > flen[band] + 1e-6)
    # Afgeronde vingertoppen: laatste stukje van elke vinger smaller (kantpunten naar het midden van de band)
    idx_t, idx_b = [], []
    for i in range(ns - 1):
        for j in range(nv - 1):
            if not (keep[i, j] and keep[i + 1, j] and keep[i, j + 1] and keep[i + 1, j + 1]):
                continue
            a, b, c, d = i * nv + j, i * nv + j + 1, (i + 1) * nv + j, (i + 1) * nv + j + 1
            if side > 0:
                idx_t += [a, c, b, b, c, d]; idx_b += [a, b, c, b, d, c]
            else:
                idx_t += [a, b, c, b, d, c]; idx_b += [a, c, b, b, c, d]
    uv = np.stack([Sg, Vg], -1).reshape(-1, 2)
    return top.reshape(-1, 3), np.array(idx_t, np.uint32), bot.reshape(-1, 3), np.array(idx_b, np.uint32), uv


def tail_mesh(sp, fanned):
    S = SPEC[sp]
    nr, na = 44, 24
    r = np.linspace(0, 1, nr)
    a = np.linspace(-1, 1, na)
    R, A = np.meshgrid(r, a, indexing='ij')
    base_x = -S['body'] * 0.42
    L = S['tail']
    half_tip = (S['tail_w'] * 1.55 if fanned else S['tail_w'] * 0.62)   # halve breedte aan de punt
    half = S['tail_w'] * 0.5 + (half_tip - S['tail_w'] * 0.5) * R ** 0.8
    zt = A * half
    # afgeronde (gespreid) of rechte, iets afgeronde (gesloten) staartpunt
    tip = L * (1 - (0.16 if fanned else 0.05) * A ** 2)
    x = base_x - R * tip
    y = 0.6 - 0.04 * R * L
    top = np.stack([x, y + 0.25 + 0 * R, zt], -1); bot = np.stack([x, y - 0.25 + 0 * R, zt], -1)
    idx_t, idx_b = [], []
    for i in range(nr - 1):
        for j in range(na - 1):
            a_, b_, c_, d_ = i * na + j, i * na + j + 1, (i + 1) * na + j, (i + 1) * na + j + 1
            idx_t += [a_, b_, c_, b_, d_, c_]; idx_b += [a_, c_, b_, b_, c_, d_]
    uv = np.stack([R, (A + 1) / 2], -1).reshape(-1, 2)
    return top.reshape(-1, 3), np.array(idx_t, np.uint32), bot.reshape(-1, 3), np.array(idx_b, np.uint32), uv


def body_mesh(sp):
    """Romp met brede, ronde kop (weinig uitstekend) en kleine haaksnavel. x vooruit; staartbasis bij x ≈ −0,42·body."""
    S = SPEC[sp]
    Lb = S['body']
    n = 46
    t = np.linspace(0, 1, n)
    x = -Lb * 0.45 + t * Lb
    # breedte: borst breed, kop bijna even breed (brede kop), afgerond vooraan
    wz = 6.2 * np.sin(np.pi * np.clip(0.05 + 0.95 * t, 0, 1)) ** 0.45
    wz = np.where(t > 0.72, 6.2 * (0.88 - 0.25 * smooth(0.72, 1.0, t)) * np.sqrt(np.clip(1 - smooth(0.9, 1.0, t) ** 2, 0, 1)), wz) + 0.05
    hy = 5.4 * np.sin(np.pi * np.clip(0.05 + 0.95 * t, 0, 1)) ** 0.5
    hy = np.where(t > 0.72, 5.4 * (0.86 - 0.22 * smooth(0.72, 1.0, t)) * np.sqrt(np.clip(1 - smooth(0.9, 1.0, t) ** 2, 0, 1)), hy) + 0.05
    cy = 0.4 * smooth(0.7, 1.0, t)
    P = loft(list(zip(x, cy, 0 * x)), hy, wz, nA=48)
    hx = x[-1] - 1.4
    bt = np.linspace(0, 1, 12)
    beak = loft([(hx + bt[k] * 2.6, 0.6 - 1.6 * bt[k] ** 2.2, 0) for k in range(12)],
                1.05 * (1 - bt) ** 0.9 + 0.05, 0.75 * (1 - bt) ** 0.9 + 0.05, nA=14)
    # bevederde poten (Ruigpoot) / gele poten (Buizerd) ingetrokken onder de staartbasis: niet zichtbaar gemodelleerd
    return P, beak, x


def flight_bird(variant):
    sp = variant.split('-')[0]
    pal = PAL[variant]
    S = SPEC[sp]
    g = GLB()
    body, beak, xs = body_mesh(sp)
    Lb = S['body']

    def body_color(Q):
        x, y, z = Q[:, 0], Q[:, 1], Q[:, 2]
        t = (x + Lb * 0.45) / Lb
        top = y > 0.9
        col = np.tile(pal['top'], (len(Q), 1))
        under = ~top
        col[under] = pal['belly']
        head = t > 0.74
        col[head & under] = pal['head']
        col[head & top] = pal['head_top']
        breast = under & (t > 0.55) & (t <= 0.74)
        col[breast] = pal['breast'] if not pal.get('breast_band') else pal['belly']
        if pal.get('breast_band'):          # lichte U-vormige borstband tussen donkere borst en buik
            band = under & (t > 0.42) & (t < 0.52)
            col[band] = pal['breast']
        if pal.get('belly_patch'):          # donker buikschild, lichte onderbuik/broek
            patch = under & (t > 0.3) & (t <= 0.55)
            col[patch] = pal['belly']
            col[under & (t <= 0.3)] = pal['breast']
            st = under & (t > 0.55) & (t <= 0.74) & (hash_noise(x, y, z, 1.7) > 0.72)
            col[st] = pal['streak']
        if pal.get('flank_streaks'):
            st = under & (np.abs(z) > 3.0) & (t > 0.35) & (t < 0.7) & (hash_noise(x, y, z, 1.9) > 0.7)
            col[st] = pal['streak']
        if pal.get('rump_white'):           # witte bovenstaartdekveren / staartbasis van boven
            col[top & (t < 0.1)] = pal['tail_top']
        # oog: donkere vlek op de kopzijkant
        eye = head & (t > 0.86) & (t < 0.92) & (np.abs(z) > 2.4) & (y > 1.2) & (y < 2.6)
        col[eye] = C('#2a1f18')
        return col

    part = Part('b', 'plumage'); part.add_grid(body, cap_start=True, cap_end=True)
    pos, idx, _ = part.arrays()
    g.node('lichaam', [(pos * CM, idx, body_color(pos), 'plumage')])
    part = Part('s', 'bill'); part.add_grid(beak, cap_start=True, cap_end=True)
    pos, idx, _ = part.arrays()
    bx = pos[:, 0]
    bill_col = np.where((bx < bx.min() + 0.7)[:, None], C('#d9b84a'), C('#2b2522'))  # gele washuid, donkere snavel
    g.node('snavel', [(pos * CM, idx, bill_col, 'bill')])

    w = S['wrist']

    def under_wing_color(uv):
        s, v = uv[:, 0], uv[:, 1]
        col = np.tile(pal['rem'], (len(uv), 1))
        coverts = v < (0.42 - 0.12 * smooth(w, 0.8, s))
        col[coverts] = pal['coverts']
        if pal['coverts_streak'] is not None:
            st = coverts & (hash_noise(s * 40, v * 40, s, 1.3) > 0.72)
            col[st] = pal['coverts_streak']
        bars = (~coverts) & (np.sin(v * 70) > 0.72) & (v < 0.9)
        col[bars] = col[bars] * 0.35 + pal['bar'] * 0.65
        te = v > (0.9 if pal['trailing_sharp'] else 0.84)
        if pal['trailing_sharp']:
            col[te] = pal['trailing']
        else:
            f = smooth(0.84, 1.0, v[te])[:, None]
            col[te] = col[te] * (1 - 0.6 * f) + pal['trailing'] * 0.6 * f
        tips = s > (0.88 if pal['trailing_sharp'] else 0.9)
        col[tips] = pal['tip']
        # polsvlek op de handdekveren bij de pols, voorste deel van de vleugel
        cs = pal['carpal_size']
        du = (s - (w + 0.07)) / (0.07 * cs); dv = (v - 0.2) / (0.15 * cs)
        col[(du ** 2 + dv ** 2) < 1] = pal['carpal']
        return col

    def upper_wing_color(uv):
        s, v = uv[:, 0], uv[:, 1]
        col = np.tile(pal['top'], (len(uv), 1))
        col[v > 0.45] = pal['top_rem']
        if pal['top_window'] is not None:     # lichte basis van de handpennen (Ruigpoot sterker)
            win = (s > w + 0.06) & (s < 0.84) & (v > 0.35)
            col[win] = pal['top_window']
        col[s > 0.88] = pal['tip']
        mott = hash_noise(s * 20, v * 20, s * v, 3.0) > 0.86
        col[mott] = np.clip(col[mott] * 1.1, 0, 1)
        return col

    for side, name in ((1, 'vleugel_rechts'), (-1, 'vleugel_links')):
        tp, ti, bp, bi, uv = wing_mesh(sp, side)
        g.node(name, [(tp * CM, ti, upper_wing_color(uv), 'plumage'), (bp * CM, bi, under_wing_color(uv), 'plumage')])

    def tail_color(uv, under):
        r = uv[:, 0]
        base = pal['tail_under'] if under else pal['tail_top']
        col = np.tile(base, (len(uv), 1))
        dark = pal['tail_bar']
        kind = pal['tail_band']
        if kind == 'buizerd-adult':          # veel smalle banden, iets bredere eindband; geen witte basis
            if not under:
                col = np.tile(pal['top'] * 0.4 + base * 0.6, (len(uv), 1))
            col[(np.sin(r * 62) > 0.5) & (r > 0.05)] = dark * (0.8 if under else 1.0) + (base * 0.2 if under else 0)
            col[(r > 0.84) & (r < 0.93)] = dark * 0.85
        elif kind == 'buizerd-juv':          # fijn en gelijkmatig gebandeerd, geen brede eindband
            col[(np.sin(r * 66) > 0.62) & (r > 0.05)] = dark
        elif kind == 'rpb-adult':            # witte basishelft, brede donkere subterminale band, lichte punt
            col[(r > 0.7) & (r < 0.92)] = dark
            col[(r > pal['tail_white']) & (r <= 0.7) & (np.sin(r * 55) > 0.85)] = dark * 0.6 + base * 0.4
        elif kind == 'rpb-juv':              # witte basis, diffuus donker eind zonder scherpe band
            f = smooth(pal['tail_white'], 0.9, r)[:, None] * 0.85
            col = col * (1 - f) + dark * f
        return col

    for fanned, name in ((True, 'tail_fanned'), (False, 'tail_closed')):
        tp, ti, bp, bi, uv = tail_mesh(sp, fanned)
        g.node(name, [(tp * CM, ti, tail_color(uv, False), 'plumage'), (bp * CM, bi, tail_color(uv, True), 'plumage')],
               extras={'tail': 'fanned' if fanned else 'closed'})

    le, chord = planform(sp, np.array([w + 0.07]))
    zc = 4.5 + (w + 0.07) * (S['half'] - 4.5)
    yc = (w + 0.07) * (S['half'] - 4.5) * math.tan(math.radians(S['arm_dihedral']))
    anchors = {
        'staart': {'position': (np.array([-Lb * 0.42 - S['tail'] * 0.6, 0.0, 0]) * CM).round(5).tolist(), 'normal': [0, -1, 0], 'mirror': False, 'twoSided': True},
        'polsvlek': {'position': (np.array([le[0] - 0.2 * chord[0], yc - 0.6, zc]) * CM).round(5).tolist(), 'normal': [0, -1, 0], 'mirror': True},
        'buik': {'position': (np.array([-Lb * 0.45 + 0.42 * Lb, -5.0, 0]) * CM).round(5).tolist(), 'normal': [0, -1, 0]},
    }
    tp, ti, bp, bi, _ = wing_mesh(sp, 1)
    geom = geom_hash([body, beak, tp, bp] + [tail_mesh(sp, f)[0] for f in (True, False)])
    return g, anchors, geom


def write(name, g, extras):
    data = g.write(OUT / name, extras)
    return {'file': f'/assets/models3d/{name}', 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}


def add_egret_pair(manifest):
    source = Path(__file__).with_name('egret_pair.json')
    model = json.loads(source.read_text(encoding='utf-8'))
    for slot in ('a', 'b'):
        spec = model[slot]
        spec['variants'] = []
        for season in ('winter', 'breeding'):
            filename = f'{spec["species"]}-egret-{season}-detail.glb'
            data = (OUT / filename).read_bytes()
            spec['variants'].append({
                'key': season, 'label': spec['name'], 'age': 'volwassen',
                'file': f'/assets/models3d/{filename}', 'bytes': len(data),
                'sha256': hashlib.sha256(data).hexdigest(),
            })
    manifest['models'].append(model)


def main():
    import sys
    only_ij = '--only-sp075' in sys.argv
    OUT.mkdir(parents=True, exist_ok=True)
    rights = ('Intern gemaakt (tools/models3d/build_models.py en build_egrets.py) in opdracht van de eigenaar; geen externe '
              '3D-assets. Referentiefoto\'s alleen visueel gebruikt, geen pixels overgenomen.')
    files = {}
    ij = {}
    for sex in ('male', 'female'):
        g, anchors, geom = ijsvogel(sex)
        files[f'sp075-{sex}'] = write(f'sp075-adult-{sex}.glb', g, {'species': 'sp075', 'variant': sex, 'status': 'TEST_ONLY'})
        ij[sex] = (anchors, geom)
    assert ij['male'][1] == ij['female'][1], 'man en vrouw moeten dezelfde basisgeometrie hebben'
    fl = {}
    for variant in ([] if only_ij else PAL):
        g, anchors, geom = flight_bird(variant)
        names = {'sp005-adult': 'sp005-flight-adult.glb', 'sp005-light-juv': 'sp005-flight-light-juv.glb',
                 'sp253-adult-f': 'sp253-flight-adult-f.glb', 'sp253-juv': 'sp253-flight-juv.glb'}
        files[variant] = write(names[variant], g, {'species': variant.split('-')[0], 'variant': variant, 'status': 'TEST_ONLY'})
        fl[variant] = (anchors, geom)
    if not only_ij:
        assert fl['sp005-adult'][1] == fl['sp005-light-juv'][1] and fl['sp253-adult-f'][1] == fl['sp253-juv'][1]
    manifest = {
        'version': 1, 'generated': 'tools/models3d/build_models.py', 'rights': rights,
        'viewer': {'file': '/vendor/three/aviandra-three.min.js', 'license': 'MIT (three.js authors)', 'licenseFile': '/vendor/three/LICENSE'},
        'models': [
            {'id': 'sp075-adult', 'mode': 'single', 'species': 'sp075', 'guideStatus': 'TEST_ONLY',
             'pose': 'zittend', 'age': 'volwassen', 'geometryHash': ij['male'][1],
             'variants': [{'key': 'male', 'label': 'Volwassen man', **files['sp075-male']},
                          {'key': 'female', 'label': 'Volwassen vrouw', **files['sp075-female']}],
             'anchors': ij['male'][0],
             'chips': [{'key': 'snavelbasis', 'label': 'Snavelbasis', 'anchor': 'snavelbasis',
                        'view': {'azimuth': 8, 'elevation': -14, 'distanceFactor': 0.55},
                        'text': {'male': 'Man: snavel geheel donker, ook de ondersnavel.',
                                 'female': 'Vrouw: oranjerode basis van de ondersnavel; de punt blijft donker.'},
                        'caution': 'Jonge IJsvogels hebben ook een donkere ondersnavel. De omvang van het oranjerood verschilt per vogel.'}],
             'openPoints': ['Structuurkleur benaderd met één materiaal; geen hoekafhankelijke kleurverschuiving.',
                            'Omvang oranjerood op de ondersnavel (ca. basale 60%) gebaseerd op één duidelijke referentie; onafhankelijke toets open.',
                            'Veertekening (kruinvlekjes, dekveervlekjes) schematisch.']},
            *([{'id': 'pair-sp005-sp253-flight', 'mode': 'pair', 'guideStatus': 'TEST_ONLY', 'pose': 'glijvlucht',
             'a': {'species': 'sp005', 'name': 'Buizerd', 'geometryHash': fl['sp005-adult'][1], 'anchors': fl['sp005-adult'][0],
                   'variants': [{'key': 'adult', 'label': 'Buizerd · volwassen, middelkleed', 'age': 'volwassen', **files['sp005-adult']},
                                {'key': 'light-juv', 'label': 'Buizerd · licht kleed, juveniel', 'age': 'juveniel', **files['sp005-light-juv']}]},
             'b': {'species': 'sp253', 'name': 'Ruigpootbuizerd', 'geometryHash': fl['sp253-adult-f'][1], 'anchors': fl['sp253-adult-f'][0],
                   'variants': [{'key': 'adult-f', 'label': 'Ruigpootbuizerd · volwassen vrouwtje', 'age': 'volwassen', **files['sp253-adult-f']},
                                {'key': 'juv', 'label': 'Ruigpootbuizerd · juveniel', 'age': 'juveniel', **files['sp253-juv']}]},
             'pairs': [{'key': 'adult', 'label': 'Volwassen', 'a': 'adult', 'b': 'adult-f'},
                       {'key': 'light', 'label': 'Lichte Buizerd ↔ juveniel', 'a': 'light-juv', 'b': 'juv'}],
             'chips': [
                 {'key': 'staart', 'label': 'Staartbasis en eindband', 'anchor': 'staart', 'view': {'azimuth': 0, 'elevation': -89, 'distanceFactor': 0.9},
                  'text': 'Ruigpootbuizerd: witte staartbasis met donkere eindband(en). Buizerd: meestal fijne bandering over een groot deel van de staart.',
                  'together': 'Beoordeel samen met polsvlekken en buik.',
                  'uncertain': 'Onzeker bij gesloten staart, tegenlicht of een lichte Buizerd met lichte staartbasis.'},
                 {'key': 'polsvlek', 'label': 'Polsvlekken', 'anchor': 'polsvlek', 'view': {'azimuth': 0, 'elevation': -89, 'distanceFactor': 0.9},
                  'text': 'Ruigpootbuizerd: grote zwarte polsvlekken. Ook lichte Buizerds kunnen donkere polsvlekken hebben.',
                  'together': 'Nooit alleen beslissend; combineer met staart en buik.',
                  'uncertain': 'Onzeker als alleen de polsvlek zichtbaar is.'},
                 {'key': 'buik', 'label': 'Buik', 'anchor': 'buik', 'view': {'azimuth': 0, 'elevation': -60, 'distanceFactor': 0.8},
                  'text': 'Ruigpootbuizerd: vaak een donker buikschild, vooral bij vrouwtjes en jongen. Buizerd: vaak een lichte borstband.',
                  'together': 'Combineer met staartcontrast.',
                  'uncertain': 'Lichte mannetjes Ruigpoot hebben een minder uitgesproken buikschild; Buizerds variëren sterk.'}],
             'openPoints': ['Vleugelvorm en vingers schematisch; slagpennen niet als losse veren.',
                            'Ruigpoot-referentie volwassen vrouwtje is Noord-Amerikaans (Canada); vergelijkbaar kleed, onafhankelijke toets open.',
                            'Lichte Buizerd gebaseerd op één juveniele referentie; volwassen lichte Buizerd ontbreekt.',
                            'Kleurwaarden visueel gekozen; geen colorimetrische meting.',
                            'Poten (Ruigpoot bevederd) niet gemodelleerd; in glijvlucht meestal niet te zien.',
                            'Vleugelstand is één glijvluchthouding; actieve vlucht en bidden ontbreken.']}] if not only_ij else []),
        ]}
    if not only_ij:
        add_egret_pair(manifest)
    (OUT / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    # Kleine, precachebare index voor de soortkaart (geen modeldata): welke soort/paar heeft een model en met welke status.
    index = {'single': {m['species']: {'id': m['id'], 'status': m['guideStatus']} for m in manifest['models'] if m['mode'] == 'single'},
             'pairs': {f"{m['a']['species']}|{m['b']['species']}": {'id': m['id'], 'status': m['guideStatus']}
                       for m in manifest['models'] if m['mode'] == 'pair'}}
    (ROOT / 'src' / 'features' / 'species' / 'models3dIndex.js').write_text(
        '// Gegenereerd door tools/models3d/build_models.py — niet met de hand wijzigen.\n'
        '// 3D-bouwproef: alleen APPROVED verschijnt in de gewone gids; TEST_ONLY alleen in de expliciete lokale testmodus.\n'
        f'export const MODEL3D_INDEX = {json.dumps(index, ensure_ascii=False, indent=1)};\n\n'
        "const TEST_KEY = 'aviandra-3d-test';\n"
        'export function model3dTestMode() {\n'
        '  try {\n'
        "    const q = new URLSearchParams(globalThis.location?.search || '').get('3dtest');\n"
        "    if (q === '1') localStorage.setItem(TEST_KEY, '1');\n"
        "    if (q === '0') localStorage.removeItem(TEST_KEY);\n"
        "    return localStorage.getItem(TEST_KEY) === '1';\n"
        '  } catch (_) { return false; }\n'
        '}\n\n'
        "const visible = entry => !!entry && (entry.status === 'APPROVED' || (entry.status === 'TEST_ONLY' && model3dTestMode()));\n"
        'export const model3dFor = speciesId => (visible(MODEL3D_INDEX.single[speciesId]) ? MODEL3D_INDEX.single[speciesId] : null);\n'
        'export function pair3dFor(a, b) {\n'
        "  const entry = MODEL3D_INDEX.pairs[`${a}|${b}`] || MODEL3D_INDEX.pairs[`${b}|${a}`];\n"
        '  return visible(entry) ? entry : null;\n'
        '}\n', encoding='utf-8')
    for k, v in files.items():
        print(k, v['file'], v['bytes'])


if __name__ == '__main__':
    main()
