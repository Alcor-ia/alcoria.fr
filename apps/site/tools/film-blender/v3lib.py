import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from world import *
from lib import _curve_from, _flat_mesh

D = math.radians
GLOBE_R = 100.0


def paper_mat(name='papier-alco'):
    m = mat(name, srgb('#EFEDE8'), rough=0.32, coat=0.7, sheen=0.2, emit=srgb('#EFEDE8'), emit_strength=0.12)
    return m


def alco2(name='alco', size=1.0, loc=(0, 0, 0), rot=(0, 0, 0), color='or', heart='#FFD98A', heart_strength=7.0, light=12.0, depth=0.09, bevel=0.016, light_color=None):
    """The chosen 3D logo: flat extrusion of the exact fused outline, thin, fine bevel, sharp charte corners.
    Stands upright facing -Y. color: 'or' or 'papier'."""
    u = symbol_polys()
    s = size / 100
    root = link(bpy.data.objects.new(name, None))
    root.location = loc
    root.rotation_euler = rot
    rings = [u.exterior.coords] + [i.coords for i in u.interiors]
    cu = _curve_from(name + '-corps', rings, s, depth * size / 2 - bevel * size, bevel * size, res=5)
    body = link(bpy.data.objects.new(name + '-corps', cu))
    body.data.materials.append(gold_mat(name + '-or', rough=0.22) if color == 'or' else paper_mat(name + '-papier'))
    body.rotation_euler = (D(90), 0, 0)
    body.parent = root
    hole = Polygon(u.interiors[0].coords).buffer(0.6)
    h = _flat_mesh(name + '-coeur', [hole.exterior.coords], s)
    so = h.modifiers.new('ep', 'SOLIDIFY'); so.thickness = depth * size * 0.3; so.offset = 0
    h.data.materials.append(emission(name + '-coeur', srgb(heart), heart_strength))
    h.rotation_euler = (D(90), 0, 0)
    h.parent = root
    if light > 0:
        for dy in (-0.5, 0.5):
            ld = bpy.data.lights.new(name + '-lum', 'POINT')
            ld.energy = light * size * size * 0.5
            ld.color = srgb(light_color or heart)[:3]
            ld.shadow_soft_size = 0.1 * size
            lo = link(bpy.data.objects.new(name + '-lum', ld))
            lo.location = (0, dy * size, 0)
            lo.visible_camera = False
            lo.parent = root
    return root


# ---------- the globe ----------

def ll(lon, lat, r=GLOBE_R):
    a, b = D(lon), D(lat)
    return Vector((math.cos(a) * math.cos(b) * r, math.sin(a) * math.cos(b) * r, math.sin(b) * r))


def earth_maps(w=8192):
    """Equirect maps from Natural Earth: emission colour (land, coast glow, city lights) and a height map."""
    out_c, out_h = A('terre-couleur.png'), A('terre-relief.png')
    if os.path.exists(out_c) and os.path.exists(out_h):
        return out_c, out_h
    from PIL import Image, ImageDraw
    from scipy.ndimage import gaussian_filter
    h = w // 2
    land = Image.new('L', (w, h), 0)
    d = ImageDraw.Draw(land)
    P = lambda ring: [((x + 180) / 360 * w, (90 - y) / 180 * h) for x, y in ring]
    gj = json.load(open('/tmp/ne/ne_50m_land.geojson'))
    for f in gj['features']:
        g = f['geometry']
        polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        for poly in polys:
            d.polygon(P(poly[0]), fill=255)
            for hole in poly[1:]:
                d.polygon(P(hole), fill=0)
    m = np.asarray(land).astype(np.float32) / 255
    soft = gaussian_filter(m, 2.0)
    coast = np.clip(gaussian_filter(m, 1.2) * (1 - gaussian_filter(m, 1.2)) * 4, 0, 1)
    glow = np.clip(gaussian_filter(m, 9) * (1 - m) * 2.2, 0, 1)
    inner = gaussian_filter(m, 26) * m
    rng = np.random.default_rng(4)
    grain = gaussian_filter(rng.random((h, w)).astype(np.float32), 3)
    grain = (grain - grain.min()) / (grain.max() - grain.min())
    lights = np.zeros((h, w), np.float32)
    pp = json.load(open('/tmp/ne/ne_50m_populated_places_simple.geojson'))
    for f in pp['features']:
        lon, lat = f['geometry']['coordinates']
        pop = max(f['properties'].get('pop_max') or 1000, 1000)
        x, y = int((lon + 180) / 360 * w) % w, min(int((90 - lat) / 180 * h), h - 1)
        k = min(1.0, 0.25 + math.log10(pop) / 7.5)
        n = int(10 + 170 * (math.log10(pop) / 7.5) ** 4)
        sg = 1.5 + 9 * k ** 2
        for _ in range(n):
            xx = int(x + rng.normal(0, sg) / max(math.cos(math.radians(lat)), 0.3)) % w; yy = int(np.clip(y + rng.normal(0, sg), 0, h - 1))
            if m[yy, xx] > 0.5:
                lights[yy, xx] += rng.uniform(0.15, 0.6)
    lights = np.clip(gaussian_filter(lights, 0.8) * 3.2 + gaussian_filter(lights, 5) * 5, 0, 1.4)
    ocean = np.array([0.004, 0.007, 0.022]); landc = np.array([0.016, 0.028, 0.085]); coastc = np.array([0.32, 0.42, 0.85]); gold = np.array([1.0, 0.82, 0.45])
    col = ocean[None, None, :] * (1 - soft[..., None]) + (landc[None, None, :] * (0.55 + 0.9 * inner[..., None]) * (0.75 + 0.5 * grain[..., None])) * soft[..., None]
    col += coastc[None, None, :] * (coast[..., None] * 0.34 + glow[..., None] * 0.05)
    col += gold[None, None, :] * lights[..., None]
    Image.fromarray((np.clip(col, 0, 1) ** (1 / 2.2) * 255 + 0.5).astype(np.uint8)).save(out_c)
    Image.fromarray((np.clip(gaussian_filter(m, 3) * 0.6 + inner * 0.4 * (0.6 + 0.8 * grain), 0, 1) * 255).astype(np.uint8)).save(out_h)
    from PIL import Image as _I
    for f in (out_c, out_h):
        _I.open(f).transpose(_I.FLIP_LEFT_RIGHT).save(f)   # Blender's environment lookup is mirrored when seen from outside
    return out_c, out_h


def globe(emit=2.2):
    c, hmap = earth_maps()
    bpy.ops.mesh.primitive_uv_sphere_add(radius=GLOBE_R, segments=256, ring_count=128, location=(0, 0, 0))
    o = bpy.context.object; o.name = 'terre'; smooth(o, 180)
    m = bpy.data.materials.new('terre'); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    geo = nt.nodes.new('ShaderNodeTexCoord')
    te = nt.nodes.new('ShaderNodeTexEnvironment'); te.image = bpy.data.images.load(c)
    th = nt.nodes.new('ShaderNodeTexEnvironment'); th.image = bpy.data.images.load(hmap); th.image.colorspace_settings.name = 'Non-Color'
    nt.links.new(geo.outputs['Object'], te.inputs['Vector']); nt.links.new(geo.outputs['Object'], th.inputs['Vector'])
    nt.links.new(te.outputs['Color'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = emit
    mixc = nt.nodes.new('ShaderNodeMix'); mixc.data_type = 'RGBA'
    mixc.inputs[6].default_value = srgb('#030614'); mixc.inputs[7].default_value = srgb('#16254f')
    nt.links.new(th.outputs['Color'], mixc.inputs[0]); nt.links.new(mixc.outputs[2], b.inputs['Base Color'])
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = 0.45; mr.inputs['To Max'].default_value = 0.7
    nt.links.new(th.outputs['Color'], mr.inputs['Value']); nt.links.new(mr.outputs[0], b.inputs['Roughness'])
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.5; bump.inputs['Distance'].default_value = 0.6
    nt.links.new(th.outputs['Color'], bump.inputs['Height']); nt.links.new(bump.outputs[0], b.inputs['Normal'])
    b.inputs['Coat Weight'].default_value = 0.0
    o.data.materials.append(m)
    for i, (k, col, st, pw, ba) in enumerate([(1.01, '#7f9dff', 2.4, 4.0, 0.0), (1.035, '#5f7fe8', 1.1, 6.0, 0.0)]):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=GLOBE_R * k, segments=192, ring_count=96, location=(0, 0, 0))
        a = bpy.context.object; a.name = f'atmo{i}'; smooth(a, 180)
        a.data.materials.append(fresnel_shell(f'atmo{i}', srgb(col), strength=st, power=pw, base_alpha=ba)); a.visible_shadow = False
    return o


def arc(name, a, b, height=14.0, n=64, radius=0.12, color=OR, strength=20.0, t0=0.0, t1=1.0):
    pa, pb = ll(*a).normalized(), ll(*b).normalized()
    om = pa.angle(pb)
    pts = []
    for i in range(n + 1):
        t = t0 + (t1 - t0) * i / n
        p = (math.sin((1 - t) * om) * pa + math.sin(t * om) * pb) / math.sin(om)
        pts.append(tuple(p * (GLOBE_R + 0.25 + height * math.sin(math.pi * t) ** 0.85)))
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, c in zip(sp.points, pts):
        p.co = (*c, 1)
    cu.bevel_depth = radius; cu.bevel_resolution = 3; cu.use_fill_caps = True
    o = link(bpy.data.objects.new(name, cu)); o.data.materials.append(emission(name, color, strength)); o.visible_shadow = False
    return o, pts


def marker(name, lonlat, color=OR, r=0.5, ring=1.6, strength=40, energy=4000):
    p = ll(*lonlat, GLOBE_R + 0.3)
    q = p.normalized().to_track_quat('Z', 'Y').to_euler()
    sphere(name, r, tuple(p), emission(name, color, strength), sub=3)
    if ring:
        torus(name + '-anneau', ring, ring * 0.035, tuple(p), emission(name + '-a', color, strength * 0.5), rot=tuple(q), seg=96, mseg=8)
        torus(name + '-anneau2', ring * 1.9, ring * 0.015, tuple(p), emission(name + '-a2', color, strength * 0.2), rot=tuple(q), seg=96, mseg=8)
    pl = point(name + '-lum', tuple(ll(*lonlat, GLOBE_R + 3)), energy, color='#FABB3C' if color == OR else '#9db6ff', radius=1.0)
    return p


def overlay_text(path, lines, y, size=64, font='sora-500', fill=(239, 237, 232), accent=None, spacing=1.28, shadow=True, tracking=-0.02):
    """Typeset centred lines on the finished frame. accent: {word: rgb}. y is the top of the first line in px."""
    from PIL import Image, ImageDraw, ImageFont, ImageFilter
    im = Image.open(path).convert('RGB')
    W, H = im.size
    f = ImageFont.truetype(A(font + '.ttf'), size)
    def measure(s):
        return sum(f.getlength(ch) + tracking * size for ch in s)
    layer = Image.new('RGBA', im.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(layer)
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ds = ImageDraw.Draw(sh)
    for i, line in enumerate(lines):
        x = (W - measure(line)) / 2; yy = y + i * size * spacing
        for word in line.split(' '):
            col = (accent or {}).get(word.strip('?.,:  '), fill)
            for ch in word + ' ':
                dr.text((x, yy), ch, font=f, fill=(*col, 255)); ds.text((x, yy), ch, font=f, fill=(3, 6, 18, 200))
                x += f.getlength(ch) + tracking * size
    if shadow:
        sh = sh.filter(ImageFilter.GaussianBlur(size * 0.28))
        im = Image.alpha_composite(im.convert('RGBA'), sh)
    im = Image.alpha_composite(im.convert('RGBA'), layer).convert('RGB')
    im.save(path)


# ---------- the company, one place ----------

def hall(R=22.0, cols=20, h=13.0, strength=9.0, label=True, label_at=None):
    """Inside the company: a round hall, gold perimeter in the floor, slim columns and a ring beam, open on the night."""
    torus('perimetre', R, 0.08, (0, 0, 0.05), emission('perimetre', OR, strength), seg=256, mseg=12)
    torus('perimetre2', R + 0.5, 0.02, (0, 0, 0.03), emission('perimetre2', ORPALE, strength * 0.4), seg=256, mseg=8)
    steel = mat('hall-acier', srgb('#0e1738'), rough=0.26, metal=0.9, coat=0.4)
    for i in range(cols):
        a = (i + 0.5) / cols * math.tau
        x, y = (R + 1.4) * math.cos(a), (R + 1.4) * math.sin(a)
        c = box(f'col{i}', (0.5, 0.9, h), (x, y, h / 2), steel, bevel=0.12, seg=4, rot=(0, 0, a + D(90)))
        box(f'col-fil{i}', (0.04, 0.03, h - 1.2), (x - 0.47 * math.cos(a), y - 0.47 * math.sin(a), h / 2), emission(f'colf{i}', ORPALE, 2.2), bevel=0, rot=(0, 0, a + D(90)))
        box(f'col-pied{i}', (0.9, 1.3, 0.3), (x, y, 0.15), steel, bevel=0.06, rot=(0, 0, a + D(90)))
    torus('poutre', R + 1.4, 0.38, (0, 0, h), steel, seg=128, mseg=4)
    torus('poutre-or', R + 0.95, 0.03, (0, 0, h - 0.3), emission('poutre-or', OR, 6), seg=256, mseg=8)
    torus('poutre2', R + 1.4, 0.2, (0, 0, h + 2.2), steel, seg=128, mseg=4)
    if label:
        a = D(label_at if label_at is not None else 120)
        x, y = (R - 0.2) * math.cos(a), (R - 0.2) * math.sin(a)
        text('chezvous', 'Chez vous', (x, y, 5.6), size=1.9, material=emission('chezvous', OR, 7.0), align='CENTER', font='sora-500', rot=(D(90), 0, a - D(90)), extrude=0.04)


def mail_rows(root, name, w, h, y, n=4, kind='mail'):
    """What a tool holds, visible on its glass: rows of mail, ticket cards, order lines."""
    paper = mat(name + '-ligne', PAPIER, rough=0.5, emit=PAPIER, emit_strength=0.55)
    dim = mat(name + '-ligne2', srgb('#8ea0d8'), rough=0.5, emit=srgb('#8ea0d8'), emit_strength=0.5)
    gold = emission(name + '-pt', OR, 3)
    top = h * 0.2
    for i in range(n):
        z = top - i * h * 0.17
        if kind == 'tickets':
            for j in range(2):
                c = rounded_card(f'{name}-c{i}{j}', w * 0.36, h * 0.13, (-w * 0.2 + j * w * 0.4, y, z), paper if (i + j) % 3 else dim, radius=0.03, thick=0.008); c.parent = root
        elif kind == 'tableau':
            for j in range(4):
                c = rounded_card(f'{name}-c{i}{j}', w * 0.17, h * 0.1, (-w * 0.3 + j * w * 0.2, y, z), paper if j == 0 or (i + j) % 2 else dim, radius=0.015, thick=0.006); c.parent = root
        else:
            d = sphere(f'{name}-p{i}', h * 0.028, (-w * 0.36, y, z), gold if i == 0 else dim, sub=2); d.parent = root
            c = rounded_card(f'{name}-l{i}', w * 0.5 + (i % 2) * w * 0.12, h * 0.045, (-w * 0.04 + (i % 2) * w * 0.06, y, z + h * 0.025), paper, radius=0.012, thick=0.006); c.parent = root
            c = rounded_card(f'{name}-m{i}', w * 0.36, h * 0.03, (-w * 0.11, y, z - h * 0.035), dim, radius=0.01, thick=0.006); c.parent = root


def tool(name, logo, loc, rot_z=0.0, w=2.3, h=1.7, kind='mail', lift=1.15, label=None, tilt=-8):
    """A software as an object at Alco's scale: a glass work surface on a slim stand, real logo on a paper plate, its content on the glass."""
    root = link(bpy.data.objects.new(name, None)); root.location = loc; root.rotation_euler = (0, 0, rot_z)
    pan = link(bpy.data.objects.new(name + '-pan', None)); pan.parent = root; pan.location = (0, 0, lift + h / 2); pan.rotation_euler = (D(tilt), 0, 0)
    glass = mat(name + '-verre', srgb('#3a52a8'), rough=0.08, trans=0.88, ior=1.45, coat=0.5)
    g = rounded_card(name + '-vitre', w, h, (0, 0, 0), glass, radius=0.16, thick=0.07); g.parent = pan
    edge = rounded_card(name + '-fond', w * 0.965, h * 0.955, (0, 0.05, 0), mat(name + '-fond', srgb('#0b1232'), rough=0.3, emit=srgb('#22347c'), emit_strength=0.5), radius=0.14, thick=0.02); edge.parent = pan
    ps = h * 0.36
    plate = rounded_card(name + '-plaque', ps, ps, (-w / 2 + ps * 0.72, -0.055, h / 2 - ps * 0.72), mat(name + '-pl', PAPIER, rough=0.35, emit=PAPIER, emit_strength=0.7), radius=ps * 0.22, thick=0.03); plate.parent = pan
    lg = plane(name + '-logo', ps * 0.8, ps * 0.8, (-w / 2 + ps * 0.72, -0.075, h / 2 - ps * 0.72), image_mat(name + '-logo', A(f'logo-{logo}.png'), emit=0.75), rot=(D(90), 0, 0)); lg.parent = pan
    if label:
        t = text(name + '-nom', label, (-w / 2 + ps * 1.42, -0.06, h / 2 - ps * 0.82), size=h * 0.085, material=emission(name + '-t', PAPIER, 2.0), font='sora-500'); t.parent = pan
    mail_rows(pan, name, w, h, -0.06, kind=kind)
    steel = mat(name + '-pied', srgb('#141d44'), rough=0.24, metal=0.95, coat=0.3)
    s = box(name + '-mat', (0.09, 0.09, lift + 0.2), (0, 0.12, (lift + 0.2) / 2), steel, bevel=0.02); s.parent = root
    bs = cyl(name + '-base', 0.55, 0.07, (0, 0.12, 0.035), steel, bevel=0.02); bs.parent = root
    tr = torus(name + '-base-or', 0.55, 0.012, (0, 0.12, 0.075), emission(name + '-bo', ORPALE, 4)); tr.parent = root
    return root


TOOLS = [('outlook', 'outlook', 'Messagerie', 'mail'), ('hubspot', 'hubspot', 'Support', 'tickets'), ('odoo', 'odoo', 'Commandes et factures', 'tableau'), ('shopify', 'shopify', 'Catalogue', 'tickets'), ('teams', 'teams', None, 'mail'), ('excel', 'excel', None, 'tableau')]


def tools_arc(center=(0, 0), radius=7.0, a0=40, a1=140, which=None, labels=True, w=2.3, h=1.7, angles=None):
    items = [t for t in TOOLS if not which or t[0] in which]
    for i, (name, logo, label, kind) in enumerate(items):
        a = D(angles[i]) if angles else D(a0 + (a1 - a0) * (i / max(len(items) - 1, 1)))
        x, y = center[0] + radius * math.cos(a), center[1] + radius * math.sin(a)
        tool(name, logo, (x, y, 0), rot_z=a - D(90), kind=kind, label=label if labels else None, lift=1.0 + 0.25 * (i % 2), w=w, h=h)


def sentinel(loc, rot_z=0.0, plinth=0.0, size=0.78, heart='#F6E7BD', heart_strength=9, light=10, gate=True, gate_w=2.2, gate_h=1.7):
    """The anonymiser: a small paper-white Alco posted on a plinth at the vault door, with a thin frame of light the records cross."""
    root = link(bpy.data.objects.new('sentinelle', None)); root.location = loc; root.rotation_euler = (0, 0, rot_z)
    steel = mat('sent-acier', srgb('#131c44'), rough=0.22, metal=0.95, coat=0.4)
    ivory = mat('sent-ivoire', srgb('#E9E4D8'), rough=0.3, coat=0.8)
    P = plinth
    for nm, r, dp, z, m in [('sent-s1', 0.95, 0.12, 0.06, steel), ('sent-s2', 0.7, 0.5 + P, 0.37 + P / 2, steel), ('sent-s3', 0.56, 0.1, 0.67 + P, ivory)]:
        c = cyl(nm, r, dp, (0, 0, z), m, bevel=0.03); c.parent = root
    for nm, r, z, col, st in [('sent-o1', 0.71, 0.14, OR, 7), ('sent-o2', 0.57, 0.725 + P, ORPALE, 6)] + ([('sent-o3', 0.705, 0.3 + P * 0.5, ORPALE, 3)] if P else []):
        t = torus(nm, r, 0.014, (0, 0, z), emission(nm, col, st)); t.parent = root
    a = alco2('petit-alco', size=size, loc=(0, 0, 0.74 + P + size * 0.56), rot=(0, 0, 0), color='papier', heart=heart, heart_strength=heart_strength, light=light)
    a.parent = root
    if gate:
        gx = -(0.95 + gate_w / 2 + 0.25)
        gz = 0.5 + gate_h / 2
        e = emission('sent-cadre', ORPALE, 9)
        for nm, sz, lc in [('g-h', (gate_w, 0.03, 0.03), (gx, 0, gz + gate_h / 2)), ('g-b', (gate_w, 0.03, 0.03), (gx, 0, gz - gate_h / 2)), ('g-g', (0.03, 0.03, gate_h), (gx - gate_w / 2, 0, gz)), ('g-d', (0.03, 0.03, gate_h), (gx + gate_w / 2, 0, gz))]:
            b = box('sent-' + nm, sz, lc, e, bevel=0); b.parent = root
        veil = plane('sent-voile', gate_w, gate_h, (gx, 0, gz), fresnel_shell('sent-voile', srgb('#fff3d0'), strength=1.2, power=1.0, base_alpha=0.05), rot=(D(90), 0, 0)); veil.parent = root; veil.visible_shadow = False
        for sx in (-1, 1):
            p = box(f'sent-pied{sx}', (0.1, 0.3, 0.5), (gx + sx * gate_w / 2, 0, 0.25), steel, bevel=0.03); p.parent = root
        link_ = box('sent-bras', (0.3, 0.05, 0.05), (-0.82, 0, 0.5), steel, bevel=0.01); link_.parent = root
    return root


# ---------- the far data centre ----------

def rack_mat(name='dc-facade'):
    """Rack front: dark perforated steel, rows of small status lights, most of them dim, a few bright."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb('#0c1226'); b.inputs['Metallic'].default_value = 0.9; b.inputs['Roughness'].default_value = 0.42
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (4.0, 4.0, 1.0)
    br = nt.nodes.new('ShaderNodeTexBrick'); br.offset = 0.0
    br.inputs['Color1'].default_value = (1, 1, 1, 1); br.inputs['Color2'].default_value = (1, 1, 1, 1); br.inputs['Mortar'].default_value = (0, 0, 0, 1)
    br.inputs['Scale'].default_value = 1.0; br.inputs['Mortar Size'].default_value = 0.022; br.inputs['Brick Width'].default_value = 0.25; br.inputs['Row Height'].default_value = 0.125
    sn = nt.nodes.new('ShaderNodeVectorMath'); sn.operation = 'SNAP'; sn.inputs[1].default_value = (0.25, 0.125, 1.0)
    wn = nt.nodes.new('ShaderNodeTexWhiteNoise'); wn.noise_dimensions = '3D'
    pw = nt.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 16.0
    mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'
    st = nt.nodes.new('ShaderNodeMath'); st.operation = 'MULTIPLY'; st.inputs[1].default_value = 9.0
    ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'ADD'; ad.inputs[1].default_value = 0.0
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs[6].default_value = srgb('#5f86e0'); mix.inputs[7].default_value = srgb('#e6eeff')
    sp = nt.nodes.new('ShaderNodeSeparateXYZ'); cb = nt.nodes.new('ShaderNodeCombineXYZ')
    nt.links.new(tc.outputs['Object'], sp.inputs[0]); nt.links.new(sp.outputs['X'], cb.inputs['X']); nt.links.new(sp.outputs['Z'], cb.inputs['Y'])
    nt.links.new(cb.outputs[0], mp.inputs['Vector']); nt.links.new(mp.outputs[0], br.inputs['Vector']); nt.links.new(mp.outputs[0], sn.inputs[0])
    nt.links.new(sn.outputs[0], wn.inputs['Vector']); nt.links.new(wn.outputs['Value'], pw.inputs[0])
    nt.links.new(pw.outputs[0], mu.inputs[0]); nt.links.new(br.outputs['Color'], mu.inputs[1]); nt.links.new(mu.outputs[0], st.inputs[0])
    nt.links.new(pw.outputs[0], mix.inputs[0]); nt.links.new(mix.outputs[2], b.inputs['Emission Color']); nt.links.new(st.outputs[0], b.inputs['Emission Strength'])
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = 0.55; mr.inputs['To Max'].default_value = 0.3
    nt.links.new(br.outputs['Color'], mr.inputs['Value']); nt.links.new(mr.outputs[0], b.inputs['Roughness'])
    return m


def rack(name, w=1.2, d=1.4, h=4.6, cells=None, steel=None):
    root = link(bpy.data.objects.new(name, None))
    b = box(name + '-b', (w, d, h), (0, 0, h / 2), steel, bevel=0.025, seg=2); b.parent = root
    f = plane(name + '-f', w * 0.84, h * 0.93, (0, -d / 2 - 0.012, h / 2), cells, rot=(D(90), 0, 0)); f.parent = root
    hd = box(name + '-p', (0.03, 0.05, h * 0.5), (w * 0.36, -d / 2 - 0.03, h * 0.45), steel, bevel=0.008, seg=2); hd.parent = root
    return root


def datacenter(rows=2, per_row=70, pitch_x=9.0, pitch_y=1.26, h=4.6, off=2.4, ceil=4.2):
    """Endless cold aisles of racks: steel, status lights, strip lights, no sign of any kind."""
    steel = mat('dc-acier', srgb('#1a2440'), rough=0.3, metal=0.92, coat=0.2)
    dark = mat('dc-sombre', srgb('#080c1c'), rough=0.5, metal=0.6)
    cells = rack_mat()
    src = rack('baie', h=h, cells=cells, steel=steel)
    dg = bpy.context.evaluated_depsgraph_get()
    kids = []
    for c in src.children:
        if c.modifiers:
            me = bpy.data.meshes.new_from_object(c.evaluated_get(dg)); c.modifiers.clear(); c.data = me
        kids.append(c)
    for r in range(-rows, rows + 1):
        for side in (-1, 1):
            x = r * pitch_x + side * off
            for k in range(-4, per_row):
                if r == 0 and side == -1 and k == 0:
                    continue
                e = link(bpy.data.objects.new(f'baie-{r}-{side}-{k}', None)); e.location = (x, k * pitch_y, 0); e.rotation_euler = (0, 0, D(-90) * side)
                for c in kids:
                    o = link(bpy.data.objects.new(c.name + f'-{r}{side}{k}', c.data)); o.parent = e; o.location = c.location; o.rotation_euler = c.rotation_euler
    src.location = (-off, 0, 0); src.rotation_euler = (0, 0, D(90))
    L = per_row * pitch_y
    plane('dc-sol', 400, 400, (0, L / 2, 0), floor_mat('dc-sol', base='#0a0f20', rough=0.12, grid=0.6, line='#2b3a66', line_strength=0.3))
    box('dc-plafond', (rows * 2 * pitch_x + 30, L + 40, 0.3), (0, L / 2, h + ceil), dark, bevel=0)
    for r in range(-rows, rows + 1):
        x = r * pitch_x
        for sx in (-0.75, 0.75):
            box(f'dc-neon{r}{sx}', (0.1, L + 10, 0.04), (x + sx, L / 2, h + ceil - 0.25), emission(f'dc-neon{r}{sx}', srgb('#cfe0ff'), 22), bevel=0)
        for side in (-1, 1):
            box(f'dc-chemin{r}{side}', (1.5, L + 10, 0.1), (x + side * off, L / 2, h + 0.45), steel, bevel=0.02)
            box(f'dc-fil{r}{side}', (0.02, L + 10, 0.02), (x + side * (off - 0.72), L / 2, h + 0.02), emission(f'dc-fil{r}{side}', srgb('#7f9bd8'), 7), bevel=0)
            box(f'dc-guide{r}{side}', (0.03, L + 10, 0.015), (x + side * (off - 0.85), L / 2, 0.01), emission(f'dc-guide{r}{side}', srgb('#7f9bd8'), 6), bevel=0)
    for k in range(0, int(L // 7.56) + 1):
        box(f'dc-ferme{k}', (rows * 2 * pitch_x + 30, 0.22, 0.4), (0, k * 7.56, h + ceil - 0.9), steel, bevel=0.03)
        for r in range(-rows, rows + 1):
            for side in (-1, 1):
                box(f'dc-tige{k}{r}{side}', (0.04, 0.04, ceil - 1.3), (r * pitch_x + side * off, k * 7.56, h + 0.5 + (ceil - 1.3) / 2), steel, bevel=0)
