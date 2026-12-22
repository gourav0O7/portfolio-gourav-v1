"""The painting corner, the record player and the everyday mess. exec'd by build_room.py after its helpers.
   CANVAS and RECORD are drawn live by room.js, so their numbers are repeated there."""
def blob(m, loc, s, parent, seed=0, flat=.4):                               # a dab of paint
    o = grid(1, 1, 18, 18, None, m, loc, (R(-90), 0, seed * 40), parent=parent)
    for v in o.data.vertices:
        x, y = v.co.x * 2, v.co.z * 2; r = math.hypot(x, y); a = math.atan2(y, x); e = .7 + .16 * math.sin(a * 3 + seed) + .1 * math.sin(a * 5 + seed * 2); h = max(0, 1 - (r / e) ** 2)
        v.co = (x * s, -s * flat * h ** .5 * (1 + .35 * math.sin(x * 5 + seed) * math.sin(y * 6 + seed)) if h else .0008, y * s)
    return o
OILS = [('white', '#efeade'), ('yellow', '#e9b20f'), ('ochre', '#b8792a'), ('red', '#a81c1c'), ('sienna', '#6d2f16'), ('blue', '#1b3a8a'), ('green', '#2e5a3a'), ('black', '#17161a')]
OM = {k: mat('oil_' + k, c, .22, coat=.5, bump=.35, bscale=240) for k, c in OILS}
def easel(loc, ang):
    g = empty(loc, (0, 0, R(ang))); T_ = 9; W, H = .6, .76
    def bar(a, b, w=.034, d=.022, m='oakv'):
        a, b = Vector(a), Vector(b); q = b - a; o = box(w, d, q.length, M[m], tuple((a + b) / 2), bev=.003, parent=g); o.rotation_euler = q.to_track_quat('Z', 'Y').to_euler(); return o
    top = (0, .16, 1.86)
    for s in (-1, 1): bar((s * .34, -.05, 0), (s * .045, .15, 1.84))
    bar((0, .62, 0), (0, .19, 1.8)); bar((0, .0, .5), (0, .175, 2.02), .042, .02); bar((-.27, -.012, .46), (.27, -.012, .46), .034, .02)
    box(.56, .075, .02, M['oak'], (0, -.03, .8), (R(0), 0, 0), .003, g); box(.56, .012, .035, M['oak'], (0, -.066, .81), (0, 0, 0), .003, g)
    c = empty((0, -.012, .815 + H / 2), (R(-T_), 0, 0)); c.parent = g; box(W, .02, H, M['linen'], (0, 0, 0), bev=.003, parent=c); grid(W, H, 1, 1, None, mat('live_canvas', '#c9c4b8', .72, bump=.5, bscale=700), (0, -.0112, 0), parent=c)
    box(.07, .05, .06, M['oak'], (0, .0, H / 2 + .02), bev=.004, parent=c)
    for k in range(26):                                                      # old paint on the ledge and legs
        blob(OM[OILS[random.randrange(8)][0]], (random.uniform(-.26, .26), random.uniform(-.06, .0), .811), random.uniform(.003, .011), g, k, .12)
    bpy.context.view_layer.update(); mw = c.matrix_world; o_, u_, v_ = mw @ Vector((-W / 2, -.0112, -H / 2)), mw.to_3x3() @ Vector((W, 0, 0)), mw.to_3x3() @ Vector((0, 0, H)); print('CANVAS', [[round(q, 4) for q in t] for t in (o_, u_, v_)]); return g
def brush(a, b, tip, parent, r=.0045):
    a, b = Vector(a), Vector(b); q = (b - a); g = empty(a); g.parent = parent; g.rotation_mode = 'QUATERNION'; g.rotation_quaternion = q.to_track_quat('Z', 'Y'); L = q.length
    lathe([(0, 0), (r * .45, .004), (r * .75, L * .3), (r * 1.15, L * .72), (r * .8, L * .84)], M[random.choice(['oakv', 'red', 'black', 'oak'])], parent=g, seg=14); lathe([(r * .82, L * .84), (r * .95, L * .86), (r, L * .92)], M['alu'], parent=g, seg=14); lathe([(r, L * .92), (r * 1.15, L * .95), (r * .55, L), (0, L * 1.005)], OM[tip], parent=g, seg=14)
def stool(loc):
    g = empty(loc); cyl(.17, .03, M['oak'], (0, 0, .6), bev=.006, parent=g)
    for k in range(4): a = k * math.pi / 2 + .5; tube([(.1 * math.cos(a), .1 * math.sin(a), .59), (.17 * math.cos(a), .17 * math.sin(a), 0)], .013, M['oakv'], g, kind='POLY')
    for z in (.2, .3): tube([(.148 * math.cos(k * math.pi / 2 + .5), .148 * math.sin(k * math.pi / 2 + .5), z) for k in range(4)], .007, M['oakv'], g, True, 'POLY')
    p = empty((-.015, -.03, .617), (0, 0, R(25))); p.parent = g                # palette: an oval board, thumb hole, squeezed-out colour round the rim
    v = [(.155 * math.cos(a) * (1 + .12 * math.cos(a * 2 + .5)), .112 * math.sin(a) * (1 + .1 * math.sin(a)), 0) for a in [k / 60 * math.tau for k in range(60)]]; me = bpy.data.meshes.new('pal'); me.from_pydata(v, [], [tuple(range(60))]); o = add('pal', me, M['oak'], parent=p); t = o.modifiers.new('t', 'SOLIDIFY'); t.thickness = .006; t.offset = 1; cyl(.014, .0012, M['dark'], (-.1, -.035, .0062), bev=0, parent=p)
    for k, (c, h) in enumerate(OILS): a = -.35 + k * .5; blob(OM[c], (.118 * math.cos(a), .083 * math.sin(a), .0062), random.uniform(.013, .019), p, k)
    for k in range(9): blob(OM[OILS[(k * 3) % 8][0]], (random.uniform(-.045, .06), random.uniform(-.045, .035), .0061), random.uniform(.012, .028), p, k + 20, .06)
    lathe([(0, .616), (.032, .616), (.035, .62), (.035, .7), (.0325, .702), (.0325, .624), (0, .622)], mat('jar', '#dfe6e2', .06, trans=.0, coat=1), (.1, .085, 0), parent=g)
    for k in range(7): a = k * 2.4; brush((.1 + .012 * math.cos(a), .085 + .012 * math.sin(a), .625), (.1 + .05 * math.cos(a), .085 + .05 * math.sin(a), .625 + random.uniform(.2, .25)), OILS[k][0], g)
    brush((.17, -.12, .632), (-.03, -.045, .632), 'red', g, .006); return g
def paint_tube(loc, ang, c, parent=None, L=.1):
    g = empty(loc, (0, 0, R(ang))); g.parent = parent; v, f = [], []; n = 18
    for i, (x, w, h) in enumerate([(0, .017, .001), (.012, .017, .002), (.03, .0165, .006), (.055, .015, .0095), (.08, .0128, .0115), (.09, .0125, .012), (.094, .007, .007)]):
        for k in range(n): a = k / n * math.tau; v.append((x * L / .1, w * math.cos(a), h * math.sin(a) + .0118))
    for i in range(6):
        for k in range(n): f.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
    f.append(tuple(range(n))); me = bpy.data.meshes.new('ptube'); me.from_pydata(v, [], f); me.materials.append(M['alu']); me.materials.append(OM[c])
    for q in me.polygons: q.material_index = 1 if q.index // n in (2, 3) else 0; q.use_smooth = True
    add('ptube', me, None, parent=g); cyl(.0075, .014, M['black'], (.1 * L / .1, 0, .0118), (0, R(90), 0), seg=12, parent=g)
def stretched(w, h, loc, rot, back=True):                                    # a canvas turned to the wall: stretcher bars and staples showing
    g = empty(loc, rot); box(w, .003, h, M['linen'], (0, .008, 0), bev=.001, parent=g)
    for s in (-1, 1): box(w, .018, .04, M['oak'], (0, -.003, s * (h / 2 - .02)), bev=.002, parent=g); box(.04, .018, h - .08, M['oakv'], (s * (w / 2 - .02), -.003, 0), bev=.002, parent=g)
    return g
def turntable(loc, ang):
    g = empty(loc, (0, 0, R(ang))); box(.44, .345, .075, M['walnut'], (0, 0, .055), bev=.004, parent=g); box(.436, .341, .006, M['black'], (0, 0, .0945), bev=.002, parent=g)
    for x in (-.18, .18):
        for y in (-.13, .13): cyl(.022, .02, M['rubber'], (x, y, .01), parent=g)
    PX = -.045; cyl(.152, .016, M['alu'], (PX, 0, .1075), seg=96, bev=.003, parent=g); cyl(.147, .003, M['rubber'], (PX, 0, .117), seg=96, bev=.001, parent=g)
    vin = mat('live_vinyl', '#08080a', .2); n, l = vin.node_tree.nodes, vin.node_tree.links; b = n['Principled BSDF']; b.inputs['Anisotropic'].default_value = .85; b.inputs['Specular IOR Level'].default_value = .8; tg = n.new('ShaderNodeTangent'); tg.direction_type = 'RADIAL'; tg.axis = 'Z'; l.new(tg.outputs[0], b.inputs['Tangent'])
    tc = n.new('ShaderNodeTexCoord'); w = n.new('ShaderNodeTexWave'); w.wave_type = 'RINGS'; w.rings_direction = 'Z'; w.inputs['Scale'].default_value = 95; w.inputs['Distortion'].default_value = 0; bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .0004; l.new(tc.outputs['Object'], w.inputs[0]); l.new(w.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    lathe([(0, 0), (.05, 0), (.052, -.0004), (.053, 0), (.146, 0), (.149, .0004), (.15, -.0006), (.149, -.0018)], vin, (PX, 0, .1205), seg=128, parent=g); cyl(.05, .0006, mat('live_label', '#d8d0c0', .6), (PX, 0, .1206), seg=64, bev=0, parent=g); lathe([(.0035, 0), (.0035, .01), (.002, .013), (0, .0135)], M['steel'], (PX, 0, .12), seg=20, parent=g)
    # tone arm on its own pivot, so it can be rendered parked or playing
    pv = (.165, .105); cyl(.028, .012, M['black'], (*pv, .103), parent=g); cyl(.016, .036, M['steel'], (*pv, .122), parent=g); arm = empty((*pv, .143)); arm.parent = g; arm.name = 'TONEARM'
    tube([(0, .05, 0), (0, 0, 0), (0, -.09, .001), (-.006, -.15, 0), (-.022, -.185, -.004)], .0042, M['steel'], arm); cyl(.013, .03, M['steel'], (0, .055, 0), (R(90), 0, 0), parent=arm); cyl(.0135, .006, M['black'], (0, .038, 0), (R(90), 0, 0), parent=arm); box(.016, .038, .007, M['black'], (-.029, -.2, -.0075), (0, 0, R(-24)), .002, arm); cyl(.002, .012, M['steel'], (-.028, -.205, -.014), bev=0, parent=arm)
    for k, y in enumerate((-.1, -.135)): cyl(.012 if k else .015, .012, M['alu'], (.185, y, .103), parent=g)
    lathe([(.001, 0), (.004, .0005), (.004, .003), (0, .0032)], mat('led_tt', '#ff5a3c', .5, emit=12), (.15, -.15, .097), seg=12, parent=g)
    lid = empty((0, .168, .1), (R(68), 0, 0)); lid.parent = g; cm = PR['crystal'](); cm.name = 'crystal_lid'
    for sx, sy, sz, p in ((.436, .335, .003, (0, -.168, .055)), (.436, .003, .055, (0, -.335, .028)), (.003, .335, .055, (.217, -.168, .028)), (.003, .335, .055, (-.217, -.168, .028))): box(sx, sy, sz, cm, p, bev=.0008, parent=lid)
    bpy.context.view_layer.update(); print('RECORD', [round(q, 4) for q in g.matrix_world @ Vector((PX, 0, .1212))]); return arm
def sleeve(path, loc, rot, s=.31):
    g = empty(loc, rot); box(s, .004, s, M['paper'], (0, 0, 0), bev=.0008, parent=g); grid(s - .002, s - .002, 1, 1, None, imgmat(path, .4), (0, -.0024, 0), parent=g)
def crate(loc, ang, paths):
    g = empty(loc, (0, 0, R(ang)))
    for z in (.05, .16, .27):
        for s in (-1, 1): box(.38, .012, .075, M['oak'], (0, s * .17, z), bev=.002, parent=g); box(.012, .33, .075, M['oaky'], (s * .184, 0, z), bev=.002, parent=g)
    box(.36, .33, .012, M['oak'], (0, 0, .008), bev=.002, parent=g); y = -.14
    for k in range(34):
        c = random.choice(['#1d2430', '#b5452c', '#e7dcc4', '#2f4b3c', '#d49a2a', '#101012', '#8c98a0', '#5b1f2a', '#efe9dc']); s = .312
        q = box(s, .0032, s, bpy.data.materials.get('lp' + c) or mat('lp' + c, c, .6), (random.uniform(-.004, .004), y, .17 + random.uniform(-.004, .003)), (R(-13 + k * .5 + random.uniform(-.8, .8)), 0, 0), .0006, g); y += random.uniform(.0062, .0082)
    sleeve(paths[0], (0, -.147, .172), (R(-13), 0, 0)); [setattr(o, 'parent', g) for o in bpy.data.objects if o.type == 'EMPTY' and o.parent is None and (o.location - Vector((0, -.147, .172))).length < 1e-5]
def cable(pts, r=.0028, m='black'): return tube(pts, r, M[m])
def rag(loc, w, h, m, rot=(0, 0, 0), seed=1):                                # crumpled cloth
    def f(u, v): return (.05 * w * math.sin(v * 9 + seed) * math.sin(u * 4), -.011 * abs(math.sin(u * 7 + v * 5 + seed)) - .009 * abs(math.sin(v * 9 - u * 6 + seed * 2)) - .003 * math.sin(u * 19 + v * 13), .05 * h * math.sin(u * 8 + seed))
    o = grid(w, h, 50, 50, f, m, loc, (R(-90) + rot[0], rot[1], rot[2]), thick=.002); return o
