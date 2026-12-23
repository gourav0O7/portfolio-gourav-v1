"""Gourav's room, modelled in code. Run with Blender's Python module (pip install bpy):
     python3 room-src/build_room.py OUT.blend
   Units are metres, z up. Room: x -2.7..2.7, y -2.4..2.4, z 0..2.75. render_views.py renders it."""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix, Euler
random.seed(7)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = ROOT + '/assets/'
bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene
col = scn.collection
R = math.radians

# ---------------------------------------------------------------- materials
def srgb(h):
    h = h.lstrip('#'); v = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in v] + [1]
def mat(name, color='#888888', rough=.6, metal=0, bump=0, bscale=200, sheen=0, coat=0, vary=0, trans=0, emit=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']; b.inputs['Base Color'].default_value = srgb(color)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Coat Weight'].default_value = coat
    b.inputs['Transmission Weight'].default_value = trans
    if emit: b.inputs['Emission Color'].default_value = srgb(color); b.inputs['Emission Strength'].default_value = emit
    tc = n.new('ShaderNodeTexCoord')
    if bump:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = bscale; t.inputs['Detail'].default_value = 6
        bm = n.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = bump; bm.inputs['Distance'].default_value = .004
        l.new(tc.outputs['Object'], t.inputs['Vector']); l.new(t.outputs[0], bm.inputs['Height']); l.new(bm.outputs[0], b.inputs['Normal'])
    if vary:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 2.2; t.inputs['Detail'].default_value = 8
        h = n.new('ShaderNodeHueSaturation'); h.inputs['Color'].default_value = srgb(color)
        mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .3; mr.inputs['From Max'].default_value = .7
        mr.inputs['To Min'].default_value = 1 - vary; mr.inputs['To Max'].default_value = 1 + vary
        l.new(tc.outputs['Object'], t.inputs['Vector']); l.new(t.outputs[0], mr.inputs[0]); l.new(mr.outputs[0], h.inputs['Value'])
        l.new(h.outputs[0], b.inputs['Base Color'])
    return m
exec(open(os.path.dirname(os.path.abspath(__file__)) + '/real.py').read())                       # wood() and age()
def imgmat(path, rough=.55, emit=0, coat=0):
    m = bpy.data.materials.new('img_' + os.path.basename(path)); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path, check_existing=True); t.extension = 'EXTEND'
    l.new(t.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat
    if emit:
        l.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    return m

M = dict(
    plaster=mat('plaster', '#d9d2c5', .92, bump=.35, bscale=60, vary=.05), ceil=mat('ceil', '#dcd8cf', .95, bump=.15, bscale=80),
    oxblood=mat('oxblood', '#6b2229', .8, bump=.3, bscale=70, vary=.08), trim=mat('trim', '#e4dfd4', .45),
    oak=wood('oak', '#8a5f38', '#c79a66', .42), oakv=wood('oakv', '#7b5330', '#b98a58', .5, 'z'), oaky=wood('oaky', '#7b5330', '#b98a58', .5, 'y'), walnut=wood('walnut', '#3a2417', '#6d4830', .4),
    shelf=wood('shelf', '#4a2f1e', '#7d5536', .45, 'y'), floor=wood('floor', '#6e4a2d', '#b07f52', .38, 'y', rnd=True),
    black=mat('black', '#121214', .45, bump=.06, bscale=600), blackg=mat('blackg', '#0a0a0b', .12, coat=.5), dark=mat('dark', '#2a2b2e', .55),
    steel=mat('steel', '#b9bcc0', .28, 1), alu=mat('alu', '#a9acb0', .38, 1, bump=.04, bscale=900), brass=mat('brass', '#b48a45', .28, 1),
    yellow=mat('yellow', '#f2bd1d', .42, coat=.25), yellowm=mat('yellowm', '#e8b11c', .5), white=mat('white', '#ebe8e1', .4), paper=mat('paper', '#f0ede4', .85),
    cream=mat('cream', '#e6dcc6', .95, sheen=.6, bump=.7, bscale=420), linen=mat('linen', '#c9bda6', .95, sheen=.5, bump=.9, bscale=520, vary=.05),
    denim=mat('denim', '#4f6580', .95, sheen=.5, bump=1, bscale=700, vary=.1),
    navy=mat('navy', '#24324f', .95, sheen=.7, bump=.9, bscale=480), mustard=mat('mustard', '#c8921f', .95, sheen=.8, bump=1, bscale=300, vary=.07),
    sofa=mat('sofa', '#56624f', .95, sheen=.6, bump=.9, bscale=420, vary=.06), rug=mat('rug', '#d8cdb8', 1, sheen=.9, bump=1, bscale=160, vary=.09),
    card=mat('card', '#b48a5c', .85, bump=.25, bscale=90, vary=.06), tape=mat('tape', '#cbb27e', .35), red=mat('red', '#b3202a', .3, coat=.6),
    leaf=mat('leaf', '#2f5a2c', .42, vary=.2), leaf2=mat('leaf2', '#4b7a38', .45, vary=.2), terracotta=mat('terra', '#d8d0c2', .8, bump=.3, bscale=120), soil=mat('soil', '#2a1c12', 1, bump=1, bscale=90),
    glass=mat('glass', '#ffffff', .02, trans=1), shade=mat('shade', '#fff0d2', .8, emit=0), rubber=mat('rubber', '#1b1b1d', .8), pink=mat('pink', '#f08fa6', .8), blue=mat('blue', '#6fa7d6', .8), stick=mat('stick', '#ffdf57', .8),
)

# ---------------------------------------------------------------- geometry helpers
def add(name, me, m=None, loc=(0, 0, 0), rot=(0, 0, 0), smooth=False, parent=None):
    o = bpy.data.objects.new(name, me); col.objects.link(o); o.location = loc; o.rotation_euler = rot
    if m: me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    if parent: o.parent = parent
    return o
def bevel(o, w=.004, seg=3):
    b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'; b.harden_normals = True
    for p in o.data.polygons: p.use_smooth = True
    return o
def box(sx, sy, sz, m, loc=(0, 0, 0), rot=(0, 0, 0), bev=.004, parent=None, name='box'):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = add(name, me, m, loc, rot, parent=parent)
    if bev: bevel(o, min(bev, min(sx, sy, sz) * .45))
    return o
def cyl(r, h, m, loc=(0, 0, 0), rot=(0, 0, 0), r2=None, seg=48, bev=.002, parent=None, caps=True):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=caps, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    me = bpy.data.meshes.new('cyl'); bm.to_mesh(me); bm.free()
    o = add('cyl', me, m, loc, rot, parent=parent)
    return bevel(o, bev) if bev else o
def lathe(pts, m, loc=(0, 0, 0), rot=(0, 0, 0), seg=64, parent=None, sub=0, sx=1, sy=1):
    v, f = [], []
    for r, z in pts:
        for i in range(seg):
            a = i / seg * math.tau; v.append((r * math.cos(a) * sx, r * math.sin(a) * sy, z))
    for j in range(len(pts) - 1):
        for i in range(seg):
            k = (i + 1) % seg; f.append((j * seg + i, j * seg + k, (j + 1) * seg + k, (j + 1) * seg + i))
    me = bpy.data.meshes.new('lathe'); me.from_pydata(v, [], f); me.validate()
    o = add('lathe', me, m, loc, rot, True, parent)
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return o
def tube(pts, r, m, parent=None, cyclic=False, kind='NURBS'):
    c = bpy.data.curves.new('tube', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 5; c.resolution_u = 16
    s = c.splines.new('NURBS' if kind == 'NURBS' else 'POLY'); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    if kind == 'NURBS': s.use_endpoint_u = not cyclic; s.order_u = 4
    s.use_cyclic_u = cyclic
    o = bpy.data.objects.new('tube', c); col.objects.link(o); c.materials.append(m); o.parent = parent; c.use_fill_caps = True
    return o
def grid(w, h, nx, ny, fn, m, loc=(0, 0, 0), rot=(0, 0, 0), smooth=True, parent=None, thick=0, uv=True):
    """a sheet in local xz, facing -y; fn(u,v) -> (dx,dy,dz)"""
    v, f = [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            u, t = i / nx, j / ny; d = fn(u, t) if fn else (0, 0, 0)
            v.append(((u - .5) * w + d[0], d[1], (t - .5) * h + d[2]))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; f.append((a, a + 1, a + nx + 2, a + nx + 1))
    me = bpy.data.meshes.new('sheet'); me.from_pydata(v, [], f)
    if uv:
        ul = me.uv_layers.new(); 
        for lp in me.loops: i = lp.vertex_index; ul.data[lp.index].uv = ((i % (nx + 1)) / nx, (i // (nx + 1)) / ny)
    o = add('sheet', me, m, loc, rot, smooth, parent)
    if thick: s = o.modifiers.new('t', 'SOLIDIFY'); s.thickness = thick; s.offset = 0
    return o
def empty(loc=(0, 0, 0), rot=(0, 0, 0), scale=1):
    e = bpy.data.objects.new('grp', None); col.objects.link(e); e.location = loc; e.rotation_euler = rot; e.scale = (scale,) * 3; return e
def aspect(path):
    im = bpy.data.images.load(path, check_existing=True); return im.size[0] / im.size[1]
WALLROT = {'back': 0, 'left': R(90), 'right': R(-90)}
def onwall(wall, along, z, off=.004):
    return {'back': (along, 2.4 - off, z), 'left': (-2.7 + off, along, z), 'right': (2.7 - off, along, z)}[wall]
def printout(path, w, wall, along, z, tilt=0, border=.012, tape=True):
    a = aspect(path); h = w / a; k = random.uniform(.004, .014); cx = random.choice([0, 1])
    curl = lambda u, v: (0, -k * (abs(u - cx) ** 3) * (1 - v) ** 2 - .001, 0)
    g = empty(onwall(wall, along, z, .003), (0, tilt, WALLROT[wall]) if wall == 'back' else (0, 0, WALLROT[wall]))
    grid(w + 2 * border, h + 2 * border, 12, 12, curl, M['paper'], (0, .0008, 0), parent=g)
    grid(w, h, 12, 12, curl, imgmat(path, .5), (0, -.0006, 0), parent=g)
    if tape:
        for s in (-1, 1): box(.045, .0008, .016, M['tape'], (s * w * .42, -.0022, h / 2 + border * .6), (0, R(random.uniform(-14, 14)), 0), 0, g)
def frame(path, w, wall, along, z, m='black', matw=.03, d=.022, crop=None):
    a = aspect(path); h = w / a; g = empty(onwall(wall, along, z, d / 2), (0, 0, WALLROT[wall])); t = .014; W, H = w + 2 * matw, h + 2 * matw
    for s in (-1, 1):
        box(W + 2 * t, d, t, M[m], (0, 0, s * (H + t) / 2), bev=.002, parent=g); box(t, d, H, M[m], (s * (W + t) / 2, 0, 0), bev=.002, parent=g)
    grid(W, H, 1, 1, None, M['paper'], (0, -.001, 0), parent=g); grid(w, h, 1, 1, None, imgmat(path, .25, coat=.6), (0, -.002, 0), parent=g)

# ================================================================ shell
planks = []
y0 = -2.4; x = -2.7; i = 0
pw = .15
while x < 2.7:
    y = -2.4 - random.uniform(0, 1.1)
    while y < 2.4:
        L = random.uniform(1.1, 1.7); box(pw - .0015, L - .0015, .02, M['floor'], (x + pw / 2, y + L / 2, -.01 + random.uniform(-.0006, .0006)), bev=.0015, name='plank'); y += L
    x += pw
box(5.8, 5.2, .05, M['dark'], (0, 0, -.05), bev=0)
box(5.8, .2, 2.95, M['oxblood'], (0, 2.5, 1.375), bev=0)
box(.2, 5.2, 2.95, M['plaster'], (-2.8, 0, 1.375), bev=0)
box(5.8, .2, 2.95, M['plaster'], (0, -2.5, 1.375), bev=0)
box(5.8, 5.2, .1, M['ceil'], (0, 0, 2.8), bev=0)
W0, W1, Z0, Z1 = -.75, 1.45, .92, 2.38          # window opening, right wall
box(.2, W0 + 2.6, 2.95, M['plaster'], (2.8, (W0 - 2.6) / 2, 1.375), bev=0); box(.2, 2.6 - W1, 2.95, M['plaster'], (2.8, (W1 + 2.6) / 2, 1.375), bev=0)
box(.2, W1 - W0, Z0 + .1, M['plaster'], (2.8, (W0 + W1) / 2, Z0 / 2 - .05), bev=0); box(.2, W1 - W0, 2.85 - Z1, M['plaster'], (2.8, (W0 + W1) / 2, (Z1 + 2.85) / 2), bev=0)
for (sx, sy, sz, l) in [(5.4, .018, .11, (0, 2.391, .055)), (.018, 4.8, .11, (-2.691, 0, .055)), (.018, 4.8, .11, (2.691, 0, .055))]: box(sx, sy, sz, M['trim'], l, bev=.005)
# window frame, sill, mullions, view
yc, zc = (W0 + W1) / 2, (Z0 + Z1) / 2
for yy in (W0 + .025, yc, W1 - .025): box(.06, .05, Z1 - Z0, M['black'], (2.76, yy, zc), bev=.004)
for zz in (Z0 + .025, Z1 - .025, Z0 + 1.02): box(.06, W1 - W0, .05 if zz != Z0 + 1.02 else .03, M['black'], (2.76, yc, zz), bev=.004)
box(.2, W1 - W0 + .1, .03, M['trim'], (2.68, yc, Z0 - .012), bev=.006)
sky = imgmat(ROOT + '/room-src/rain.png', emit=1.5); grid(9, 4.5, 1, 1, None, sky, (5.4, yc + .3, 2.1), (0, 0, R(-90)))
# curtains: folded cloth from a rod
tube([(2.6, W0 - .35, 2.52), (2.6, yc, 2.52), (2.6, W1 + .35, 2.52)], .011, M['brass'], kind='POLY')
for ya, yb, ph in ((W0 - .32, W0 + .12, 0), (W1 - .1, W1 + .34, 2)):
    def fold(u, v, ph=ph): 
        s = .035 * (1.25 - .45 * v); return (.012 * math.sin(u * 23 + ph) * (1 - v), s * math.sin(u * math.tau * 6 + ph + .5 * math.sin(v * 3)) + .01 * math.sin(u * 41 + v * 4), 0)
    grid(yb - ya, 2.46, 160, 24, fold, M['linen'], (2.6, (ya + yb) / 2, 1.275), (0, 0, R(-90)), thick=.002)

# ================================================================ desk and what's on it
D = empty((-.35, 2.0, 0)); TOP = .755
box(2.4, .76, .032, M['oak'], (0, 0, TOP - .016), bev=.005, parent=D)
for sx in (-1.08, 1.08):
    for sy in (-.31, .31): tube([(sx, sy, .0), (sx * .97, sy * .93, TOP - .03)], .016, M['black'], D, kind='POLY')
    tube([(sx * .985, -.3, .3), (sx * .985, .3, .3)], .009, M['black'], D, kind='POLY')
# monitor (27in). SCREEN plane is overlaid live on the site, this is its glow
mz = TOP + .33
box(.63, .022, .37, M['black'], (.02, .14, mz), bev=.006, parent=D); grid(.606, .342, 1, 1, None, imgmat(A + 'cinema/demand.webp', .2, emit=.55), (.02, .1282, mz + .004), parent=D)
box(.05, .03, .26, M['alu'], (.02, .175, TOP + .15), bev=.006, parent=D); box(.24, .19, .008, M['alu'], (.02, .17, TOP + .004), bev=.003, parent=D)
# keyboard + mouse on a felt mat
box(.86, .33, .003, M['navy'], (.08, -.17, TOP + .0015), bev=.001, parent=D)
K = empty((-.02, -.16, TOP + .003), (R(3), 0, 0)); K.parent = D
box(.36, .125, .014, M['alu'], (0, 0, .009), bev=.005, parent=K)
for r in range(5):
    n = [14, 14, 13, 12, 8][r]; w = .344 / n
    for c in range(n):
        kw = w - .0025
        if r == 4 and c == 3: continue
        km = M['yellowm'] if (r, c) in ((0, 0), (2, 12)) else M['white'] if (r + c) % 9 else M['dark']
        box(kw, .0195, .008, km, (-.172 + w * (c + .5), .047 - r * .0225, .02), bev=.0025, parent=K)
lathe([(0, .026), (.012, .0255), (.024, .021), (.031, .012), (.032, .003), (.03, 0)], M['white'], (.33, -.16, TOP + .003), parent=D, sy=1.7)
# mug
mug = empty((.47, .06, TOP)); mug.parent = D
lathe([(0, .002), (.036, .002), (.039, .008), (.04, .09), (.0385, .092), (.036, .09), (.035, .012), (0, .01)], M['yellow'], parent=mug); cyl(.035, .002, M['walnut'], (0, 0, .076), bev=0, parent=mug)
tube([(.038, 0, .076), (.066, 0, .078), (.07, 0, .05), (.062, 0, .025), (.038, 0, .024)], .0052, M['yellow'], mug)
# notebooks, pens in a cup
for k, (m, w, h, t) in enumerate([('navy', .21, .28, .018), ('red', .19, .26, .012), ('paper', .15, .21, .009)]): box(w, h, t, M[m], (.62 + k * .005, -.13, TOP + .009 + [0, .015, .0255][k]), (0, 0, R([4, -6, 14][k])), .002, D)
tube([(.56, -.2, TOP + .042), (.66, -.07, TOP + .042)], .0042, M['black'], D, kind='POLY')
cyl(.037, .1, M['black'], (.44, .24, TOP + .05), parent=D)
for k in range(9): a = k * 2.4; q = .02; tube([(.44 + q * math.cos(a) * .5, .22 + q * math.sin(a) * .5, TOP + .02), (.44 + 1.7 * q * math.cos(a), .22 + 1.7 * q * math.sin(a), TOP + .16 + .02 * (k % 3))], .0036, M[['yellow', 'red', 'black', 'blue', 'oak'][k % 5]], D, kind='POLY')
# desk lamp: yellow, jointed
L = empty((-.5, .22, TOP)); L.parent = D
cyl(.085, .018, M['yellow'], (0, 0, .009), bev=.005, parent=L); tube([(0, 0, .01), (-.09, .0, .3)], .007, M['yellow'], L, kind='POLY'); tube([(-.09, 0, .3), (.12, -.06, .53)], .007, M['yellow'], L, kind='POLY')
for p in ((-.09, 0, .3), (.12, -.06, .53)): cyl(.013, .03, M['steel'], p, (R(90), 0, 0), parent=L)
HD = empty((.14, -.07, .525), (R(18), R(-28), 0)); HD.parent = L
lathe([(.02, .05), (.026, .045), (.03, .02), (.055, -.02), (.085, -.075), (.083, -.076), (.053, -.021), (.026, .02), (0, .03)], M['yellow'], parent=HD)
bulb = lathe([(0, -.062), (.018, -.056), (.026, -.04), (.02, -.02), (.012, 0)], mat('bulb', '#ffd9a0', .5, emit=60), parent=HD)
# headphones hung off the monitor corner; telephone (Contact) on the right end
P = empty((.98, .02, TOP), (0, 0, R(-16))); P.parent = D
bm = bmesh.new(); v = [bm.verts.new(p) for p in [(-.1, -.1, 0), (.1, -.1, 0), (.1, .1, 0), (-.1, .1, 0), (-.095, -.095, .03), (.095, -.095, .03), (.09, .09, .085), (-.09, .09, .085)]]
for f in ((3, 2, 1, 0), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)): bm.faces.new([v[i] for i in f])
me = bpy.data.meshes.new('phone'); bm.to_mesh(me); bm.free(); bevel(add('phone', me, M['red'], parent=P), .014, 5)
sl = math.atan2(.055, .185)
KP = empty((.028, -.028, .0525), (sl, 0, 0)); KP.parent = P; box(.092, .1, .004, M['black'], (0, 0, 0), bev=.002, parent=KP)
for r in range(4):
    for c in range(3): box(.021, .017, .009, M['white'], (-.028 + c * .028, .035 - r * .0235, .005), bev=.003, parent=KP)
hs = [(-.062, -.1, .078), (-.062, -.095, .098), (-.062, -.04, .108), (-.062, .04, .125), (-.062, .09, .136), (-.062, .1, .118)]
tube(hs, .0135, M['red'], P)
for q, s in (((-.062, -.082, .076), 1), ((-.062, .078, .118), 1)): cyl(.026, .03, M['red'], q, (sl, 0, 0), r2=.02, bev=.005, parent=P)
co = []; 
for k in range(300): t = k / 299; a = t * math.tau * 34; bx = -.1 - .14 * math.sin(t * math.pi); by = -.1 + .2 * t; co.append((bx + .007 * math.cos(a), by, .012 + .007 * math.sin(a) + .03 * (1 - t) ** 4))
tube(co, .0016, M['red'], P, kind='POLY')

# chair: moulded shell on wooden legs
CH = empty((-.05, 1.22, 0), (0, 0, R(38)))
def shell(u, v):
    x = (u - .5) * .47; t = v * 1.0
    if t < .5: y = -.22 + t * .84; z = .445 - .03 * math.sin(t * 2 * math.pi) + .06 * max(0, .1 - t) * -4
    else: k = (t - .5) / .5; y = .2 + .1 * math.sin(k * 1.35); z = .445 + .4 * k ** 1.15
    side = abs(u - .5) * 2; w = 1 - .22 * max(0, t - .72) ** 1.5 * 6 - .1 * max(0, .12 - t) * 5
    z += .075 * side ** 3 * (1 - .75 * max(0, t - .5) * 2); y -= .085 * side ** 2.4 * max(0, t - .42) * 1.7
    return (x * w - (u - .5), y, z - (v - .5))
s = grid(1, 1, 26, 34, shell, M['yellow'], parent=CH, thick=.011); ss = s.modifiers.new('s', 'SUBSURF'); ss.render_levels = 1
for sx in (-1, 1):
    for sy in (-1, 1): cyl(.0165, .45, M['oakv'], (sx * .185, .0 + sy * .165, .215), (R(-sy * 11), R(sx * 11), 0), r2=.013, parent=CH) if False else tube([(sx * .14, sy * .125, .425), (sx * .225, sy * .215, 0)], .0145, M['oakv'], CH, kind='POLY')
    tube([(sx * .165, -.15, .32), (sx * .165, .15, .32)], .0055, M['black'], CH, kind='POLY'); tube([(-.165, sx * .15, .32), (.165, sx * .15, .32)], .0055, M['black'], CH, kind='POLY')

# ================================================================ crit wall: his screens, taped up
P_ = lambda *a, **k: printout(*a, **k)
c = A + 'cinema/'; s_ = ROOT + '/screens-img/'; b_ = A + 'blog/'
P_(c + 'demand.webp', .62, 'back', -.92, 2.12, R(-1)); P_(c + 'ds.webp', .5, 'back', -.28, 2.19, R(1.2)); P_(s_ + 'edge-home-hero.png', .42, 'back', .24, 2.24, R(-1.5)); P_(s_ + 'theme-library.png', .36, 'back', .69, 2.17, R(2))
P_(c + 'otp.webp', .165, 'back', -1.17, 1.66, R(1)); P_(c + 'payment.webp', .165, 'back', -.955, 1.69, R(-2)); P_(c + 'bisleri.webp', .165, 'back', -.74, 1.65, R(1.4))
P_(s_ + 'veh-reminders-all.png', .3, 'back', -.45, 1.82, R(-1)); P_(ROOT + '/room-src/sketch1.png', .24, 'back', -.13, 1.8, R(2.5)); P_(ROOT + '/room-src/sketch2.png', .24, 'back', .17, 1.82, R(-2)); P_(ROOT + '/room-src/sketch3.png', .3, 'back', .52, 1.75, R(1))
P_(ROOT + '/room-src/sketch4.png', .2, 'back', .72, 1.43, R(-3))
q_ = ROOT + '/nift-img/'; pr = A + 'profile/'
P_(q_ + '01-museum-group.jpg', .2, 'back', -1.6, 2.3, R(-4)); P_(q_ + '03-selfie-medal.jpg', .18, 'back', -1.62, 2.12, R(3)); P_(q_ + '05-dedication.jpg', .1, 'back', -1.5, 1.91, R(-3)); P_(q_ + '06-jam-drums.jpg', .1, 'back', -1.64, 1.9, R(4))
P_(s_ + 'veh-reminders-all.png', .34, 'back', -1.1, 1.37, R(1.5)); P_(ROOT + '/room-src/sketch2.png', .17, 'back', -.86, 1.37, R(-4)); P_(ROOT + '/room-src/sketch1.png', .2, 'back', -1.42, 1.45, R(2)); P_(A + 'proto-demand.png', .42, 'back', -.02, 2.52, R(1)); P_(s_ + 'theme-library.png', .34, 'back', -.52, 2.53, R(-2)); P_(ROOT + '/room-src/sketch3.png', .3, 'back', -1.02, 2.5, R(2)); P_(s_ + 'edge-home-hero.png', .34, 'back', .46, 2.52, R(-1)); P_(ROOT + '/room-src/sketch4.png', .2, 'back', .82, 2.47, R(3))
P_(A + 'proto-otp.png', .13, 'back', .92, 1.88, R(-2)); P_(q_ + '02-bus-trip.jpg', .22, 'back', .98, 1.45, R(2)); P_(A + 'proto-payment.png', .13, 'back', .47, 1.4, R(2)); P_(A + 'proto-bisleri.png', .13, 'back', .31, 1.42, R(-1))
for k in range(17):
    xs, zs = [(-1.36, 2.2), (-1.35, 2.09), (-1.37, 1.98), (-.53, 1.6), (-.43, 1.59), (-.33, 1.61), (-.52, 1.49), (.0, 1.58), (.1, 1.57), (.21, 1.59), (.31, 1.5), (.42, 1.51), (.96, 2.27), (.96, 2.17), (.83, 1.62), (1.05, 1.62), (-1.38, 1.69)][k]
    kk = random.uniform(.006, .016); m = M[['stick', 'stick', 'pink', 'blue'][random.randrange(4)]]
    grid(.076, .076, 6, 6, lambda u, v: (0, -kk * (1 - v) ** 2 * 1.4, 0), m, onwall('back', xs, zs, .003), (0, R(random.uniform(-7, 7)), 0))
    for q in range(3): box(random.uniform(.03, .055), .0004, .0024, M['dark'], (xs + random.uniform(-.004, .004), 2.4 - .0045 - kk * (.35 + .22 * q) ** 2 * 1.2, zs + .02 - q * .013), bev=0)

# ================================================================ NIFT corner: dress form + degree
N = empty((-2.42, 1.42, 0), (0, 0, R(44)))
prof = [(.0, .82), (.12, .83), (.165, .86), (.178, .93), (.172, 1.0), (.14, 1.09), (.122, 1.15), (.13, 1.22), (.152, 1.31), (.16, 1.37), (.153, 1.43), (.14, 1.48), (.1, 1.515), (.058, 1.535), (.05, 1.56), (.052, 1.6), (.045, 1.615), (0, 1.618)]
lathe(prof, M['linen'], parent=N, sub=2, sx=1.16, sy=.82)
thread = mat('thread', '#6f624c', .9)
for a in (-90, -90 - 38, -90 + 38, 0, 180, 60, 120): tube([(r_ * 1.004 * 1.16 * math.cos(R(a)), r_ * 1.004 * .82 * math.sin(R(a)), z_) for r_, z_ in prof[2:-3]], .0011, thread, N)     # panel seams
for z_, r_ in ((1.15, .123), (1.37, .161), (.95, .179)): tube([(r_ * 1.006 * 1.16 * math.cos(q / 40 * math.tau), r_ * 1.006 * .82 * math.sin(q / 40 * math.tau), z_) for q in range(40)], .0014, M['black'], N, True)          # style tape
def tapef(u, v):                                                            # the tape measure round its neck, lying on the cloth
    a = (v - .5) * 2; h = abs(a); k = min(1, h / .3); sd_ = 1 if a > 0 else -1; q = max(0, h - .3) / .7
    if h < .3: x, y, z = sd_ * .066 * math.sin(k * 1.57), .052 - .1 * (1 - math.cos(k * 1.57)), 1.555 + .012 * (1 - k)
    else:
        x, z = sd_ * (.066 + .03 * min(1, q * 4)), 1.555 - q * (.46 if a > 0 else .33); rr = next(r0 + (r1 - r0) * (z - z0) / (z1 - z0) for (r0, z0), (r1, z1) in zip(prof, prof[1:]) if z0 <= z <= z1); y = -.82 * rr * math.sqrt(max(.02, 1 - (x / (1.16 * rr)) ** 2)) - .005
    return (x + (u - .5) * .019, y, z - (v - .5))
grid(1, 1, 2, 90, lambda u, v: (lambda q: (q[0] - (u - .5), q[1], q[2]))(tapef(u, v)), M['yellowm'], parent=N, thick=.0008)
for sx in (-1, 1): lathe([(0, -.03), (.05, -.025), (.062, 0), (.05, .022), (0, .028)], M['linen'], (sx * .155, 0, 1.42), (0, R(sx * 78), 0), parent=N, sub=1); cyl(.045, .008, M['oakv'], (sx * .196, 0, 1.405), (0, R(sx * 80), 0), parent=N)
lathe([(0, .035), (.022, .032), (.03, .015), (.02, 0), (.026, -.004)], M['walnut'], (0, 0, 1.62), parent=N)
tube([(0, 0, .83), (0, 0, .12)], .014, M['walnut'], N, kind='POLY')
for k in range(3): a = k * math.tau / 3 + .3; tube([(0, 0, .3), (.1 * math.cos(a), .1 * math.sin(a), .16), (.24 * math.cos(a), .24 * math.sin(a), .03), (.27 * math.cos(a), .27 * math.sin(a), .012)], .013, M['walnut'], N)
frame(ROOT + '/room-src/degree.png', .36, 'back', -2.18, 2.16, 'walnut')

# ================================================================ die-cast shelf, left wall
SY0, SY1 = -1.35, 1.25; depth = .24; levels = [round(.42 + .221 * k, 3) for k in range(8)]
for yy in (SY0, (SY0 + SY1) / 2, SY1): box(depth, .024, 1.86, M['shelf'], (-2.7 + depth / 2, yy, 1.27), bev=.003)
for z in levels + [2.19]: box(depth, SY1 - SY0, .022, M['shelf'], (-2.7 + depth / 2, (SY0 + SY1) / 2, z), bev=.003)
box(depth, SY1 - SY0, .34, M['shelf'], (-2.7 + depth / 2, (SY0 + SY1) / 2, .2), bev=.003)
for k in range(4): w = (SY1 - SY0) / 4 - .012; box(.016, w, .29, M['oaky'], (-2.7 + depth + .006, SY0 + (k + .5) * (SY1 - SY0) / 4, .205), bev=.003); cyl(.011, .02, M['brass'], (-2.7 + depth + .022, SY0 + (k + .5) * (SY1 - SY0) / 4, .3), (0, R(90), 0))
led = mat('led', '#ffc98a', .5, emit=14)
for z in levels[1:] + [2.19]: box(.006, SY1 - SY0 - .06, .004, led, (-2.7 + .03, (SY0 + SY1) / 2, z - .013), bev=0)
def car(path, body, drop=()):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=path); new = [o for o in bpy.data.objects if o not in before]
    me = bmesh.new(); mats = []
    for o in new:
        if o.type != 'MESH': continue
        d = o.data.copy(); d.transform(o.matrix_world); base = len(me.faces); me.from_mesh(d); me.faces.ensure_lookup_table()
        idx = []
        for m in o.data.materials:
            if m not in mats: mats.append(m)
            idx.append(mats.index(m))
        for f in me.faces[base:]: f.material_index = idx[f.material_index] if idx and f.material_index < len(idx) else 0
    kill = [f for f in me.faces if mats[f.material_index] and mats[f.material_index].name.split('.')[0] in drop]; bmesh.ops.delete(me, geom=kill, context='FACES')
    vs = me.verts; mn = Vector([min(v.co[i] for v in vs) for i in range(3)]); mx = Vector([max(v.co[i] for v in vs) for i in range(3)]); s = mx - mn
    M4 = Matrix.Translation(-Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z))); me.transform(M4)
    if s.x > s.y: me.transform(Matrix.Rotation(R(90), 4, 'Z'))
    me.transform(Matrix.Scale(1 / max(s.x, s.y), 4))
    out = bpy.data.meshes.new(os.path.basename(path)); me.to_mesh(out); me.free()
    for m in mats: out.materials.append(m)
    for o in new: bpy.data.objects.remove(o)
    slots = [i for i, m in enumerate(mats) if m and m.name in body]
    print('CAR', path, tuple(round(q, 2) for q in s), 'body slots', slots); return out, slots
e30 = car(A + 'bmw_m3_e30.glb', ('body',), ('asphalt',)); e24 = car(A + 'bmw_e24_635csi.glb', ('m635csi',))
def lighten(me, n):                       # the models carry far more faces than a shelf car needs, and each repaint is a full copy in memory
    o = bpy.data.objects.new('tmp', me); scn.collection.objects.link(o); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, n / len(me.polygons))
    out = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); return out
big = (e30, e24); e30, e24 = [(lighten(c[0], 60000),) + tuple(c[1:]) for c in big]
paints = [mat('p%d' % i, h, .22, .25, coat=1) for i, h in enumerate(['#b5121b', '#f2f2ee', '#0f1013', '#1e4fa3', '#f0b51a', '#2f6b45', '#8b9096', '#6d1f7a', '#5fb3d9', '#e4572e', '#d9c7a0', '#12324a', '#d8497c'])]
def put(c, loc, ang, L, p=None):
    o = bpy.data.objects.new('car', c[0]); col.objects.link(o); o.location = loc; o.rotation_euler = (0, 0, ang); o.scale = (L,) * 3
    if p is not None:
        for i in c[1]: o.material_slots[i].link = 'OBJECT'; o.material_slots[i].material = p
    return o
PR = dict(globals()); exec(open(os.path.dirname(os.path.abspath(__file__)) + '/props.py').read(), PR); exec(open(os.path.dirname(os.path.abspath(__file__)) + '/dog.py').read(), PR)       # his own things: shoes, watches, badminton, the dog (kept in their own namespace)
shoe, watch, shuttle, racket, dog, SHOES, WATCHES = (PR[k] for k in ('shoe', 'watch', 'shuttle', 'racket', 'dog', 'SHOES', 'WATCHES'))
n = 0
for li, z in enumerate(levels):
    for side in (0, 1):
        a = SY0 + .03 + side * (SY1 - SY0) / 2; b = a + (SY1 - SY0) / 2 - .05
        if (li, side) in ((1, 1), (3, 1), (4, 0), (5, 1), (6, 1)):                       # books instead of cars
            y = a + .02
            while y < b - {1: .32, 3: .42, 4: .3, 5: .36, 6: .5}[li]:
                t = random.uniform(.014, .042); h = random.uniform(.15, .192); w = random.uniform(.13, .18)
                bk = random.choice(['#7c2430', '#1f3350', '#d9cfb8', '#2c2c30', '#b98a2c', '#48604a', '#c9c4ba', '#a34a3a', '#e6e0d2'])
                box(w, t, h, bpy.data.materials.get('bk' + bk) or mat('bk' + bk, bk, .6), (-2.7 + .03 + w / 2, y + t / 2, z + .011 + h / 2), (R(random.choice([0, 0, 0, 1.5])), 0, 0), .002)
                y += t + .0012
            put(e24, (-2.57, b - .15, z + .011), R(66), .23, paints[{1: 7, 3: 2, 4: 1, 5: 11, 6: 4}[li]]); continue
        y = a + .1
        while y < b - .06:
            put(e30 if random.random() < .56 else e24, (-2.575 + random.uniform(-.01, .01), y, z + .011), R(random.choice([62, 58, 66, 70])), .19, paints[n % 13]); n += 1; y += .19
# books, trophy car on top
put(e30, (-2.56, -.05, 2.201), R(66), .36, paints[0])
for k in range(3): box(.2, .27, .03, M[['navy', 'red', 'paper'][k]], (-2.58, .8, 2.216 + k * .031), (0, 0, R(k * 5)), .002)

# ================================================================ media console, TV, photos, trolley
C = empty((1.86, 2.13, 0))
box(1.5, .42, .36, M['walnut'], (0, 0, .33), bev=.006, parent=C)
for k in range(3): box(.485, .012, .32, M['walnut'], (-.495 + k * .495, -.213, .33), bev=.003, parent=C)
for sx in (-1, 1):
    for sy in (-1, 1): tube([(sx * .66, sy * .14, .15), (sx * .7, sy * .17, 0)], .013, M['brass'], C, kind='POLY')
box(1.12, .035, .65, M['black'], (-.02, .1, .93), bev=.006, parent=C); grid(1.096, .6165, 1, 1, None, imgmat(ROOT + '/room-src/tv.jpg', .15, emit=.5), (-.02, .0815, .932), parent=C)
box(.5, .2, .012, M['black'], (-.02, .1, .517), bev=.004, parent=C); box(.08, .03, .1, M['black'], (-.02, .12, .56), bev=.004, parent=C)
put(e30, (1.36, 2.01, .511), R(-62), .3, paints[9])
box(.24, .3, .02, M['navy'], (2.4, 2.05, .521), (0, 0, R(8)), .002); box(.2, .26, .016, M['mustard'], (2.4, 2.05, .539), (0, 0, R(-4)), .002)
p_ = A + 'profile/'; n_ = ROOT + '/nift-img/'
frame(p_ + '02.jpg', .32, 'back', 1.44, 1.83, 'black'); frame(p_ + '04.jpg', .235, 'back', 1.83, 1.97, 'oak'); frame(p_ + '03.jpg', .24, 'back', 2.21, 1.86, 'black'); frame(p_ + '05.jpg', .15, 'back', 1.82, 1.6, 'yellow', .018); frame(p_ + '06.jpg', .16, 'back', 2.19, 1.53, 'oak', .018) if False else None
frame(A + 'hotwheels-bw.webp', .36, 'back', 2.3, 2.3, 'black', .02); frame(p_ + '07.jpg', .19, 'back', 1.38, 2.32, 'oak', .02); frame(n_ + '07-platform.jpg', .3, 'back', 1.82, 2.4, 'black', .02)
frame(p_ + '05.jpg', .56, 'right', -1.55, 1.58, 'black', .05); frame(p_ + '06.jpg', .46, 'left', -1.88, 1.62, 'oak', .05)
# trolley (Toolkit): yellow, three trays of tools
T = empty((1.02, 1.62, 0), (0, 0, R(-9)))
for z in (.16, .44, .72):
    box(.4, .3, .006, M['yellowm'], (0, 0, z), bev=.002, parent=T)
    for sx, sy, lx, ly in ((0, .15, .4, .006), (0, -.15, .4, .006), (.2, 0, .006, .3), (-.2, 0, .006, .3)): box(lx, ly, .07, M['yellowm'], (sx, sy, z + .033), bev=.002, parent=T)
for sx in (-1, 1):
    for sy in (-1, 1): tube([(sx * .195, sy * .145, .07), (sx * .195, sy * .145, .8)], .0085, M['yellowm'], T, kind='POLY'); cyl(.026, .02, M['rubber'], (sx * .195, sy * .145, .028), (R(90), 0, .4), bev=.004, parent=T)
for k, (x_, y_, r_, h_) in enumerate([(-.12, .06, .04, .11), (.0, .07, .036, .12), (.12, .06, .042, .1)]):
    cyl(r_, h_, M[['white', 'black', 'steel'][k]], (x_, y_, .724 + h_ / 2), parent=T)
    for q in range(8): a = q * 2.4; tube([(x_ + .3 * r_ * math.cos(a), y_ + .3 * r_ * math.sin(a), .73), (x_ + .8 * r_ * math.cos(a), y_ + .8 * r_ * math.sin(a), .86 + .02 * (q % 4) + .015 * k)], .0045, M[['red', 'blue', 'yellow', 'pink', 'black', 'leaf2', 'oak'][(q + k) % 7]], T, kind='POLY')
box(.3, .032, .002, M['steel'], (.02, -.06, .727), (0, 0, R(12)), 0, T); box(.1, .07, .028, M['blue'], (-.12, -.07, .738), (0, 0, R(-10)), .004, T); lathe([(.018, 0), (.03, 0), (.03, .016), (.018, .016), (.018, 0)], M['tape'], (.13, -.07, .724), parent=T)
for k in range(5): box(.3, .22, .012 + .004 * (k % 2), M[['paper', 'navy', 'paper', 'red', 'cream'][k]], (0, 0, .45 + k * .0155), (0, 0, R(random.uniform(-6, 6))), .002, T)
for k in range(5): cyl(.02, .56, M['paper'], (-.13 + k * .055, .05 - .03 * (k % 2), .43), (R(-4 + 2 * k), R(3 - k), 0), parent=T) if k > 9 else None
for k in range(4): box(.085, .24, .06, M[['card', 'white', 'card', 'pink'][k]], (-.14 + k * .093, 0, .195), bev=.003, parent=T)

racket((.99, 2.2, .012), (R(-14), R(7), R(4)), 1); shuttle((1.03, 1.98, .034), (R(68), 0, R(40)), 1)                    # leaning in the gap behind the trolley
for k, (dx, a) in enumerate(((0, 112), (.03, 96))): shoe(*SHOES[1], (1.5 + dx, .98 - k * .15, .022), R(a))                 # kicked off by the sofa
watch(*WATCHES[0][:3], (.29, -.02 + 2.0, TOP), R(-24), 'steel', WATCHES[0][3])                                  # taken off to type
PR['lying_dog']((-.8, 1.12, .016), 50, 1.06)
# ================================================================ painting corner, record player, everyday mess
CN = dict(globals()); exec(open(os.path.dirname(os.path.abspath(__file__)) + '/corner.py').read(), CN)
CN['easel']((-2.0, 1.72, 0), 30); CN['stool']((-1.6, 1.3, 0)); CN['turntable']((-1.17, 1.965, TOP), 5)
CN['stretched'](.5, .62, (-2.36, 2.33, .31), (R(-9), 0, 0)); CN['stretched'](.38, .46, (-2.5, 2.27, .23), (R(-12), 0, R(4)))
for k, c_ in enumerate(['blue', 'ochre', 'red', 'white', 'green']): CN['paint_tube']((-1.52 - .035 * k + random.uniform(-.01, .01), 1.2 + .012 * k, .6155) if k < 2 else (-1.78 + .07 * k, 1.02 + .05 * (k % 2), .003), random.uniform(0, 360), c_)
CN['rag']((-1.7, 1.27, .6165), .15, .13, M['paper'], seed=3)
for k in range(46): a = random.uniform(0, 6.3); q = abs(random.gauss(0, .34)); CN['blob'](CN['OM'][CN['OILS'][random.randrange(8)][0]], (-1.72 + q * math.cos(a), 1.32 + q * math.sin(a) * .8, .0012), random.uniform(.003, .013), None, k, .08)      # years of drips on the boards
sl_ = [A + 'profile/07.jpg', ROOT + '/nift-img/07-platform.jpg', A + 'hotwheels-bw.webp']
CN['crate']((-1.2, 1.93, 0), 3, sl_); CN['crate']((-.76, 1.95, 0), -4, sl_[1:])
for (pts, r_) in (([(-.88, 2.3, TOP), (-.9, 2.37, .7), (-.86, 2.36, .4), (-.6, 2.33, .1), (-.3, 2.35, .02), (.2, 2.34, .01), (.42, 2.38, .1), (.45, 2.392, .28)], .003), ([(-.33, 2.2, TOP), (-.3, 2.36, .68), (-.22, 2.34, .3), (-.05, 2.3, .06), (.2, 2.33, .02), (.4, 2.37, .12), (.49, 2.392, .28)], .0035), ([(-1.05, 2.12, TOP + .02), (-1.0, 2.3, TOP + .005), (-.98, 2.385, .7), (-.7, 2.36, .22), (0, 2.31, .014), (.3, 2.35, .03), (.53, 2.392, .27)], .0026), ([(-.1, 1.93, TOP + .012), (-.02, 2.1, TOP + .004), (-.12, 2.2, TOP + .003), (-.2, 2.37, .72)], .002)): CN['cable'](pts, r_)
box(.16, .012, .085, M['white'], (.49, 2.394, .29), bev=.004)
for k in range(3): cyl(.018, .016, M['black'], (.45 + k * .04, 2.386, .28), (R(90), 0, 0))
for k, (w_, h_, t_, c_) in enumerate([(.23, .3, .03, 'navy'), (.2, .27, .022, 'cream'), (.22, .28, .036, 'red'), (.17, .24, .018, 'mustard')]): box(w_, h_, t_, M[c_], (1.52 + random.uniform(-.01, .01), -.62 + random.uniform(-.01, .01), .016 + [.015, .041, .07, .097][k]), (0, 0, R(random.uniform(-14, 14))), .002)      # reading pile
lathe([(0, .002), (.036, .002), (.039, .008), (.04, .09), (.0385, .092), (.036, .09), (.035, .012), (0, .01)], M['white'], (1.5, -.62, .122))
# ================================================================ sofa under the window, throw, cushions
S = empty((2.2, .3, 0), (0, 0, R(-90)))         # local x along the wall (y), local -y into the room
def soft(sx, sy, sz, m, loc, rot=(0, 0, 0), puff=.5, wr=.006, parent=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=17, use_grid_fill=True)
    ox, oy = random.uniform(0, 9), random.uniform(0, 9)
    for v in bm.verts:
        x, y, z = v.co * 2; e = max(abs(x), abs(y))
        f = (1 - puff) + puff * math.sqrt(max(0, 1 - .96 * abs(x) ** 3.2)) * math.sqrt(max(0, 1 - .96 * abs(y) ** 3.2))
        z *= f; k = 1 - .05 * (1 - abs(x * y)) * puff * e
        w = wr * (math.sin(x * 7 + oy + 3 * y) * math.sin(y * 9 + ox) + .6 * math.sin(x * 17 + y * 13 + ox)) * (.3 + e)
        v.co = (x * k * sx / 2, y * k * sy / 2, z * sz / 2 + (w if z > 0 else -w * .4))
    me = bpy.data.meshes.new('soft'); bm.to_mesh(me); bm.free(); o = add('soft', me, m, loc, rot, True, parent)
    q = o.modifiers.new('b', 'BEVEL'); q.width = .02; q.segments = 3; q.limit_method = 'ANGLE'; q.angle_limit = R(50); u = o.modifiers.new('s', 'SUBSURF'); u.render_levels = 1; return o
box(1.86, .82, .16, M['sofa'], (0, 0, .24), bev=.03, parent=S)
for sx in (-1, 1):
    box(.16, .82, .42, M['sofa'], (sx * .93, 0, .37), bev=.05, parent=S); soft(.86, .68, .17, M['sofa'], (sx * .425, -.05, .4), puff=.22, parent=S)
    soft(.84, .2, .42, M['sofa'], (sx * .425, .28, .63), (R(-12), 0, 0), .15, parent=S)
    for sy in (-1, 1): tube([(sx * .88, sy * .33, .17), (sx * .9, sy * .35, 0)], .015, M['oakv'], S, kind='POLY')
box(1.86, .14, .56, M['sofa'], (0, .37, .44), bev=.05, parent=S)
CU = [soft(.44, .44, .17, M['mustard'], (-.62, .1, .69), (R(66), R(4), R(8)), .85, parent=S), soft(.42, .42, .16, M['navy'], (-.3, .06, .67), (R(62), R(-9), R(-6)), .85, parent=S), soft(.5, .32, .15, M['cream'], (.62, .09, .64), (R(64), R(5), R(-10)), .85, parent=S)]
# rug, boxes from the last delivery, plants, pendant
def rugf(u, v): return (.006 * math.sin(v * 21), .004 * math.sin(u * 13) * math.sin(v * 9), .008 * math.sin(u * 17))
rg = grid(3.5, 2.2, 230, 150, rugf, M['rug'], (.05, .05, .012), (R(-90), 0, 0), thick=.014)
tx = bpy.data.textures.new('rug', 'VORONOI'); tx.noise_scale = .03; dm = rg.modifiers.new('d', 'DISPLACE'); dm.texture = tx; dm.strength = .012; dm.texture_coords = 'LOCAL'
def parcel(sx, sy, sz, loc, ang, lab=True):
    g = empty(loc, (0, 0, ang)); box(sx, sy, sz, M['card'], (0, 0, sz / 2), bev=.003, parent=g); box(sx + .001, .05, sz + .001, M['tape'], (0, 0, sz / 2), bev=.003, parent=g)
    box(sx * .34, .0012, sz * .4, M['paper'], (sx * .24, -sy / 2 - .0006, sz * .6), bev=0, parent=g)
    for k in range(13): box(random.choice([.002, .004, .006]), .0014, sz * .12, M['black'], (sx * .12 + k * sx * .019, -sy / 2 - .0008, sz * .52), bev=0, parent=g)
    for k in range(3): box(sx * [.24, .17, .2][k], .0014, .004, M['dark'], (sx * .2, -sy / 2 - .0008, sz * (.76 - k * .05)), bev=0, parent=g)
parcel(.46, .36, .3, (-1.95, .95 - 2.35, 0), R(64)); parcel(.34, .28, .2, (-1.98, -1.42, .3), R(78)); parcel(.3, .26, .22, (1.78, -1.35, 0), R(-68))
def plant(loc, n, H, m, size, pot=.15):
    g = empty(loc); lathe([(0, .01), (pot * .75, .01), (pot * .8, .02), (pot, pot * 1.75), (pot * 1.03, pot * 1.8), (pot * .95, pot * 1.8), (pot * .92, pot * 1.6), (0, pot * 1.58)], M['terracotta'], parent=g); cyl(pot * .92, .01, M['soil'], (0, 0, pot * 1.6), bev=0, parent=g)
    for k in range(n):
        a = k * 2.399 + random.uniform(-.2, .2); t = k / n; h = H * (.45 + .55 * t) * random.uniform(.9, 1.1); rr = (1.05 - .55 * t) * H * .42
        p0 = Vector((0, 0, pot * 1.5)); p3 = Vector((rr * math.cos(a), rr * math.sin(a), pot * 1.5 + h)); mid = Vector((rr * .25 * math.cos(a), rr * .25 * math.sin(a), pot * 1.5 + h * .75))
        tube([p0, p0.lerp(mid, .5), mid, p3], .0045, M['leaf2'], g)
        s = size * random.uniform(.75, 1.15); droop = random.uniform(.5, 1.1)
        def lf(u, v, s=s, d=droop):
            w = (math.sin(math.pi * min(1, v * 1.02) ** .62)) * .5 * (1 - .06 * abs(math.sin(v * 16)) * (abs(u - .5) * 2)); x = (u - .5) * w * s
            return (x - (u - .5), -.0 + s * d * .32 * v ** 2 * -1 - abs(u - .5) * w * s * -.1, v * s * (1 - .15 * v) - (v - .5))
        grid(1, 1, 14, 24, lf, m, p3, (R(-52 - 20 * t * -1), 0, a - R(90) + R(180)), parent=g, thick=.0012)
exec(open(os.path.dirname(os.path.abspath(__file__)) + '/plant.py').read()); rubber_plant((2.47, 1.64, 0)); plant((-2.56, 1.02, 2.2), 11, .22, M['leaf2'], .11, .055); plant((2.66, .95, .92), 9, .2, M['leaf2'], .1, .05)
PL = (.7, -.55, 2.3)
tube([(PL[0], PL[1], 2.75), (PL[0], PL[1], 2.5)], .0025, M['black'], kind='POLY')
rib = []
for k in range(61): t = k / 60 * math.pi; rib.append((max(.001, .2 * math.sin(t) * (1 + .018 * math.cos(k * math.pi))), -.17 * math.cos(t)))
lathe(rib, mat('lantern', '#ffdcae', .9, emit=1.15), PL, sub=1)

# picture lights: two warm spots that graze the photo wall and the pinned work
for x, tx, e in ((1.72, 1.75, 26), (-.2, -.25, 20)):
    ld = bpy.data.lights.new('picture', 'SPOT'); ld.energy = e; ld.color = (1, .8, .56); ld.spot_size = R(82); ld.spot_blend = .9; ld.shadow_soft_size = .05
    lo = bpy.data.objects.new('picture', ld); scn.collection.objects.link(lo); lo.location = (x, 1.25, 2.68); lo.rotation_euler = (Vector((tx, 2.4, 1.72)) - lo.location).to_track_quat('-Z', 'Y').to_euler()

# ================================================================ cloth: a throw dropped over the sofa arm
bpy.context.view_layer.update()
thr = grid(.95, 1.35, 76, 108, None, M['mustard'], (2.13, -.5, .82), (R(-90), 0, R(12)), uv=False)
sh_ = grid(.62, .74, 60, 72, None, M['denim'], (-.225, 1.45, .93), (R(-90), 0, R(30)), uv=False)
for o in list(bpy.data.objects):
    if (o.parent == S or o == s) and o.type == 'MESH' and o not in CU: o.modifiers.new('col', 'COLLISION'); o.collision.thickness_outer = .006; o.collision.cloth_friction = 60
fl = box(5, 5, .02, M['dark'], (0, 0, -.012), bev=0); fl.modifiers.new('col', 'COLLISION'); fl.hide_render = True
for q_ob in (thr, sh_):
    cl = q_ob.modifiers.new('cloth', 'CLOTH'); st = cl.settings; st.quality = 7; st.mass = .35; st.tension_stiffness = 12; st.bending_stiffness = .25; st.air_damping = 1.5; cl.collision_settings.distance_min = .006; cl.collision_settings.friction = 60; cl.collision_settings.use_self_collision = True; cl.collision_settings.self_distance_min = .005
    cl.point_cache.frame_start = 1; cl.point_cache.frame_end = 60
for f in range(1, 61): scn.frame_set(f)
dg = bpy.context.evaluated_depsgraph_get()
for q_ob in (thr, sh_):
    me = bpy.data.meshes.new_from_object(q_ob.evaluated_get(dg)); mw = q_ob.matrix_world.copy()
    t2 = add('throw', me, None, smooth=True); t2.matrix_world = mw; bpy.data.objects.remove(q_ob); sd = t2.modifiers.new('t', 'SOLIDIFY'); sd.thickness = .007; su = t2.modifiers.new('s', 'SUBSURF'); su.render_levels = 1
for o in bpy.data.objects:
    for m in [m for m in o.modifiers if m.type == 'COLLISION']: o.modifiers.remove(m)
bpy.data.objects.remove(fl); scn.frame_set(1)

# ================================================================ light
def area(loc, target, sx, sy, power, color):
    l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = power; l.color = srgb(color)[:3]; o = bpy.data.objects.new('a', l); col.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; return o
area((3.2, yc, 1.9), (0, yc - .2, .7), 2.0, 1.5, 46, '#86a2d8')                      # the last of the light, through the rain
def point(loc, power, color, r=.05):
    l = bpy.data.lights.new('p', 'POINT'); l.energy = power; l.color = srgb(color)[:3]; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); col.objects.link(o); o.location = loc; o.visible_camera = False; return o
point((PL[0], PL[1], 2.06), 24, '#ffc68a', .2)
sp = bpy.data.lights.new('s', 'SPOT'); sp.energy = 34; sp.color = srgb('#ffc889')[:3]; sp.spot_size = R(125); sp.spot_blend = .7; sp.shadow_soft_size = .03; so = bpy.data.objects.new('s', sp); col.objects.link(so); so.location = (-.7, 2.11, TOP + .46); so.rotation_euler = (R(12), R(-20), 0)
EL = area((-1.86, 1.45, 1.93), (-2.02, 1.74, 1.2), .3, .04, 7, '#ffe0b4')                        # the bar clipped to the easel
bar = box(.32, .03, .018, M['black'], (-1.86, 1.462, 1.945), (R(-20), 0, R(30)), .004); tube([(-1.86, 1.48, 1.95), (-1.93, 1.6, 2.02), (-2.03, 1.8, 1.96)], .006, M['black'])
w = bpy.data.worlds.new('w'); scn.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.02, .03, .06, 1)
exec(open(os.path.dirname(os.path.abspath(__file__)) + '/cosy.py').read())
age([m for m in M.values()] + [m for m in bpy.data.materials if m.name[:2] in ('bk', 'lp')] + [thread])
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(sys.argv[1]))
print('SAVED', len(bpy.data.objects))
