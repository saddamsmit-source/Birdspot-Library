#!/usr/bin/env python3
"""Prepare the two Aviandra Tripo H3.1 raptor exports for a local 3D review.

Run with the original Buizerd and Ruigpootbuizerd GLBs, respectively.
The photo references are used for visual checks. No photographic pixels
are baked into the models. Requires NumPy, Pillow and SciPy.
"""

import argparse
import io
import json
from pathlib import Path
import struct

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

from egret_winter_albedo import accessor, contents, read_view


SIZE = 2048
ALIGNMENT = {
    'sp005': ([.5939, .7442, .3057], [-.8025, .521, .2908], 1.20),
    'sp253': ([.1744, .7997, .5745], [-.9822, .1824, .0442], 1.36),
    'sp253-man': ([.73902, .61866, .26666], [-.67078, .71245, .20608], 1.36),
}


def ease(start, end, value):
    t = np.clip((value - start) / (end - start), 0, 1)
    return t * t * (3 - 2 * t)


def align(points, normals, species):
    nose, upper, span = ALIGNMENT[species]
    nose = np.asarray(nose) / np.linalg.norm(nose)
    upper = np.asarray(upper) - (upper @ nose) * nose
    upper /= np.linalg.norm(upper)
    axes = np.array([nose, upper, np.cross(nose, upper)])
    points = points @ axes.T
    points -= (points.min(axis=0) + points.max(axis=0)) / 2
    return points * (span / np.ptp(points[:, 2])), normals @ axes.T


def shape(points, species):
    x, y, z = points.T
    central = 1 - ease(.067, .149, np.abs(z))
    front = ease(.068, .228, x) * central
    foot = ease(-.18, -.139, x) * (1 - ease(-.063, -.039, x))
    foot *= (1 - ease(.042, .087, np.abs(z))) * (1 - ease(-.026, .055, y))
    shaped_y = y + (.050 if species == 'sp253' else .043) * front + .049 * foot
    shaped_x = x - .018 * foot
    tail = (1 - ease(-.245, -.113, x)) * central
    return np.column_stack((shaped_x, shaped_y, z * (1 - .16 * tail)))


def shape_normals(points, normals, species):
    epsilon = 1e-4
    displacements = np.eye(3) * epsilon
    partials = [shape(points + step, species) - shape(points - step, species) for step in displacements]
    transformed = sum(np.cross(partials[(i + 1) % 3], partials[(i + 2) % 3])
                      * normals[:, i:i + 1] for i in range(3))
    return transformed / np.linalg.norm(transformed, axis=1, keepdims=True)


def atlas_coordinates(uv, faces, positions, normals):
    """Interpolate surface position and normal over each UV triangle."""
    data = np.column_stack((positions, normals[:, 1]))
    atlas = np.zeros((SIZE, SIZE, 4), dtype=np.float32)
    covered = np.zeros((SIZE, SIZE), dtype=bool)
    uv = uv * (SIZE - 1)
    for face in faces:
        triangle = uv[face]
        x0, y0 = np.maximum(0, np.floor(triangle.min(axis=0)).astype(int))
        x1, y1 = np.minimum(SIZE, np.ceil(triangle.max(axis=0)).astype(int) + 1)
        first, second = triangle[1:] - triangle[0]
        det = first[0] * second[1] - first[1] * second[0]
        if abs(det) < 1e-6:
            continue
        x = np.arange(x0, x1)[None, :] - triangle[0, 0]
        y = np.arange(y0, y1)[:, None] - triangle[0, 1]
        u = (x * second[1] - y * second[0]) / det
        v = (y * first[0] - x * first[1]) / det
        inside = (u >= -.006) & (v >= -.006) & (u + v <= 1.006)
        w = data[face]
        coordinates = w[0] + u[inside, None] * (w[1] - w[0]) + v[inside, None] * (w[2] - w[0])
        atlas[y0:y1, x0:x1][inside] = coordinates
        covered[y0:y1, x0:x1] |= inside
    distance, nearest = ndimage.distance_transform_edt(~covered, return_indices=True)
    margin = (distance > 0) & (distance < 7)
    atlas[margin] = atlas[nearest[0][margin], nearest[1][margin]]
    return atlas, covered | margin


def mixed(rgb, target, weight):
    return rgb + weight[..., None] * (target - rgb)


def tone(luma, detail, shade, bias, colour=(8, 0, -8)):
    return np.clip((shade * luma + detail * (1 - shade) + bias)[..., None] + colour, 0, 255)


def plumages(photo, atlas, mask, species):
    rgb = np.asarray(photo, dtype=np.float32)[mask]
    luma = rgb @ np.array([.25, .66, .09], dtype=np.float32)
    blurred = np.asarray(photo.filter(ImageFilter.GaussianBlur(7)).convert('L'), dtype=np.float32)[mask]
    detail = luma - blurred
    x, y, z, ny = atlas[mask].T
    wing = np.abs(z) / (ALIGNMENT[species][2] / 2)
    underside = 1 - ease(-.29, .16, ny)
    body = 1 - ease(.13, .22, wing)
    tail = (1 - ease(-.136, -.089, x)) * (1 - ease(.184, .29, wing))
    bend = .012 * np.sin(z * 117) + .008 * np.sin(z * 271 + x * 35)
    tail_position = np.clip((-x - .119 + bend) / .145, 0, 1)
    toe = (1 - ease(-.025, .049, y)) * ease(-.176, -.137, x) * (1 - ease(-.072, -.046, x))
    toe *= body * ease(35, 83, rgb[:, 0] - rgb[:, 2])

    def photographic(colours):
        painted = np.asarray(photo).copy()
        painted[mask] = np.uint8(np.clip(colours, 0, 255))
        return Image.fromarray(painted)

    if species == 'sp253':
        back = (1 - underside) * (1 - tail) * (1 - ease(.57, .90, wing))
        back *= (1 - body) + body * (1 - ease(.056, .161, x))
        base = mixed(rgb, tone(luma, detail, .54, 18), back * .74)
        base = mixed(base, tone(luma, detail, .54, 63, (6, 2, -4)), toe * .93)
        pale = tone(luma, detail, .22, 157, (8, 4, -6))
        dark = tone(luma, detail, .19, 20, (8, 4, -2))
        # Curving boundaries follow the splay of the tail rather than UV seams.
        end_band = ease(.717, .761, tail_position) * (1 - ease(.969, 1.01, tail_position))
        female = mixed(base, mixed(pale, dark, end_band), tail)
        narrow_bands = (ease(.43, .458, tail_position) * (1 - ease(.483, .509, tail_position))
                        + ease(.58, .604, tail_position) * (1 - ease(.627, .649, tail_position)))
        male = mixed(base, mixed(pale, dark, np.minimum(1, end_band + narrow_bands * .92)), tail)
        head = ease(.062, .119, x) * (1 - ease(.205, .235, x))
        coverts = ease(.052, .125, x) * ease(.12, .29, wing) * (1 - ease(.52, .75, wing))
        male = mixed(male, tone(luma, detail, .51, 20), underside * np.maximum(.78 * body * head, .70 * coverts))
        pale_belly = body * underside * ease(-.085, -.048, x) * (1 - ease(.008, .053, x))
        male = mixed(male, tone(luma, detail, .92, 40, (7, 3, -5)), pale_belly * .52)
        return {'vrouw': photographic(female), 'man': photographic(male)}

    # All three Buizerd examples retain the brown, finely barred adult tail.
    tail_bars = ease(.56, .88, np.cos((tail_position + .021) * 2 * np.pi * 6.6)) * .39
    tail_bars = np.maximum(tail_bars, ease(.746, .79, tail_position) * (1 - ease(.983, 1.01, tail_position)))
    base = mixed(rgb, tone(luma, detail, .65, 24), toe * .46)
    base = mixed(base, mixed(tone(luma, detail, .68, 32), tone(luma, detail, .38, 19), tail_bars), tail)
    chest = body * underside * ease(-.115, -.067, x) * (1 - ease(.142, .222, x))
    inner_wing = underside * ease(.10, .22, wing) * (1 - ease(.59, .87, wing))
    inner_wing *= ease(-.074, .076, x)
    light = mixed(base, tone(luma, detail, .27, 149, (11, 5, -8)), np.maximum(.84 * chest, .52 * inner_wing))
    dark_feathers = (1 - tail) * np.maximum(.74 * chest, .53 * inner_wing)
    dark = mixed(base, tone(luma, detail, .59, 12, (9, 3, -6)), dark_feathers)
    return {'midden': photographic(base), 'licht': photographic(light), 'donker': photographic(dark)}


def rough_male_plumage(photo, atlas, mask):
    """Keep the original feather detail and correct the bars on both sides of the tail."""
    pixels = np.asarray(photo).copy()
    rgb = pixels[mask].astype(np.float32)
    luma = rgb @ np.array([.25, .66, .09], dtype=np.float32)
    blurred = np.asarray(photo.filter(ImageFilter.GaussianBlur(7)).convert('L'), dtype=np.float32)[mask]
    detail = luma - blurred
    x, _, z, _ = atlas[mask].T
    tail = (1 - ease(-.146, -.096, x)) * (1 - ease(.155, .206, np.abs(z)))
    arc = .004 * np.sin(z * 78) + .0025 * np.sin(z * 191 + x * 20)
    t = np.clip((-x - .118 + arc + .18 * np.abs(z)) / .199, 0, 1)
    band = ease(.735, .782, t) * (1 - ease(.965, 1.01, t))
    band += ease(.473, .493, t) * (1 - ease(.520, .543, t))
    band += ease(.600, .620, t) * (1 - ease(.653, .678, t))
    cream = tone(luma, detail, .41, 143, (9, 5, -8))
    charcoal = tone(luma, detail, .34, 20, (7, 3, -3))
    pixels[mask] = np.uint8(np.clip(mixed(rgb, mixed(cream, charcoal, band), tail), 0, 255))
    return {'volwassen': Image.fromarray(pixels)}


def source_image(doc, binary, index):
    image = doc['images'][index]
    return Image.open(io.BytesIO(read_view(doc, binary, image['bufferView']))).convert('RGB')


def jpeg(image, quality):
    output = io.BytesIO()
    image.save(output, 'JPEG', quality=quality, subsampling=0, optimize=True)
    return output.getvalue()


def pack(doc, arrays, photos):
    chunk = bytearray()

    def append(view_index, data):
        entry = doc['bufferViews'][view_index]
        entry.update(byteOffset=len(chunk), byteLength=len(data))
        chunk.extend(data)
        chunk.extend(b'\x00' * (-len(chunk) % 4))

    for index, values in enumerate(arrays):
        entry = doc['accessors'][index]
        entry.update(min=values.min(axis=0).reshape(-1).tolist(), max=values.max(axis=0).reshape(-1).tolist())
        if index == 0:
            entry['componentType'] = 5123
        append(entry['bufferView'], values.tobytes())
    for entry, payload in zip(doc['images'], photos):
        entry['mimeType'] = 'image/jpeg'
        append(entry['bufferView'], payload)
    doc['buffers'][0]['byteLength'] = len(chunk)
    meta = json.dumps(doc, separators=(',', ':')).encode()
    meta += b' ' * (-len(meta) % 4)
    return (struct.pack('<4sII', b'glTF', 2, 28 + len(meta) + len(chunk))
            + struct.pack('<I4s', len(meta), b'JSON') + meta
            + struct.pack('<I4s', len(chunk), b'BIN\x00') + chunk)


def build(species, source, output):
    doc, binary = contents(source)
    expected = [150_000, 30_000, 30_000, 30_000]
    assert len(doc['nodes']) == 1 and len(doc['images']) == 3 and len(doc['accessors']) == 4
    assert all(item['count'] < cap for cap, item in zip(expected, doc['accessors']))
    faces = accessor(doc, binary, 0, 1).reshape(-1, 3)
    points, uv, normals = (accessor(doc, binary, i, dim) for i, dim in enumerate((3, 2, 3), start=1))
    points, normals = align(points, normals, species)
    separate_male = species == 'sp253-man'
    norms = normals if separate_male else shape_normals(points, normals, species)
    warped = points if separate_male else shape(points, species)
    atlas, mask = atlas_coordinates(uv, faces, points, normals)
    image = source_image(doc, binary, 0).resize((SIZE, SIZE), Image.Resampling.LANCZOS)
    examples = rough_male_plumage(image, atlas, mask) if separate_male else plumages(image, atlas, mask, species)
    first, *alternate = examples
    for key in alternate:
        examples[key].save(output / f'{species}-tripo-{key}.webp', quality=90, method=5)

    photos = [jpeg(examples[first], 92),
              jpeg(source_image(doc, binary, 1).resize((768, 768), Image.Resampling.LANCZOS), 88),
              jpeg(source_image(doc, binary, 2).resize((SIZE, SIZE), Image.Resampling.LANCZOS), 92)]
    doc['nodes'][0]['name'] = species
    doc['materials'][0]['pbrMetallicRoughness']['metallicFactor'] = 0
    doc['materials'][0]['normalTexture']['scale'] = .85
    doc['extras'] = {'source': 'Artlist Tripo H3.1 High; Aviandra field refinement', 'status': 'TEST_ONLY'}
    arrays = [faces.astype('<u2').reshape(-1), warped.astype('<f4'), uv.astype('<f4'), norms.astype('<f4')]
    filename = 'sp253-tripo-flight-man.glb' if separate_male else f'{species}-tripo-flight.glb'
    (output / filename).write_bytes(pack(doc, arrays, photos))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('buizerd', type=Path)
    parser.add_argument('ruigpootbuizerd', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--ruigpoot-man', type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    build('sp005', args.buizerd, args.output)
    build('sp253', args.ruigpootbuizerd, args.output)
    if args.ruigpoot_man:
        build('sp253-man', args.ruigpoot_man, args.output)
