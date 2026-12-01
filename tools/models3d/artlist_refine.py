#!/usr/bin/env python3
"""Aviandra 3D-bouwproef (TEST_ONLY), ronde 2 van het roofvogelpaar: afwerking op de IJsvogel-lat (1.27.92).

Vertrekpunt: dezelfde betaalde Artlist-generaties en dezelfde houding als ronde 1 (artlist_compose.build).
Extra in deze ronde (alles intern, geen nieuwe credits, geen fotopixels):
  R1  losse fragmenten verwijderd (stukjes die niet aan de vogel vastzitten);
  R2  staart vervangen door 12 overlappende stuurpennen (eigen geometrie), gespreid én gesloten,
      soortspecifieke lengte en tekening (Buizerd korter en fijn gebandeerd; Ruigpoot wit met brede eindband);
  R3  (geprobeerd en teruggedraaid) losse armpentoppen langs de achterrand: oogden blokkig in close-up;
      in plaats daarvan pennengrenzen en achterrand in de textuur (R4);
  R4  verenkleed gericht bijgewerkt in de Artlist-textuur via een 3D-gebakken textuurkaart
      (polsvlek, buik/borstband, ondervleugel en bandering, achterrand), met behoud van de veerstructuur;
  R5  lichte volwassen Buizerd opnieuw opgebouwd op dezelfde manier (bronnen in docs/3d/artlist/REFERENTIES_RONDE2.md).

Uitvoer: assets/models3d/{sp005-artlist2-adult,sp005-artlist2-light-adult,sp253-artlist2-adult-f}.glb
         assets/models3d/artlist2-variants.json  (build_models.py voegt dit toe aan het manifest)
         docs/3d/artlist/scene-buizerd-ruigpoot-ronde2.glb (één scène, twee aparte nodes)
"""
import hashlib
import io
import json
import math
import struct
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

sys.path.insert(0, str(Path(__file__).resolve().parent))
import artlist_compose as AC  # noqa: E402

ROOT = AC.ROOT
OUT = AC.OUT
DOC = AC.DOC
C = lambda h: np.array([int(h.lstrip('#')[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)
smooth = lambda e0, e1, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - e0) / (e1 - e0), 0, 1))


# ── Kleden (bron per regel: docs/3d/artlist/REFERENTIES_RONDE2.md) ───────────────────────────────
KLEED = {
    'sp005-adult': dict(
        label='Buizerd · volwassen, middelkleed', species='sp005', tail_len=0.19, tail_w=0.034, lift=0.0, front_scale=1.0,
        cov_under=C('#d6c8b3'), cov_top=C('#6b4f3b'),
        coverts=C('#6a4b36'), coverts_streak=None, carpal=C('#2c2119'), carpal_size=(0.085, 0.13), carpal_shape='komma',
        remiges=C('#d8d2c9'), bars=C('#958c82'), bar_n=9, bar_strength=0.55, trailing=C('#2f241d'), trailing_from=0.86, trailing_w=0.032,
        tips=C('#211a15'), head=C('#5e4331'), breast=C('#5b4130'), band=C('#e9ddc6'), belly=C('#674833'), belly_bars=C('#e2d3bc'),
        belly_patch=False, breast_band=True, flank_bars=False,
        tail_top=C('#7e6049'), tail_under=C('#cbc1b4'), tail_bar_top=C('#4f3c2f'), tail_bar_under=C('#8f8478'),
        tail_bars=10, tail_white=0.0, tail_band=(0.84, 0.92), rump_white=False),
    'sp005-light-adult': dict(
        label='Buizerd · licht kleed, volwassen', species='sp005', tail_len=0.19, tail_w=0.034, lift=0.0, front_scale=1.0,
        cov_under=C('#efe8dc'), cov_top=C('#8c725d'),
        coverts=C('#f0eadf'), coverts_streak=C('#9b7b62'), carpal=C('#33261c'), carpal_size=(0.07, 0.10), carpal_shape='komma',
        remiges=C('#ebe7e0'), bars=C('#a39b91'), bar_n=9, bar_strength=0.45, trailing=C('#3a2e26'), trailing_from=0.86, trailing_w=0.030,
        tips=C('#241c17'), head=C('#efe7d8'), breast=C('#f3ede2'), band=C('#f3ede2'), belly=C('#f1eadf'), belly_bars=C('#9c7d63'),
        belly_patch=False, breast_band=False, flank_bars=True,
        tail_top=C('#a58a72'), tail_under=C('#e2dcd2'), tail_bar_top=C('#7b6250'), tail_bar_under=C('#a99d90'),
        tail_bars=10, tail_white=0.0, tail_band=(0.84, 0.92), rump_white=False),
    'sp253-adult-f': dict(
        label='Ruigpootbuizerd · volwassen vrouwtje', species='sp253', tail_len=0.23, tail_w=0.036, lift=-2.0, front_scale=0.72,
        cov_under=C('#eee6d6'), cov_top=C('#efebe3'),
        coverts=C('#e9dfcc'), coverts_streak=C('#8d6f56'), carpal=C('#1f1712'), carpal_size=(0.075, 0.16), carpal_shape='vlek',
        remiges=C('#f4f1eb'), bars=C('#b9b2a9'), bar_n=4, bar_strength=0.30, trailing=C('#2a201a'), trailing_from=0.90, trailing_w=0.020,
        tips=C('#1c1511'), head=C('#efe6d4'), breast=C('#eadcc3'), band=C('#eadcc3'), belly=C('#3a2a1f'), belly_bars=None,
        belly_patch=True, breast_band=False, flank_bars=False,
        tail_top=C('#f1eee7'), tail_under=C('#f4f1eb'), tail_bar_top=C('#231b16'), tail_bar_under=C('#2a211b'),
        tail_bars=0, tail_white=0.62, tail_band=(0.70, 0.90), rump_white=True),
}


# ── Geometrie-hulpen ─────────────────────────────────────────────────────────────────────────
def components(m):
    """Verbonden delen (posities samengevoegd op 1e-5)."""
    _, inv = np.unique(np.round(m.P, 5), axis=0, return_inverse=True)
    inv = inv.ravel()
    tri = inv[m.I.reshape(-1, 3)]
    n = inv.max() + 1
    rows = np.concatenate([tri[:, 0], tri[:, 1]]); cols = np.concatenate([tri[:, 1], tri[:, 2]])
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    g = coo_matrix((np.ones(len(rows)), (rows, cols)), shape=(n, n))
    k, lab = connected_components(g, directed=False)
    return lab[inv], k


def r1_fragments(m):
    lab, k = components(m)
    counts = np.bincount(lab)
    main = np.argmax(counts)
    tri = m.I.reshape(-1, 3)
    keep = (lab[tri] == main).all(axis=1)
    removed = int((~keep).sum())
    m.I = tri[keep].reshape(-1).astype(np.uint32)
    return {'R1_fragmenten': int(k - 1), 'R1_driehoeken_verwijderd': removed}


def frame(m):
    """Kerngetallen van de gecomponeerde vogel (app-assen, meter)."""
    P = m.P
    x, y, z = P.T
    half = z.max()
    xs = np.linspace(x.min(), x.max(), 60)
    hw = []
    for a0, a1 in zip(xs[:-1], xs[1:]):
        s = (x >= a0) & (x < a1) & (np.abs(z) < 0.25)
        hw.append(np.abs(z[s]).max() if s.any() else 0)
    hw = np.array(hw)
    # staartbasis: eerste plak vanaf achteren waar de breedte duidelijk groter wordt (romp of vleugelaanzet)
    k = next(i for i in range(3, len(hw)) if hw[i] > 1.45 * np.median(hw[:3]))
    x_tb = xs[k]
    body = np.abs(z) < 0.05
    x_head = x[body].max()
    return dict(half=half, x_tb=x_tb, x_head=x_head, x_tail_tip=x.min())


# ── R2: staart van 12 overlappende stuurpennen ─────────────────────────────────────────────────
def feather_strip(base, direction, side, length, width, n_len=18, n_w=7, tip_round=0.35):
    """Eén pen als vlak raster in het x–z-vlak (y = laag). Rachis langs direction (eenheidsvector x–z).
    Afgeronde punt; retourneert (posities (n_len, n_w, 3), uv (r, a))."""
    r = np.linspace(0, 1, n_len)[:, None]
    a = np.linspace(-1, 1, n_w)[None, :]
    taper = 0.82 + 0.18 * np.sin(np.pi * np.clip(r, 0, 1) * 0.8)
    round_ = np.sqrt(np.clip(1 - (np.clip((r - (1 - tip_round)) / tip_round, 0, 1)) ** 2, 0, 1))
    half = 0.5 * width * taper * np.maximum(round_, 0.05)
    d = np.array([direction[0], 0, direction[1]]); n = np.array([-direction[1], 0, direction[0]])
    P = base[None, None, :] + d[None, None, :] * (r * length)[..., None] + n[None, None, :] * (a * half)[..., None]
    P = P + np.zeros((n_len, n_w, 3))
    return P, np.broadcast_arrays(r, a)


def grid_tris(n_len, n_w, offset, flip=False):
    out = []
    for i in range(n_len - 1):
        for j in range(n_w - 1):
            a, b, c, d = offset + i * n_w + j, offset + i * n_w + j + 1, offset + (i + 1) * n_w + j, offset + (i + 1) * n_w + j + 1
            out += ([a, c, b, b, c, d] if not flip else [a, b, c, b, d, c])
    return out


def tail_colors(k, r, a, under):
    base = k['tail_under'] if under else k['tail_top']
    bar = k['tail_bar_under'] if under else k['tail_bar_top']
    col = np.tile(base, r.shape + (1,)).astype(np.float32)
    lo, hi = k['tail_band']
    if k['tail_white'] > 0:  # Ruigpoot: witte basis, scherp begrensde brede eindband, lichte punt
        mott = (r > k['tail_white'] - 0.08) & (r < lo) & (np.sin(r * 90 + a * 2) > 0.9)
        col[mott] = col[mott] * 0.55 + bar * 0.45 * 0 + C('#cfc5b6') * 0.45
        band = (r >= lo) & (r <= hi)
        col[band] = bar
        col[r > hi + 0.03] = C('#e9e2d5')
    else:  # Buizerd: veel smalle, onopvallende bandjes en één iets bredere eindband
        ph = r * k['tail_bars'] * 2 * np.pi
        thin = (np.sin(ph) > 0.72) & (r > 0.06) & (r < lo)
        col[thin] = col[thin] * 0.2 + bar * 0.8
        band = (r >= lo) & (r <= hi)
        col[band] = col[band] * 0.25 + bar * 0.75
        col[r > hi + 0.03] = col[r > hi + 0.03] * 0.6 + C('#e6ddcf') * 0.4
    # schacht iets donkerder, rand iets lichter (veerstructuur)
    col = col * (1 - 0.10 * np.exp(-(a / 0.12) ** 2))[..., None]
    return np.clip(col, 0, 1)


def r2_tail(m, k, fr, fanned):
    """12 stuurpennen, centraal paar bovenop, buitenste onderop. Gespreid: 56°; gesloten: 12°."""
    L = k['tail_len']
    spread = math.radians(56 if fanned else 12)
    # staart begint ín de romp, op het verticale midden van de achterkant (ronde 2b: geen gat, geen te lage aanzet)
    x0 = fr['rump']['x_end'] + 0.05
    y0 = fr['rump']['y_mid']
    P_all, col_top, col_bot, I_top, I_bot, uv_all = [], [], [], [], [], []
    vcount = 0
    order = [5, 6, 4, 7, 3, 8, 2, 9, 1, 10, 0, 11]              # buitenste eerst (onderste laag)
    for layer, i in enumerate(order):
        t = (i - 5.5) / 5.5
        ang = math.pi + t * spread / 2                            # staart wijst naar −x
        d = np.array([math.cos(ang), math.sin(ang)])
        base = np.array([x0, y0 - 0.002 * (len(order) - layer), t * k['tail_w'] * 0.45])
        length = L * (1.0 - (0.05 if fanned else 0.02) * abs(t) ** 2)
        Pg, (r, a) = feather_strip(base, d, 1, length, k['tail_w'] * (1.0 if fanned else 0.85), n_len=40, n_w=5)
        nl, nw, _ = Pg.shape
        for under, store_P, store_I, store_c in ((False, P_all, I_top, col_top), (True, P_all, I_bot, col_bot)):
            off = sum(len(p) for p in P_all)
            Pp = Pg.reshape(-1, 3).copy()
            Pp[:, 1] += -0.0012 if under else 0.0012
            store_P.append(Pp)
            store_I += grid_tris(nl, nw, off, flip=under)
            c = tail_colors(k, r, a, under).reshape(-1, 3)
            (col_bot if under else col_top).append(c)
    P = np.concatenate(P_all)
    cols = []
    # kleuren in dezelfde volgorde als posities: top, bot, top, bot ...
    ti = bi = 0
    for idx in range(len(P_all)):
        if idx % 2 == 0:
            cols.append(col_top[ti]); ti += 1
        else:
            cols.append(col_bot[bi]); bi += 1
    return P, np.concatenate(cols), np.array(I_top + I_bot, np.uint32)


def r0_front(m, k):
    """R0. Kop en borst (ronde 2b). Artlist-Ruigpoot: kop en borst hingen te laag en de hals was te lang (snavel-staart
    0,65 m bij 55 cm lichaamslengte). Romp vóór de schouder draaien tot de lijn schouder → snavel op k['lift'] graden
    en in lengte schalen met k['front_scale']. Alleen de rompstrook (|z| < 9 cm), geleidelijk vanaf de schouder."""
    if not k['lift'] and k['front_scale'] == 1.0:
        return {'R0_kop_borst': 'ongewijzigd'}
    tail, bill, sh, span = AC.landmarks(m)
    cur = math.degrees(math.atan2(bill[1] - sh[1], bill[0] - sh[0]))
    d = k['lift'] - cur
    L = bill[0] - sh[0]
    P = m.P
    wx = smooth(sh[0], sh[0] + 0.25 * L, P[:, 0])
    wz = 1 - smooth(0.06, 0.09, np.abs(P[:, 2]))
    w = wx * wz
    for i in np.nonzero(w > 0)[0]:
        R = AC.rot((0, 0, 1), d * w[i])
        q = P[i] - np.array([sh[0], sh[1], 0])
        q[0] *= 1 - (1 - k['front_scale']) * w[i]
        P[i] = q @ R.T + np.array([sh[0], sh[1], 0])
        m.N[i] = m.N[i] @ R.T
    tail2, bill2, sh2, _ = AC.landmarks(m)
    after = math.degrees(math.atan2(bill2[1] - sh2[1], bill2[0] - sh2[0]))
    axis = math.degrees(math.atan2(bill2[1] - tail2[1], bill2[0] - tail2[0]))   # alleen gemeten; geen extra kanteling
    return {'R0_schouder_snavel_voor_graden': round(cur, 1), 'R0_na_graden': round(after, 1),
            'R0_staart_snavel_as_graden': round(axis, 1),
            'R0_snavel_staart_m': [round(float(bill[0] - tail[0]), 3), round(float(bill2[0] - tail2[0]), 3)]}


def rump(m):
    """Achterkant van de romp na het weghalen van de Artlist-staart: achterste plak (|z| < 3 cm) met minstens de helft
    van de maximale rompdikte; daar het verticale midden en de boven- en onderrand (zonder ingetrokken poten)."""
    used = np.zeros(len(m.P), bool); used[np.unique(m.I)] = True        # alleen vertices die nog in driehoeken zitten
    c = used & (np.abs(m.P[:, 2]) < 0.03)
    x = m.P[c, 0]; y = m.P[c, 1]
    edges = np.linspace(x.min(), x.max(), 60)
    thick = []
    for a0, a1 in zip(edges[:-1], edges[1:]):
        s = (x >= a0) & (x < a1)
        thick.append((np.percentile(y[s], 90) - np.percentile(y[s], 10)) if s.sum() > 15 else 0)
    thick = np.array(thick)
    k = int(np.argmax(thick > 0.35 * thick.max()))
    s = (x >= edges[k]) & (x < edges[k + 2])
    lo, hi = np.percentile(y[s], 10), np.percentile(y[s], 92)
    return dict(x_end=float(edges[k]), y_lo=float(lo), y_hi=float(hi), y_mid=float((lo + hi) / 2))


def r2b_coverts(m, k, fr):
    """R2b. Staartaanzet: boven- en onderstaartdekveren (9 + 9, overlappend) over de overgang romp → staart, zodat de
    staart aansluit en de ingetrokken poten van onderen grotendeels bedekt zijn."""
    P_all, C_all, I_all = [], [], []
    ru = fr['rump']
    x0 = ru['x_end'] + 0.07
    y_lo, y_hi, y_tail = ru['y_lo'], ru['y_hi'], ru['y_mid']
    for top in (False, True):
        y0 = y_hi - 0.004 if top else y_lo + 0.004
        for n, t in enumerate(np.linspace(-1, 1, 9)):
            ang = math.pi + t * math.radians(24)
            d = np.array([math.cos(ang), math.sin(ang)])
            base = np.array([x0, y0, t * 0.022])
            Pg, (r, a) = feather_strip(base, d, 1, 0.10, 0.05, n_len=10, n_w=5, tip_round=0.5)
            # naar het staartvlak toe buigen (boven omlaag, onder omhoog)
            Pg[..., 1] += (y_tail - y0) * (r ** 0.8) * 0.85
            Pg[..., 1] += (0.0006 * n) * (1 if top else -1)
            nl, nw, _ = Pg.shape
            off = sum(len(p) for p in P_all)
            P_all.append(Pg.reshape(-1, 3))
            col = np.tile(k['cov_top'] if top else k['cov_under'], (nl * nw, 1)).astype(np.float32)
            edge = (np.abs(a.reshape(-1)) > 0.7) | (r.reshape(-1) > 0.9)
            col[edge] = col[edge] * 0.88                       # veerranden iets donkerder (overlap zichtbaar)
            C_all.append(col)
            I_all += grid_tris(nl, nw, off, flip=not top)
    return np.concatenate(P_all), np.concatenate(C_all), np.array(I_all, np.uint32)


def remove_tail(m, fr):
    """Artlist-staartdriehoeken weghalen: alle drie de hoeken achter de staartbasis in de rompstrook."""
    tri = m.I.reshape(-1, 3)
    P = m.P
    behind = (P[:, 0] < fr['x_tb'] + 0.01) & (np.abs(P[:, 2]) < 0.12)
    drop = behind[tri].all(axis=1)
    m.I = tri[~drop].reshape(-1).astype(np.uint32)
    return int(drop.sum())


# ── R3: overlappende armpentoppen langs de achterrand ───────────────────────────────────────────
def trailing_edge(m, side, half):
    z = m.P[:, 2] * side
    edges = np.linspace(0.12 * half, 0.80 * half, 30)
    out = []
    for a0, a1 in zip(edges[:-1], edges[1:]):
        s = (z >= a0) & (z < a1)
        if s.sum() < 10:
            continue
        P = m.P[s]
        te = P[np.argsort(P[:, 0])[:max(3, len(P) // 25)]]      # achterste vertices
        out.append([te[:, 0].mean(), te[:, 1].mean(), side * (a0 + a1) / 2])
    return np.array(out)


def r3_secondaries(m, k, fr):
    """Per vleugel 15 overlappende pentoppen die 1,5–2 cm voorbij de achterrand steken (geschulpte rand)."""
    P_all, C_all, I_all = [], [], []
    for side in (1, -1):
        te = trailing_edge(m, side, fr['half'])
        zz = np.abs(te[:, 2])
        for n in range(15):
            zc = np.interp(n, [0, 14], [zz.min() + 0.01, zz.max() - 0.01])
            xc = np.interp(zc, zz, te[:, 0]); yc = np.interp(zc, zz, te[:, 1])
            base = np.array([xc + 0.028, yc, side * zc])
            Pg, (r, a) = feather_strip(base, np.array([-1.0, 0.0]), side, 0.04, 0.046, n_len=8, n_w=6, tip_round=0.5)
            nl, nw, _ = Pg.shape
            for under in (False, True):
                off = sum(len(p) for p in P_all)
                Pp = Pg.reshape(-1, 3).copy()
                Pp[:, 1] += (-0.001 if under else 0.001) - 0.0006 * n   # binnenste pen bovenop (overlap)
                P_all.append(Pp)
                rr = r.reshape(-1)
                if under:
                    col = np.where((rr > (k['trailing_from'] - 0.86) * 4 + 0.45)[:, None], k['trailing'], k['remiges'] * 0.9 + k['trailing'] * 0.1)
                else:
                    col = np.tile(C('#33261d') if k['species'] == 'sp005' else C('#2e231b'), (len(rr), 1))   # donkere armpentoppen van boven
                C_all.append(np.asarray(col, np.float32))
                I_all += grid_tris(nl, nw, off, flip=(under ^ (side < 0)))
    return np.concatenate(P_all), np.concatenate(C_all), np.array(I_all, np.uint32)


# ── R4: textuur bijwerken via 3D-bakken ────────────────────────────────────────────────────────
def bake(m, size):
    """Per texel: 3D-positie en normaal (barycentrisch geïnterpoleerd). Ongebruikte texels worden opgevuld met de
    dichtstbijzijnde waarde, zodat randen van uv-eilanden ook goed geverfd worden."""
    pos = np.full((size, size, 3), np.nan, np.float32)
    nrm = np.zeros((size, size, 3), np.float32)
    uv = m.UV * size
    tri = m.I.reshape(-1, 3)
    for t in tri:
        u, v = uv[t, 0], uv[t, 1]
        x0, x1 = max(0, int(np.floor(u.min()))), min(size - 1, int(np.ceil(u.max())))
        y0, y1 = max(0, int(np.floor(v.min()))), min(size - 1, int(np.ceil(v.max())))
        if x1 < x0 or y1 < y0:
            continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        d = (v[1] - v[2]) * (u[0] - u[2]) + (u[2] - u[1]) * (v[0] - v[2])
        if abs(d) < 1e-12:
            continue
        w0 = ((v[1] - v[2]) * (gx - u[2]) + (u[2] - u[1]) * (gy - v[2])) / d
        w1 = ((v[2] - v[0]) * (gx - u[2]) + (u[0] - u[2]) * (gy - v[2])) / d
        w2 = 1 - w0 - w1
        inside = (w0 >= -0.02) & (w1 >= -0.02) & (w2 >= -0.02)
        if not inside.any():
            continue
        W = np.stack([w0, w1, w2], -1)[inside]
        pos[gy[inside].astype(int), gx[inside].astype(int)] = W @ m.P[t]
        nrm[gy[inside].astype(int), gx[inside].astype(int)] = W @ m.N[t]
    filled = ~np.isnan(pos[..., 0])
    idx = ndimage.distance_transform_edt(~filled, return_distances=False, return_indices=True)
    pos = pos[idx[0], idx[1]]; nrm = nrm[idx[0], idx[1]]
    nrm /= np.maximum(np.linalg.norm(nrm, axis=-1, keepdims=True), 1e-6)
    return pos, nrm, filled


def wing_coords(pos, filled, half):
    """s (0 romp … 1 punt) en v (0 voorrand … 1 achterrand) voor vleugeltexels. Voor- en achterrand per strook van
    1 cm spanwijdte uit de gebakken oppervlaktepunten zelf, zodat de achterrand precies de echte rand volgt."""
    z = np.abs(pos[..., 2])
    s = np.clip((z - 0.07) / (half - 0.07), 0, 1)
    strip = np.clip((z / 0.01).astype(int), 0, int(half / 0.01) + 1)
    n = strip.max() + 1
    xs = pos[..., 0]
    mx = np.full(n, -np.inf); mn = np.full(n, np.inf)
    sel = filled & (z > 0.06)
    np.maximum.at(mx, strip[sel], xs[sel]); np.minimum.at(mn, strip[sel], xs[sel])
    mx = ndimage.maximum_filter1d(np.where(np.isfinite(mx), mx, -1), 3)
    mn = ndimage.minimum_filter1d(np.where(np.isfinite(mn), mn, 1), 3)
    le, te = mx[strip], mn[strip]
    v = np.clip((le - xs) / np.maximum(le - te, 1e-3), 0, 1)
    dist_te = xs - te                      # afstand (m) tot de achterrand in dezelfde strook
    return s, v, dist_te


def paint(img, mask, color, detail, strength=1.0):
    """Doelkleur met behoud van de Artlist-veerstructuur (detail = lokale helderheid / gemiddelde)."""
    target = np.clip(color[None, None, :] * detail[..., None], 0, 1)
    a = (mask * strength)[..., None]
    return img * (1 - a) + target * a


def r4_texture(m, k, fr):
    img = np.asarray(m.images[0], np.float32) / 255
    size = img.shape[0]
    pos, nrm, filled = bake(m, size)
    x, y, z = pos[..., 0], pos[..., 1], pos[..., 2]
    under = smooth(0.05, 0.35, -nrm[..., 1])
    L = img.mean(-1)
    detail = np.clip((ndimage.gaussian_filter(L, 1.0) / np.maximum(ndimage.gaussian_filter(L, 12), 1e-3)) ** 0.6, 0.75, 1.25)
    half = fr['half']
    wing = smooth(0.08, 0.11, np.abs(z))
    body = 1 - wing
    s, v, dist_te = wing_coords(pos, filled, half)
    tips = smooth(0.84, 0.88, s)
    # ── ondervleugel ──
    cov = wing * under * (1 - smooth(0.36, 0.44, v)) * (1 - tips)
    rem = wing * under * smooth(0.36, 0.44, v) * (1 - tips)
    img = paint(img, cov, k['coverts'], detail)
    if k['coverts_streak'] is not None:
        streak = cov * (np.sin(s * 160 + np.sin(v * 40) * 2) > 0.82) * (np.sin(v * 70) > -0.2)
        img = paint(img, streak, k['coverts_streak'], detail, 0.8)
    img = paint(img, rem, k['remiges'], detail)
    bars = rem * (np.abs(np.sin(v * k['bar_n'] * math.pi * 1.6)) > 0.93) * (v < k['trailing_from'])
    img = paint(img, bars, k['bars'], detail, k['bar_strength'])
    # pennengrenzen (overlap): dunne donkere lijnen tussen de armpennen
    shafts = rem * (np.abs(np.sin(s * 15 * math.pi)) < 0.06) * (v > 0.5)
    img = paint(img, shafts, k['bars'] * 0.8, detail, 0.35)
    # donkere achterrand als band met vaste breedte vanaf de echte rand (Buizerd volwassen breed, Ruigpoot-vrouw smaller)
    trail = wing * under * (1 - smooth(k['trailing_w'] * 0.8, k['trailing_w'] * 1.2, dist_te)) * (1 - tips)
    img = paint(img, trail, k['trailing'], detail)
    img = paint(img, wing * under * tips * smooth(0.25, 0.35, v), k['tips'], detail)
    img = paint(img, wing * under * tips * (1 - smooth(0.25, 0.35, v)) * (1 - smooth(0.88, 0.93, s)), k['remiges'] * 0.92, detail, 0.7)
    # polsvlek: op de handdekveren net voorbij de pols
    ds, dv = k['carpal_size']
    du = (s - 0.50) / ds; dvv = (v - 0.20) / dv
    # Rand van de polsvlek volgt de toppen van de handdekveren (geschulpt, rijen langs de spanwijdte) plus fijne
    # veerstructuur, i.p.v. een gladde geometrische vorm (ronde 2b).
    scallop = 0.18 * np.abs(np.sin(s * 70)) + 0.10 * np.sin(v * 55 + s * 20)
    fine = 0.06 * (ndimage.gaussian_filter(L, 0.8) / np.maximum(ndimage.gaussian_filter(L, 6), 1e-3) - 1)
    if k['carpal_shape'] == 'vlek':        # Ruigpoot: grote, blokvormige vlek (superellips)
        f = np.abs(du) ** 4 + np.abs(dvv) ** 4 + scallop + fine
        carpal = wing * under * smooth(1.05, 0.75, f)
    else:                                   # Buizerd: komma/sikkel
        f = du ** 2 + (dvv - 0.4 * du ** 2) ** 2 + scallop * 0.8 + fine
        carpal = wing * under * smooth(1.0, 0.6, f)
    img = paint(img, carpal, k['carpal'], detail)
    # ── romp onderzijde ──
    bx = (x - fr['x_tb']) / (fr['x_head'] - fr['x_tb'])     # 0 staartbasis … 1 kop
    bu = body * under
    img = paint(img, bu * smooth(0.80, 0.85, bx), k['head'], detail)
    img = paint(img, bu * smooth(0.56, 0.62, bx) * (1 - smooth(0.80, 0.85, bx)), k['breast'], detail)
    img = paint(img, bu * (1 - smooth(0.56, 0.62, bx)), k['belly'], detail)
    if k['breast_band']:                    # Buizerd middelkleed: lichte U-vormige borstband
        img = paint(img, bu * smooth(0.45, 0.48, bx) * (1 - smooth(0.55, 0.58, bx)), k['band'], detail)
    if k['belly_patch']:                    # Ruigpoot vrouw: effen donker buikschild, lichte onderbuik/broek
        img = paint(img, bu * (1 - smooth(0.30, 0.36, bx)), k['breast'] * 0.95, detail)   # lichte onderbuik en broek
        img = paint(img, bu * smooth(0.30, 0.36, bx) * (1 - smooth(0.58, 0.63, bx)), k['belly'], detail)
        streaks = bu * smooth(0.62, 0.66, bx) * (1 - smooth(0.80, 0.84, bx)) * (np.sin(z * 260) > 0.75)
        img = paint(img, streaks, C('#7b5a42'), detail, 0.7)
    if k['flank_bars']:                     # lichte Buizerd: wit met gebandeerde flanken
        bars_b = bu * (np.abs(z) > 0.025) * (1 - smooth(0.66, 0.72, bx)) * (np.sin(x * 420) > 0.6)
        img = paint(img, bars_b, k['belly_bars'], detail, 0.75)
        img = paint(img, bu * smooth(0.62, 0.66, bx) * (1 - smooth(0.80, 0.84, bx)) * (np.sin(z * 300) > 0.82), C('#8c6c54'), detail, 0.5)
    elif k['belly_bars'] is not None and not k['belly_patch']:
        bars_b = bu * (1 - smooth(0.44, 0.47, bx)) * (np.sin(x * 420) > 0.75)
        img = paint(img, bars_b, k['belly_bars'], detail, 0.45)
    # ── bovenzijde ──
    top = 1 - under
    if k['rump_white']:                     # witte stuit/bovenstaartdekveren (Ruigpoot)
        img = paint(img, body * top * (1 - smooth(0.08, 0.16, bx)), C('#eeeae2'), detail)
    if k['species'] == 'sp253':             # lichte basis van de handpennen van boven
        img = paint(img, wing * top * smooth(0.55, 0.6, s) * (1 - smooth(0.80, 0.84, s)) * smooth(0.35, 0.45, v), C('#a2907e'), detail, 0.55)
    if k is KLEED['sp005-light-adult']:
        img = paint(img, wing * top * (1 - smooth(0.35, 0.45, v)) * (1 - tips), C('#8a6f59'), detail, 0.5)
        img = paint(img, body * top * smooth(0.82, 0.86, bx), C('#d8c9b4'), detail, 0.6)
    m.images[0] = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
    # ankers: midden van de geverfde kenmerken, op het oppervlak, alleen onderzijde
    def anchor(mask):
        # zwaartepunt van het kenmerk, daarna naar het dichtstbijzijnde texel óp het oppervlak (voor de afschermingstest)
        w = mask * (under > 0.5) * filled
        if w.sum() == 0:
            return None
        c = (pos * w[..., None]).sum((0, 1)) / w.sum()
        cand = w > 0.5 * w.max()
        pts = pos[cand]
        p = pts[np.argmin(np.linalg.norm(pts - c, axis=1))]
        return [round(float(a), 5) for a in p]
    carpal_r = carpal * (z > 0)
    belly_mask = bu * ((smooth(0.30, 0.36, bx) * (1 - smooth(0.58, 0.63, bx))) if k['belly_patch'] else
                       (smooth(0.45, 0.48, bx) * (1 - smooth(0.55, 0.58, bx))) if k['breast_band'] else
                       (smooth(0.30, 0.36, bx) * (1 - smooth(0.58, 0.63, bx))))
    return {'polsvlek': anchor(carpal_r), 'buik': anchor(belly_mask)}


# ── Schrijven: getextureerde Artlist-mesh + eigen veren (vertexkleur) in één node ──────────────────
def write_bird(path, nodes, extras):
    gltf = {'asset': {'version': '2.0', 'generator': 'Aviandra artlist_refine.py (TEST_ONLY)'}, 'scene': 0,
            'scenes': [{'nodes': list(range(len(nodes))), 'extras': extras}], 'nodes': [], 'meshes': [], 'materials': [],
            'textures': [], 'images': [], 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}],
            'accessors': [], 'bufferViews': [], 'buffers': []}
    blob = bytearray()

    def view(data, target=None):
        while len(blob) % 4:
            blob.append(0)
        off = len(blob); blob.extend(data)
        v = {'buffer': 0, 'byteOffset': off, 'byteLength': len(data)}
        if target:
            v['target'] = target
        gltf['bufferViews'].append(v); return len(gltf['bufferViews']) - 1

    def acc(arr, ctype, typ, target, minmax=False, normalized=False):
        a = {'bufferView': view(np.ascontiguousarray(arr).tobytes(), target), 'componentType': ctype, 'count': int(arr.shape[0]), 'type': typ}
        if minmax:
            a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
        if normalized:
            a['normalized'] = True
        gltf['accessors'].append(a); return len(gltf['accessors']) - 1

    for name, mesh, extra_parts, t, nx in nodes:
        tex = []
        for kk, img in enumerate(mesh.images):
            b = io.BytesIO(); img.save(b, 'JPEG', quality=80 if kk == 0 else 75, optimize=True)
            gltf['images'].append({'bufferView': view(b.getvalue()), 'mimeType': 'image/jpeg'})
            gltf['textures'].append({'source': len(gltf['images']) - 1, 'sampler': 0}); tex.append(len(gltf['textures']) - 1)
        gltf['materials'].append({'name': f'{name}-veren', 'doubleSided': True, 'normalTexture': {'index': tex[2]},
                                  'pbrMetallicRoughness': {'baseColorFactor': [1, 1, 1, 1], 'metallicFactor': 1.0, 'roughnessFactor': 1.0,
                                                           'baseColorTexture': {'index': tex[0]}, 'metallicRoughnessTexture': {'index': tex[1]}}})
        prims = [{'attributes': {'POSITION': acc(mesh.P.astype(np.float32), 5126, 'VEC3', 34962, True),
                                 'NORMAL': acc(mesh.N.astype(np.float32), 5126, 'VEC3', 34962),
                                 'TEXCOORD_0': acc(mesh.UV.astype(np.float32), 5126, 'VEC2', 34962)},
                  'indices': acc(mesh.I.astype(np.uint32), 5125, 'SCALAR', 34963), 'material': len(gltf['materials']) - 1}]
        gltf['materials'].append({'name': f'{name}-pennen', 'doubleSided': True,
                                  'pbrMetallicRoughness': {'baseColorFactor': [1, 1, 1, 1], 'metallicFactor': 0.0, 'roughnessFactor': 0.8}})
        pen_mat = len(gltf['materials']) - 1
        for pname, (P, Ccol, I) in extra_parts.items():
            Nn = np.zeros_like(P); tri = I.reshape(-1, 3)
            fn = np.cross(P[tri[:, 1]] - P[tri[:, 0]], P[tri[:, 2]] - P[tri[:, 0]])
            for j in range(3):
                np.add.at(Nn, tri[:, j], fn)
            Nn /= np.maximum(np.linalg.norm(Nn, axis=1, keepdims=True), 1e-9)
            col = np.concatenate([np.round(np.clip(Ccol, 0, 1) ** 2.2 * 255), np.full((len(Ccol), 1), 255)], 1).astype(np.uint8)
            prims.append({'attributes': {'POSITION': acc(P.astype(np.float32), 5126, 'VEC3', 34962, True),
                                         'NORMAL': acc(Nn.astype(np.float32), 5126, 'VEC3', 34962),
                                         'COLOR_0': acc(col, 5121, 'VEC4', 34962, normalized=True)},
                          'indices': acc(I.astype(np.uint32), 5125, 'SCALAR', 34963), 'material': pen_mat,
                          'extras': {'deel': pname}})
        gltf['meshes'].append({'name': name, 'primitives': prims})
        node = {'name': name, 'mesh': len(gltf['meshes']) - 1}
        if t is not None and any(t):
            node['translation'] = [float(a) for a in t]
        if nx:
            node['extras'] = nx
        gltf['nodes'].append(node)
    while len(blob) % 4:
        blob.append(0)
    gltf['buffers'] = [{'byteLength': len(blob)}]
    js = json.dumps(gltf, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
    data = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + \
        struct.pack('<II', len(blob), 0x004E4942) + bytes(blob)
    Path(path).write_bytes(data)
    return data


def build(key):
    k = KLEED[key]
    m, log = AC.build(k['species'])
    log = {'ronde1': log}
    log.update(r1_fragments(m))
    log.update(r0_front(m, k))
    fr = frame(m)
    log['R2_artlist_staart_driehoeken_verwijderd'] = remove_tail(m, fr)
    fr['rump'] = rump(m)
    log['R2b_romp_achterkant'] = {a: round(b, 3) for a, b in fr['rump'].items()}
    anchors = r4_texture(m, k, fr)
    parts_f = {'staart_gespreid': r2_tail(m, k, fr, True)}
    parts_f['staartdekveren'] = r2b_coverts(m, k, fr)
    log['R2b_staartdekveren'] = '9 boven + 9 onder'
    parts_c = {'staart_gesloten': r2_tail(m, k, fr, False)}
    tail_mid = parts_f['staart_gespreid'][0]
    tail_anchor = tail_mid[np.argsort(tail_mid[:, 0])[len(tail_mid) // 3]]
    anchors['staart'] = [round(float(a), 5) for a in [tail_anchor[0], tail_anchor[1] - 0.003, 0.0]]
    log['R2_staartlengte_m'] = k['tail_len']
    log['R4_kenmerken_geverfd'] = ['ondervleugel', 'bandering', 'pennengrenzen', 'achterrand', 'vingertoppen', 'polsvlek', 'romp onderzijde'] + \
        (['buikschild', 'witte stuit'] if k['belly_patch'] else []) + (['borstband'] if k['breast_band'] else []) + (['gebandeerde flanken'] if k['flank_bars'] else [])
    return m, fr, parts_f, parts_c, anchors, log


def main():
    variants, logs, meshes = {'a': [], 'b': []}, {}, {}
    files = {'sp005-adult': 'sp005-artlist2-adult.glb', 'sp005-light-adult': 'sp005-artlist2-light-adult.glb', 'sp253-adult-f': 'sp253-artlist2-adult-f.glb'}
    for key, fn in files.items():
        m, fr, pf, pc, anchors, log = build(key)
        meshes[key] = (m, pf, pc)
        # staartstanden als aparte nodes tail_fanned / tail_closed (viewer wisselt zichtbaarheid)
        data = write_tail_bird(OUT / fn, key, m, pf, pc)
        meta = {'file': f'/assets/models3d/{fn}', 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
        an = {'staart': {'position': anchors['staart'], 'normal': [0, -1, 0], 'verified': True},
              'polsvlek': {'position': anchors['polsvlek'], 'normal': [0, -1, 0], 'mirror': True, 'verified': True},
              'buik': {'position': anchors['buik'], 'normal': [0, -1, 0], 'verified': True}}
        entry = {'key': f'artlist2-{key[6:]}', 'label': KLEED[key]['label'] + ' (Artlist, ronde 2)', 'age': 'volwassen', 'source': 'artlist',
                 'aiGenerated': True, 'round': 2, 'tailStates': True, **meta, 'anchors': an}
        variants['a' if key.startswith('sp005') else 'b'].append(entry)
        logs[key] = log
        print(key, fn, len(data))
    variants['pairs'] = [{'key': 'artlist2', 'label': 'Artlist ronde 2 · volwassen', 'a': 'artlist2-adult', 'b': 'artlist2-adult-f'},
                         {'key': 'artlist2-light', 'label': 'Artlist ronde 2 · lichte Buizerd', 'a': 'artlist2-light-adult', 'b': 'artlist2-adult-f'}]
    variants['log'] = logs
    variants['openPoints'] = ['Ronde 2: kenmerken geverfd naar bronbeschrijvingen (Vogelbescherming, Naturalis, Birds in Flight); referentiebeelden van Birds in Flight niet zelf bekeken (geen beeldtoegang); eigenaar toetst visueel.',
                              'Ronde 2: stuurpennen zijn eigen geometrie; armpennen en dekveren niet afzonderlijk gemodelleerd (overlap alleen in de textuur).']
    (OUT / 'artlist2-variants.json').write_text(json.dumps(variants, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    # één scène: Buizerd links, Ruigpoot rechts (van onderen, kop naar boven), twee aparte nodes
    mb, pfb, _ = meshes['sp005-adult']; mr, pfr, _ = meshes['sp253-adult-f']
    zb, zr = mb.P[:, 2], mr.P[:, 2]
    tb = (0, 0, -zb.min() + 0.125); tr = (0, 0, -(zr.max() + 0.125))
    write_bird(DOC / 'scene-buizerd-ruigpoot-ronde2.glb',
               [('Buizerd_sp005_volwassen_ronde2', mb, pfb, tb, {'species': 'sp005', 'status': 'TEST_ONLY'}),
                ('Ruigpootbuizerd_sp253_volwassen_vrouwtje_ronde2', mr, pfr, tr, {'species': 'sp253', 'status': 'TEST_ONLY'})],
               {'status': 'TEST_ONLY', 'ai': 'Artlist (AI-gegenereerd) + handmatige afwerking'})


def write_tail_bird(path, key, m, pf, pc):
    """Eén bestand: node met Artlist-mesh + armpentoppen, plus nodes tail_fanned / tail_closed (viewer wisselt)."""
    nodes = [(key, m, {'staartdekveren': pf['staartdekveren']}, None, {'status': 'TEST_ONLY', 'ai': 'Artlist (AI-gegenereerd) + handmatige afwerking'})]
    write_bird(path, nodes, {'species': key[:5], 'status': 'TEST_ONLY'})
    # staartnodes toevoegen door het bestand opnieuw op te bouwen met extra nodes zonder textuur
    return add_tail_nodes(path, pf['staart_gespreid'], pc['staart_gesloten'])


def add_tail_nodes(path, fanned, closed):
    b = Path(path).read_bytes()
    jl = struct.unpack('<I', b[12:16])[0]
    g = json.loads(b[20:20 + jl]); blob = bytearray(b[20 + jl + 8:])
    pen_mat = next(i for i, mt in enumerate(g['materials']) if mt['name'].endswith('-pennen'))

    def view(data, target):
        while len(blob) % 4:
            blob.append(0)
        off = len(blob); blob.extend(data)
        g['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': len(data), 'target': target}); return len(g['bufferViews']) - 1

    def acc(arr, ctype, typ, target, minmax=False, normalized=False):
        a = {'bufferView': view(np.ascontiguousarray(arr).tobytes(), target), 'componentType': ctype, 'count': int(arr.shape[0]), 'type': typ}
        if minmax:
            a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
        if normalized:
            a['normalized'] = True
        g['accessors'].append(a); return len(g['accessors']) - 1

    for name, (P, Ccol, I) in (('tail_fanned', fanned), ('tail_closed', closed)):
        Nn = np.zeros_like(P); tri = I.reshape(-1, 3)
        fn = np.cross(P[tri[:, 1]] - P[tri[:, 0]], P[tri[:, 2]] - P[tri[:, 0]])
        for j in range(3):
            np.add.at(Nn, tri[:, j], fn)
        Nn /= np.maximum(np.linalg.norm(Nn, axis=1, keepdims=True), 1e-9)
        col = np.concatenate([np.round(np.clip(Ccol, 0, 1) ** 2.2 * 255), np.full((len(Ccol), 1), 255)], 1).astype(np.uint8)
        g['meshes'].append({'name': name, 'primitives': [{'attributes': {
            'POSITION': acc(P.astype(np.float32), 5126, 'VEC3', 34962, True), 'NORMAL': acc(Nn.astype(np.float32), 5126, 'VEC3', 34962),
            'COLOR_0': acc(col, 5121, 'VEC4', 34962, normalized=True)}, 'indices': acc(I.astype(np.uint32), 5125, 'SCALAR', 34963), 'material': pen_mat}]})
        g['nodes'].append({'name': name, 'mesh': len(g['meshes']) - 1, 'extras': {'tail': 'fanned' if name == 'tail_fanned' else 'closed'}})
        g['scenes'][0]['nodes'].append(len(g['nodes']) - 1)
    while len(blob) % 4:
        blob.append(0)
    g['buffers'] = [{'byteLength': len(blob)}]
    js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
    data = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + \
        struct.pack('<II', len(blob), 0x004E4942) + bytes(blob)
    Path(path).write_bytes(data)
    return data


if __name__ == '__main__':
    main()
