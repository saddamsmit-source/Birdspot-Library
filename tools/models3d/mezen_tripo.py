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


ALBEDO_SIZE = 2560
POSES = {'sp029': (0, .137), 'sp030': (-50, .119)}
FEATURES = {
    'sp029': {
        'borststreep': (0, .039, -.005),
        'wangen': (2, .230, .350),
        'vleugelstreep': (2, .048, .127),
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
    return np.column_stack((x + .90 * feather * np.maximum(boundary - x, 0), y, z))


def settle_nape_normals(points, normals):
    offsets = np.eye(3) * .0001
    basis = [settle_nape(points + v) - settle_nape(points - v) for v in offsets]
    moved = sum(np.cross(basis[(i + 1) % 3], basis[(i + 2) % 3]) * normals[:, i:i+1]
                for i in range(3))
    return moved / np.linalg.norm(moved, axis=1, keepdims=True)


def female_great_tit(rgb, detail, points):
    """Reduce the adult Great Tit's black central stripe below the bib."""
    x, y, z = points.T
    front = ease(.112, .227, x)
    chest = ease(-.220, -.150, y) * (1 - ease(.157, .205, y))
    middle = -.009 + .013 * np.sin(y * 10)
    lateral = np.abs(z - middle)
    keep = .027 + .012 * ease(.018, .157, y)
    sides = ease(keep * .7, keep * 1.55, lateral) * (1 - ease(.101, .152, lateral))
    luma = rgb @ np.array([.22, .71, .07])
    dark_feather = 1 - ease(60, 127, luma)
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


def female_blue_tit(rgb, points):
    """Keep the blue pattern and soften its shade across feather tracts."""
    x, y, z = points.T
    blue = ease(5, 23, rgb[:, 2] - rgb[:, 0]) * ease(1, 13, rgb[:, 2] - rgb[:, 1])
    cap = ease(.240, .310, y) * (1 - ease(.256, .314, x))
    neck = ease(.098, .20, y) * (1 - ease(.119, .235, x))
    neck *= ease(.083, .134, np.abs(z))
    coverts = ease(.075, .157, np.abs(z)) * (1 - ease(-.12, .09, x))
    coverts *= ease(-.012, .075, y) * (1 - ease(.194, .272, y))
    weight = blue * np.maximum.reduce([.90 * cap, .75 * neck, .80 * coverts])
    grey_blue = rgb * np.array([.92, .91, .87]) + np.array([14, 14, 12])
    return rgb + weight[:, None] * (grey_blue - rgb)


def painted_female(species, albedo, atlas, covered):
    pixels = np.asarray(albedo).copy()
    rgb = pixels[covered].astype(np.float32)
    if species == 'sp029':
        small_blur = albedo.convert('L').filter(ImageFilter.GaussianBlur(5))
        detail = rgb @ np.array([.299, .587, .114]) - np.asarray(small_blur)[covered]
        result = female_great_tit(rgb, detail, atlas[covered, :3])
    else:
        result = female_blue_tit(rgb, atlas[covered, :3])
    pixels[covered] = np.uint8(np.clip(result, 0, 255))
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
    if species == 'sp030':
        normals = settle_nape_normals(points, normals)
        points = settle_nape(points)
    raptor_tripo.SIZE = ALBEDO_SIZE
    atlas, covered = atlas_coordinates(uv, faces, points, normals)
    base = source_image(doc, binary, 0).resize((ALBEDO_SIZE, ALBEDO_SIZE), Image.Resampling.LANCZOS)
    female = painted_female(species, base, atlas, covered)
    female.save(output / f'{species}-tripo-vrouwtje.webp', quality=92, method=5)

    anchors = {}
    for key, (axis, first, second) in FEATURES[species].items():
        position = project_feature(points, faces, axis, (first, second)) * scale
        normal = [int(i == axis) for i in range(3)]
        anchors[key] = {'position': np.round(position, 6).tolist(), 'normal': normal}
    (output / f'{species}-anchors.json').write_text(json.dumps(anchors, indent=2) + '\n')

    rough = source_image(doc, binary, 1).resize((800, 800), Image.Resampling.LANCZOS)
    normal = source_image(doc, binary, 2).resize((2304, 2304), Image.Resampling.LANCZOS)
    doc['nodes'][0]['name'] = species
    doc['materials'][0]['pbrMetallicRoughness']['metallicFactor'] = 0
    doc['materials'][0]['normalTexture']['scale'] = .90
    doc['extras'] = {'source': 'Artlist Tripo H3.1 High; Aviandra tit field refinement', 'status': 'TEST_ONLY'}
    arrays = [faces.astype('<u2').reshape(-1), (points * scale).astype('<f4'),
              uv.astype('<f4'), normals.astype('<f4')]
    photos = [jpeg(base, 94), jpeg(rough, 87), jpeg(normal, 93)]
    (output / f'{species}-tripo-adult.glb').write_bytes(pack(doc, arrays, photos))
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
