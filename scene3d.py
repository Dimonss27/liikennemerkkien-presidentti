"""3D version of "Liikennemerkkien presidentti", rendered with Blender (Cycles).

Run inside Blender (the GitHub workflow does this):
    blender -b --factory-startup --python-exit-code 1 --python scene3d.py

Writes PNG frames to build/frames/. Captions, flashes, sound and voice are
added afterwards by compose3d.py.
Environment variable STEP: render only every STEP-th frame (quick preview).
"""
import json
import math
import os

import bmesh
import bpy
from mathutils import Vector, Quaternion

FPS, SECONDS = 24, 14
FRAMES = FPS * SECONDS
STEP = max(1, int(os.environ.get('STEP', '1')))
OUT_DIR = os.path.abspath('build/frames')
os.makedirs(OUT_DIR, exist_ok=True)

STARTS = [0.0, 2.5, 5.5, 8.5, 11.5]
BACKGROUNDS = ['#9ec9ee', '#ffd966', '#ff9f94', '#8fb8f5', '#9ec9ee']
BANGS = [9.2, 9.9, 10.6]
FINAL_POPS = [11.6, 11.9, 12.2]

try:
    with open('build/mouth.json') as fh:
        MOUTH = json.load(fh)
except OSError:
    MOUTH = None


# ---------------------------------------------------------------- helpers ---

def clamp(a):
    return max(0.0, min(1.0, a))


def ease(a):
    a = clamp(a)
    return a * a * (3 - 2 * a)


def back_out(a):
    a = clamp(a)
    c = 2.2
    return 1 + (c + 1) * (a - 1) ** 3 + c * (a - 1) ** 2


def scene_index(t):
    return max(n for n, s in enumerate(STARTS) if t >= s)


def srgb(hex_color):
    def lin(c):
        c /= 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return tuple(lin(int(hex_color[i:i + 2], 16)) for i in (1, 3, 5)) + (1.0,)


MATS = {}


def mat(hex_color, rough=0.45):
    key = (hex_color, rough)
    if key not in MATS:
        m = bpy.data.materials.new('m' + hex_color)
        m.use_nodes = True
        bsdf = m.node_tree.nodes['Principled BSDF']
        bsdf.inputs['Base Color'].default_value = srgb(hex_color)
        bsdf.inputs['Roughness'].default_value = rough
        MATS[key] = m
    return MATS[key]


COLL = bpy.context.scene.collection


def link(ob, parent=None):
    COLL.objects.link(ob)
    if parent is not None:
        ob.parent = parent
    return ob


def empty(name, loc=(0, 0, 0), parent=None):
    ob = bpy.data.objects.new(name, None)
    ob.location = loc
    return link(ob, parent)


def mesh_obj(name, bm, material, loc, rot, scale, parent, smooth):
    for f in bm.faces:
        f.smooth = smooth(f)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    ob.data.materials.append(material)
    ob.location = loc
    ob.rotation_euler = rot
    ob.scale = scale
    return link(ob, parent)


def sphere(name, material, loc, r=1.0, scale=(1, 1, 1), parent=None):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=r)
    return mesh_obj(name, bm, material, loc, (0, 0, 0), scale, parent, lambda f: True)


def cylinder(name, material, loc, r, depth, rot=(0, 0, 0), parent=None, top_at_origin=False):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=48,
                          radius1=r, radius2=r, depth=depth)
    if top_at_origin:
        bmesh.ops.translate(bm, vec=(0, 0, -depth / 2), verts=bm.verts)
    return mesh_obj(name, bm, material, loc, rot, (1, 1, 1), parent,
                    lambda f: len(f.verts) == 4)


def box(name, material, loc, dims, rot=(0, 0, 0), parent=None, bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=dims, verts=bm.verts)
    ob = mesh_obj(name, bm, material, loc, rot, (1, 1, 1), parent, lambda f: False)
    if bevel:
        mod = ob.modifiers.new('bevel', 'BEVEL')
        mod.width = bevel
        mod.segments = 5
        mod.limit_method = 'NONE'
        ob.modifiers.new('smooth', 'WEIGHTED_NORMAL')
    return ob


def prism(name, material, pts, depth, loc=(0, 0, 0), parent=None):
    """A flat shape drawn in the XZ plane (facing the camera), extruded along Y."""
    bm = bmesh.new()
    front = [bm.verts.new((x, -depth / 2, z)) for x, z in pts]
    back = [bm.verts.new((x, depth / 2, z)) for x, z in pts]
    bm.faces.new(front)
    bm.faces.new(list(reversed(back)))
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([front[i], front[j], back[j], back[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mesh_obj(name, bm, material, loc, (0, 0, 0), (1, 1, 1), parent, lambda f: False)


FONT_FILE = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FONT = bpy.data.fonts.load(FONT_FILE) if os.path.exists(FONT_FILE) else None


def text(name, body, material, loc, size, extrude=0.02, parent=None):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = body
    if FONT:
        cu.font = FONT
    cu.size = size
    cu.extrude = extrude
    cu.align_x = 'CENTER'
    cu.align_y = 'CENTER'
    cu.materials.append(material)
    ob = bpy.data.objects.new(name, cu)
    ob.location = loc
    ob.rotation_euler = (math.radians(90), 0, 0)
    return link(ob, parent)


def place_between(ob, a, b):
    a, b = Vector(a), Vector(b)
    d = b - a
    ob.location = (a + b) / 2
    ob.rotation_mode = 'QUATERNION'
    ob.rotation_quaternion = d.to_track_quat('Z', 'Y') if d.length > 1e-6 else Quaternion()
    ob.scale = (1, 1, max(d.length, 1e-3))


# ------------------------------------------------------------- the scene ---

for ob in list(bpy.data.objects):
    bpy.data.objects.remove(ob, do_unlink=True)

INK = '#1d2733'
SKIN = '#f4c29a'
SUIT = '#243554'
DEG90 = math.radians(90)

scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = 24
scene.cycles.use_adaptive_sampling = True
scene.cycles.use_denoising = True
scene.cycles.denoiser = 'OPENIMAGEDENOISE'
scene.cycles.max_bounces = 4
scene.render.use_persistent_data = True
scene.render.resolution_x = 1080
scene.render.resolution_y = 1920
scene.render.resolution_percentage = 60
scene.render.image_settings.file_format = 'PNG'
scene.view_settings.view_transform = 'Standard'

world = bpy.data.worlds.new('world')
scene.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (1, 1, 1, 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.5

cam_data = bpy.data.cameras.new('cam')
cam_data.lens = 52
cam_data.sensor_fit = 'VERTICAL'
cam_data.sensor_height = 36
camera = link(bpy.data.objects.new('camera', cam_data))
camera.rotation_euler = (DEG90, 0, 0)
scene.camera = camera

sun_data = bpy.data.lights.new('sun', 'SUN')
sun_data.energy = 2.6
sun_data.angle = math.radians(8)
sun = link(bpy.data.objects.new('sun', sun_data))
sun.rotation_euler = (math.radians(55), 0, math.radians(25))

floor = box('floor', mat('#8d99a8'), (0, 0, -0.05), (40, 40, 0.1))
# flat colour background: it glows by itself, so no shadows land on it
backdrop_mat = bpy.data.materials.new('backdrop')
backdrop_mat.use_nodes = True
_nodes = backdrop_mat.node_tree.nodes
_nodes.remove(_nodes['Principled BSDF'])
BACKDROP = _nodes.new('ShaderNodeEmission')
BACKDROP.inputs['Strength'].default_value = 1.0
backdrop_mat.node_tree.links.new(BACKDROP.outputs['Emission'],
                                 _nodes['Material Output'].inputs['Surface'])
backdrop = box('backdrop', backdrop_mat, (0, 4, 6), (40, 0.1, 14))
backdrop.visible_shadow = False
icon_mat = bpy.data.materials.new('icons')
icon_mat.use_nodes = True
_inodes = icon_mat.node_tree.nodes
_inodes.remove(_inodes['Principled BSDF'])
ICONS = _inodes.new('ShaderNodeEmission')
icon_mat.node_tree.links.new(ICONS.outputs['Emission'], _inodes['Material Output'].inputs['Surface'])
for row in range(7):                               # press wall: rows of little signs
    for col in range(8):
        x, z = -4.2 + col * 1.2 + (0.6 if row % 2 else 0), 0.4 + row * 1.1
        if (row + col) % 2:
            ic = prism('icon', icon_mat, [(0, 0.3), (0.3, -0.22), (-0.3, -0.22)], 0.02, (x, 3.9, z))
        else:
            ic = cylinder('icon', icon_mat, (x, 3.9, z), 0.27, 0.02, rot=(DEG90, 0, 0))
        ic.visible_shadow = False

# desk with a name plate
desk = empty('desk')
box('desk_top', mat('#8a5a32', 0.6), (0, -0.9, 0.53), (3.0, 1.0, 1.06), parent=desk, bevel=0.06)
text('plate', 'PRESIDENTTI\nTIMO', mat('#ffffff'), (0, -1.42, 0.55), 0.24,
     extrude=0.01, parent=desk)
for side in (-1, 1):                               # microphones
    cylinder('mic_base', mat(INK, 0.3), (0.3 * side, -1.0, 1.08), 0.09, 0.03, parent=desk)
    stand = cylinder('mic_stand', mat('#9aa3ad', 0.25), (0, 0, 0), 0.02, 1.0, parent=desk)
    place_between(stand, (0.3 * side, -1.0, 1.08), (0.2 * side, -0.62, 1.55))
    sphere('mic_head', mat(INK, 0.6), (0.2 * side, -0.6, 1.58), 0.075, scale=(1, 1, 1.3), parent=desk)
MUG = empty('mug', (-1.05, -1.0, 1.06))            # Timo's coffee
cylinder('mug_cup', mat('#ffffff', 0.2), (0, 0, 0.13), 0.12, 0.26, parent=MUG)
cylinder('mug_coffee', mat('#4a2c17', 0.1), (0, 0, 0.255), 0.105, 0.01, parent=MUG)
box('mug_handle', mat('#ffffff', 0.2), (-0.15, 0, 0.13), (0.06, 0.04, 0.16), parent=MUG, bevel=0.02)
text('mug_text', 'TIMO', mat('#1565c0'), (0, -0.125, 0.13), 0.06, extrude=0.005, parent=MUG)

# president: everything above the hips sits in "torso", which can bow
torso = empty('torso', (0, 0, 0.8))
box('body', mat(SUIT), (0, 0, 0.25), (1.3, 0.7, 1.3), parent=torso, bevel=0.25)
prism('shirt', mat('#ffffff'), [(-0.2, 0.9), (0.2, 0.9), (0, 0.35)], 0.02, (0, -0.36, 0), torso)
prism('tie', mat('#1565c0'), [(-0.06, 0.85), (0.06, 0.85), (0.08, 0.45), (0, 0.32), (-0.08, 0.45)],
      0.02, (0, -0.38, 0), torso)
sphere('neck', mat(SKIN), (0, 0, 0.95), 0.18, parent=torso)
head = empty('head', (0, 0, 1.35), torso)
sphere('face', mat(SKIN), (0, 0, 0), 0.45, parent=head)
sphere('hair', mat('#c9ced6'), (0, 0.03, 0.2), 0.47, scale=(1, 1, 0.6), parent=head)
sphere('nose', mat('#eaa985'), (0, -0.46, -0.05), 0.07, parent=head)
for side in (-1, 1):
    sphere('ear', mat(SKIN), (0.44 * side, 0.02, -0.02), 0.1, scale=(0.5, 1, 1.2), parent=head)
    sphere('cheek', mat('#f19b8f', 0.6), (0.27 * side, -0.35, -0.13), 0.08, scale=(1, 0.5, 0.7),
           parent=head)
MOUTH_OB = sphere('mouth', mat('#7a2e2e'), (0, -0.40, -0.22), 0.1, scale=(1.2, 0.6, 0.3), parent=head)
EYES, BROWS = [], []
for side in (-1, 1):
    x = 0.17 * side
    cylinder('rim', mat(INK), (x, -0.44, 0.05), 0.13, 0.02, rot=(DEG90, 0, 0), parent=head)
    cylinder('lens', mat('#ffffff', 0.2), (x, -0.452, 0.05), 0.105, 0.02, rot=(DEG90, 0, 0),
             parent=head)
    EYES.append(sphere('eye', mat(INK), (x, -0.465, 0.05), 0.045, parent=head))
    BROWS.append(box('brow', mat('#8f96a0'), (x, -0.47, 0.22), (0.17, 0.04, 0.04), parent=head))
box('bridge', mat(INK), (0, -0.45, 0.05), (0.1, 0.02, 0.02), parent=head)

SHOULDERS_LOCAL = [Vector((-0.6, 0, 0.8)), Vector((0.6, 0, 0.8))]
ARMS, HANDS = [], []
for side in range(2):
    sphere('shoulder', mat(SUIT), SHOULDERS_LOCAL[side] + Vector((0, 0, 0.8)), 0.17)
    ARMS.append(cylinder('arm', mat(SUIT), (0, 0, 0), 0.14, 1.0))
    HANDS.append(sphere('hand', mat(SKIN), (0, 0, 0), 0.17))
SHOULDER_BALLS = [o for o in bpy.data.objects if o.name.startswith('shoulder')]
FINGER = cylinder('finger', mat(SKIN), (0, 0, 0), 0.05, 1.0)


def make_moose(name, color, parent=None):
    root = empty(name, parent=parent)
    c = mat(color)
    sphere('m_body', c, (0, 0, 0.78), 1.0, scale=(0.55, 0.28, 0.3), parent=root)
    neck = cylinder('m_neck', c, (0, 0, 0), 0.12, 1.0, parent=root)
    place_between(neck, (0.35, 0, 0.85), (0.62, 0, 1.15))
    sphere('m_head', c, (0.74, 0, 1.18), 1.0, scale=(0.25, 0.13, 0.13), parent=root)
    for side in (-1, 1):
        box('m_antler', c, (0.62, 0.1 * side, 1.38), (0.3, 0.04, 0.12),
            rot=(0, math.radians(-20), 0), parent=root)
    legs = []
    for x in (-0.38, -0.2, 0.2, 0.36):
        legs.append(cylinder('m_leg', c, (x, 0, 0.62), 0.06, 0.62, parent=root, top_at_origin=True))
    return root, legs


# signs
SIGN_EYES = {}


def add_eyes(g, key, pts):
    eyes = []
    for x, z in pts:
        white = sphere('s_eye', mat('#ffffff', 0.15), (x, -0.13, z), 0.14, scale=(1, 0.45, 1.1), parent=g)
        pupil = sphere('s_pupil', mat(INK, 0.1), (x, -0.19, z), 0.065, parent=g)
        eyes.append((white, pupil, Vector((x, -0.19, z))))
    SIGN_EYES[key] = eyes


def sign_warning():
    g = empty('warning')
    tri = [(0, 1.0), (0.98, -0.7), (-0.98, -0.7)]
    prism('w_red', mat('#d5232a'), tri, 0.06, parent=g)
    prism('w_yellow', mat('#ffd200'), [(x * 0.72, z * 0.72 - 0.05) for x, z in tri], 0.04,
          (0, -0.04, 0), g)
    m, _ = make_moose('w_moose', INK, parent=g)
    m.location = (-0.12, -0.08, -0.5)
    m.scale = (0.55, 0.15, 0.55)
    add_eyes(g, 0, [(-0.15, 0.47), (0.15, 0.47)])
    return g


def sign_ban():
    g = empty('ban')
    cylinder('b_red', mat('#d5232a'), (0, 0, 0), 1.0, 0.06, rot=(DEG90, 0, 0), parent=g)
    cylinder('b_yellow', mat('#ffd200'), (0, -0.03, 0), 0.78, 0.04, rot=(DEG90, 0, 0), parent=g)
    text('b_50', '50', mat(INK), (0, -0.06, 0), 0.85, extrude=0.03, parent=g)
    add_eyes(g, 1, [(-0.28, 0.5), (0.28, 0.5)])
    return g


ARROW = None


def sign_must():
    global ARROW
    g = empty('must')
    cylinder('u_rim', mat('#ffffff'), (0, 0.01, 0), 1.04, 0.05, rot=(DEG90, 0, 0), parent=g)
    cylinder('u_blue', mat('#1565c0'), (0, -0.02, 0), 1.0, 0.05, rot=(DEG90, 0, 0), parent=g)
    ARROW = empty('arrow', (0, -0.06, 0), g)
    prism('u_head', mat('#ffffff'), [(0, 0.7), (0.42, 0.18), (-0.42, 0.18)], 0.04, parent=ARROW)
    prism('u_shaft', mat('#ffffff'), [(-0.15, 0.2), (0.15, 0.2), (0.15, -0.65), (-0.15, -0.65)],
          0.04, parent=ARROW)
    add_eyes(g, 2, [(-0.55, 0.3), (0.55, 0.3)])
    return g


SIGNS = [sign_warning(), sign_ban(), sign_must()]

MOOSE, MOOSE_LEGS = make_moose('runner', '#5b3a1e')
MOOSE.rotation_euler = (0, 0, math.radians(180))

car = empty('car')
box('c_body', mat('#e8483f'), (0, 0, 0.42), (1.5, 0.75, 0.42), parent=car, bevel=0.12)
box('c_cabin', mat('#bfe6ff', 0.15), (-0.1, 0, 0.78), (0.8, 0.62, 0.38), parent=car, bevel=0.1)
for wx in (-0.48, 0.48):
    for wy in (-0.38, 0.38):
        cylinder('c_wheel', mat(INK, 0.8), (wx, wy, 0.2), 0.2, 0.14, rot=(DEG90, 0, 0), parent=car)


# ------------------------------------------------------------ animation ---

HIDDEN = (0, 0, -50)


def hand_targets(t):
    i = scene_index(t)
    rest_l, rest_r = Vector((-0.65, -0.75, 1.12)), Vector((0.65, -0.75, 1.12))
    if i == 0:
        a = ease((t - 0.2) / 0.6)
        wob = 0.05 * math.sin(t * 4)
        return (rest_l.lerp(Vector((-1.25, -0.25, 2.7 + wob)), a),
                rest_r.lerp(Vector((1.25, -0.25, 2.7 - wob)), a))
    if i == 1:
        p = clamp((t - 2.9) / 1.8) * 3
        pts = [Vector((1.0, -0.5, 3.0)), Vector((1.4, -0.5, 2.2)),
               Vector((0.6, -0.5, 2.2)), Vector((1.0, -0.5, 3.0))]
        k = min(2, int(p))
        up = ease((t - 2.5) / 0.4)
        return rest_l, rest_r.lerp(pts[k].lerp(pts[k + 1], p - k), up)
    if i == 2:
        up = ease((t - 5.6) / 0.4)
        wag = 0.15 * math.sin(2 * math.pi * 3 * (t - 6.0)) if t > 6.0 else 0
        return rest_l, rest_r.lerp(Vector((0.95 + wag, -0.45, 2.75)), up)
    if i == 3:
        lift = min(1.0, min(abs(t - b) for b in BANGS) / 0.3)
        return rest_l, Vector((0.7, -0.75, 1.12 + 0.75 * ease(lift)))
    mug = Vector((-1.05, -1.0, 1.2))
    if t < 12.0:                                       # reach for the coffee
        return rest_l.lerp(mug, ease((t - 11.5) / 0.5)), rest_r
    up = ease((t - 12.0) / 0.5) - ease((t - 13.4) / 0.5)
    return mug.lerp(Vector((-0.75, -0.75, 2.05)), up), rest_r


def update(t, frame):
    i = scene_index(t)
    start = STARTS[i]

    BACKDROP.inputs['Color'].default_value = srgb(BACKGROUNDS[i])
    camera.location = (0, -10 + 0.5 * ease((t - start) / 2.5), 3.1)

    # president
    bow = math.radians(28) * math.sin(math.pi * clamp((t - 12.6) / 1.2)) if i == 4 else 0
    torso.location = (0, 0, 0.8 + 0.02 * math.sin(t * 5))
    torso.rotation_euler = (bow, 0, 0)
    m = MOUTH[frame] if MOUTH else abs(math.sin(t * 10)) * 0.75
    MOUTH_OB.scale = (1.2, 0.6, 0.15 + 0.85 * m)
    head.rotation_euler = (0.15 * m - 0.05, math.radians(6) * math.sin(t * 1.7),
                           math.radians(5) * math.sin(t * 1.3))
    since = t - start                                   # springy squash at each new scene
    k = 0.07 * math.sin(12 * since) * math.exp(-6 * since)
    torso.scale = (1 + k, 1 + k, 1 - k)

    # where Timo looks
    look = [(0, 0), (0.03, 0.03), (0.03, 0.035), (0.03, -0.03), (-0.02, 0.0)][i]
    if i == 1 and 3.0 < t < 5.5:
        look = (max(-0.04, min(0.04, (3.6 - 7.2 * (t - 3.0) / 2.5) / 60)), -0.03)
    if int(t / 0.9) % 3 == 2 and i not in (1, 2):       # quick glances at the camera
        look = (0, 0)
    blink = frame % 70 < 3
    for e, side in zip(EYES, (-1, 1)):
        e.location = (0.17 * side + look[0], -0.465, 0.05 + look[1])
        e.scale = (1, 1, 0.15 if blink else 1)
    stern = math.radians(18) if i in (2, 3) else 0
    BROWS[0].rotation_euler = (0, -stern, 0)
    BROWS[1].rotation_euler = (0, stern, 0)
    for b, side in zip(BROWS, (-1, 1)):
        b.location = (0.17 * side, -0.47, 0.22 + 0.05 * m)

    bpy.context.view_layer.update()
    shoulders = [torso.matrix_world @ s for s in SHOULDERS_LOCAL]
    for ball, s in zip(SHOULDER_BALLS, shoulders):
        ball.location = s
    for arm, hand, s, target in zip(ARMS, HANDS, shoulders, hand_targets(t)):
        place_between(arm, s, target)
        hand.location = target
    if i == 2:
        tip = HANDS[1].location
        place_between(FINGER, tip + Vector((0, 0, 0.1)), tip + Vector((0, 0, 0.38)))
    else:
        FINGER.location = HIDDEN

    # desk shakes when banged
    shake = 0
    for b in BANGS:
        if 0 <= t - b < 0.2:
            shake = 0.04 * math.sin((t - b) * 90) * (1 - (t - b) / 0.2)
    desk.location = (0, 0, shake)

    # signs
    bob = 0.06 * math.sin(t * 3)
    for n, g in enumerate(SIGNS):
        g.rotation_euler = (0, 0, math.radians(8) * math.sin(t * 2 + n))
        if i in (0, 4):
            pop = back_out(t / 0.5) if i == 0 else back_out((t - FINAL_POPS[n]) / 0.4)
            g.location = (-1.35 + 1.35 * n, 0.6, 3.65 + 0.06 * math.sin(t * 3 + n))
            g.scale = [max(1e-4, 0.5 * pop)] * 3
        elif i == n + 1:
            g.location = (0, 0.6, 3.75 + bob)
            g.scale = [max(1e-4, back_out((t - start) / 0.45))] * 3
        else:
            g.location = HIDDEN
    ARROW.location = (0, -0.06, 0.08 * abs(math.sin(t * 6)))

    # living signs: blinking, looking, reacting
    for n, g in enumerate(SIGNS):
        scared = n == 0 and 3.0 < t < 5.5
        if scared:                                      # trembles while the moose runs
            g.location.x += 0.03 * math.sin(t * 70)
        if n == 1 and 6.0 < t < 7.2:                    # shakes "no, no, no" with the finger
            g.rotation_euler = (0, 0, 0.45 * math.sin(2 * math.pi * 3 * (t - 6.0)) * (1 - (t - 6.0) / 1.2))
        if n == 2 and i == 3:                           # jumps at every desk bang
            for b in BANGS:
                dt = t - b
                if 0 <= dt < 0.35:
                    g.location.z += 0.35 * math.sin(math.pi * dt / 0.35)
                if 0.35 <= dt < 0.5:
                    sq = 0.12 * math.sin(math.pi * (dt - 0.35) / 0.15)
                    g.scale = (g.scale[0] * (1 + sq), g.scale[1], g.scale[2] * (1 - sq))
        if scared:
            px, pz = max(-0.05, min(0.05, (3.6 - 7.2 * (t - 3.0) / 2.5) / 40)), -0.05
        elif n == 1 and 6.0 < t < 7.2:
            px, pz = 0.05, -0.02
        elif i in (0, 4):
            px, pz = 0.04 * math.sin(t * 2 + n), -0.04
        else:
            px, pz = 0.0, -0.05 if int(t) % 2 else 0.0
        sign_blink = (frame + 23 * n) % 80 < 3 or (n == 2 and any(0 <= t - b < 0.15 for b in BANGS))
        for white, pupil, base in SIGN_EYES[n]:
            wide = 1.3 if scared else 1.0
            white.scale = (wide, 0.45, (0.1 if sign_blink else 1.1) * wide)
            pupil.location = base + Vector((px, 0, pz))
            pupil.scale = (1, 1, 0.1 if sign_blink else 1)

    # press wall picks up a lighter shade of the scene colour
    r, gg, bb, _ = srgb(BACKGROUNDS[i])
    ICONS.inputs['Color'].default_value = (r + (1 - r) * 0.45, gg + (1 - gg) * 0.45, bb + (1 - bb) * 0.45, 1)

    # coffee mug follows Timo's left hand when he lifts it
    if i == 4 and t >= 12.0:
        hand = HANDS[0].location
        MUG.location = hand + Vector((0.05, -0.12, -0.12))
    else:
        MUG.location = (-1.05, -1.0, 1.06)

    # moose runs past in the "kolmio" scene
    if i == 1 and 3.0 < t < 5.5:
        MOOSE.location = (3.6 - 7.2 * (t - 3.0) / 2.5, -2.0, 0)
        for n, leg in enumerate(MOOSE_LEGS):
            leg.rotation_euler = (0, 0.6 * math.sin(t * 18 + n * math.pi / 2), 0)
    else:
        MOOSE.location = HIDDEN

    # car speeds in and brakes in the "ei saa" scene
    if i == 2:
        car.location = (-4.5 + 5.9 * ease((t - 5.8) / 0.9), -2.1, 0)
        brake = math.sin(math.pi * clamp((t - 6.6) / 0.35))
        car.rotation_euler = (0, math.radians(5) * brake, 0)
    else:
        car.location = HIDDEN


for f in range(0, FRAMES, STEP):
    update(f / FPS, f)
    scene.render.filepath = os.path.join(OUT_DIR, f'{f:04d}.png')
    bpy.ops.render.render(write_still=True)
    print(f'frame {f + 1}/{FRAMES}', flush=True)
