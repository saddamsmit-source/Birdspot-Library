"""Modelleer de volwassen Koereiger en Kleine Zilverreiger voor de Aviandra-proef.

Reproduceer in Blender 4.3:
  blender -b -t 4 --python tools/models3d/build_egrets.py -- /pad/naar/uitvoer

Coördinaten in meters: x naar de snavel, y omhoog, z naar de flanken.
De referentiefoto's zijn bekeken als modelreferentie, zonder pixelovername.
"""
import json
import math
from pathlib import Path
import sys

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_models import GLB, MATERIALS, normals

WHITE = (0.91, 0.899, 0.872)
COOL_WHITE = (0.917, 0.924, 0.921)
SPECIES = {
    'sp245': {
        'name': 'Koereiger',
        'body': [
            (-.210, .213, 0, .003, .005), (-.178, .224, 0, .022, .027),
            (-.128, .226, 0, .048, .052), (-.056, .236, 0, .066, .068),
            (.010, .247, 0, .074, .070), (.066, .241, 0, .060, .052),
            (.104, .235, 0, .034, .032), (.119, .242, 0, .008, .008),
        ],
        'neck': [
            (.048, .230, 0, .048, .036), (.091, .245, 0, .043, .033),
            (.118, .279, 0, .035, .028), (.106, .309, 0, .028, .023),
            (.113, .336, 0, .029, .023), (.149, .350, 0, .022, .020),
        ],
        'head': [
            (.086, .347, 0, .008, .007), (.101, .356, 0, .025, .022),
            (.126, .360, 0, .032, .027), (.156, .354, 0, .024, .023),
            (.174, .346, 0, .014, .016), (.185, .339, 0, .006, .009),
        ],
        'bill': (.164, .343, .081, .016, .0148, -.026),
        'eye': (.157, .361, .022, .00565),
        'lore': (.164, .354, .020, .008),
        'leg': [(.014, .197, .038), (-.021, .111, .037), (.000, .026, .035)],
        'toes': .048, 'leg_width': .0053, 'tail': (-.145, .214, .070, .035, -.012),
        'wing': [
            (.043, .280), (.014, .303), (-.050, .300), (-.120, .274), (-.192, .238), (-.217, .227),
        ],
        'white': WHITE, 'bill_color': (0.76, 0.54, 0.24), 'tip_color': (0.86, 0.73, 0.44),
        'leg_color': (0.275, 0.285, 0.217), 'foot_color': (0.275, 0.266, 0.197),
        'lore_color': (0.65, 0.60, 0.43),
    },
    'sp082': {
        'name': 'Kleine Zilverreiger',
        'body': [
            (-.212, .262, 0, .004, .005), (-.169, .285, 0, .027, .025),
            (-.121, .310, 0, .048, .046), (-.065, .332, 0, .066, .059),
            (-.005, .341, 0, .073, .062), (.047, .336, 0, .050, .047),
            (.082, .330, 0, .033, .028), (.106, .337, 0, .006, .008),
        ],
        'neck': [
            (.023, .322, 0, .047, .035), (.077, .333, 0, .037, .027),
            (.109, .366, 0, .027, .020), (.100, .405, 0, .022, .017),
            (.079, .444, 0, .020, .016), (.092, .476, 0, .022, .018),
            (.132, .495, 0, .019, .016), (.156, .495, 0, .013, .013),
        ],
        'head': [
            (.077, .484, 0, .007, .006), (.091, .494, 0, .020, .017),
            (.115, .499, 0, .025, .021), (.143, .496, 0, .018, .018),
            (.159, .488, 0, .010, .013), (.170, .482, 0, .005, .008),
        ],
        'bill': (.152, .486, .111, .012, .010, -.021),
        'eye': (.145, .502, .017, .0048),
        'lore': (.153, .495, .019, .0075),
        'leg': [(-.022, .290, .035), (-.045, .159, .033), (-.016, .024, .031)],
        'toes': .066, 'leg_width': .0045, 'tail': (-.147, .298, .068, .028, -.034),
        'wing': [
            (.026, .368), (-.003, .398), (-.056, .384), (-.116, .348), (-.181, .300), (-.206, .278),
        ],
        'white': COOL_WHITE, 'bill_color': (0.19, 0.204, 0.216), 'tip_color': (0.11, 0.126, 0.141),
        'leg_color': (0.183, 0.195, 0.198), 'foot_color': (0.73, 0.623, 0.269),
        'lore_color': (0.56, 0.600, 0.493),
    },
}
MATERIALS.update({
    'egret-feather': ('Veren · zacht en mat', .88, 0),
    'egret-bill': ('Snavel · keratine', .52, 0),
    'egret-skin': ('Lopen en tenen', .7, 0),
    'egret-ocular': ('Oculair · iris en cornea', .22, 0),
    'egret-claw': ('Nagels', .55, 0),
})
UP = np.array([0., 1., 0.])
LATERAL = np.array([0., 0., 1.])


def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def curve(controls, subdivisions):
    """Catmull-Rom met vaste eindpunten. Werkt ook voor de doorsnedestralen."""
    c = np.asarray(controls, dtype=float)
    padded = np.vstack([c[0], c, c[-1]])
    u = np.linspace(0, 1, subdivisions, endpoint=False)[:, None]
    out = []
    for p0, p1, p2, p3 in zip(padded, padded[1:], padded[2:], padded[3:]):
        out.append(.5 * (2*p1 + (-p0+p2)*u + (2*p0-5*p1+4*p2-p3)*u**2 + (-p0+3*p1-3*p2+p3)*u**3))
    return np.vstack([*out, c[-1]])


def unit(p):
    return p / np.maximum(np.linalg.norm(p, axis=-1, keepdims=True), 1e-10)


def triangles(rows, cols, closed=False, reverse=False):
    a = np.arange(rows * cols).reshape(rows, cols)
    b = np.roll(a, -1, axis=1)
    end = cols if closed else cols - 1
    x, y = a[:-1, :end], b[:-1, :end]
    z, w = a[1:, :end], b[1:, :end]
    out = np.stack((x, y, z, y, w, z), axis=-1).reshape(-1, 3)
    return out[:, ::-1] if reverse else out


def tube(profiles, sides=24, subdivisions=4, bump=None):
    v = curve(profiles, subdivisions)
    pos = v[:, :3]
    tangent = unit(np.gradient(pos, axis=0))
    one = unit(np.cross(LATERAL, tangent))
    two = unit(np.cross(tangent, one))
    theta = np.linspace(0, 2 * np.pi, sides, endpoint=False)[None, :]
    cos, sin = np.cos(theta), np.sin(theta)
    radial = cos[..., None] * one[:, None] * v[:, None, 3:4] + sin[..., None] * two[:, None] * v[:, None, 4:5]
    surface = pos[:, None] + radial * (1 if bump is None else bump(v, theta)[..., None])
    n = len(v)
    faces = triangles(n, sides, True)
    low = np.arange(sides)
    high = low + (n - 1) * sides
    caps = np.vstack([
        np.stack([np.full_like(low, n*sides), np.roll(low, -1), low], axis=-1),
        np.stack([np.full_like(low, n*sides+1), high, np.roll(high, -1)], axis=-1),
    ])
    return np.vstack([surface.reshape(-1, 3), pos[0], pos[-1]]), np.vstack([faces, caps])


class CompactGLB(GLB):
    extensions = ('KHR_mesh_quantization',)

    def _acc(self, arr, ctype, typ, target, minmax=False, normalized=False):
        if target == 34963 and arr.max() < 65536:
            arr, ctype = arr.astype('<u2'), 5123
        if target == 34962 and typ == 'VEC3' and ctype == 5126 and not minmax:
            packed = np.zeros((len(arr), 4), dtype=np.int8)
            packed[:, :3] = np.rint(np.clip(arr, -1, 1) * 127).astype(np.int8)
            view = self._view(packed.tobytes(), target)
            self.views[view]['byteStride'] = 4
            self.accessors.append({'bufferView': view, 'componentType': 5120, 'count': len(arr),
                                   'type': 'VEC3', 'normalized': True})
            return len(self.accessors) - 1
        return super()._acc(arr, ctype, typ, target, minmax, normalized)


class Bird:
    def __init__(self):
        self.parts = {}
        self.tallies = {}

    def add(self, group, material, pos, faces, color):
        pos = np.asarray(pos, dtype=float).reshape(-1, 3)
        color = np.asarray(color, dtype=float).reshape(-1, 3)
        color = np.broadcast_to(color, pos.shape).copy()
        self.parts.setdefault(material, []).append((pos, np.asarray(faces).reshape(-1, 3), np.clip(color, 0, 1)))
        self.tallies[group] = self.tallies.get(group, 0) + len(faces)

    def mesh(self, name):
        glb = CompactGLB()
        prims = []
        for mat, parts in self.parts.items():
            pos, faces, color = [], [], []
            offset = 0
            for p, f, c in parts:
                pos.append(p)
                faces.append(f + offset)
                color.append(c)
                offset += len(p)
            prims.append((np.concatenate(pos), np.concatenate(faces).reshape(-1), np.concatenate(color), mat))
        glb.node(name, prims, {'fieldMarks': self.tallies, 'status': 'TEST_ONLY'})
        return glb


def join_silhouette(c):
    points, faces, offset = [], [], 0
    for part in ('body', 'neck', 'head'):
        p, f = tube(c[part], sides=40, subdivisions=7)
        points.extend(p.tolist())
        faces.extend((f + offset).tolist())
        offset += len(p)
    mesh = bpy.data.meshes.new('Silhouet')
    mesh.from_pydata(points, [], faces)
    obj = bpy.data.objects.new('Silhouet', mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    mesh.remesh_voxel_size = .0021
    bpy.ops.object.voxel_remesh()
    mod = obj.modifiers.new('Zachte hals- en schouderovergang', 'SMOOTH')
    mod.factor, mod.iterations = .75, 4
    bpy.ops.object.modifier_apply(modifier=mod.name)
    mod = obj.modifiers.new('Mobiele geometrie', 'DECIMATE')
    mod.ratio = .205
    bpy.ops.object.modifier_apply(modifier=mod.name)
    mesh = obj.data
    mesh.calc_loop_triangles()
    p = np.zeros(len(mesh.vertices) * 3, np.float32)
    f = np.zeros(len(mesh.loop_triangles) * 3, np.int32)
    mesh.vertices.foreach_get('co', p)
    mesh.loop_triangles.foreach_get('vertices', f)
    bpy.data.objects.remove(obj, do_unlink=True)
    return p.astype(float).reshape(-1, 3), f.reshape(-1, 3)


def plume_tint(c, part):
    if c['name'] != 'Koereiger':
        return np.asarray(c['white']) - [.035, .031, .025]
    return np.asarray({
        'crown': (.81, .62, .43),
        'breast': (.86, .70, .52),
        'back': (.83, .67, .48),
    }[part])


def contour_marks(p, n, c):
    """Directional short feather edges and barb relief in object space."""
    x, y, z = p.T
    stretch = c['eye'][1]
    head = smooth((y / stretch - .83) / .16)
    front = smooth((n[:, 0] - .15) / .55)
    u = (x * (1-front) + abs(z) * front) * (92 + 65*head) + .13*np.sin(y*240 + z*321)
    v = (y + x*(.24 - .25*front)) * (112 + 73*head) + .075*np.sin(u*2.7 + z*225)
    row = np.floor(v)
    tip = np.abs((u + .50 * (row % 2)) % 1 - .5) * 2
    edge = (v-row) - (.76 - .28 * tip**2)
    seam = np.exp(-(edge/.115)**2)
    vanes = np.sin(u * 18 + .67*np.sin(v*3.5))
    grain = np.sin(x * 3510 + z*3150) * np.sin(y*2680 + x*645)
    relief = ((.00027 - .00012*head)*(.42-seam) + .000043*vanes + .000034*grain)
    shade = .008 * vanes + .007 * grain - .046*seam
    return relief, shade


def breeding_wash(p, c):
    x, y, z = p.T
    ex, ey, _, _ = c['eye']
    crown = np.exp(-((x-ex+.018)/.047)**2) * smooth((y-ey+.002)/.018)
    breast = np.exp(-((y-.279)/.047)**2) * smooth((x-.093)/.052)
    back = np.exp(-((x+.073)/.085)**2 - (z/.049)**2) * smooth((y-.265)/.052)
    return crown, breast, back


def plumage(bird, c, breeding):
    p, f = join_silhouette(c)
    n = normals(p, f.reshape(-1))
    relief, shade = contour_marks(p, n, c)
    x, y, z = p.T
    shadow = np.maximum(0, -n[:, 1]) * .044
    lx, ly, length, height = c['lore']
    face_y = ly - .42 * (x-lx)
    u = (x-lx) / length
    v = (y-face_y) / height
    lore = smooth((1.10 - np.sqrt(u*u + v*v))/.37) * smooth((abs(z)-.005)/.006)
    line = np.exp(-((y-face_y+.004)/.0016)**2) * lore
    tint = np.asarray(c['lore_color']) - (.05*line)[:, None]
    color = np.broadcast_to(np.asarray(c['white']), p.shape).copy()
    if c['name'] == 'Koereiger':
        for name, mask in zip(('crown','breast','back'), breeding_wash(p, c)):
            strength = 1.0 if breeding else 0.13 if name != 'crown' else 0.
            mix = (mask * strength)[:, None]
            color += (plume_tint(c, name) - color) * mix
    color += (shade - shadow)[:, None]
    color = color * (1-lore[:,None]) + tint * lore[:,None]
    p += n * (relief * (1-lore))[:, None]
    bird.add('romp, hals en kop incl. gezichtshuid', 'egret-feather', p, f, color)

    if breeding:
        breeding_plumes(bird, c)


def plume(bird, group, points, width, tint, seed):
    """Tapered ornamental feather with a solid rachis and separated outer barbs."""
    v = curve(points, 6)
    along = np.linspace(0, 1, len(v))[:, None]
    across = np.linspace(-1, 1, 7)[None, :]
    directions = unit(np.gradient(v, axis=0))
    spread = unit(np.cross(directions, np.array([0.3, .4, 1.])))
    top = unit(np.cross(spread, directions))
    edge = np.sin(across*17 + along*seed)**3 * .15
    shape = np.maximum(.016, np.sin(np.pi*along)**.80 * (1-.56*along))
    extrusion = spread[:, None, :] * (width * shape * (1+edge) * across)[...,None]
    ridge = top[:, None, :] * ((.0011 * shape) * (1-across**2))[...,None]
    p = v[:,None] + extrusion + ridge
    barb_tone = (.021*np.sin(along*201 - abs(across)*4 + seed) - .021*abs(across)**2)[...,None]
    color = np.asarray(tint) + barb_tone
    f = triangles(len(v), across.shape[1])
    bird.add(group, 'egret-feather', p, f, color)


def breeding_plumes(bird, c):
    little = c['name'] == 'Kleine Zilverreiger'
    for side in (-1, 1):
        for i in range(5):
            s = (i+.65) * side
            if little:
                y = .376 - .005*i
                points = [(.064, y, .004*s), (.100,.341-.004*i,.008*s),
                          (.100,.297-.004*i,.010*s), (.085,.264-.004*i,.008*s)]
            else:
                y = .304 - .005*i
                points = [(.112, y, .004*s), (.147,.278-.004*i,.007*s),
                          (.143,.242-.004*i,.009*s), (.122,.220-.004*i,.009*s)]
            plume(bird, 'verlengde borstveren', points, .0046, plume_tint(c, 'breast'), 22+i)
        for i in range(6):
            s = (i+.7)*side
            if little:
                points = [(-.022,.407-.005*i,.008*s), (-.093,.393-.006*i,.009*s),
                          (-.171,.346-.005*i,.008*s), (-.228,.294-.003*i,.006*s)]
            else:
                points = [(-.034,.311-.003*i,.007*s), (-.092,.303-.003*i,.010*s),
                          (-.153,.266-.003*i,.009*s), (-.204,.234-.003*i,.007*s)]
            plume(bird, 'verlengde mantelveren', points, .006, plume_tint(c, 'back'), 38+i)
    if little:
        plume(bird, 'twee witte sierveren in de nek',
              [(.094,.512,.006),(.061,.517,.011),(.005,.493,.012),(-.045,.464,.018)],
              .0041, [.93,.927,.93], 66)
        plume(bird, 'twee witte sierveren in de nek',
              [(.101,.515,-.004),(.063,.510,-.010),(.009,.484,-.016),(-.063,.448,-.025)],
              .0045, [.947,.944,.935], 51)
    else:
        for i in range(5):
            z = (i-2) * .007
            plume(bird, 'okerkleurige kruinveren',
                  [(.143,.385,z),(.120,.395,z),(.100,.386,z*.90),(.081,.369,z*.78)],
                  .0041, plume_tint(c, 'crown'), 53+i)


def feather(start, end, width, surface, base_color, strength=1., seed=0, dorsal=False, side=1):
    """Asymmetrische, bolle vaan met nerf, fijne baarden en een zachte ronde punt."""
    t = np.linspace(0, 1, 14)[:, None]
    u = np.linspace(-1, 1, 7)[None, :]
    axis = np.asarray(end) - start
    cross = unit(np.array([-axis[1], axis[0]]))
    profile = (0.40 + 0.60*smooth(t/.30)) * np.sqrt(np.maximum(.012, 1 - (np.maximum(t-.73, 0)/.274)**2))
    dev = (u + .12*u**2)*width*profile
    long = np.asarray(start)[None, None, :] + t[..., None]*axis
    points = long + dev[..., None]*cross
    x, y = points[..., 0], points[..., 1]
    core = np.clip(1-u*u,0,1)
    shaft = np.exp(-(u/.13)**2)
    barbs = np.sin((t - .067*abs(u))*154 + seed*.61)
    tone = .013 * barbs + .022 * shaft + .027*np.sin(seed*1.72) - .040 * abs(u)**2.1
    relief = strength*(.0011 + .0021*core + .0007*shaft + .00042*barbs)*smooth(t/.35)
    relief += .0008*smooth((t-.52)/.48)*(1-u*u)
    z = surface(x, y) + relief
    pos = np.stack([x,z,y] if dorsal else [x,y,z*side], axis=-1)
    reverse = not dorsal and side > 0
    f = triangles(len(t), u.shape[1], reverse=reverse)
    c = np.clip(np.asarray(base_color)[None,None,:] + tone[...,None]*np.array([.88,1.,1.16]),0,1)
    return pos.reshape(-1, 3), f, c.reshape(-1, 3)


def wings(bird, c):
    wing = np.asarray(c['wing'])
    profile = np.asarray(c['body'])
    little = c['name'].startswith('Kleine')
    def flank(x, y, lift=0):
        shape_y = np.interp(x, profile[:, 0], profile[:, 1])
        ry = np.interp(x, profile[:, 0], profile[:, 3])
        rz = np.interp(x, profile[:, 0], profile[:, 4])
        section = np.sqrt(np.maximum(.045, 1-((y-shape_y)/np.maximum(.022, ry))**2))
        return rz*section + .002 + lift
    for side in (-1, 1):
        for row, count in enumerate((10, 11, 10, 9)):
            for i in range(count):
                q = i/(count-1)
                shoulder, mantle, middle, taper, rump, tip = wing
                if row == 0:
                    start = (shoulder*.80 + middle*.20) * (1-q) + taper*q
                    end = (taper + np.array([-.018, -.047]))*(1-q) + tip*q
                    w = .0104 if little else .0109
                elif row == 1:
                    start = shoulder*(1-q) + (taper + np.array([.006,.010]))*q
                    end = (middle + np.array([.013,-.051]))*(1-q) + (rump + np.array([.016,-.016]))*q
                    w = .0105
                elif row == 2:
                    start = mantle*(1-q) + (taper + np.array([.020,.003]))*q
                    end = (middle + np.array([.012,-.038]))*(1-q) + (rump + np.array([.030,-.002]))*q
                    w = .0095
                else:
                    start = (mantle + np.array([.006,-.013]))*(1-q) + (taper + np.array([.018,.002]))*q
                    end = (middle + np.array([.017,-.022]))*(1-q) + (rump + np.array([.054,.010]))*q
                    w = .009
                wiggle = (math.sin((i+row*13)*2.7 + side) * .0017)
                start += [wiggle, -wiggle*.55]
                end += [wiggle*1.6, wiggle]
                lift = .003 + row*.0024
                feather_color = np.asarray(c['white']) - np.array([.063, .056, .034]) + row * .013
                p,f,col = feather(start, end, w, lambda x,y: flank(x,y,lift), feather_color,
                                  seed=11*row+i+side, side=side)
                bird.add(('gevouwen slagpennen','grote dekveren','middelste dekveren','schouderveren')[row],
                         'egret-feather',p,f,col)


def tail(bird,c):
    x,y,l,w,slope = c['tail']
    tint = np.asarray(c['white']) - [.065,.063,.050]
    for i in range(12):
        s = (i-5.5)/5.5
        a = np.array([x, s*w*.66])
        b = np.array([x-l*(1-.18*abs(s)),s*w])
        def top(cx, z):
            return y + slope*(x-cx)/l + .008*(1-abs(s)) + .005*np.maximum(0,1-(z/w)**2)
        p,f,col = feather(a,b,.008,top,tint,seed=i,dorsal=True)
        bird.add('gelaagde korte staart','egret-feather',p,f,col)


def eye_and_face(bird,c):
    for side in (-1,1):
        ex,ey,ez,r=c['eye']
        ring=36
        a=np.linspace(0,2*np.pi,ring,endpoint=False)[None,:]
        rr=np.array([.001,.31,.43,.48,.60,.75,.88,1.,1.15,1.31])[:,None]
        z=side*(ez + .0013 + r*.40*np.sqrt(np.maximum(0.,1.03-rr**2)))
        q=np.stack([ex + r*rr*np.cos(a),ey + r*.89*rr*np.sin(a),np.broadcast_to(z,(len(rr),ring))],axis=-1)
        f=triangles(len(rr),ring,True,reverse=side<0)
        radial=.042*np.sin(a*26 + np.sin(a*11)*.4)+.035*np.cos(a*17)
        pupil=(.028,.024,.021)
        iris=(.73,.609,.338) if c['name']=='Koereiger' else (.665,.595,.347)
        limbus=(.172,.152,.093)
        colors=[]
        for j,rho in enumerate(rr[:,0]):
            if rho<.43: base=np.array(pupil)
            elif rho<.88: base=np.array(iris)*(1-.18*abs(rho-.63))
            else: base=np.array(limbus if rho<1.10 else c['lore_color'])
            colors.append(base+radial.T*np.array([1.,.86,.52])*(.75 if .43<=rho<.88 else .15))
        bird.add('oog met pupil, iristekening en oogrand','egret-ocular',q,f,np.array(colors))


def bill(bird,c):
    x,y,length,height,width,drop=c['bill']
    theta=np.linspace(0,2*np.pi,22,endpoint=False)[None,:]
    t=np.linspace(0.,1.,23)[:,None]
    for upper in (True,False):
        blend=np.maximum(.0018,(1-t)**.91)
        spine=y+drop*t+.0023*np.sin(t*np.pi)
        half=.54+.46*np.abs(np.cos(theta))
        section_y=np.where(np.cos(theta)>0, height*(.69 if upper else .09),height*(.18 if upper else .59))
        px=np.broadcast_to(x+t*length,(len(t),theta.size))
        dy=np.cos(theta)*section_y*blend
        py=spine+dy+(1 if upper else -1)*.00074*(1-t)*half
        pz=np.sin(theta)*width*blend*(.96 if upper else .82)
        tone=.06*np.exp(-((np.cos(theta)-.75)/.24)**2)-.075*np.exp(-(np.cos(theta)/.20)**2)
        keratin=.018*np.sin(t*66 + np.cos(theta)*3.1)
        base=np.asarray(c['bill_color'])
        tip=np.asarray(c['tip_color'])
        ramp=smooth((t-.28)/.72)[...,None]
        color=base*(1-ramp)+tip*ramp+ (tone+keratin)[...,None]
        pos=np.stack([px,py,pz],axis=-1)
        f=triangles(len(t),theta.size,True)
        bird.add('boven- en ondersnavel', 'egret-bill',pos,f,color)
    for side in (-1,1):
        mid=x+length*.21
        dark=np.asarray(c['bill_color'])*.53
        aperture=[(mid-.0045,y+height*.18,side*width*.77,.00038,.00020),
                  (mid,y+height*.18,side*width*.84,.00083,.00057),
                  (mid+.0065,y+height*.13,side*width*.73,.00035,.00016)]
        p,f=tube(aperture,12,4)
        bird.add('neusopening','egret-bill',p,f,dark)


def legs(bird,c):
    for side in (-1,1):
        knee,hock,foot=np.asarray(c['leg'])*[1,1,side]
        stride = .024 if side>0 else -.031
        hock+=np.array([stride*.34,0.,0.])
        foot+=np.array([stride,0.,.003*side])
        w=c['leg_width']
        dark=np.asarray(c['leg_color'])
        yellow=np.asarray(c['foot_color'])
        hip_prof=[[*knee,w*1.98,w*1.82],[*(knee*.68+hock*.32),w*1.85,w*1.78],
                  [*(knee*.48+hock*.52),w*1.10,w*1.02],[*hock,w*.9,w]]
        p,f=tube(hip_prof,14,4)
        transition=smooth((p[:,1]-hock[1]-.027)/.059)[:,None]
        color=transition*np.asarray(c['white'])+(1-transition)*dark
        bird.add('bevederde bovenzijde en spronggewricht','egret-skin',p,f,color)
        ankle=[foot[0]+.004,.012,foot[2]]
        lower=[[*hock,w*.96,w],[*(hock*.57+foot*.43),w*.70,w*.70],
               [*foot,w*.65,w*.65],[*ankle,w*.73,w*.76]]
        scale=lambda v,a: 1 + .055*np.cos((v[:,1:2]+.002*np.sin(a*3))*1200)*(.62+.38*np.cos(2*a))
        p,f=tube(lower,14,10,scale)
        accents=(.024*np.cos(p[:,1]*1170+p[:,2]*239)+.017*np.sin(p[:,0]*701-p[:,2]*510))[:,None]
        blend=smooth((.026-p[:,1])/.016)[:,None]
        bird.add('geschubde loopbenen','egret-skin',p,f,dark+(yellow-dark)*blend+accents)
        reach=c['toes']
        for toe,(fore,spread) in enumerate(((.86,-.46),(1,0),(.82,.56),(-.49,-.19))):
            toe_end=np.array([ankle[0]+fore*reach,.0046,ankle[2]+spread*reach*side])
            root=np.array(ankle)+[.002 if toe<3 else -.002,0,.0013*(toe-1)*side]
            path=[[*root,w*.52,w*.54],[*(root*.70+toe_end*.30+[0,.002,0]),w*.45,w*.47],
                  [*(root*.35+toe_end*.65+[0,.0014,0]),w*.31,w*.34],[*toe_end,w*.22,w*.23]]
            grooves=lambda v,a: 1+.08*np.cos((v[:,0:1]+v[:,2:3]*.28)*1400)*(.6+.4*np.cos(a)**2)
            p,f=tube(path,11,7,grooves)
            shade=(.028*np.cos((p[:,0]+p[:,2]*.28)*1350)+.03*np.sin(p[:,2]*430+toe))[:,None]
            bird.add('drie vooruit gerichte tenen en achterteen','egret-skin',p,f,yellow+shade)
            d=unit(np.array([fore,0,spread*side]))
            tip=toe_end+d*.012+np.array([0,-.002,0])
            p,f=tube([[*toe_end,w*.24,w*.25],[*(tip*.48+toe_end*.52+[0,.0013,0]),w*.19,w*.17],
                      [*tip,w*.03,w*.03]],9,4)
            bird.add('gebogen klauwpunt','egret-claw',p,f,dark*.73)


def main(out):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    out.mkdir(parents=True,exist_ok=True)
    for species, base in SPECIES.items():
        for season in ('winter', 'breeding'):
            breeding = season == 'breeding'
            c = dict(base)
            if species == 'sp245' and breeding:
                c.update(leg_color=(.54,.48,.35), foot_color=(.62,.54,.36))
            elif species == 'sp082' and breeding:
                c.update(foot_color=(.86,.72,.26), lore_color=(.51,.53,.49))
            bird = Bird()
            plumage(bird, c, breeding)
            tail(bird, c)
            wings(bird, c)
            legs(bird, c)
            bill(bird, c)
            eye_and_face(bird, c)
            g = bird.mesh(c['name'])
            p = out / f'{species}-egret-{season}-detail.glb'
            stage = 'volwassen in broedkleed' if breeding else 'volwassen buiten broedkleed'
            data = g.write(p, {'species': species, 'stage': stage, 'status': 'TEST_ONLY', 'geometry': 'origineel'})
            print(p.name, len(data), sum(bird.tallies.values()), flush=True)
            print(json.dumps(bird.tallies, ensure_ascii=False), flush=True)


if __name__=='__main__':
    args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    main(Path(args[0]).resolve() if args else Path.cwd()/'assets/models3d')
