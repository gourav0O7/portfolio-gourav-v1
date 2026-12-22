# Gourav's own things: Nikes, Seikos, badminton and the golden retriever.
# Runs inside build_room.py (uses its materials and geometry helpers).
TX = ROOT + '/room-src/tex/'
sm = lambda a, b, v: (lambda k: k * k * (3 - 2 * k))(max(0, min(1, (v - a) / (b - a))))
def interp(tab, t):
    for (a, x), (b, y) in zip(tab, tab[1:]):
        if t <= b: k = sm(a, b, t); return x + (y - x) * k
    return tab[-1][1]

# ---------------------------------------------------------------- shoe: heel at x=0, toe at x=.3, sole on z=0
HALF = [(0, .003), (.008, .014), (.022, .024), (.05, .03), (.12, .035), (.3, .034), (.48, .036), (.68, .047), (.82, .047), (.92, .038), (.98, .02), (1, .006)]
BEND = [(0, 0), (.45, .002), (.75, .004), (1, -.004)]
TOP = [(0, .082), (.05, .086), (.2, .074), (.34, .078), (.46, .087), (.6, .07), (.75, .048), (.88, .04), (.96, .028), (1, .008)]
_arc = [0]
for _i in range(1, 201):                                                       # walk the cross-section evenly, so the drawn panels are not stretched
    _p = lambda a: (.036 * math.cos(a) ** .62, .078 * math.sin(a) ** .62); _a, _b = _p(max(0, (_i - 1) / 200 * math.pi / 2)), _p(min(math.pi / 2, _i / 200 * math.pi / 2)); _arc.append(_arc[-1] + math.dist(_a, _b))
def even(k):
    q = k * _arc[-1]
    for i in range(200):
        if _arc[i + 1] >= q: return (i + (q - _arc[i]) / max(1e-9, _arc[i + 1] - _arc[i])) / 200
    return 1
spring = lambda t: .013 * sm(.68, 1.02, t) ** 1.6
def crystal():                           # clear to light and shadow rays, a faint reflection at grazing angles: real glass would leave the dials black
    m = bpy.data.materials.new('crystal'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.remove(n['Principled BSDF'])
    t, g, f, x = [n.new('ShaderNode' + k) for k in ('BsdfTransparent', 'BsdfGlossy', 'LayerWeight', 'MixShader')]; g.inputs['Roughness'].default_value = .03; f.inputs[0].default_value = .12
    l.new(f.outputs['Fresnel'], x.inputs[0]); l.new(t.outputs[0], x.inputs[1]); l.new(g.outputs[0], x.inputs[2]); l.new(x.outputs[0], n['Material Output'].inputs[0]); return m
def shoemat(name):
    m = imgmat(TX + f'shoe-{name}.png', .58, coat=.0); n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(TX + f'shoe-{name}-h.png', check_existing=True); t.image.colorspace_settings.name = 'Non-Color'; t.extension = 'EXTEND'
    bm = n.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .9; bm.inputs['Distance'].default_value = .0022
    gr = n.new('ShaderNodeTexNoise'); gr.inputs['Scale'].default_value = 900; g2 = n.new('ShaderNodeBump'); g2.inputs['Strength'].default_value = .12; g2.inputs['Distance'].default_value = .0006
    tc = n.new('ShaderNodeTexCoord'); l.new(tc.outputs['Object'], gr.inputs[0]); l.new(gr.outputs[0], g2.inputs['Height']); l.new(g2.outputs[0], bm.inputs['Normal'])
    l.new(t.outputs[0], bm.inputs['Height']); l.new(bm.outputs[0], b.inputs['Normal']); return m
def shoe(name, laces, sole, loc, ang=0, scale=1, tip=0):
    g = empty(loc, (tip, 0, ang), scale); L = .295; sh = .026
    NX, NS = 72, 64
    def up(t, s):
        hw, top = interp(HALF, t), interp(TOP, t); kk = even(1 - abs(s - .5) / .5) / 2; a = math.pi * (kk if s < .5 else 1 - kk); c, q = math.cos(a), math.sin(a)
        y = hw * math.copysign(abs(c) ** (.62 + .25 * (1 - sm(.55, .9, t))), c); z = top * q ** (.62 if t < .6 else .72)
        o = (1 - sm(.36, .47, t)) * sm(.03, .06, t)                                                       # the opening for the foot
        k = 1 - abs(s - .5) / .5                                                                          # 0 at the sole, 1 at the middle
        if o > 0 and k > .56:
            r = (k - .56) / .44; yy = hw * .62 * (1 - r) * (1 if s < .5 else -1); zz = top * (.97 - .75 * sm(.05, .6, r)); y = y + (yy - y) * o * sm(0, .2, r); z = z + (zz - z) * o
        y *= 1 - .1 * o * k
        return t * L, y + interp(BEND, t), z + sh - .006 + spring(t)
    v, f = [], []
    for i in range(NX + 1):
        for j in range(NS + 1): v.append(up(i / NX, j / NS))
    for i in range(NX):
        for j in range(NS): a = i * (NS + 1) + j; f.append((a, a + 1, a + NS + 2, a + NS + 1))
    me = bpy.data.meshes.new('upper'); me.from_pydata(v, [], f); ul = me.uv_layers.new()
    for lp in me.loops: q = lp.vertex_index; ul.data[lp.index].uv = (q // (NS + 1) / NX, 1 - q % (NS + 1) / NS)
    o = add('upper', me, bpy.data.materials.get('shoe_' + name) or shoemat(name), smooth=True, parent=g); o.active_material.name = 'shoe_' + name
    s_ = o.modifiers.new('t', 'SOLIDIFY'); s_.thickness = .0025; s_.offset = 1; s2 = o.modifiers.new('s', 'SUBSURF'); s2.levels = s2.render_levels = 1
    # cup sole: a wall that follows the outline, with a stitched groove, on a coloured outsole
    ring = []
    ct = lambda i: (1 - math.cos(i / 48 * math.pi)) / 2                                                 # closer together at the heel and toe, so both come out round
    for i in range(49): ring.append((ct(i), 1 if 0 < i < 48 else 0))
    for i in range(47, 0, -1): ring.append((ct(i), -1))
    def slab(z0, z1, grow, m, prof):
        v, f = [], []; n = len(ring)
        for (dz, gr) in prof:
            for t, s in ring:
                hw = interp(HALF, t) + (grow + gr); e = .004 + gr; x = t * L + (-(e) * (1 - sm(0, .06, t)) + e * sm(.94, 1, t))
                v.append((x, s * hw + interp(BEND, t), z0 + (z1 - z0) * dz + spring(t)))
        for k in range(len(prof) - 1):
            for i in range(n): j = (i + 1) % n; f.append((k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i))
        f.append(tuple(range(n))[::-1]); f.append(tuple(range((len(prof) - 1) * n, len(prof) * n)))
        me = bpy.data.meshes.new('sole'); me.from_pydata(v, [], f); me.validate(); o = add('sole', me, m, parent=g); bevel(o, .0012, 2)
    slab(.006, sh + .004, .0035, M[sole], [(0, 0), (.3, .001), (.62, .0008), (.78, 0), (.80, -.0012), (.84, -.0012), (.86, 0), (1, -.0006)])
    slab(0, .0065, .0038, bpy.data.materials.get('out_' + name) or mat('out_' + name, laces[1], .6), [(0, 0), (1, .0006)])
    # tongue and laces
    lm = bpy.data.materials.get('lace' + laces[0]) or mat('lace' + laces[0], laces[0], .85, bump=.6, bscale=1500)
    topz = lambda t: interp(TOP, t) + sh - .006 + spring(t)
    tg = grid(.05, .068, 12, 22, lambda u, w: ((u - .5) * -.012 * sm(.75, 1, w), .011 * (abs(u - .5) * 2) ** 2 - .012 * sm(.55, 1, w) ** 2, 0), lm, (.121, interp(BEND, .4), .111), (R(-40), 0, R(90)), parent=g, thick=.007); q = tg.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = 1
    for i in range(7):
        t = .455 + i * .043; hw = interp(HALF, t) * .56; z = topz(t); q = topz(t + .043) if i < 6 else z
        for s in ((1, -1) if i < 6 else (1,)):
            zz = .006 + .0012 * (s > 0); tube([(t * L, s * hw, z - .009), (t * L + .002, s * hw * .8, z + zz - .003), ((t + .021) * L, 0, (z + q) / 2 + zz), ((t + .041) * L, -s * hw * .8, q + zz - .003), ((t + .043) * L, -s * hw, q - .009)] if i < 6 else [(t * L, hw, z - .009), (t * L, hw * .6, z + .004), (t * L, -hw * .6, z + .004), (t * L, -hw, z - .009)], .0027, lm, g)
    z = topz(.45) + .008
    for s in (-1, 1): tube([(.134, 0, z), (.142, s * .022, z + .006), (.128, s * .036, z - .003), (.124, s * .02, z - .001), (.134, 0, z + .001)], .0024, lm, g); tube([(.134, 0, z), (.15, s * .02, z - .004), (.165, s * .043, z - .035), (.16, s * .048, z - .05)], .0024, lm, g)
    lathe([(.006, 0), (.0068, .003), (.006, .006)], lm, (.131, 0, z), (0, R(90), 0), 16, g)
    return g

# ---------------------------------------------------------------- watch: dial faces -y, stands .1 tall on its own cushion
def disc(r, m, y, parent, seg=64):
    v = [(r * math.cos(i / seg * math.tau), y, r * math.sin(i / seg * math.tau)) for i in range(seg)]; me = bpy.data.meshes.new('disc'); me.from_pydata(v, [], [tuple(range(seg))]); ul = me.uv_layers.new()
    for lp in me.loops: q = me.vertices[lp.vertex_index].co; ul.data[lp.index].uv = (q.x / r / 2 + .5, q.z / r / 2 + .5)
    return add('disc', me, m, parent=parent)
def watch(name, bez, strap, loc, ang=0, case='steel', hands='steel', accent='red', scale=1):
    g = empty(loc, (0, 0, ang), scale); c = empty((0, 0, .055), (R(-24), 0, 0)); c.parent = g; k = .021
    st = {'steel': M['steel'], 'leather': bpy.data.materials.get('strapL') or mat('strapL', '#6b3a1e', .55, bump=.7, bscale=700, coat=.1), 'black': M['rubber'], 'navy': bpy.data.materials.get('strapN') or mat('strapN', '#1d2f52', .9, bump=.9, bscale=1300)}[strap]
    lathe([(.0, .004), (k * .86, .004), (k * .99, .002), (k * 1.02, -.002), (k * 1.02, -.006), (k * .985, -.0085), (k * .9, -.009)], M[case], rot=(R(90), 0, 0), parent=c, seg=96).rotation_euler = (R(-90), 0, 0)
    for s in (-1, 1):                                                       # lugs
        for t in (-1, 1): box(.0036, .006, .011, M[case], (s * .0125, .001, t * .0205), (R(-t * 14), 0, 0), .0012, c)
    cyl(.0032, .004, M[case], (.0232, .002, 0), (0, R(90), 0), seg=24, bev=.0006, parent=c)
    if bez:
        lathe([(k * .74, 0), (k * .76, .0016), (k * .98, .0004), (k * 1.03, -.0018), (k * 1.03, -.0036)], M[case], (0, -.0092, 0), (R(90), 0, 0), 120, c)
        me = disc(k * .97, imgmat(TX + f'bezel-{bez}.png', .18, coat=.7), -.0106, c)
    r = k * (.74 if bez else .9); y0 = -.0109 if bez else -.0095
    disc(r, imgmat(TX + f'dial-{name}.png', .3, coat=.15), y0, c)
    lathe([(r * .985, 0), (r * 1.0, .0014), (r * 1.05, .0014), (r * 1.06, 0)], M[case], (0, y0, 0), (R(90), 0, 0), 96, c)
    for a, ln, w in ((-54, .52, .0017), (60, .78, .0013)):                  # ten past ten
        h = empty((0, y0 - .0005, 0), (0, R(a), 0)); h.parent = c; box(w, .0002, r * ln, M[hands], (0, 0, r * ln / 2 - .001), bev=.00005, parent=h)
    h = empty((0, y0 - .0008, 0), (0, R(150), 0)); h.parent = c; box(.0004, .0002, r * .95, M[accent], (0, 0, r * .3), bev=0, parent=h); cyl(.0011, .0008, M[hands], (0, y0 - .0009, 0), (R(90), 0, 0), seg=20, bev=0, parent=c)
    lathe([(0, .0016), (r * .8, .0015), (r * .98, .0008)], M['crystal'], (0, y0 - .0006, 0), (R(90), 0, 0), 64, c)
    # strap wraps a cushion
    P = []
    for i in range(41):
        a = R(62) + (math.tau - R(124)) * i / 40; ry, rz = .021, .031; P.append((ry * -math.cos(a) + .0175, rz * math.sin(a)))
    n = 1 if strap != 'steel' else 5; W_ = .0185
    v, f = [], []
    for i, (y, z) in enumerate(P):
        w = W_ * (1 - .16 * (1 - abs(i / 40 - .5) * 2))
        for s in (-1, 1): v.append((s * w / 2, y, z))
    if strap != 'steel':
        for i in range(40): f.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
        me = bpy.data.meshes.new('strap'); me.from_pydata(v, [], f); o = add('strap', me, st, smooth=True, parent=c); q = o.modifiers.new('t', 'SOLIDIFY'); q.thickness = .0026; q.offset = 0; b = o.modifiers.new('b', 'BEVEL'); b.width = .0007; b.segments = 2
    else:
        for i in range(0, 40):
            (y, z), (y2, z2) = P[i], P[i + 1]; a = math.atan2(y2 - y, z2 - z); ln = math.hypot(y2 - y, z2 - z); w = W_ * (1 - .16 * (1 - abs(i / 40 - .5) * 2))
            for x, ww in ((-w * .34, w * .3), (0, w * .34), (w * .34, w * .3)): box(ww - .0003, .0026, ln - .0004, st, (x, (y + y2) / 2, (z + z2) / 2), (-a, 0, 0), .0006, c)
    o = lathe([(0, -.022), (.019, -.021), (.0215, -.012), (.0215, .012), (.019, .021), (0, .022)], M['cream'], (0, .0175, 0), (0, R(90), 0), 48, c, 1, 1.32, .9)
    box(.052, .05, .012, M['walnut'], (0, .014, .006), bev=.002, parent=g); box(.04, .03, .016, M['walnut'], (0, .02, .018), bev=.002, parent=g)
    return g

# ---------------------------------------------------------------- badminton
def shuttle(loc, rot=(0, 0, 0), scale=1):
    g = empty(loc, rot, scale); wh = M['feather']
    lathe([(0, 0), (.006, .0006), (.0105, .0035), (.0132, .0085), (.0135, .014), (.0135, .024), (.0128, .0255), (0, .0258)], M['cork'], parent=g, sub=1); lathe([(.01365, .0165), (.0139, .017), (.0139, .0205), (.01365, .021)], M['shuttleband'], parent=g)
    for i in range(16):
        a = i / 16 * math.tau; e = empty((0, 0, 0), (0, 0, a)); e.parent = g
        tube([(.0105, 0, .024), (.0215, 0, .056), (.032, 0, .084)], .00055, wh, e, kind='POLY')
        v, f = [], []; N_ = 14
        for j in range(N_ + 1):
            t = j / N_; w = .0074 * (sm(0, .18, t) * (1 - .55 * sm(.8, 1, t) ** 2)); r = .0205 + .0125 * t; z = .051 + .035 * t
            for q in (-1, -.5, 0, .5, 1): an = q * w * 1.0 / r + .1 * q; v.append((r * math.cos(an) + .0009 * q, r * math.sin(an), z - .0022 * abs(q) ** 2 * t))
        for j in range(N_):
            for q in range(4): b = j * 5 + q; f.append((b, b + 1, b + 6, b + 5))
        me = bpy.data.meshes.new('feather'); me.from_pydata(v, [], f); add('feather', me, wh, smooth=True, parent=e)
    for z, r in ((.038, .0155), (.046, .0183)): lathe([(r, z - .0006), (r + .0009, z), (r, z + .0006)], wh, parent=g)
    return g
def racket(loc, rot, scale=1):
    g = empty(loc, rot, scale); el = lambda a, k=1: (k * .098 * math.sin(a) * (1 + .05 * math.cos(a)), 0, .545 + k * .122 * math.cos(a))
    tube([el(i / 48 * math.tau) for i in range(48)], .0052, M['racket'], g, True); tube([el(i / 48 * math.tau - .5) for i in range(9)], .0054, M['yellow'], g); tube([el(i / 48 * math.tau - .5 + math.pi / 3) for i in range(0)] or [el(.6), el(.7), el(.8), el(.9)], .0054, M['yellow'], g)
    tube([(0, 0, .13), (0, 0, .415)], .0035, M['racket'], g, kind='POLY'); lathe([(.0036, -.015), (.0056, .0), (.005, .012), (.0035, .02)], M['racket'], (0, 0, .418), parent=g)
    lathe([(0, 0), (.0135, 0), (.0145, .004), (.0125, .012), (.0122, .1), (.0125, .13), (.009, .155), (.0036, .165)], M['grip'], parent=g)
    for i in range(24): z = .008 + i * .0062; lathe([(.0127, -.0006), (.0134, .0005), (.0127, .0016)], M['grip'], (0, 0, z), (R(5), 0, 0), 24, g)
    for i in range(1, 21):
        x = -.098 + .196 * i / 21; h = math.sqrt(max(0, 1 - (x / .098) ** 2)) * .122; tube([(x, .0007 * (-1) ** i, .545 - h), (x, 0, .545 + h)], .00035, M['string'], g, kind='POLY')
    for i in range(1, 22): z = -.122 + .244 * i / 22; w = math.sqrt(max(0, 1 - (z / .122) ** 2)) * .098; tube([(-w, .0007 * (-1) ** i, .545 + z), (w, 0, .545 + z)], .00035, M['string'], g, kind='POLY')
    return g
M.update(cork=mat('cork', '#efe4cf', .6, bump=.3, bscale=900), shuttleband=mat('shuttleband', '#1f6b46', .4), feather=mat('feather', '#f6f4ee', .7, sheen=.4), racket=mat('racket', '#121a2b', .22, coat=.8), grip=mat('grip', '#f2bd1d', .85, bump=.6, bscale=1200), string=mat('string', '#f4f4ef', .4),
         solew=mat('solew', '#f0ede4', .55, bump=.1, bscale=700), solec=mat('solec', '#e8dcc0', .55, bump=.1, bscale=700))
M['crystal'] = crystal()
SHOES = [('red', ('#f2efe8', '#b3131d'), 'solew'), ('panda', ('#17171a', '#17171a'), 'solew'), ('blue', ('#efeee9', '#1d4fa8'), 'solew'), ('green', ('#ece8da', '#c98a3c'), 'solec'), ('yellow', ('#151517', '#151517'), 'solew'), ('grey', ('#e9e6df', '#e4572e'), 'solec')]
WATCHES = [('black', 'black', 'black', 'steel'), ('green', None, 'leather', 'steel'), ('blue', 'pepsi', 'steel', 'steel'), ('ice', None, 'leather', 'steel'), ('panda', 'panda', 'steel', 'black'), ('sunset', None, 'navy', 'steel')]

# ---------------------------------------------------------------- golden retriever, sitting; faces -y, about .62 to the crown
def dog(loc, ang=0, scale=1, look=(0, 0, 0), hair=34000, kids=7):
    g = empty(loc, (0, 0, ang), scale); bv, bf = [], []
    US = [(math.sin(j / 18 * math.pi) * math.cos(i / 28 * math.tau), math.sin(j / 18 * math.pi) * math.sin(i / 28 * math.tau), math.cos(j / 18 * math.pi)) for j in range(19) for i in range(28)]   # one sphere, reused: the bmesh operator slows down as the mesh grows
    UF = [(j * 28 + i, (j + 1) * 28 + i, (j + 1) * 28 + (i + 1) % 28, j * 28 + (i + 1) % 28) for j in range(18) for i in range(28)]
    def ball(p, r, rot=(0, 0, 0)):
        r = (r,) * 3 if isinstance(r, (int, float)) else r
        T = Matrix.Translation(p) @ Euler([R(a) for a in rot]).to_matrix().to_4x4() @ Matrix.Diagonal((*r, 1)); n0 = len(bv); bv.extend((T @ Vector(q))[:] for q in US); bf.extend(tuple(n0 + k for k in q) for q in UF)
    def limb(ps, n=9):                                                    # overlapping balls along a path: (x, y, z, r)
        for a, b in zip(ps, ps[1:]):
            for i in range(n + 1): k = i / n; q = [a[j] + (b[j] - a[j]) * k for j in range(4)]; ball(q[:3], q[3])
    HC = Vector((0, -.135, .565)); HR = Euler([R(a) for a in look]).to_matrix()                                       # head, turned on its own
    hp = lambda x, y, z: tuple(HC + HR @ Vector((x, y, z)))
    limb([(0, .2, .13, .135), (0, .12, .23, .142), (0, .02, .335, .128), (0, -.055, .405, .108), (0, -.09, .48, .083), (*hp(0, .015, -.02), .072)])
    ball((0, -.075, .335), (.098, .08, .115), (12, 0, 0))                                                            # chest
    for s in (-1, 1):
        ball((s * .105, .115, .135), (.075, .135, .125), (18, 0, 0)); limb([(s * .135, .03, .07, .058), (s * .145, -.05, .035, .034), (s * .15, -.115, .03, .033)]); ball((s * .15, -.135, .024), (.036, .045, .024))
        limb([(s * .078, -.055, .33, .055), (s * .08, -.075, .2, .037), (s * .076, -.09, .09, .029), (s * .074, -.1, .04, .03)]); ball((s * .074, -.122, .024), (.034, .044, .025))
        for q in (-1, 0, 1): ball((s * .074 + q * .019, -.152, .019), (.0125, .018, .016)); ball((s * .15 + q * .02, -.168, .018), (.013, .018, .016))
    limb([(0, .3, .06, .045), (.06, .4, .04, .042), (.16, .45, .036, .036), (.25, .43, .032, .02)])
    ball(hp(0, .0, .022), (.074, .078, .066)); ball(hp(0, -.045, .03), (.058, .05, .048))                              # skull, brow
    for s in (-1, 1): ball(hp(s * .04, -.035, -.012), (.036, .05, .04)); ball(hp(s * .021, -.112, -.014), (.026, .046, .026)); ball(hp(s * .03, -.056, .05), (.019, .015, .012))
    ball(hp(0, -.1, .002), (.029, .062, .026)); ball(hp(0, -.092, -.033), (.029, .056, .016))                          # bridge, jaw
    me = bpy.data.meshes.new('dogbase'); me.from_pydata(bv, [], bf); o = add('dog', me, None, smooth=True, parent=g)
    rm = o.modifiers.new('r', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = .0065; rm.use_smooth_shade = True; sm_ = o.modifiers.new('s', 'CORRECTIVE_SMOOTH' if False else 'SMOOTH'); sm_.factor = .6; sm_.iterations = 5
    bpy.context.view_layer.update(); me2 = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me2
    skin = mat('dogskin', '#d3ad78', .95); me2.materials.clear(); me2.materials.append(skin)
    # coat colour by body height and place, a little different hair to hair
    fur = bpy.data.materials.new('dogfur'); fur.use_nodes = True; n, l = fur.node_tree.nodes, fur.node_tree.links; n.remove(n['Principled BSDF']); hb = n.new('ShaderNodeBsdfDiffuse'); gl = n.new('ShaderNodeBsdfHair'); gl.component = 'Reflection'; gl.inputs['RoughnessU'].default_value = .32; gl.inputs['RoughnessV'].default_value = .5
    tr = n.new('ShaderNodeBsdfTranslucent'); m1 = n.new('ShaderNodeMixShader'); m1.inputs[0].default_value = .3; m2 = n.new('ShaderNodeMixShader'); m2.inputs[0].default_value = .12                 # soft body, light through the tips, a sheen along the strand
    l.new(hb.outputs[0], m1.inputs[1]); l.new(tr.outputs[0], m1.inputs[2]); l.new(m1.outputs[0], m2.inputs[1]); l.new(gl.outputs[0], m2.inputs[2]); l.new(m2.outputs[0], n['Material Output'].inputs[0])
    at = n.new('ShaderNodeUVMap'); at.uv_map = 'tone'; sp = n.new('ShaderNodeSeparateXYZ'); cr = n.new('ShaderNodeValToRGB'); l.new(at.outputs[0], sp.inputs[0]); l.new(sp.outputs[0], cr.inputs[0])
    cr.color_ramp.elements[0].color = srgb('#cf9a5c'); cr.color_ramp.elements[1].color = srgb('#ffe9c0'); e = cr.color_ramp.elements.new(.5); e.color = srgb('#f0d2a0')
    hi = n.new('ShaderNodeHairInfo'); hs = n.new('ShaderNodeHueSaturation'); mr = n.new('ShaderNodeMapRange'); mr.inputs[3].default_value = .88; mr.inputs[4].default_value = 1.12; ro = n.new('ShaderNodeMapRange'); ro.inputs[3].default_value = .85; mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'
    l.new(hi.outputs['Random'], mr.inputs[0]); l.new(hi.outputs['Intercept'], ro.inputs[0]); l.new(mr.outputs[0], mu.inputs[0]); l.new(ro.outputs[0], mu.inputs[1]); l.new(mu.outputs[0], hs.inputs['Value']); l.new(cr.outputs[0], hs.inputs['Color'])
    for q in (hb, tr): l.new(hs.outputs[0], q.inputs['Color'])
    me2.materials.append(fur); ul = me2.uv_layers.new(name='tone'); vl = o.vertex_groups.new(name='len'); vd = o.vertex_groups.new(name='den'); vh = o.vertex_groups.new(name='face'); vs = o.vertex_groups.new(name='legs'); inv = HR.transposed()
    eye = [Vector((s * .032, -.08, .03)) for s in (-1, 1)]; tone = []
    for v in me2.vertices:
        p = v.co; q = inv @ (p - HC); head = q.length < .1 or (q.y < -.03 and abs(q.x) < .08 and abs(q.z) < .075)
        if head:
            L_ = .2 + .22 * sm(-.06, .03, q.y); d = 1 if q.y > -.15 else 0
            if min((q - e_).length for e_ in eye) < .0125: d = 0
            t = .72 + .25 * sm(-.04, -.13, q.y) - .22 * sm(.02, .07, q.z)
        else:
            L_ = .6; d = 1; t = .55
            if p.y < -.02 and p.z > .2: L_ = 1; t = .85                                                             # the ruff
            if (p.z < .3 and abs(p.x) > .045 and p.y < -.05 and p.z < .24) or (p.z < .07 and p.y < .0): L_ = .3; t = .8
            if p.y > .27 and p.z < .13: L_ = 1; t = .72                                                              # tail
            if p.z > .3 and p.y > .0: t = .42; L_ = .55
        vl.add([v.index], L_, 'REPLACE'); vd.add([v.index], d, 'REPLACE'); vh.add([v.index], (0 if min((q - e_).length for e_ in eye) < .0165 or (q - Vector((0, -.16, .004))).length < .02 else 1) if head else 0, 'REPLACE'); vs.add([v.index], 1 if not head and p.z < .26 and (L_ < .5 or abs(p.x) > .1) else 0, 'REPLACE'); tone.append(t)
    for lp in me2.loops: ul.data[lp.index].uv = (tone[lp.vertex_index], .5)
    def coat(ob, count, ln, kids, lenvg, denvg, up=(0, .0, -.35), nf=.35):
        ob.modifiers.new('fur', 'PARTICLE_SYSTEM'); ps = ob.particle_systems[-1]; st = ps.settings; st.type = 'HAIR'; st.count = count; st.hair_length = ln; st.hair_step = 4; st.use_advanced_hair = True
        st.normal_factor = nf * ln; st.object_align_factor = [a * ln for a in up]; st.factor_random = .16 * ln; st.child_type = 'INTERPOLATED'; st.rendered_child_count = kids; st.child_percent = 1; st.clump_factor = .35; st.clump_shape = .2
        st.roughness_1 = .008 * ln / .05; st.roughness_1_size = .4; st.roughness_endpoint = .012 * ln / .05; st.root_radius = .55; st.tip_radius = .08; st.radius_scale = .00042; st.render_step = 4; st.material = 2
        if lenvg: ps.vertex_group_length = lenvg
        if denvg: ps.vertex_group_density = denvg
    coat(o, hair, .034, kids, 'len', 'den', (0, .5, -.4), .5)
    coat(o, 24000, .0046, 10, None, 'face', (0, .42, .12), .32); coat(o, 20000, .013, 9, None, 'legs', (0, -.2, -.26), .36)      # a dense short undercoat, combed back over the head and down the legs
    # ears: soft flaps with their own fur
    for s in (-1, 1):
        def ear(u, w, s=s): k = 1 - w; return ((u - .5) * (-.02 * abs(k - .45)), .012 * math.sin(k * 2.4) + .012 * (abs(u - .5) * 2) ** 2, 0)
        e = grid(.058, .098, 10, 14, ear, None, (0, 0, 0), parent=g, thick=0)
        for v in e.data.vertices: k = .5 - v.co.z / .098; v.co.x *= (.72 + .5 * math.sin(min(1, k * 1.15) * math.pi)) * (1 if k < .75 else 1 - (k - .75) * 1.5)
        e.matrix_local = Matrix.Translation(HC) @ HR.to_4x4() @ Matrix.Translation((s * .079, .008, .008)) @ Euler((R(-6), R(-s * 13), R(s * 62))).to_matrix().to_4x4()
        q = e.modifiers.new('t', 'SOLIDIFY'); q.thickness = .008; q.offset = 0; bpy.context.view_layer.update(); em = bpy.data.meshes.new_from_object(e.evaluated_get(bpy.context.evaluated_depsgraph_get())); e.modifiers.clear(); e.data = em; em.materials.clear(); em.materials.append(skin); em.materials.append(fur)
        for a in list(em.uv_layers): em.uv_layers.remove(a)
        u2 = em.uv_layers.new(name='tone')
        for lp in em.loops: u2.data[lp.index].uv = (.34, .5)
        coat(e, 2600, .024, kids, None, None, (0, 0, -.9), .3)
    # face
    wet = mat('dognose', '#17100f', .22, bump=.5, bscale=1500, coat=.6); eyem = mat('dogeye', '#24120a', .04, coat=1); lid = mat('doglid', '#1c1311', .5)
    def put_(ob, x, y, z, rx=0, ry=0, rz=0): ob.parent = g; ob.matrix_local = Matrix.Translation(hp(x, y, z)) @ HR.to_4x4() @ Euler((R(rx), R(ry), R(rz))).to_matrix().to_4x4(); return ob
    nz = put_(lathe([(0, -.012), (.011, -.01), (.0165, -.002), (.015, .007), (.008, .012), (0, .013)], wet, sub=1, sx=1.05, sy=.8), 0, -.16, .006, 78)
    for s in (-1, 1):
        put_(lathe([(0, -.0112)] + [(.0112 * math.sin(a / 10 * math.pi), -.0112 * math.cos(a / 10 * math.pi)) for a in range(1, 10)] + [(0, .0112)], eyem, seg=32), s * .032, -.0775, .03)
        put_(lathe([(.0098, -.0012), (.0118, 0), (.0098, .0014)], lid, seg=32), s * .0325, -.0848, .03, 90, 0, s * 16)
        put_(lathe([(0, 0), (.0034, .0006), (0, .0012)], M['black'], seg=16), s * .0075, -.1715, .007, 80)
    tube([hp(-.034, -.128, -.023), hp(-.014, -.158, -.027), hp(0, -.163, -.017), hp(.014, -.158, -.027), hp(.034, -.128, -.023)], .0015, lid, g)
    # the orange collar from the photo
    lathe([(.103, -.012), (.109, -.012), (.109, .012), (.103, .012)], mat('collar', '#f0641e', .6, bump=.4, bscale=900), (0, -.083, .452), (R(24), 0, 0), parent=g, sy=1.02); lathe([(0, 0), (.013, 0), (.013, .002), (0, .002)], M['brass'], (0, -.19, .395), (R(78), 0, 0), parent=g)
    return g
