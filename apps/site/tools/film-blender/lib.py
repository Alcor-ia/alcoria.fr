import bpy, math, random, time, os
from mathutils import Vector, Euler
import numpy as np
from shapely.geometry import Polygon
from shapely.ops import unary_union

ROOT = os.path.dirname(os.path.abspath(__file__))
A = lambda n: os.path.join(ROOT, 'assets', n)


def srgb(h, a=1.0):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*c, a)


NUIT, OR, PAPIER, ORPALE, ENCRE = srgb('#0E1733'), srgb('#FABB3C'), srgb('#EFEDE8'), srgb('#F6E7BD'), srgb('#151514')


def reset(samples=160, w=1920, h=1080):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = s.cycles
    c.device = 'CPU'
    c.samples = samples
    c.use_adaptive_sampling = True
    c.adaptive_threshold = 0.02
    c.use_denoising = True
    try:
        c.denoiser = 'OPENIMAGEDENOISE'
    except Exception as e:
        print('denoiser', e)
    c.max_bounces = 6
    c.diffuse_bounces = 2
    c.glossy_bounces = 4
    c.transmission_bounces = 6
    c.volume_bounces = 0
    c.caustics_reflective = False
    c.caustics_refractive = False
    c.sample_clamp_indirect = 6
    c.volume_step_rate = 4
    s.render.resolution_x, s.render.resolution_y = w, h
    s.render.threads_mode = 'AUTO'
    s.render.image_settings.file_format = 'PNG'
    s.view_settings.view_transform = 'AgX'
    try:
        s.view_settings.look = 'AgX - Medium High Contrast'
    except Exception:
        pass
    world = bpy.data.worlds.new('w')
    s.world = world
    world.use_nodes = True
    return s


def world_gradient(top='#070b1c', horizon='#16224a', strength=1.0):
    nt = bpy.context.scene.world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld')
    bg = nt.nodes.new('ShaderNodeBackground')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    mp = nt.nodes.new('ShaderNodeMapRange')
    mp.inputs['From Min'].default_value = -0.05
    mp.inputs['From Max'].default_value = 0.6
    ramp.color_ramp.elements[0].color = srgb(horizon)
    ramp.color_ramp.elements[1].color = srgb(top)
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    nt.links.new(sep.outputs['Z'], mp.inputs['Value'])
    nt.links.new(mp.outputs[0], ramp.inputs[0])
    nt.links.new(ramp.outputs[0], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = strength
    nt.links.new(bg.outputs[0], out.inputs['Surface'])


def mat(name, color=PAPIER, rough=0.5, metal=0.0, emit=None, emit_strength=0.0, trans=0.0, coat=0.0, alpha=1.0, ior=1.45, sheen=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = color
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Transmission Weight'].default_value = trans
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = 0.08
    b.inputs['IOR'].default_value = ior
    b.inputs['Alpha'].default_value = alpha
    b.inputs['Sheen Weight'].default_value = sheen
    if emit is not None:
        b.inputs['Emission Color'].default_value = emit
        b.inputs['Emission Strength'].default_value = emit_strength
    return m


def emission(name, color, strength):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    e = nt.nodes.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = color
    e.inputs['Strength'].default_value = strength
    nt.links.new(e.outputs[0], o.inputs['Surface'])
    return m


def fresnel_shell(name, color, strength=2.0, power=3.0, base_alpha=0.0):
    """Transparent shell that glows at grazing angles (domes, membranes)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    mix = nt.nodes.new('ShaderNodeMixShader')
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    e = nt.nodes.new('ShaderNodeEmission')
    lw = nt.nodes.new('ShaderNodeLayerWeight')
    lw.inputs['Blend'].default_value = 0.25
    pw = nt.nodes.new('ShaderNodeMath')
    pw.operation = 'POWER'
    pw.inputs[1].default_value = power
    ad = nt.nodes.new('ShaderNodeMath')
    ad.operation = 'ADD'
    ad.inputs[1].default_value = base_alpha
    ad.use_clamp = True
    e.inputs['Color'].default_value = color
    e.inputs['Strength'].default_value = strength
    nt.links.new(lw.outputs['Facing'], pw.inputs[0])
    nt.links.new(pw.outputs[0], ad.inputs[0])
    nt.links.new(ad.outputs[0], mix.inputs['Fac'])
    nt.links.new(tr.outputs[0], mix.inputs[1])
    nt.links.new(e.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], o.inputs['Surface'])
    return m


def image_mat(name, path, emit=1.0, rough=0.4):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(path)
    t.extension = 'CLIP'
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    nt.links.new(t.outputs['Color'], b.inputs['Emission Color'])
    nt.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
    b.inputs['Emission Strength'].default_value = emit
    b.inputs['Roughness'].default_value = rough
    return m


def floor_mat(name='sol', base='#0a1230', rough=0.16, grid=4.0, line='#2b3d7a', line_strength=0.6):
    """Dark polished floor with a faint luminous grid and roughness variation."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(base)
    b.inputs['Metallic'].default_value = 0.0
    b.inputs['Coat Weight'].default_value = 1.0
    b.inputs['Coat Roughness'].default_value = 0.06
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(geo.outputs['Position'], sep.inputs[0])
    lines = []
    for ax in 'XY':
        mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 1 / grid
        fr = nt.nodes.new('ShaderNodeMath'); fr.operation = 'FRACT'
        sub = nt.nodes.new('ShaderNodeMath'); sub.operation = 'SUBTRACT'; sub.inputs[1].default_value = 0.5
        ab = nt.nodes.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'
        gt = nt.nodes.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.5 - 0.012 / grid * 4
        nt.links.new(sep.outputs[ax], mul.inputs[0]); nt.links.new(mul.outputs[0], fr.inputs[0]); nt.links.new(fr.outputs[0], sub.inputs[0])
        nt.links.new(sub.outputs[0], ab.inputs[0]); nt.links.new(ab.outputs[0], gt.inputs[0])
        lines.append(gt)
    mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'
    nt.links.new(lines[0].outputs[0], mx.inputs[0]); nt.links.new(lines[1].outputs[0], mx.inputs[1])
    b.inputs['Emission Color'].default_value = srgb(line)
    ms = nt.nodes.new('ShaderNodeMath'); ms.operation = 'MULTIPLY'; ms.inputs[1].default_value = line_strength
    nt.links.new(mx.outputs[0], ms.inputs[0]); nt.links.new(ms.outputs[0], b.inputs['Emission Strength'])
    noise = nt.nodes.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value = 0.35; noise.inputs['Detail'].default_value = 6
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = rough * 0.5; mr.inputs['To Max'].default_value = rough * 2.2
    nt.links.new(noise.outputs['Fac'], mr.inputs['Value']); nt.links.new(mr.outputs[0], b.inputs['Roughness'])
    return m


def cells_mat(name, color='#6f8cff', hot='#F6E7BD', strength=3.0, scale=7.0):
    """Emissive wall of small data cells, a few of them warm."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale, scale, scale * 2.4)
    br = nt.nodes.new('ShaderNodeTexBrick')
    br.inputs['Color1'].default_value = (0.02, 0.02, 0.02, 1); br.inputs['Color2'].default_value = (1, 1, 1, 1); br.inputs['Mortar'].default_value = (0, 0, 0, 1)
    br.inputs['Scale'].default_value = 1.0; br.inputs['Mortar Size'].default_value = 0.035; br.inputs['Bias'].default_value = -0.35
    br.inputs['Brick Width'].default_value = 0.5; br.inputs['Row Height'].default_value = 0.25
    vor = nt.nodes.new('ShaderNodeTexWhiteNoise'); vor.noise_dimensions = '3D'
    sn = nt.nodes.new('ShaderNodeVectorMath'); sn.operation = 'SNAP'; sn.inputs[1].default_value = (0.5, 0.5, 0.25)
    gt = nt.nodes.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.9
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    mix.inputs['A'].default_value = srgb(color); mix.inputs['B'].default_value = srgb(hot)
    mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = strength
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs[0], br.inputs['Vector'])
    nt.links.new(mp.outputs[0], sn.inputs[0]); nt.links.new(sn.outputs[0], vor.inputs['Vector']); nt.links.new(vor.outputs['Value'], gt.inputs[0])
    nt.links.new(gt.outputs[0], mix.inputs['Factor']); nt.links.new(mix.outputs['Result'], e.inputs['Color'])
    nt.links.new(br.outputs['Fac'], mul.inputs[0]) if False else nt.links.new(br.outputs['Color'], mul.inputs[0])
    nt.links.new(mul.outputs[0], e.inputs['Strength']); nt.links.new(e.outputs[0], o.inputs['Surface'])
    return m


def link(o):
    bpy.context.scene.collection.objects.link(o)
    return o


def smooth(o, angle=40):
    me = o.data
    for p in me.polygons:
        p.use_smooth = True
    try:
        me.set_sharp_from_angle(angle=math.radians(angle))
    except Exception:
        pass


def box(name, size, loc, material, bevel=0.05, seg=5, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel > 0:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'
    o.data.materials.append(material)
    smooth(o)
    return o


def cyl(name, r, depth, loc, material, rot=(0, 0, 0), verts=96, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, vertices=verts, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    if bevel > 0:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 4; b.limit_method = 'ANGLE'
    o.data.materials.append(material)
    smooth(o)
    return o


def torus(name, R, r, loc, material, rot=(0, 0, 0), seg=128, mseg=24):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=seg, minor_segments=mseg, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.data.materials.append(material)
    smooth(o, 80)
    return o


def sphere(name, r, loc, material, sub=4):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, subdivisions=sub, location=loc)
    o = bpy.context.object
    o.name = name
    o.data.materials.append(material)
    smooth(o, 80)
    return o


def plane(name, sx, sy, loc, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = (sx, sy, 1)
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(material)
    return o


def rounded_card(name, w, h, loc, material, radius=0.08, thick=0.012, rot=(0, 0, 0)):
    """Rounded rectangle slab in the XZ plane (faces -Y)."""
    n = 10
    pts = []
    for cx, cy, a0 in [(w / 2 - radius, h / 2 - radius, 0), (-w / 2 + radius, h / 2 - radius, 90), (-w / 2 + radius, -h / 2 + radius, 180), (w / 2 - radius, -h / 2 + radius, 270)]:
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((cx + radius * math.cos(a), cy + radius * math.sin(a)))
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '2D'
    cu.fill_mode = 'BOTH'
    sp = cu.splines.new('POLY')
    sp.points.add(len(pts) - 1)
    for p, (x, y) in zip(sp.points, pts):
        p.co = (x, y, 0, 1)
    sp.use_cyclic_u = True
    cu.extrude = thick / 2
    cu.bevel_depth = min(thick / 2, 0.004)
    cu.bevel_resolution = 2
    o = link(bpy.data.objects.new(name, cu))
    o.data.materials.append(material)
    o.location = loc
    o.rotation_euler = Euler((math.radians(90) + rot[0], rot[1], rot[2]))
    return o


def text(name, body, loc, size=0.1, material=None, font='sora-500', align='LEFT', rot=(math.radians(90), 0, 0), extrude=0.0, parent=None, spacing=1.0):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = body
    cu.font = bpy.data.fonts.load(A(font + '.ttf'), check_existing=True)
    cu.size = size
    cu.align_x = align
    cu.extrude = extrude
    cu.space_character = spacing
    cu.resolution_u = 6
    o = link(bpy.data.objects.new(name, cu))
    o.location = loc
    o.rotation_euler = rot
    if material:
        o.data.materials.append(material)
    if parent:
        o.parent = parent
    return o


# ---------- Alco ----------

def _blade(k, steps=96):
    corners = [(16, 16), (84, 16), (84, 84), (16, 84)]
    cx, cy = corners[k]
    a0 = math.radians(90 * k + 14 - 28)  # blade 0 spans from -14deg to +76deg: (52.87,6.81) -> (25.20,52.87)
    pts = [(cx, cy)]
    for i in range(steps + 1):
        a = a0 + math.radians(90) * i / steps
        pts.append((cx + 38 * math.cos(a), cy + 38 * math.sin(a)))
    return Polygon(pts)


def symbol_polys():
    u = unary_union([_blade(k) for k in range(4)])
    assert u.geom_type == 'Polygon', u.geom_type
    return u


def _curve_from(name, rings, scale, extrude, bevel, res=6, offset=None):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '2D'
    cu.fill_mode = 'BOTH'
    for ring in rings:
        pts = list(ring)[:-1]
        sp = cu.splines.new('POLY')
        sp.points.add(len(pts) - 1)
        for p, (x, y) in zip(sp.points, pts):
            p.co = ((x - 50) * scale, -(y - 50) * scale, 0, 1)
        sp.use_cyclic_u = True
    cu.extrude = extrude
    cu.bevel_depth = bevel
    cu.bevel_resolution = res
    cu.offset = -bevel if offset is None else offset
    return cu


def gold_mat(name='or-alco', rough=0.24):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb('#FABB3C')
    b.inputs['Metallic'].default_value = 0.85
    b.inputs['Roughness'].default_value = rough
    b.inputs['Emission Color'].default_value = srgb('#FABB3C')
    b.inputs['Emission Strength'].default_value = 0.06
    b.inputs['Coat Weight'].default_value = 0.6
    b.inputs['Coat Roughness'].default_value = 0.05
    try:
        b.inputs['Specular Tint'].default_value = srgb('#FFE3A0')
    except Exception:
        pass
    noise = nt.nodes.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value = 9; noise.inputs['Detail'].default_value = 8
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = rough * 0.75; mr.inputs['To Max'].default_value = rough * 1.35
    nt.links.new(noise.outputs['Fac'], mr.inputs['Value']); nt.links.new(mr.outputs[0], b.inputs['Roughness'])
    return m


def _flat_mesh(name, rings, scale):
    cu = _curve_from(name + '-c', rings, scale, 0.0, 0.0, offset=0)
    tmp = bpy.data.objects.new(name + '-c', cu)
    link(tmp)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
    bpy.data.objects.remove(tmp)
    o = link(bpy.data.objects.new(name, me))
    return o


def alco(name='alco', size=1.0, loc=(0, 0, 0), rot=(0, 0, 0), heart='#FFD98A', heart_strength=7.0, light=12.0, thick=0.2, bevel=0.07, squash=(1, 1, 1), light_color=None):
    """The fused Alcoria symbol standing upright (faces -Y), a glowing star heart in its hollow centre.
    Returns the empty that carries body, heart and point lights."""
    u = symbol_polys()
    s = size / 100
    root = link(bpy.data.objects.new(name, None))
    root.location = loc
    root.rotation_euler = rot
    root.scale = squash
    d = np.load(A('alco.npz' if thick >= 0.16 else 'alco-fin.npz'))
    me = bpy.data.meshes.new(name + '-corps')
    me.from_pydata((d['v'] * size).tolist(), [], d['f'].tolist())
    body = link(bpy.data.objects.new(name + '-corps', me))
    body.data.materials.append(gold_mat(name + '-or'))
    for p in me.polygons:
        p.use_smooth = True
    body.rotation_euler = (math.radians(90), 0, 0)
    body.parent = root
    hole = Polygon(u.interiors[0].coords).buffer(1.0)
    h = _flat_mesh(name + '-coeur', [hole.exterior.coords], s)
    so = h.modifiers.new('ep', 'SOLIDIFY'); so.thickness = thick * size * 0.25; so.offset = 0
    h.data.materials.append(emission(name + '-coeur', srgb(heart), heart_strength))
    h.rotation_euler = (math.radians(90), 0, 0)
    h.parent = root
    if light > 0:
        for dy in (0.55,):
            ld = bpy.data.lights.new(name + '-lum', 'POINT')
            ld.energy = light * size * size
            ld.color = srgb(light_color or heart)[:3]
            ld.shadow_soft_size = 0.12 * size
            lo = link(bpy.data.objects.new(name + '-lum', ld))
            lo.location = (0, dy * size, 0)
            lo.visible_camera = False
            lo.parent = root
    return root


# ---------- light, camera, fog ----------

def area(name, loc, target, energy, size=2.0, color='#FFFFFF', size_y=None, spread=None):
    ld = bpy.data.lights.new(name, 'AREA')
    ld.energy = energy
    ld.color = srgb(color)[:3]
    ld.size = size
    if size_y:
        ld.shape = 'RECTANGLE'; ld.size_y = size_y
    if spread:
        ld.spread = math.radians(spread)
    o = link(bpy.data.objects.new(name, ld))
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


def spot(name, loc, target, energy, angle=30, blend=0.4, color='#FFFFFF', radius=0.1):
    ld = bpy.data.lights.new(name, 'SPOT')
    ld.energy = energy
    ld.color = srgb(color)[:3]
    ld.spot_size = math.radians(angle)
    ld.spot_blend = blend
    ld.shadow_soft_size = radius
    o = link(bpy.data.objects.new(name, ld))
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


def point(name, loc, energy, color='#FFFFFF', radius=0.1):
    ld = bpy.data.lights.new(name, 'POINT')
    ld.energy = energy
    ld.color = srgb(color)[:3]
    ld.shadow_soft_size = radius
    o = link(bpy.data.objects.new(name, ld))
    o.location = loc
    return o


def camera(loc, target, lens=35, fstop=None, focus=None, roll=0.0):
    cd = bpy.data.cameras.new('cam')
    cd.lens = lens
    cd.clip_end = 5000
    cd.sensor_width = 36
    o = link(bpy.data.objects.new('cam', cd))
    o.location = loc
    q = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y')
    o.rotation_euler = q.to_euler()
    if roll:
        o.rotation_euler.rotate_axis('Z', math.radians(roll))
    if fstop:
        cd.dof.use_dof = True
        cd.dof.aperture_fstop = fstop
        cd.dof.focus_distance = (Vector(focus if focus is not None else target) - Vector(loc)).length
        cd.dof.aperture_blades = 0
    bpy.context.scene.camera = o
    return o


def fog(size=(200, 200, 60), loc=(0, 0, 28), density=0.012, color='#8fa6ff', aniso=0.55):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.name = 'brume'
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    m = bpy.data.materials.new('brume')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    v = nt.nodes.new('ShaderNodeVolumeScatter')
    v.inputs['Color'].default_value = srgb(color)
    v.inputs['Density'].default_value = density
    v.inputs['Anisotropy'].default_value = aniso
    nt.links.new(v.outputs[0], out.inputs['Volume'])
    o.data.materials.append(m)
    o.visible_shadow = False
    return o


# ---------- world pieces ----------

def monolith(name, logo, loc, w=3.2, d=1.6, h=9.0, tint='#1a2a66', rot_z=0.0, sign=2.1, label=None, glow='#6f8cff'):
    """A software as a place: a tall dark-glass tower with a lit core, the real logo on a paper sign."""
    root = link(bpy.data.objects.new(name, None))
    root.location = loc
    root.rotation_euler = (0, 0, rot_z)
    glass = mat(name + '-verre', srgb(tint), rough=0.12, trans=0.92, ior=1.3, coat=0.4)
    shell = box(name + '-tour', (w, d, h), (0, 0, h / 2), glass, bevel=0.14, seg=6)
    shell.parent = root
    core = box(name + '-coeur', (w * 0.62, d * 0.5, h * 0.95), (0, 0, h / 2), cells_mat(name + '-e', glow, strength=2.6), bevel=0.0)
    core.parent = root
    steel = mat(name + '-socle', srgb('#0c1330'), rough=0.3, metal=0.9)
    base = box(name + '-socle', (w + 0.5, d + 0.5, 0.22), (0, 0, 0.11), steel, bevel=0.05)
    base.parent = root
    cap = box(name + '-toit', (w + 0.12, d + 0.12, 0.12), (0, 0, h + 0.06), steel, bevel=0.04)
    cap.parent = root
    for i in range(1, int(h // 1.5)):
        fin = box(f'{name}-lame{i}', (w + 0.06, d + 0.06, 0.025), (0, 0, i * 1.5), steel, bevel=0.0)
        fin.parent = root
    plate = rounded_card(name + '-enseigne', sign * 1.25, sign * 1.25, (0, -d / 2 - 0.09, h * 0.62), mat(name + '-plaque', PAPIER, rough=0.35, emit=PAPIER, emit_strength=0.75), radius=0.22, thick=0.07)
    plate.parent = root
    lg = plane(name + '-logo', sign, sign, (0, -d / 2 - 0.135, h * 0.62), image_mat(name + '-logo', A(f'logo-{logo}.png'), emit=0.8), rot=(math.radians(90), 0, 0))
    lg.parent = root
    if label:
        t = text(name + '-nom', label, (0, -d / 2 - 0.1, h * 0.62 - sign * 0.62 - 0.42), size=0.34, material=emission(name + '-t', PAPIER, 2.2), align='CENTER', font='sora-500')
        t.parent = root
    return root


def stream(name, pts, radius=0.02, color=ORPALE, strength=6.0):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    sp = cu.splines.new('NURBS')
    sp.points.add(len(pts) - 1)
    for p, c in zip(sp.points, pts):
        p.co = (*c, 1)
    sp.use_endpoint_u = True
    sp.order_u = 4
    cu.resolution_u = 24
    cu.bevel_depth = radius
    cu.bevel_resolution = 3
    o = link(bpy.data.objects.new(name, cu))
    o.data.materials.append(emission(name, color, strength))
    return o


def bezier_point(pts, t):
    """Catmull-Rom style sample through pts, t in 0..1."""
    n = len(pts) - 1
    f = t * n
    i = min(int(f), n - 1)
    u = f - i
    p0 = Vector(pts[max(i - 1, 0)]); p1 = Vector(pts[i]); p2 = Vector(pts[i + 1]); p3 = Vector(pts[min(i + 2, n)])
    return 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u ** 3)


def card_flow(name, pts, n=14, w=0.34, h=0.22, seed=1, material=None, jitter=0.12, t0=0.02, t1=0.98):
    """Small paper cards riding a path, each slightly turned."""
    rnd = random.Random(seed)
    material = material or mat(name + '-fiche', PAPIER, rough=0.4, emit=ORPALE, emit_strength=1.3)
    out = []
    for i in range(n):
        t = t0 + (t1 - t0) * (i + rnd.random() * 0.6) / n
        p = bezier_point(pts, min(t, 1)); q = bezier_point(pts, min(t + 0.01, 1))
        d = (q - p)
        yaw = math.atan2(d.y, d.x) if d.length > 1e-6 else 0
        o = rounded_card(f'{name}-{i}', w, h, (p.x + rnd.uniform(-jitter, jitter), p.y + rnd.uniform(-jitter, jitter), p.z + rnd.uniform(-jitter, jitter) * 0.6), material, radius=0.03, thick=0.008,
                         rot=(rnd.uniform(-0.25, 0.25), rnd.uniform(-0.3, 0.3), yaw + math.radians(90) + rnd.uniform(-0.3, 0.3)))
        out.append(o)
    return out


def motes(name, n, bounds, seed=3, r=(0.008, 0.03), color=ORPALE, strength=14.0):
    """Dust of light: tiny emissive spheres merged in one mesh."""
    rnd = random.Random(seed)
    bpy.ops.mesh.primitive_ico_sphere_add(radius=1, subdivisions=1)
    base = bpy.context.object
    verts, faces = [], []
    bv = [v.co.copy() for v in base.data.vertices]
    bf = [tuple(p.vertices) for p in base.data.polygons]
    bpy.data.objects.remove(base)
    (x0, x1), (y0, y1), (z0, z1) = bounds
    for i in range(n):
        c = Vector((rnd.uniform(x0, x1), rnd.uniform(y0, y1), rnd.uniform(z0, z1)))
        rr = rnd.uniform(*r)
        k = len(verts)
        verts += [c + v * rr for v in bv]
        faces += [tuple(k + j for j in f) for f in bf]
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    o = link(bpy.data.objects.new(name, me))
    o.data.materials.append(emission(name, color, strength))
    o.visible_shadow = False
    return o


# ---------- render + post ----------

def render(path, post=True, bloom=0.55, vignette=0.32):
    s = bpy.context.scene
    s.render.filepath = path
    t = time.time()
    bpy.ops.render.render(write_still=True)
    dt = time.time() - t
    print(f'RENDU {os.path.basename(path)} {dt:.0f}s')
    if post:
        finish(path, bloom, vignette)
    return dt


def finish(path, bloom=0.55, vignette=0.32):
    from PIL import Image
    from scipy.ndimage import gaussian_filter
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float32) / 255
    lum = im.max(axis=2, keepdims=True)
    bright = im * np.clip((lum - 0.62) / 0.38, 0, 1) ** 1.5
    glow = np.zeros_like(im)
    for sig, wgt in [(6, 0.5), (18, 0.35), (48, 0.3), (110, 0.22)]:
        glow += wgt * np.stack([gaussian_filter(bright[..., c], sig) for c in range(3)], axis=2)
    out = 1 - (1 - im) * (1 - np.clip(glow * bloom, 0, 1))
    h, w = out.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    r = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2) / math.sqrt(2)
    out *= (1 - vignette * np.clip(r, 0, 1) ** 2.4)[..., None]
    rng = np.random.default_rng(1)
    out += rng.normal(0, 0.006, out.shape[:2])[..., None]
    Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).save(path)
