#!/usr/bin/env python3
"""Convert the named Tripo Koereiger albedo to adult nonbreeding colours.

Usage: python tools/models3d/egret_winter_albedo.py INPUT.glb OUTPUT.webp
The UV masks follow the existing mesh. Relief, eye, bill and feather shading
come from the original Artlist export. Requires numpy and Pillow.
"""

import argparse
import io
import json
from pathlib import Path
import struct

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def contents(path):
    blob = path.read_bytes()
    size = struct.unpack_from('<I', blob, 12)[0]
    return json.loads(blob[20:20 + size]), blob[28 + size:]


def read_view(doc, data, index):
    view = doc['bufferViews'][index]
    start = view.get('byteOffset', 0)
    return data[start:start + view['byteLength']]


def accessor(doc, data, index, dimension):
    item = doc['accessors'][index]
    kind = {5123: '<u2', 5125: '<u4', 5126: '<f4'}[item['componentType']]
    view = read_view(doc, data, item['bufferView'])
    values = np.frombuffer(view, dtype=kind, count=item['count'] * dimension,
                           offset=item.get('byteOffset', 0)).reshape((-1, dimension))
    return values.astype(np.float32) / 65535 if item.get('normalized') else values


def draw_masks(size, uv, faces, positions):
    pigments = Image.new('L', size)
    feet = Image.new('L', size)
    pigment_draw, feet_draw = ImageDraw.Draw(pigments), ImageDraw.Draw(feet)
    for face, (x, y, _) in zip(faces, positions[faces].mean(axis=1)):
        coords = [tuple(point) for point in uv[face]]
        if y < .090 and x > -.095:
            feet_draw.polygon(coords, fill=255)
        elif y >= .065:
            # Keep the warm yellow keratin and eye, including their margins.
            on_face = (x > .063 and .345 < y < .369) or (x > .108 and y > .329)
            if not on_face:
                pigment_draw.polygon(coords, fill=255)
    return [np.asarray(mask.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2)),
                       dtype=np.float32)[..., None] / 255 for mask in (pigments, feet)]


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('source', type=Path)
    args.add_argument('output', type=Path)
    paths = args.parse_args()
    doc, data = contents(paths.source)
    assert doc['nodes'][0]['name'] == 'sp245', 'Use the Aviandra Tripo Koereiger'
    primitive = doc['meshes'][0]['primitives'][0]
    attrs = primitive['attributes']
    pos = accessor(doc, data, attrs['POSITION'], 3)
    uv = accessor(doc, data, attrs['TEXCOORD_0'], 2)
    tri = accessor(doc, data, primitive['indices'], 1).reshape((-1, 3))
    texture = doc['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']
    image = doc['images'][doc['textures'][texture]['source']]
    albedo = Image.open(io.BytesIO(read_view(doc, data, image['bufferView']))).convert('RGB')
    pigment, feet = draw_masks(albedo.size, uv * (np.asarray(albedo.size) - 1), tri, pos)
    rgb = np.asarray(albedo, dtype=np.float32)
    light = rgb @ np.array([.27, .61, .12], dtype=np.float32)
    warmth = np.clip(rgb[..., 0] - rgb[..., 2] - 12, 0, 100)
    pale = np.clip(light + .50 * warmth, 0, 255)[..., None] + np.array([1.5, 0, -3.0])
    white_weight = pigment * np.clip(warmth[..., None] / 22, 0, .97)
    rgb += white_weight * (pale - rgb)
    charcoal = (light * .38 + 18)[..., None] + np.array([-1, 2, -6])
    rgb += feet * (charcoal - rgb)
    Image.fromarray(np.uint8(np.clip(rgb, 0, 255))).save(paths.output, quality=91, method=6)


if __name__ == '__main__':
    main()
