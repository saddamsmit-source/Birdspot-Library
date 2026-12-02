#!/usr/bin/env python3
"""Prepare Artlist Tripo exports for the Aviandra adult tit field trial.

Run with the original Koolmees and Pimpelmees GLBs in that order. Requires
NumPy, Pillow and SciPy. The retouch uses the generated texture and mesh UVs.
"""

import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy.spatial import cKDTree

from egret_winter_albedo import accessor, contents
import raptor_tripo
from raptor_tripo import atlas_coordinates, ease, jpeg, pack, source_image


ALBEDO_SIZE = 3200
NORMAL_SIZE = 3072
POSES = {'sp029': (0, .137), 'sp030': (-50, .119)}
FEATURES = {
    'sp029': {
        'borststreep': (0, .039, -.005),
        'wangen': (2, .230, .350),
        'vleugelstreep': (2, .048, .127),
        'staartpennen': (1, -.396, .101),
    },
    'sp030': {
        'kruin': (1, .162, -.016),
        'oogstreep': (2, .233, .355),
        'vleugelstreep': (2, -.085, .144),
    },
}


def aligned(points, normals, yaw):
    a = np.deg2rad(yaw)
    front = np.array([np.cos(a), 0, np.sin(a)])
    up = np.array([0, 1, 0])
    basis = np.array([front, up, np.cross(front, up)])
    return points @ basis.T, normals @ basis.T


def settle_nape(points):
    x, y, z = points.T
    boundary = .032
    feather = ease(.382, .406, y) * (1 - ease(.418, .437, y))
    feather *= ease(.005, .023, z) * (1 - ease(.048, .068, z))
    # Fold the protruding strand into the nape while keeping the feather surface continuous.
    x = x + .90 * feather * np.maximum(boundary - x, 0)
    # Follow the surrounding nape surface under the remaining protruding strand.
    nape_y = .3786 + .88 * x - 3.2 * (z - .033) ** 2
    nape = ease(-.025, .003, x) * (1 - ease(.038, .054, x))
    nape *= ease(.010, .025, z) * (1 - ease(.054, .069, z))
    return np.column_stack((x, y - .86 * nape * np.maximum(y - nape_y, 0), z))


def tuck_blue_tit_wings(points):
    """Bring the distal folded feathers against the body in the resting pose."""
    x, y, z = points.T
    outer = z - .047
    distal = ease(-.405, -.327, x) * (1 - ease(-.169, -.101, x))
    # Follow the upper seam of the folded wing. The lower flank stays in place.
    wing_height = .173 + .76 * (x + .164)
    seam = ease(wing_height - .037, wing_height - .009, y)
    sides = ease(.038, .132, np.abs(outer))
    return np.column_stack((x, y, z - .039 * np.sign(outer) * distal * seam * sides))


def shape_bird(species, points):
    # Match the shallow notch in the closed adult tail, preserving its outer tips.
    if species == 'sp029':
        centre, width, tip, reach, slope = .026, .035, -.446, .018, 1.24
    else:
        points = tuck_blue_tit_wings(settle_nape(points))
        centre, width, tip, reach, slope = .082, .030, -.542, .036, .41
    x, y, z = points.T
    middle = 1 - ease(.005, width, np.abs(z - centre))
    length = ease(tip, tip + 1.65 * reach, x) * (1 - ease(tip + .067, tip + .147, x))
    extension = reach * middle * length
    return np.column_stack((x - extension, y - slope * extension, z))


def shaped_normals(species, points, normals):
    offsets = np.eye(3) * .0001
    basis = [shape_bird(species, points + v) - shape_bird(species, points - v) for v in offsets]
    moved = sum(np.cross(basis[(i + 1) % 3], basis[(i + 2) % 3]) * normals[:, i:i+1]
                for i in range(3))
    return moved / np.linalg.norm(moved, axis=1, keepdims=True)


def female_great_tit(rgb, detail, points):
    """Reduce the adult Great Tit's black central stripe below the bib."""
    x, y, z = points.T
    front = ease(.055, .185, x)
    chest = ease(-.287, -.230, y) * (1 - ease(.145, .198, y))
    middle = -.007 + .013 * np.sin(y * 11)
    lateral = np.abs(z - middle)
    keep = .014 + .016 * ease(-.097, .152, y) + .002 * np.sin(y * 89)
    sides = ease(keep * .65, keep * 1.65, lateral) * (1 - ease(.104, .166, lateral))
    luma = rgb @ np.array([.22, .71, .07], dtype=np.float32)
    dark_feather = 1 - ease(75, 135, luma)
    strength = front * chest * sides * dark_feather
    edit = strength > .012
    yellow = (front > .2) & (chest > .2) & (rgb[:, 0] - rgb[:, 2] > 45)
    yellow &= (rgb[:, 1] - rgb[:, 2] > 32) & (luma > 96)
    sample_points = points[yellow][::8]
    sample_colour = rgb[yellow][::8]
    nearest = cKDTree(sample_points).query(points[edit], k=4)[1]
    feather_colour = sample_colour[nearest].mean(axis=1)
    feather_colour += detail[edit, None] * .92
    rgb[edit] += strength[edit, None] * (feather_colour - rgb[edit])
    return rgb


def great_tit_cap_and_tail(rgb, detail, points, female):
    """Grade the black crown and preserve white on the outer tail webs."""
    x, y, z = points.T
    luma = rgb @ np.array([.22, .71, .07], dtype=np.float32)
    chroma = rgb - luma[:, None]
    cap = ease(.266, .341, y) * ease(-.011, .094, x)
    blue_black = ease(2, 18, rgb[:, 2] - rgb[:, 0]) * ease(21, 64, luma)
    blue_black *= 1 - ease(99, 158, luma)
    reduction = .67 if female else .28
    rgb -= (cap * blue_black)[:, None] * (reduction * chroma + .07 * luma[:, None])

    # On a folded tail the pale outer webs are narrow and the central tips stay dark.
    tail = (1 - ease(-.327, -.278, x)) * (1 - ease(.036, .073, np.abs(y - (1.24 * x + .21))))
    edge = np.abs(z - .027 + .0025 * np.sin(x * 33))
    web = ease(.064, .078, edge) * tail
    feather_white = np.array([214, 218, 218], dtype=np.float32) + .75 * detail[:, None]
    return rgb + web[:, None] * (feather_white - rgb)


def blue_tit_plumage(rgb, points, female):
    """Grade the existing blue feather tracts within the adult colour range."""
    x, y, z = points.T
    flank = np.abs(z)
    blue = ease(3, 21, rgb[:, 2] - rgb[:, 0]) * ease(0, 12, rgb[:, 2] - rgb[:, 1])
    cap = ease(.228, .299, y) * (1 - ease(.257, .330, x))
    neck = ease(.083, .150, y) * (1 - ease(.233, .294, y)) * (1 - ease(.113, .234, x))
    neck *= ease(.056, .114, flank)
    coverts = ease(.072, .152, flank) * (1 - ease(-.119, .106, x))
    coverts *= ease(-.022, .072, y) * (1 - ease(.192, .279, y))
    weight = blue * np.maximum.reduce([cap, .78 * neck, .83 * coverts])
    luma = rgb @ np.array([.22, .71, .07], dtype=np.float32)
    chroma = rgb - luma[:, None]
    if female:
        delta = 6 - .40 * chroma
    else:
        delta = .23 * chroma + np.array([-6, -3, 10], dtype=np.float32)
    return rgb + weight[:, None] * delta


def plumage(species, albedo, atlas, covered, female):
    pixels = np.asarray(albedo).copy()
    rgb = pixels[covered].astype(np.float32)
    if species == 'sp029':
        small_blur = albedo.convert('L').filter(ImageFilter.GaussianBlur(5))
        detail = rgb @ np.array([.299, .587, .114], dtype=np.float32) - np.asarray(small_blur)[covered]
        points = atlas[covered, :3]
        if female:
            rgb = female_great_tit(rgb, detail, points)
        result = great_tit_cap_and_tail(rgb, detail, points, female)
    else:
        result = blue_tit_plumage(rgb, atlas[covered, :3], female)
    pixels[covered] = np.uint8(np.clip(result, 0, 255))
    return Image.fromarray(pixels)


def repair_nape_texture(albedo, atlas, covered):
    # Borrow adjacent feather colour where the displaced strand left a mark in the bake.
    pixels = np.asarray(albedo).copy()
    points = atlas[covered, :3]
    x, y, z = points.T
    radius = np.hypot((x - .022) / .037, (z - .034) / .035)
    weight = (1 - ease(.68, 1, radius)) * ease(.348, .379, y)
    damage = weight > .01
    nearby = (radius >= 1.03) & (radius < 1.65) & (y > .357)
    coordinates = points * np.array([2, 1, 1], dtype=np.float32)
    donors = cKDTree(coordinates[nearby]).query(coordinates[damage], k=4)[1]
    colour = pixels[covered].astype(np.float32)
    intact = colour[nearby][donors].mean(axis=1)
    colour[damage] += weight[damage, None] * (intact - colour[damage])
    pixels[covered] = np.uint8(np.clip(colour, 0, 255))
    return Image.fromarray(pixels)


def project_feature(vertices, faces, axis, pair):
    """Intersect the annotation ray with the surface nearest the camera."""
    axes = [i for i in range(3) if i != axis]
    triangles = vertices[faces]
    a = triangles[:, 0, :][:, axes]
    b = triangles[:, 1, :][:, axes] - a
    c = triangles[:, 2, :][:, axes] - a
    at = np.asarray(pair) - a
    determinant = b[:, 0] * c[:, 1] - b[:, 1] * c[:, 0]
    valid = np.abs(determinant) > 1e-10
    u = np.divide(at[:, 0] * c[:, 1] - at[:, 1] * c[:, 0], determinant,
                  out=np.full_like(determinant, 2), where=valid)
    v = np.divide(b[:, 0] * at[:, 1] - b[:, 1] * at[:, 0], determinant,
                  out=np.full_like(determinant, 2), where=valid)
    inside = (u >= 0) & (v >= 0) & (u + v <= 1)
    tri = triangles[inside, :, axis]
    if not len(tri):
        raise ValueError(f'No surface for feature {axis}, {pair}')
    depths = tri[:, 0] + u[inside] * (tri[:, 1] - tri[:, 0]) + v[inside] * (tri[:, 2] - tri[:, 0])
    hit = np.zeros(3)
    hit[axes] = pair
    hit[axis] = depths.max() + .002
    return hit


def build(species, source, output):
    doc, binary = contents(source)
    assert len(doc['nodes']) == 1 and len(doc['images']) == 3 and len(doc['accessors']) == 4
    assert doc['accessors'][1]['count'] < 65536
    faces = accessor(doc, binary, 0, 1).reshape(-1, 3)
    points = accessor(doc, binary, 1, 3)
    uv = accessor(doc, binary, 2, 2)
    normals = accessor(doc, binary, 3, 3)
    yaw, scale = POSES[species]
    points, normals = aligned(points, normals, yaw)
    normals = shaped_normals(species, points, normals)
    points = shape_bird(species, points)
    raptor_tripo.SIZE = ALBEDO_SIZE
    atlas, covered = atlas_coordinates(uv, faces, points, normals)
    base = source_image(doc, binary, 0).resize((ALBEDO_SIZE, ALBEDO_SIZE), Image.Resampling.LANCZOS)
    base = base.filter(ImageFilter.UnsharpMask(radius=1.35, percent=90, threshold=3))
    if species == 'sp030':
        base = repair_nape_texture(base, atlas, covered)
    female = plumage(species, base, atlas, covered, female=True)
    male = plumage(species, base, atlas, covered, female=False)
    female.save(output / f'{species}-tripo-veld-vrouwtje.webp', quality=94, method=5)

    anchors = {}
    for key, (axis, first, second) in FEATURES[species].items():
        position = project_feature(points, faces, axis, (first, second)) * scale
        normal = [int(i == axis) for i in range(3)]
        anchors[key] = {'position': np.round(position, 6).tolist(), 'normal': normal}
    (output / f'{species}-anchors.json').write_text(json.dumps(anchors, indent=2) + '\n')

    rough = source_image(doc, binary, 1).resize((800, 800), Image.Resampling.LANCZOS)
    normal = source_image(doc, binary, 2).resize((NORMAL_SIZE, NORMAL_SIZE), Image.Resampling.LANCZOS)
    doc['nodes'][0]['name'] = species
    doc['materials'][0]['pbrMetallicRoughness']['metallicFactor'] = 0
    doc['materials'][0]['normalTexture']['scale'] = 1.06
    doc['extras'] = {'source': 'Artlist Tripo H3.1 High; Aviandra tit field refinement', 'status': 'TEST_ONLY'}
    arrays = [faces.astype('<u2').reshape(-1), (points * scale).astype('<f4'),
              uv.astype('<f4'), normals.astype('<f4')]
    photos = [jpeg(male, 94), jpeg(rough, 87), jpeg(normal, 93)]
    (output / f'{species}-tripo-veld.glb').write_bytes(pack(doc, arrays, photos))
    print(species, f'{len(faces)} triangles', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('koolmees', type=Path)
    parser.add_argument('pimpelmees', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    build('sp029', args.koolmees, args.output)
    build('sp030', args.pimpelmees, args.output)
