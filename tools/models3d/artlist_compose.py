#!/usr/bin/env python3
"""Aviandra 3D-bouwproef (TEST_ONLY): Artlist-roofvogelmodellen (Hyper3D Rodin v2.5 Fast) omzetten naar
glijvlucht, ware schaal en de app-conventie, en samenstellen tot één scène.

Invoer (ongewijzigd bewaard):  docs/3d/artlist/original/{sp005-buizerd,sp253-ruigpootbuizerd}-artlist-original.glb
Uitvoer:
  assets/models3d/sp005-artlist-adult.glb         Buizerd, volwassen middelkleed (Artlist-textuur)
  assets/models3d/sp005-artlist-light-adult.glb   Buizerd, licht volwassen kleed (handmatige textuurvariant)
  assets/models3d/sp253-artlist-adult-f.glb       Ruigpootbuizerd, volwassen vrouwtje (Artlist-textuur)
  assets/models3d/artlist-variants.json           varianten + ankers voor het manifest (build_models.py leest dit)
  docs/3d/artlist/scene-buizerd-ruigpoot.glb      één scène: Buizerd links, Ruigpoot rechts, twee aparte nodes
  docs/3d/artlist/bewerkbaar/                     bewerkbaar eindmodel (.gltf + .bin + losse texturen)

Elke handmatige stap staat hieronder als functie met een eigen parameter; zie docs/3d/artlist/BEWERKINGEN.md.
App-conventie (gelijk aan de procedurele modellen): x = vooruit (kop), y = omhoog, z = spanwijdte, meter.
"""
import hashlib
import io
import json
import math
import struct
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
ORIG = ROOT / 'docs' / '3d' / 'artlist' / 'original'
OUT = ROOT / 'assets' / 'models3d'
DOC = ROOT / 'docs' / '3d' / 'artlist'

# Per soort: bronbestand, doelspanwijdte (m, gelijk aan de procedurele proef binnen de Vogelbescherming-bereiken),
# doel-V-stand van de arm en de hand in glijvlucht (graden boven horizontaal).
SPECIES = {
    'sp005': dict(src='sp005-buizerd-artlist-original.glb', span=1.20, dihedral=8.0, label='Buizerd'),
    'sp253': dict(src='sp253-ruigpootbuizerd-artlist-original.glb', span=1.36, dihedral=4.0, label='Ruigpootbuizerd'),
}
TEX_SIZE = 1024  # texturen terug van 2048 naar 1024 px (mobiel); handmatige aanpassing


# ── GLB lezen/schrijven ─────────────────────────────────────────────────────────────────
def read_glb(path):
    b = Path(path).read_bytes()
    jl = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + jl])
    binb = b[20 + jl + 8:]
    return j, binb


def view_bytes(j, binb, vi):
    v = j['bufferViews'][vi]
    o = v.get('byteOffset', 0)
    return binb[o:o + v['byteLength']]


def accessor(j, binb, i):
    a = j['accessors'][i]
    raw = view_bytes(j, binb, a['bufferView'])
    dt = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}[a['componentType']]
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    arr = np.frombuffer(raw, dt, a['count'] * n, a.get('byteOffset', 0))
    return arr.reshape(-1, n) if n > 1 else arr


class Mesh:
    """Eén getextureerd mesh (Rodin levert één primitief): posities, normalen, uv, indices, 3 texturen."""

    def __init__(self, P, N, UV, I, images, material):
        self.P, self.N, self.UV, self.I = P.astype(np.float64), N.astype(np.float64), UV.astype(np.float32), I.astype(np.uint32)
        self.images, self.material = images, material  # images: lijst PIL-afbeeldingen [basecolor, metalRough, normal]

    @classmethod
    def from_glb(cls, path):
        j, binb = read_glb(path)
        assert len(j['meshes']) == 1 and len(j['meshes'][0]['primitives']) == 1, 'verwacht één primitief'
        p = j['meshes'][0]['primitives'][0]
        imgs = [Image.open(io.BytesIO(view_bytes(j, binb, im['bufferView']))).convert('RGB') for im in j['images']]
        tex_to_img = [t['source'] for t in j['textures']]
        mat = j['materials'][p['material']]
        order = [tex_to_img[mat['pbrMetallicRoughness']['baseColorTexture']['index']],
                 tex_to_img[mat['pbrMetallicRoughness']['metallicRoughnessTexture']['index']],
                 tex_to_img[mat['normalTexture']['index']]]
        return cls(accessor(j, binb, p['attributes']['POSITION']), accessor(j, binb, p['attributes']['NORMAL']),
                   accessor(j, binb, p['attributes']['TEXCOORD_0']), accessor(j, binb, p['indices']), [imgs[k] for k in order], mat)

    def copy(self):
        m = Mesh(self.P.copy(), self.N.copy(), self.UV.copy(), self.I.copy(), [im.copy() for im in self.images], dict(self.material))
        return m


def write_glb(path, nodes, extras=None, jpeg_quality=86, external=None):
    """nodes: lijst (naam, Mesh, translatie, nodeExtras). external: map voor .gltf + .bin + losse texturen (bewerkbaar)."""
    gltf = {'asset': {'version': '2.0', 'generator': 'Aviandra artlist_compose.py (TEST_ONLY)'}, 'scene': 0,
            'scenes': [{'nodes': list(range(len(nodes))), **({'extras': extras} if extras else {})}],
            'nodes': [], 'meshes': [], 'materials': [], 'textures': [], 'images': [], 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}],
            'accessors': [], 'bufferViews': [], 'buffers': []}
    blob = bytearray()

    def add_view(data, target=None):
        while len(blob) % 4:
            blob.append(0)
        off = len(blob)
        blob.extend(data)
        v = {'buffer': 0, 'byteOffset': off, 'byteLength': len(data)}
        if target:
            v['target'] = target
        gltf['bufferViews'].append(v)
        return len(gltf['bufferViews']) - 1

    def add_acc(arr, ctype, typ, target, minmax=False):
        vi = add_view(np.ascontiguousarray(arr).tobytes(), target)
        a = {'bufferView': vi, 'componentType': ctype, 'count': int(arr.shape[0]), 'type': typ}
        if minmax:
            a['min'] = arr.min(axis=0).tolist(); a['max'] = arr.max(axis=0).tolist()
        gltf['accessors'].append(a)
        return len(gltf['accessors']) - 1

    image_files = []
    for name, mesh, t, nx in nodes:
        tex_idx = []
        for k, img in enumerate(mesh.images):
            buf = io.BytesIO()
            img.save(buf, 'JPEG', quality=jpeg_quality, optimize=True)
            if external:
                fn = f'{name}-{["basecolor", "metalrough", "normal"][k]}.jpg'
                (external / fn).write_bytes(buf.getvalue())
                gltf['images'].append({'uri': fn})
                image_files.append(fn)
            else:
                gltf['images'].append({'bufferView': add_view(buf.getvalue()), 'mimeType': 'image/jpeg'})
            gltf['textures'].append({'source': len(gltf['images']) - 1, 'sampler': 0})
            tex_idx.append(len(gltf['textures']) - 1)
        mat = {'name': f'{name}-veren', 'pbrMetallicRoughness': {'baseColorFactor': [1, 1, 1, 1], 'metallicFactor': 1.0, 'roughnessFactor': 1.0,
               'baseColorTexture': {'index': tex_idx[0]}, 'metallicRoughnessTexture': {'index': tex_idx[1]}},
               'normalTexture': {'index': tex_idx[2]}, 'alphaMode': 'OPAQUE', 'doubleSided': True}
        gltf['materials'].append(mat)
        prim = {'attributes': {'POSITION': add_acc(mesh.P.astype(np.float32), 5126, 'VEC3', 34962, True),
                               'NORMAL': add_acc(mesh.N.astype(np.float32), 5126, 'VEC3', 34962),
                               'TEXCOORD_0': add_acc(mesh.UV.astype(np.float32), 5126, 'VEC2', 34962)},
                'indices': add_acc(mesh.I.astype(np.uint32), 5125, 'SCALAR', 34963), 'material': len(gltf['materials']) - 1}
        gltf['meshes'].append({'name': name, 'primitives': [prim]})
        node = {'name': name, 'mesh': len(gltf['meshes']) - 1}
        if t is not None and any(t):
            node['translation'] = [float(x) for x in t]
        if nx:
            node['extras'] = nx
        gltf['nodes'].append(node)
    while len(blob) % 4:
        blob.append(0)
    if external:
        binname = Path(path).with_suffix('.bin').name
        gltf['buffers'] = [{'byteLength': len(blob), 'uri': binname}]
        (external / binname).write_bytes(bytes(blob))
        Path(path).write_text(json.dumps(gltf, indent=1), encoding='utf-8')
        return None
    gltf['buffers'] = [{'byteLength': len(blob)}]
    js = json.dumps(gltf, separators=(',', ':')).encode()
    js += b' ' * ((4 - len(js) % 4) % 4)
    data = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + \
        struct.pack('<II', len(blob), 0x004E4942) + bytes(blob)
    Path(path).write_bytes(data)
    return data


# ── Handmatige bewerkingen ───────────────────────────────────────────────────────────────
def rot(axis, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    x, y, z = axis
    return np.array([[c + x * x * (1 - c), x * y * (1 - c) - z * s, x * z * (1 - c) + y * s],
                     [y * x * (1 - c) + z * s, c + y * y * (1 - c), y * z * (1 - c) - x * s],
                     [z * x * (1 - c) - y * s, z * y * (1 - c) + x * s, c + z * z * (1 - c)]])


def step_orient(m):
    """B1. Rodin-assen → app-assen. Rodin: spanwijdte langs x, kop omhoog (+y), buik naar +z.
    App: kop +x, rug +y, spanwijdte z. new = (old_y, -old_z, -old_x) (determinant +1, geen spiegeling)."""
    R = np.array([[0, 1, 0], [0, 0, -1], [-1, 0, 0]], float)
    m.P = m.P @ R.T; m.N = m.N @ R.T
    return {'B1_assen': 'x←y, y←−z, z←−x'}


def body_mask(m, frac=0.09):
    span = m.P[:, 2].max() - m.P[:, 2].min()
    return np.abs(m.P[:, 2] - np.median(m.P[:, 2])) < frac * span


def landmarks(m):
    """Staartpunt, snavelpunt en schouder (vleugelaanhechting) uit de geometrie."""
    span = m.P[:, 2].max() - m.P[:, 2].min()
    zc = np.median(m.P[:, 2])
    c = np.abs(m.P[:, 2] - zc) < 0.025 * span
    Q = m.P[c]
    tail, bill = Q[np.argmin(Q[:, 0])], Q[np.argmax(Q[:, 0])]
    root = (np.abs(m.P[:, 2] - zc) > 0.06 * span) & (np.abs(m.P[:, 2] - zc) < 0.09 * span)
    shoulder = m.P[root].mean(0); shoulder[2] = zc
    return tail, bill, shoulder, span


def step_level(m, target=6.0):
    """B2. Romp horizontaal: de lijn staartpunt → schouder (vleugelaanhechting) op de doelhoek. Kop en poten tellen
    niet mee. Kop wijst naar +x."""
    tail, bill, shoulder, _ = landmarks(m)
    cur = math.degrees(math.atan2(shoulder[1] - tail[1], shoulder[0] - tail[0]))
    R = rot((0, 0, 1), target - cur)
    m.P = (m.P - shoulder) @ R.T + shoulder; m.N = m.N @ R.T
    return {'B2_staart_schouder_voor_graden': round(cur, 1), 'B2_gedraaid_graden': round(target - cur, 1)}


def step_head(m, target=-20.0):
    """B2b. Kop optillen: Artlist leverde een sterk omlaag hangende kop. Kop draaien om de hals tot de lijn
    hals → snavelpunt de doelhoek heeft (licht naar beneden kijkend, zoals jagende buizerds in glijvlucht)."""
    tail, bill, shoulder, span = landmarks(m)
    L = bill[0] - shoulder[0]
    xn = shoulder[0] + 0.25 * L
    zc = shoulder[2]
    c = np.abs(m.P[:, 2] - zc) < 0.05 * span
    ring = c & (np.abs(m.P[:, 0] - xn) < 0.04 * L)
    pivot = np.array([xn, np.median(m.P[ring, 1]), zc])
    cur = math.degrees(math.atan2(bill[1] - pivot[1], bill[0] - pivot[0]))
    d = target - cur
    w = np.clip((m.P[:, 0] - xn) / (0.25 * L), 0, 1) * c
    w = w * w * (3 - 2 * w)
    for k in np.nonzero(w > 0)[0]:
        R = rot((0, 0, 1), d * w[k])
        m.P[k] = (m.P[k] - pivot) @ R.T + pivot
        m.N[k] = m.N[k] @ R.T
    return {'B2b_kop_voor_graden': round(cur, 1), 'B2b_kop_gedraaid_graden': round(d, 1)}


def wing_sweep(m, side):
    """Huidige pijlstand: hoek van de vleugelas in het x–z-vlak (positief = naar voren)."""
    z = m.P[:, 2] * side
    half = z.max()
    sel = (z > 0.2 * half) & (z < 0.8 * half)
    A = np.vstack([z[sel], np.ones(sel.sum())]).T
    slope = np.linalg.lstsq(A, m.P[sel, 0], rcond=None)[0][0]
    return math.degrees(math.atan(slope)), half


def step_sweep(m, target=-4.0):
    """B3b. Vleugels haaks op de romp (licht naar achteren, zoals in glijvlucht): draaien om een verticale as bij de
    schouder, geleidelijk oplopend tot 25% van de halve spanwijdte."""
    log = {}
    for side in (1, -1):
        cur, half = wing_sweep(m, side)
        d = cur - target
        zs = 0.08 * half
        z = m.P[:, 2] * side
        w = np.clip((z - zs) / (0.25 * half - zs), 0, 1)
        w = w * w * (3 - 2 * w)
        ring = (z > zs * 0.8) & (z < zs * 1.4)
        xs = np.median(m.P[ring, 0]) if ring.any() else 0.0
        pivot = np.array([xs, 0.0, side * zs])
        for k in np.nonzero(w > 0)[0]:
            R = rot((0, 1, 0), -side * d * w[k])
            m.P[k] = (m.P[k] - pivot) @ R.T + pivot
            m.N[k] = m.N[k] @ R.T
        after, _ = wing_sweep(m, side)
        log[f'B3b_pijlstand_{"rechts" if side > 0 else "links"}'] = {'voor_graden': round(cur, 1), 'na_graden': round(after, 1)}
    return log


def wing_dihedral(m, side):
    """Huidige V-stand van één vleugel: lijn door (|z|, y) van vertices tussen 20% en 75% van de halve spanwijdte."""
    z = m.P[:, 2] * side
    half = z.max()
    sel = (z > 0.2 * half) & (z < 0.75 * half)
    A = np.vstack([z[sel], np.ones(sel.sum())]).T
    slope, icpt = np.linalg.lstsq(A, m.P[sel, 1], rcond=None)[0]
    return math.degrees(math.atan(slope)), half


def step_flatten(m, target):
    """B3. Glijvlucht: elke vleugel om een as langs de romp (bij de schouder) draaien tot de doel-V-stand.
    Draaiing loopt geleidelijk op van 0 bij de schouder naar volledig op 25% van de halve spanwijdte (geen knik)."""
    log = {}
    for side in (1, -1):
        cur, half = wing_dihedral(m, side)
        d = cur - target
        zs = 0.08 * half
        z = m.P[:, 2] * side
        w = np.clip((z - zs) / (0.25 * half - zs), 0, 1)
        w = w * w * (3 - 2 * w)
        # schouderpunt: mediane y van vertices rond de schouder
        ring = (z > zs * 0.8) & (z < zs * 1.4)
        ys = np.median(m.P[ring, 1]) if ring.any() else 0.0
        pivot = np.array([0.0, ys, side * zs])
        for k in np.nonzero(w > 0)[0]:
            R = rot((1, 0, 0), side * d * w[k])
            m.P[k] = (m.P[k] - pivot) @ R.T + pivot
            m.N[k] = m.N[k] @ R.T
        after, _ = wing_dihedral(m, side)
        log[f'B3_vleugel_{"rechts" if side > 0 else "links"}'] = {'voor_graden': round(cur, 1), 'na_graden': round(after, 1)}
    return log


def step_legs(m):
    """B4. Poten intrekken. Artlist leverde hangende poten (landingshouding); in glijvlucht liggen ze ingetrokken onder
    de staartbasis. Onderlijn van de romp = lijn van de onderkant van de staartbasis naar de onderkant van de borst.
    Vertices in de rompstrook die daaronder hangen worden tot vlak onder die lijn samengedrukt en iets naar achteren
    gezet. Er worden geen vertices verwijderd; de textuur blijft van Artlist."""
    span = m.P[:, 2].max() - m.P[:, 2].min()
    zc = np.median(m.P[:, 2])
    strip = np.abs(m.P[:, 2] - zc) < 0.10 * span
    x = m.P[:, 0]
    bx = x[np.abs(m.P[:, 2] - zc) < 0.06 * span]
    edges = np.linspace(bx.min(), bx.max(), 17)
    p10, h = [], []
    for a0, a1 in zip(edges[:-1], edges[1:]):
        s = strip & (x >= a0) & (x < a1)
        if s.sum() > 10:
            q10, q85 = np.percentile(m.P[s, 1], [10, 85]); p10.append(q10); h.append(q85 - q10)
        else:
            p10.append(np.nan); h.append(np.nan)
    p10, h = np.array(p10), np.array(h)
    thin = np.nanmedian(h[:3])
    k_t = next(k for k in range(3, len(h)) if h[k] > 2.0 * thin)          # eerste dikke plak = staartbasis
    x_t = edges[k_t]
    x_c = x_t + 0.45 * (bx.max() - x_t)
    k_c = int(np.searchsorted(edges, x_c) - 1)
    y_t, y_c = p10[k_t - 1], np.nanmin(p10[k_c - 1:k_c + 2])
    line = y_t + (x - x_t) * (y_c - y_t) / (x_c - x_t)
    legs = strip & (x > x_t - 0.02 * span) & (x < x_c) & (m.P[:, 1] < line - 0.01 * span)
    depth = line[legs] - m.P[legs, 1]
    m.P[legs, 1] = line[legs] - depth * 0.12
    m.P[legs, 0] = m.P[legs, 0] - depth * 0.3
    return {'B4_poten_ingetrokken_vertices': int(legs.sum()), 'B4_max_diepte_relatief': round(float(depth.max() / span) if legs.any() else 0, 3)}


def step_scale(m, span, centre_on_body=True):
    """B5. Ware schaal: spanwijdte (z-bereik) naar de doelwaarde in meter; romp in de oorsprong."""
    cur = m.P[:, 2].max() - m.P[:, 2].min()
    f = span / cur
    m.P *= f
    if centre_on_body:
        b = body_mask(m)
        c = m.P[b].mean(0)
        c[2] = (m.P[:, 2].max() + m.P[:, 2].min()) / 2
        m.P -= c
    return {'B5_schaalfactor': round(f, 4), 'B5_spanwijdte_m': span}


def step_textures(m):
    """B6. Texturen verkleind voor mobiel laden: kleur 2048 → 1024 px, ruwheid/metaal en normaal 2048 → 512 px (Lanczos)."""
    sizes = [TEX_SIZE, TEX_SIZE // 2, TEX_SIZE // 2]   # kleur 1024; ruwheid en normaal 512
    m.images = [im.resize((n, n), Image.LANCZOS) for im, n in zip(m.images, sizes)]
    return {'B6_textuur_px': {'kleur': sizes[0], 'ruwheid_metaal': sizes[1], 'normaal': sizes[2]}}


def underside_texel_mask(m, size):
    """Welke texels horen bij een naar beneden gericht oppervlak? Rasteriseer uv-driehoeken met de y-component
    van de (eind)normaal. Geeft een float-masker 0..1 (1 = onderzijde)."""
    acc = np.zeros((size, size), np.float32); cnt = np.zeros((size, size), np.float32)
    uv = m.UV * (size - 1)
    tri = m.I.reshape(-1, 3)
    fn = np.cross(m.P[tri[:, 1]] - m.P[tri[:, 0]], m.P[tri[:, 2]] - m.P[tri[:, 0]])
    ln = np.linalg.norm(fn, axis=1); ln[ln == 0] = 1
    down = (-fn[:, 1] / ln)  # >0 = naar beneden
    for k, t in enumerate(tri):
        u, v = uv[t, 0], uv[t, 1]
        x0, x1 = int(max(0, np.floor(u.min()))), int(min(size - 1, np.ceil(u.max())))
        y0, y1 = int(max(0, np.floor(v.min()))), int(min(size - 1, np.ceil(v.max())))
        acc[y0:y1 + 1, x0:x1 + 1] += down[k]
        cnt[y0:y1 + 1, x0:x1 + 1] += 1
    with np.errstate(invalid='ignore', divide='ignore'):
        d = np.where(cnt > 0, acc / cnt, 0)
    return d


def step_light_variant(m):
    """B7. Lichte volwassen Buizerd (handmatige textuurvariant, 0 credits). Alleen texels van naar beneden gerichte
    oppervlakken: middentonen (bruine dekveren, borst, buik) naar crème; de donkerste tonen blijven (polsvlek,
    vingertoppen, achterrand, staarteindband), net als bij lichte volwassen Buizerds. Bovenzijde iets lichter bruin."""
    img = np.asarray(m.images[0]).astype(np.float32) / 255
    size = img.shape[0]
    d = underside_texel_mask(m, 256)
    d = np.asarray(Image.fromarray(((np.clip(d, -1, 1) + 1) * 127.5).astype(np.uint8)).resize((size, size), Image.BILINEAR).filter(ImageFilter.GaussianBlur(4)), np.float32) / 127.5 - 1
    under = np.clip((d - 0.05) / 0.35, 0, 1)[..., None]
    L = img.mean(axis=2, keepdims=True)
    cream = np.array([0.93, 0.89, 0.81], np.float32)
    keep_dark = np.clip((L - 0.17) / 0.12, 0, 1)            # < 0.17 blijft donker (polsvlek, toppen); > 0.29 volledig licht
    mid = keep_dark * np.clip((0.62 - L) / 0.25, 0, 1)       # lichte slagpennen blijven zoals ze zijn
    detail = (L / np.maximum(L.mean(), 1e-3)) ** 0.25        # behoud veerstructuur
    lightened = cream * np.clip(detail, 0.85, 1.1)
    out_under = img * (1 - mid) + lightened * mid
    out_top = np.clip(img * 1.18 + 0.03, 0, 1)
    out = out_under * under + out_top * (1 - under)
    m.images[0] = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))
    return {'B7_lichte_variant': 'middentonen onderzijde → crème; donkerste tonen behouden; bovenzijde +18%'}


# ── Ankers voor de kenmerkchips (alleen tonen als het kenmerk naar de camera wijst) ───────────
def anchors(m):
    P = m.P
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    span = z.max() - z.min()
    body = np.abs(z) < 0.06 * span
    tail_zone = body & (x < np.percentile(x[body], 12))
    tail = P[tail_zone].mean(0); tail[1] = y[tail_zone].min()
    belly_zone = body & (x > np.percentile(x[body], 35)) & (x < np.percentile(x[body], 60))
    belly = P[belly_zone].mean(0); belly[1] = y[belly_zone].min()
    # polsvlek: onderzijde, op ca. 47% van de halve spanwijdte, voorste derde van de vleugel
    res = {}
    for side, key in ((1, 'r'), (-1, 'l')):
        half = (z * side).max()
        ring = (z * side > 0.42 * half) & (z * side < 0.52 * half)
        xr = x[ring]
        front = ring & (x > np.percentile(xr, 66))
        res[key] = P[front].mean(0); res[key][1] = y[front].min()
    r5 = lambda v: [round(float(a), 5) for a in v]
    return {'staart': {'position': r5(tail), 'normal': [0, -1, 0]},
            'buik': {'position': r5(belly), 'normal': [0, -1, 0]},
            'polsvlek': {'position': r5(res['r']), 'normal': [0, -1, 0], 'mirror': True}}


def build(sp):
    cfg = SPECIES[sp]
    m = Mesh.from_glb(ORIG / cfg['src'])
    log = {'bron': cfg['src'], 'bron_sha256': hashlib.sha256((ORIG / cfg['src']).read_bytes()).hexdigest(),
           'bron_vertices': int(len(m.P)), 'bron_driehoeken': int(len(m.I) // 3)}
    log.update(step_orient(m))
    log.update(step_level(m))
    log.update(step_head(m))
    log.update(step_sweep(m))
    log.update(step_flatten(m, cfg['dihedral']))
    log.update(step_legs(m))
    log.update(step_scale(m, cfg['span']))
    log.update(step_textures(m))
    return m, log


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    (DOC / 'bewerkbaar').mkdir(parents=True, exist_ok=True)
    meshes, logs = {}, {}
    for sp in SPECIES:
        meshes[sp], logs[sp] = build(sp)
    light = meshes['sp005'].copy()
    logs['sp005-light'] = step_light_variant(light)
    files = {
        'sp005-artlist-adult': ('sp005-artlist-adult.glb', meshes['sp005']),
        'sp005-artlist-light-adult': ('sp005-artlist-light-adult.glb', light),
        'sp253-artlist-adult-f': ('sp253-artlist-adult-f.glb', meshes['sp253']),
    }
    out = {}
    for key, (fn, mesh) in files.items():
        data = write_glb(OUT / fn, [(key, mesh, None, {'status': 'TEST_ONLY', 'bron': 'Artlist Hyper3D Rodin v2.5 Fast + handmatig'})],
                         extras={'species': key[:5], 'status': 'TEST_ONLY'})
        out[key] = {'file': f'/assets/models3d/{fn}', 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
        print(key, fn, len(data))
    # Eén scène: Buizerd links, Ruigpoot rechts, naast elkaar langs de spanwijdte-as met 25 cm tussenruimte;
    # twee aparte, selecteerbare nodes.
    gap = 0.25
    zb = meshes['sp005'].P[:, 2]; zr = meshes['sp253'].P[:, 2]
    # Links/rechts gedefinieerd zoals een veldgidsplaat: van onderen gezien, kop naar boven. Dan is +z links.
    t_b = (0, 0, -zb.min() + gap / 2); t_r = (0, 0, -(zr.max() + gap / 2))
    scene = DOC / 'scene-buizerd-ruigpoot.glb'
    data = write_glb(scene, [('Buizerd_sp005_volwassen', meshes['sp005'], t_b, {'species': 'sp005', 'status': 'TEST_ONLY'}),
                             ('Ruigpootbuizerd_sp253_volwassen_vrouwtje', meshes['sp253'], t_r, {'species': 'sp253', 'status': 'TEST_ONLY'})],
                     extras={'status': 'TEST_ONLY', 'opmerking': 'twee aparte nodes; ware onderlinge schaal'})
    print('scene', len(data))
    write_glb(DOC / 'bewerkbaar' / 'scene-buizerd-ruigpoot.gltf',
              [('Buizerd_sp005_volwassen', meshes['sp005'], t_b, None),
               ('Buizerd_sp005_licht_volwassen', light, (0, 0.5, t_b[2]), None),
               ('Ruigpootbuizerd_sp253_volwassen_vrouwtje', meshes['sp253'], t_r, None)], external=DOC / 'bewerkbaar')
    variants = {
        'a': [{'key': 'artlist-adult', 'label': 'Buizerd · volwassen, middelkleed (Artlist)', 'age': 'volwassen', 'source': 'artlist', 'aiGenerated': True,
               'tailStates': False, **out['sp005-artlist-adult'], 'anchors': anchors(meshes['sp005'])},
              {'key': 'artlist-light-adult', 'label': 'Buizerd · licht kleed, volwassen (Artlist, textuurvariant)', 'age': 'volwassen', 'source': 'artlist', 'aiGenerated': True,
               'tailStates': False, **out['sp005-artlist-light-adult'], 'anchors': anchors(light)}],
        'b': [{'key': 'artlist-adult-f', 'label': 'Ruigpootbuizerd · volwassen vrouwtje (Artlist)', 'age': 'volwassen', 'source': 'artlist', 'aiGenerated': True,
               'tailStates': False, **out['sp253-artlist-adult-f'], 'anchors': anchors(meshes['sp253']),
               # Kenmerken die Artlist ondanks de prompt niet natuurgetrouw maakte: geen aanwijzer, wel een melding.
               'unreliable': {'polsvlek': 'Artlist maakte geen duidelijke zwarte polsvlek; dit model is hier niet betrouwbaar.',
                              'buik': 'Artlist maakte geen donker buikschild; dit model is hier niet betrouwbaar.'}}],
        'pairs': [{'key': 'artlist', 'label': 'Artlist · volwassen', 'a': 'artlist-adult', 'b': 'artlist-adult-f'},
                  {'key': 'artlist-light', 'label': 'Artlist · lichte Buizerd', 'a': 'artlist-light-adult', 'b': 'artlist-adult-f'}],
        'log': logs,
        'openPoints': ['Artlist-modellen: houding omgezet van landingshouding naar glijvlucht door vervorming (romp, kop, vleugels, poten); zie docs/3d/artlist/BEWERKINGEN.md.',
                       'Artlist-Ruigpoot: zwarte polsvlek, donker buikschild en witte slagpennen ontbreken of zijn zwak; staartbasis en eindband kloppen.',
                       'Artlist-modellen hebben één staartstand (gespreid).'],
    }
    (OUT / 'artlist-variants.json').write_text(json.dumps(variants, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(json.dumps(logs, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
