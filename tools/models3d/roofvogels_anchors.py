"""Kenmerkankers voor de roofvogelmodellen (Buizerd, Ruigpootbuizerd) in glijvlucht.

Leest een GLB (alle meshes met hun node-transformaties; staartstand 'tail_closed' telt niet mee) in het
Aviandra-assenstelsel: snavel +x, boven +y, vleugels langs ±z. Geeft per kenmerk een punt op de onderzijde,
met normaal omlaag. Vleugelkenmerken zijn gespiegeld (mirror) zodat de viewer de kant naar de camera kiest.

Gebruik: python3 tools/models3d/roofvogels_anchors.py model.glb [model2.glb ...]  → JSON op stdout.
"""
import json
import struct
import sys

import numpy as np

COMP = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}
NCOMP = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def read_glb(path):
    b = open(path, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    binary = b[28 + n:]
    return j, binary


def accessor(j, binary, i):
    a = j['accessors'][i]
    v = j['bufferViews'][a['bufferView']]
    off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    k = NCOMP[a['type']]
    dt = np.dtype(COMP[a['componentType']])
    stride = v.get('byteStride') or k * dt.itemsize
    raw = np.frombuffer(binary, dtype=np.uint8, count=stride * (a['count'] - 1) + k * dt.itemsize, offset=off)
    out = np.lib.stride_tricks.as_strided(raw, shape=(a['count'], k * dt.itemsize), strides=(stride, 1)).copy()
    return out.view(dt).reshape(a['count'], k).astype(np.float64)


def quat_matrix(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                     [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def node_matrix(n):
    if 'matrix' in n:
        return np.array(n['matrix'], float).reshape(4, 4).T
    m = np.eye(4)
    m[:3, :3] = quat_matrix(n.get('rotation', [0, 0, 0, 1])) * np.array(n.get('scale', [1, 1, 1]))
    m[:3, 3] = n.get('translation', [0, 0, 0])
    return m


def points(path):
    j, binary = read_glb(path)
    out = []

    def walk(i, parent):
        n = j['nodes'][i]
        if n.get('name') == 'tail_closed':
            return
        m = parent @ node_matrix(n)
        if 'mesh' in n:
            for prim in j['meshes'][n['mesh']]['primitives']:
                p = accessor(j, binary, prim['attributes']['POSITION'])
                out.append(p @ m[:3, :3].T + m[:3, 3])
        for c in n.get('children', []):
            walk(c, m)

    for root in j['scenes'][j.get('scene', 0)]['nodes']:
        walk(root, np.eye(4))
    return np.vstack(out)


def under(P, sel):
    """Laagste punt (onderzijde) binnen een selectie, als 5e percentiel om uitschieters te negeren."""
    q = P[sel]
    k = q[:, 1] <= np.percentile(q[:, 1], 5) + 1e-9
    return q[k].mean(axis=0)


def anchors(P):
    half = np.abs(P[:, 2]).max()
    mid = np.abs(P[:, 2]) < 0.04 * half
    L = P[mid, 0].max() - P[mid, 0].min()
    tip = P[mid, 0].min()
    out = {}

    def put(key, p, mirror=False):
        rec = {'position': [round(float(c), 5) for c in p], 'normal': [0, -1, 0]}
        if mirror:
            rec['mirror'] = True
            rec['position'][2] = abs(rec['position'][2])
        out[key] = rec

    def band(x0, x1, z=None):
        s = mid if z is None else (np.abs(np.abs(P[:, 2]) - z) < 0.03 * half)
        return s & (P[:, 0] >= x0) & (P[:, 0] <= x1)

    # Staart: eindband vlak bij de punt, staartbasis net achter de stuit (onderstaartdekveren → stuurpennen).
    put('eindband', under(P, band(tip + 0.02 * L, tip + 0.06 * L)))
    put('staartbasis', under(P, band(tip + 0.16 * L, tip + 0.21 * L)))
    # Buik: midden van de romp, onderzijde.
    x_mid = P[mid, 0].min() + 0.62 * L
    put('buik', under(P, band(x_mid - 0.04 * L, x_mid + 0.04 * L)))
    # Vleugels: dwarsdoorsneden op vaste fracties van de halve spanwijdte (rechtervleugel, +z).
    def slice_(f):
        s = (np.abs(P[:, 2] - f * half) < 0.03 * half)
        return s, P[s, 0].min(), P[s, 0].max()
    s, x_te, x_le = slice_(0.47)
    put('polsvlek', under(P, s & (P[:, 0] > x_le - 0.45 * (x_le - x_te)) & (P[:, 0] < x_le - 0.12 * (x_le - x_te))), True)
    s, x_te, x_le = slice_(0.55)
    put('achterrand', under(P, s & (P[:, 0] < x_te + 0.18 * (x_le - x_te))), True)
    s, x_te, x_le = slice_(0.88)
    put('handpennen', under(P, s), True)
    return out, {'halve_spanwijdte': round(float(half), 4), 'romplengte': round(float(L), 4)}


if __name__ == '__main__':
    result = {}
    for path in sys.argv[1:]:
        a, maat = anchors(points(path))
        result[path] = {'anchors': a, 'maat': maat}
    json.dump(result, sys.stdout, indent=1)
