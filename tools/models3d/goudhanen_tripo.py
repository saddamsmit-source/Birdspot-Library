#!/usr/bin/env python3
"""Prepare the two Artlist Tripo H3.1 High exports for the Aviandra field trial.

Run with the original Goldcrest and Firecrest GLBs, in that order. The masks
follow the feather surface through the mesh UVs. Both adult sexes use the
same mesh within a species, with a separately painted female albedo.
"""

import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

from egret_winter_albedo import accessor, contents
from mezen_tripo import aligned, project_feature
import raptor_tripo
from raptor_tripo import atlas_coordinates, ease, jpeg, mixed, pack, source_image


ATLAS_SIZE = 3200
NORMAL_SIZE = 3072
LIGHTNESS = np.array([.22, .69, .09], dtype=np.float32)
POSE = {
    # Yaw, body centre, photographed bill-to-tail extent in mesh units, reference length in metres.
    'sp063': (-90, (-.086, .038, .006), .724, .090),
    'sp064': (-56, (-.055, .030, .087), .758, .095),
}
FEATURES = {
    'sp063': {'crown': (1, .151, .008), 'face': (2, .151, .239), 'wing': (2, -.150, .105)},
    'sp064': {'crown': (1, .171, .087), 'face': (2, .225, .185), 'wing': (2, -.146, .105)},
}


def shape(species, points):
    x, y, z = points.T
    goldcrest = species == 'sp063'
    middle = POSE[species][1][2]
    lateral = z - middle

    # Bring the distal primaries partway into the silhouette of the folded wing.
    distal = ease(-.48, -.35, x) * (1 - ease(-.17, -.075, x))
    feather = ease(-.005, .045, y) * (1 - ease(.155, .207, y))
    side = ease(.048, .11, abs(lateral))
    folded = (.61 if goldcrest else .70) * distal * feather * side
    z = z - folded * lateral
    y = y + .028 * folded

    # Tuck surplus strands at the beak into the bill. The central tip stays in place.
    bill_start, bill_high, bill_low, tip = (.203, .219, .198, .272) if goldcrest else (.267, .170, .140, .327)
    behind_tip = 1 - ease(tip - .018, tip, x)
    strand = ease(bill_start, bill_start + .024, x) * ease(.012, .044, abs(lateral)) * behind_tip
    height = ease(bill_low - .030, bill_low, y) * (1 - ease(bill_high + .014, bill_high + .030, y))
    tuck = .93 * strand * height
    z = z - tuck * lateral
    y = y - tuck * (y - (bill_low + .005 + .45 * np.maximum(tip - x, 0)))
    x = x - .012 * tuck

    if goldcrest:
        # Round the crown at the false central groove without creating an erect crest.
        patch = ease(.063, .095, x) * (1 - ease(.196, .222, x))
        top = ease(.238, .268, y) * (1 - ease(.012, .036, abs(lateral)))
        y = y + .008 * patch * top
        perch = 1 - ease(-.104, -.030, y)
        x = x - .53 * perch * np.sign(x) * np.maximum(abs(x) - .272, 0)
    else:
        # Shorten the ends of the slanting perch while keeping the grasping feet stationary.
        branch_x, branch_z = .81, -.59
        along = branch_x * x + branch_z * (z - .085)
        end = .46 * (1 - ease(-.176, -.148, y)) * np.sign(along) * np.maximum(abs(along) - .285, 0)
        x = x - branch_x * end
        z = z - branch_z * end
    return np.column_stack((x, y, z))


def surface_normals(species, points, normals):
    offsets = np.eye(3) * .0001
    partials = [shape(species, points + step) - shape(species, points - step) for step in offsets]
    moved = sum(np.cross(partials[(i + 1) % 3], partials[(i + 2) % 3]) * normals[:, i:i + 1] for i in range(3))
    return moved / np.linalg.norm(moved, axis=1, keepdims=True)


def goldcrest_plumage(rgb, details, surface, female):
    x, y, z, up = surface.T
    light = rgb @ LIGHTNESS
    side = abs(z - .006)
    cheek = ease(.098, .138, x) * (1 - ease(.190, .225, x)) * ease(.026, .060, side)
    low = .188 + .26 * (x - .150)
    crease = ease(low - .031, low - .008, y) * (1 - ease(low + .003, low + .023, y))
    lightening = .68 * cheek * crease * (1 - ease(54, 105, light))
    target = np.column_stack((light + 39, light + 34, light + 23))
    rgb = mixed(rgb, target, lightening)

    # Follow the top-view outline, retaining the natural dark margins on each side.
    width = np.interp(x, [.071, .093, .123, .153, .178, .205, .227], [0, .029, .047, .047, .036, .020, 0])
    height = .260 - .61 * np.maximum(x - .15, 0)
    dome = ease(height - .021, height + .003, y) * ease(.05, .34, up)
    crown = dome * ease(-.004, .011, width - side) * ease(.075, .101, x) * (1 - ease(.212, .227, x))
    d = .42 * details + .21 * np.clip(light - 137, -57, 48)
    yellow = np.array([218, 183, 41]) + d[:, None]
    if female:
        target = yellow
    else:
        orange = np.array([230, 122, 18]) + d[:, None]
        centre = 1 - ease(.014, .029, side)
        centre *= ease(.083, .105, x) * (1 - ease(.202, .223, x))
        target = mixed(yellow, orange, .95 * centre)
    return mixed(rgb, target, np.clip(crown * 1.15, 0, 1))


def firecrest_plumage(rgb, details, surface, female):
    x, y, z, up = surface.T
    r, g, b = rgb.T
    lateral = abs(z - .087)
    light = rgb @ LIGHTNESS

    collar = ease(-.047, .023, x) * (1 - ease(.128, .163, x))
    collar *= ease(.070, .135, y) * ease(.037, .087, lateral) * ease(10, 40, r - g)
    warmth = np.column_stack((light + 9, light + 6, light - (32 if female else 42)))
    rgb = mixed(rgb, warmth, collar * (.86 if female else .73))

    # Boost the existing white supercilium on the more weakly marked flank.
    brow = .218 + .41 * (.229 - x)
    rim = ease(.138, .185, x) * (1 - ease(.247, .278, x)) * ease(.028, .050, lateral)
    eye = rim * ease(brow - .027, brow - .005, y) * (1 - ease(brow + .007, brow + .028, y))
    white = eye * ease(90, 153, light) * (1 - ease(29, 65, r - b))
    rgb += white[:, None] * np.array([14, 15, 17])

    # Reuse the printed feather pattern inside the black lateral crown borders.
    front = ease(.096, .129, x) * (1 - ease(.247, .275, x))
    top = ease(.171, .206, y) * (1 - ease(.048, .085, lateral)) * ease(-.38, .32, up)
    warm = ease(19, 51, r - b) * ease(11, 33, r - g) * ease(8, 24, g - b)
    crown = np.clip(front * top * warm * 1.37, 0, 1)
    d = .64 * details + .47 * np.clip(light - 137, -70, 55)
    palette = np.array([222, 177, 42] if female else [234, 117, 18])
    return mixed(rgb, palette + d[:, None], crown * (.96 if female else .47))


def albedos(species, doc, binary, faces, points, normals, uv):
    raptor_tripo.SIZE = ATLAS_SIZE
    surface, covered = atlas_coordinates(uv, faces, points, normals)
    original = source_image(doc, binary, 0).resize((ATLAS_SIZE, ATLAS_SIZE), Image.Resampling.LANCZOS)
    original = original.filter(ImageFilter.UnsharpMask(radius=1.35, percent=88, threshold=3))
    pixels = np.array(original)
    positions = surface[covered]
    rgb = pixels[covered].astype(np.float32)
    light = rgb @ LIGHTNESS
    broad = np.asarray(original.convert('L').filter(ImageFilter.GaussianBlur(7)))[covered]
    details = np.clip(light - broad, -24, 24)
    paint = goldcrest_plumage if species == 'sp063' else firecrest_plumage
    for female in (False, True):
        tinted = pixels.copy()
        values = paint(rgb, details, positions, female)
        tinted[covered] = np.uint8(np.clip(values, 0, 255))
        yield Image.fromarray(tinted)


def build(species, source, output, evidence):
    doc, binary = contents(source)
    assert len(doc['nodes']) == 1 and len(doc['images']) == 3 and len(doc['accessors']) == 4
    assert doc['accessors'][1]['count'] < 65536
    faces = accessor(doc, binary, 0, 1).reshape(-1, 3)
    raw_points = accessor(doc, binary, 1, 3)
    raw_normals = accessor(doc, binary, 3, 3)
    uv = accessor(doc, binary, 2, 2)
    yaw, centre, extent, length = POSE[species]
    scale = length / extent
    points, normals = aligned(raw_points, raw_normals, yaw)
    transformed = shape(species, points)
    transformed_normals = surface_normals(species, points, normals)
    male, female = albedos(species, doc, binary, faces, points, normals, uv)
    female.save(output / f'{species}-tripo-veld-vrouwtje.webp', quality=94, method=5)

    anchors = {}
    for name, (axis, first, second) in FEATURES[species].items():
        position = (project_feature(transformed, faces, axis, (first, second)) - centre) * scale
        normal = [int(i == axis) for i in range(3)]
        anchors[name] = {'position': np.round(position, 6).tolist(), 'normal': normal}
    (evidence / f'{species}-anchors.json').write_text(json.dumps(anchors, indent=2) + '\n')

    rough = source_image(doc, binary, 1).resize((896, 896), Image.Resampling.LANCZOS)
    normal = source_image(doc, binary, 2).resize((NORMAL_SIZE, NORMAL_SIZE), Image.Resampling.LANCZOS)
    doc['nodes'][0]['name'] = species
    doc['materials'][0]['pbrMetallicRoughness']['metallicFactor'] = 0
    doc['materials'][0]['normalTexture']['scale'] = 1.03
    doc['extras'] = {'source': 'Artlist Tripo H3.1 High, Aviandra adult crest refinement', 'status': 'TEST_ONLY'}
    arrays = [faces.astype('<u2').reshape(-1), ((transformed - centre) * scale).astype('<f4'),
              uv.astype('<f4'), transformed_normals.astype('<f4')]
    (output / f'{species}-tripo-veld.glb').write_bytes(pack(doc, arrays, [jpeg(male, 92), jpeg(rough, 85), jpeg(normal, 90)]))
    print(f'{species}: {len(faces):,} triangles, {length * 100:.1f} cm reference length', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('goldcrest', type=Path)
    parser.add_argument('firecrest', type=Path)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--evidence', type=Path, required=True)
    paths = parser.parse_args()
    build('sp063', paths.goldcrest, paths.output, paths.evidence)
    build('sp064', paths.firecrest, paths.output, paths.evidence)
