#!/usr/bin/env python3
"""Second retouch pass on the committed Aviandra tit field models (F3-REV2-R19).

Input is the committed 1.27.110 output of mezen_tripo.py, pinned by SHA-256, so the
pass is reproducible without the original Artlist exports. Geometry, UVs, the
roughness and normal maps stay byte-identical; only colour textures change.

Koolmees (sp029), both sexes: olive-green mantle between the shoulders with a
blue-grey rump, and a dark blue-grey tail that keeps its pale outer webs.
Pimpelmees (sp030): the adult female keeps a clearly blue crown, collar and
coverts, a little less deep than the male; both sexes get a recognisable dark
blue chin patch.

Usage: python3 mezen_veld_retouch.py <assets/models3d> <output dir>
Requires NumPy, Pillow and SciPy. Uses 0 Artlist credits.
"""

import argparse
import hashlib
import io
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

from egret_winter_albedo import accessor, contents, read_view
import raptor_tripo
from raptor_tripo import atlas_coordinates, ease, jpeg, pack, source_image

SCALE = {'sp029': .137, 'sp030': .119}
INPUTS = {
    'sp029': ('sp029-tripo-veld.glb', '1fb403bc231d7040df8aa7a7d8a0fbfaec49dd24d91a387318ecf3a74941f734',
              'sp029-tripo-veld-vrouwtje.webp'),
    'sp030': ('sp030-tripo-veld.glb', 'd5962f69916d7cecf875df180e742f4e39b78e96bfa79d903c88d41075673194',
              'sp030-tripo-veld-vrouwtje.webp'),
}
LUMA = np.array([.22, .71, .07], dtype=np.float32)


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def detail_of(image, covered, rgb):
    blur = np.asarray(image.convert('L').filter(ImageFilter.GaussianBlur(4)), dtype=np.float32)[covered]
    return rgb @ LUMA - blur


def toned(target, detail, gain):
    return np.asarray(target, dtype=np.float32)[None, :] + gain * detail[:, None]


def great_tit_back_and_tail(rgb, detail, points, normal_y):
    x, y, z = points.T
    luma = rgb @ LUMA
    # Mantle: dorsal surface between the shoulders, behind the nape, in front of the rump.
    dorsal = ease(.15, .45, normal_y) * ease(.12, .20, y)
    along = ease(-.17, -.07, x) * (1 - ease(.085, .135, x))
    central = 1 - ease(.065, .118, np.abs(z))
    not_white = 1 - ease(185, 215, luma)
    mantle = dorsal * along * central * not_white
    olive = toned((104, 116, 60), detail, .85) * (np.clip(luma, 70, 190) / 128)[:, None] ** .35
    rgb = rgb + mantle[:, None] * (olive - rgb)

    # Tail: the closed tail below the wing tips, both surfaces. Outer webs stay pale.
    plane = 1 - ease(.040, .080, np.abs(y - (1.24 * x + .21)))
    tail = (1 - ease(-.300, -.262, x)) * plane
    edge = np.abs(z - .027 + .0025 * np.sin(x * 33))
    outer_web = ease(.058, .072, edge)
    upper = .55 + .45 * ease(-.30, .20, normal_y)
    keep_white = 1 - ease(200, 228, luma)
    weight = tail * (1 - outer_web) * upper * keep_white
    slate = toned((66, 76, 92), detail, .9)
    rgb = rgb + weight[:, None] * (slate - rgb)
    # Sharpen the contrast of the existing pale outer webs against the darker tail.
    rim = tail * outer_web
    pale = toned((222, 226, 228), detail, .6)
    return rgb + .65 * rim[:, None] * (pale - rgb)


def blue_tit_masks(points, rgb):
    x, y, z = points.T
    flank = np.abs(z)
    blue = ease(3, 21, rgb[:, 2] - rgb[:, 0]) * ease(0, 12, rgb[:, 2] - rgb[:, 1])
    cap = ease(.228, .299, y) * (1 - ease(.257, .330, x))
    neck = ease(.083, .150, y) * (1 - ease(.233, .294, y)) * (1 - ease(.113, .234, x))
    neck *= ease(.056, .114, flank)
    coverts = ease(.072, .152, flank) * (1 - ease(-.119, .106, x))
    coverts *= ease(-.022, .072, y) * (1 - ease(.192, .279, y))
    return blue * np.maximum.reduce([cap, .78 * neck, .83 * coverts])


def blue_tit_female_from_male(rgb, points):
    """A clearly blue adult female crown: slightly less saturated and a touch lighter."""
    weight = blue_tit_masks(points, rgb)
    luma = rgb @ LUMA
    chroma = rgb - luma[:, None]
    return rgb + weight[:, None] * (-.33 * chroma + np.array([11, 11, 6], dtype=np.float32))


def blue_tit_chin(rgb, detail, points, female):
    """Dark navy chin patch from the bill base to the collar, narrowing upwards."""
    x, y, z = points.T
    front = ease(.14, .22, x)
    height = ease(.222, .238, y) * (1 - ease(.288, .306, y))
    half = .046 - .30 * np.clip(y - .238, 0, None)
    width = 1 - ease(half * .75, half * 1.25, np.abs(z))
    luma = rgb @ LUMA
    not_bill = 1 - ease(.300, .315, y) * ease(.30, .34, x)
    weight = front * height * width * not_bill * ease(60, 110, luma)
    navy = toned((30, 38, 82) if not female else (40, 48, 86), detail, .7)
    return rgb + .9 * weight[:, None] * (navy - rgb)


def run(models, output):
    output.mkdir(parents=True, exist_ok=True)
    for species, (glb_name, pinned, female_name) in INPUTS.items():
        glb = models / glb_name
        digest = sha256(glb)
        if pinned and digest != pinned:
            raise SystemExit(f'{glb_name}: SHA-256 {digest} != pinned {pinned}')
        doc, binary = contents(glb)
        faces = accessor(doc, binary, 0, 1).reshape(-1, 3)
        positions = accessor(doc, binary, 1, 3)
        uv = accessor(doc, binary, 2, 2)
        normals = accessor(doc, binary, 3, 3)
        points = positions / SCALE[species]
        male_image = source_image(doc, binary, 0)
        raptor_tripo.SIZE = male_image.size[0]
        atlas, covered = atlas_coordinates(uv, faces, points, normals)
        where = atlas[covered]
        female_image = Image.open(models / female_name).convert('RGB')
        results = {}
        for sex, image in (('male', male_image), ('female', female_image)):
            pixels = np.asarray(image).copy()
            rgb = pixels[covered].astype(np.float32)
            detail = detail_of(image, covered, rgb)
            if species == 'sp029':
                rgb = great_tit_back_and_tail(rgb, detail, where[:, :3], where[:, 3])
            else:
                if sex == 'female':
                    # Derive the female from the male texture so only the documented tracts differ.
                    rgb = np.asarray(male_image).astype(np.float32)[covered]
                    detail = detail_of(male_image, covered, rgb)
                    rgb = blue_tit_female_from_male(rgb, where[:, :3])
                rgb = blue_tit_chin(rgb, detail, where[:, :3], sex == 'female')
            pixels[covered] = np.uint8(np.clip(rgb, 0, 255))
            results[sex] = Image.fromarray(pixels)
        results['female'].save(output / female_name.replace('veld', 'veld2'), quality=94, method=5)
        arrays = [faces.astype('<u2').reshape(-1), positions.astype('<f4'), uv.astype('<f4'), normals.astype('<f4')]
        photos = [jpeg(results['male'], 94),
                  read_view(doc, binary, doc['images'][1]['bufferView']),
                  read_view(doc, binary, doc['images'][2]['bufferView'])]
        doc.setdefault('extras', {})['retouch'] = f'mezen_veld_retouch.py on {glb_name} sha256 {digest}'
        (output / glb_name.replace('veld', 'veld2')).write_bytes(pack(doc, arrays, photos))
        print(species, 'input', digest, flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('models', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    run(args.models, args.output)
