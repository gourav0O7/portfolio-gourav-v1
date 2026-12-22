"""The golden retriever, dozing with its chin on its paws. exec'd by build_room.py.
   Body movement lives in shape keys (breath, lift, wag), the face hangs off DOG_head, so dog_frames.py can pose it."""
DOG_R = .4                                                                  # the spine curls round to the dog's right behind the shoulders
def dog_curl(p):
    if p[1] <= 0: return p
    a = p[1] / DOG_R; r = DOG_R + p[0]; return (-DOG_R + r * math.cos(a), r * math.sin(a), p[2] * (1 - .16 * sm(.1, .4, p[1])))
def dog_straight(p):
    if p[1] <= 0: return p
    r = math.hypot(p[0] + DOG_R, p[1]); y = math.atan2(p[1], p[0] + DOG_R) * DOG_R; return Vector((r - DOG_R, y, p[2] / (1 - .16 * sm(.1, .4, y))))
def lying_dog(loc, ang=0, scale=1, hair=1.0):
    g = empty(loc, (0, 0, R(ang)), scale); g.name = 'DOG'; bv, bf = [], []
    US = [(math.sin(j / 16 * math.pi) * math.cos(i / 24 * math.tau), math.sin(j / 16 * math.pi) * math.sin(i / 24 * math.tau), math.cos(j / 16 * math.pi)) for j in range(17) for i in range(24)]
    UF = [(j * 24 + i, (j + 1) * 24 + i, (j + 1) * 24 + (i + 1) % 24, j * 24 + (i + 1) % 24) for j in range(16) for i in range(24)]
    def ball(p, r, rot=(0, 0, 0)):
        r = (r,) * 3 if isinstance(r, (int, float)) else r; T = Matrix.Translation(p) @ Euler([R(a) for a in rot]).to_matrix().to_4x4() @ Matrix.Diagonal((*r, 1)); k = len(bv); bv.extend((T @ Vector(q))[:] for q in US); bf.extend(tuple(k + i for i in q) for q in UF)
    def limb(ps, n=10):
        for a, b in zip(ps, ps[1:]):
            for i in range(n + 1): k = i / n; q = [a[j] + (b[j] - a[j]) * k for j in range(4)]; ball(q[:3], q[3])
    # trunk, slightly rolled on to one hip
    limb([(.02, .5, .115, .105), (.025, .4, .135, .125), (.01, .24, .14, .122), (0, .1, .15, .128), (0, .0, .145, .118), (0, -.07, .125, .092), (0, -.13, .108, .074)])
    for s in (-1, 1):
        ball((s * .098, .03, .115), (.055, .1, .1), (20, 0, 0)); limb([(s * .115, .06, .045, .042), (s * .13, -.06, .036, .036), (s * .108, -.2, .031, .031), (s * .094, -.29, .029, .029)]); ball((s * .092, -.33, .027), (.036, .046, .026))
        for q in (-1, 0, 1): ball((s * .092 + q * .019, -.365, .02), (.0128, .02, .017))
        ball((s * .125 + .015, .4, .1), (.07, .125, .1), (-14, 0, s * 8)); limb([(s * .165 + .01, .33, .045, .04), (s * .19, .24, .032, .033), (s * .185, .17, .027, .028)]); ball((s * .183, .14, .024), (.032, .045, .023))
        for q in (-1, 0, 1): ball((s * .183 + q * .018, .102, .018), (.012, .018, .015))
    tail = [(.03, .58, .07, .042), (.1, .66, .045, .046), (.22, .68, .04, .044), (.33, .62, .036, .036), (.4, .54, .03, .02)]; limb(tail)
    HC = Vector((0, -.215, .108)); hp = lambda x, y, z: (HC.x + x, HC.y + y, HC.z + z)                                 # skull centre; the muzzle rests on the paws
    hl = lambda *ps: limb([(*hp(*p_[:3]), p_[3]) for p_ in ps], 12)
    ball(hp(0, .008, .002), (.059, .068, .05)); ball(hp(0, .075, -.004), (.06, .075, .056)); ball(hp(0, -.026, .018), (.042, .042, .031))
    hl((0, -.03, .012, .034), (0, -.075, .001, .0255), (0, -.12, -.008, .0205), (0, -.158, -.0115, .0165))                                      # bridge: one slope from the forehead down to the nose
    hl((0, -.03, -.03, .03), (0, -.085, -.037, .0185), (0, -.146, -.0375, .0105))                                                             # jaw
    for s in (-1, 1):
        hl((s * .032, .012, -.016, .035), (s * .03, -.034, -.019, .031), (s * .0215, -.085, -.0225, .0235), (s * .0135, -.14, -.0235, .0178))       # cheek running into the lip
        ball(hp(s * .0255, -.05, .03), (.017, .016, .0095)); ball(hp(s * .034, -.006, .026), (.027, .04, .024))
    bv = [dog_curl(q) for q in bv]; me = bpy.data.meshes.new('dogbase'); me.from_pydata(bv, [], bf); o = add('DOG_body', me, None, smooth=True, parent=g)
    q = o.modifiers.new('r', 'REMESH'); q.mode = 'VOXEL'; q.voxel_size = .0058; q.use_smooth_shade = True; q = o.modifiers.new('s', 'SMOOTH'); q.factor = .6; q.iterations = 6
    bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me
    # ---- coat
    skin = mat('dogskin', '#a98a5e', .95); me.materials.clear(); me.materials.append(skin)
    fur = bpy.data.materials.new('dogfur'); fur.use_nodes = True; n, l = fur.node_tree.nodes, fur.node_tree.links; n.remove(n['Principled BSDF'])
    df = n.new('ShaderNodeBsdfDiffuse'); tr = n.new('ShaderNodeBsdfTranslucent'); gl = n.new('ShaderNodeBsdfHair'); gl.component = 'Reflection'; gl.inputs['RoughnessU'].default_value = .22; gl.inputs['RoughnessV'].default_value = .35; m1 = n.new('ShaderNodeMixShader'); m1.inputs[0].default_value = .34; m2 = n.new('ShaderNodeMixShader'); m2.inputs[0].default_value = .16
    l.new(df.outputs[0], m1.inputs[1]); l.new(tr.outputs[0], m1.inputs[2]); l.new(m1.outputs[0], m2.inputs[1]); l.new(gl.outputs[0], m2.inputs[2]); l.new(m2.outputs[0], n['Material Output'].inputs[0])
    uv = n.new('ShaderNodeUVMap'); uv.uv_map = 'tone'; sp = n.new('ShaderNodeSeparateXYZ'); cr = n.new('ShaderNodeValToRGB'); l.new(uv.outputs[0], sp.inputs[0]); l.new(sp.outputs[0], cr.inputs[0]); E = cr.color_ramp.elements; E[0].color = srgb('#b67c42'); E[1].color = srgb('#fbeccb'); [setattr(E.new(p), 'color', srgb(c)) for p, c in ((.35, '#dcaa6c'), (.65, '#f2d6a6'))]
    hi = n.new('ShaderNodeHairInfo'); rv = n.new('ShaderNodeMapRange'); rv.inputs[3].default_value = .74; rv.inputs[4].default_value = 1.2; ri = n.new('ShaderNodeMapRange'); ri.inputs[3].default_value = .62; ri.inputs[4].default_value = 1.12; mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; hs = n.new('ShaderNodeHueSaturation')
    l.new(hi.outputs['Random'], rv.inputs[0]); l.new(hi.outputs['Intercept'], ri.inputs[0]); l.new(rv.outputs[0], mu.inputs[0]); l.new(ri.outputs[0], mu.inputs[1]); l.new(mu.outputs[0], hs.inputs['Value']); l.new(cr.outputs[0], hs.inputs['Color']); [l.new(hs.outputs[0], q.inputs['Color']) for q in (df, tr)]
    me.materials.append(fur); ul = me.uv_layers.new(name='tone'); vg = {k: o.vertex_groups.new(name=k) for k in ('back', 'side', 'leg', 'head', 'muzzle', 'tail', 'lenb', 'ruff')}; tone = []
    from mathutils import noise as NZ
    eye = [Vector(hp(s * .029, -.071, .0135)) for s in (-1, 1)]
    for v in me.vertices:
        p = dog_straight(v.co); h = p - HC; nz = NZ.noise(p * 9); w = dict.fromkeys(vg, 0.0); t = .52
        istail = p.y > .5 and (p - Vector((.02, .5, .115))).length > .115 or (p.x > .2 and p.y > .42)
        ishead = p.y < -.125 and p.z > .055 and abs(p.x) < .085 or (h.length < .088)
        if istail: w['tail'] = 1; t = .74
        elif ishead:
            m = sm(-.05, -.095, h.y); bare = min((p - e).length for e in eye) < .0085 or (p - Vector(hp(0, -.176, -.01))).length < .017; w['head'] = 0 if bare else 1 - m; w['muzzle'] = 0 if bare else m; w['ruff'] = sm(-.012, .03, h.y) * (1 if bare is False else 0); t = .7 + .12 * m - .1 * m * sm(.012, .0, abs(p.x)) * sm(-.02, .0, h.z) - .14 * sm(.0, .06, h.z) * (1 - m) + .12 * sm(-.02, -.05, h.z)
        elif p.z < .062 and (p.y < .02 or abs(p.x) > .15): w['leg'] = 1; t = .7
        else: k = max(sm(-.15, .45, v.normal.z), sm(.14, .2, p.z)); w['back'] = k; w['side'] = 1 - k; t = .5 + .22 * (1 - k) + .1 * sm(.1, -.1, p.y)
        w['lenb'] = min(1, .72 + .3 * sm(.12, .5, p.y) + .25 * nz); tone.append(t + .13 * nz)
        for k, x in w.items(): vg[k].add([v.index], max(0, x), 'REPLACE')
    for lp in me.loops: ul.data[lp.index].uv = (tone[lp.vertex_index], .5)
    def coat(ob, count, ln, kids, den, up, nf, lenvg=None, curl=.0, clump=.3):
        ob.modifiers.new(den or 'fur', 'PARTICLE_SYSTEM'); ps = ob.particle_systems[-1]; st = ps.settings; st.type = 'HAIR'; st.count = int(count * hair); st.hair_length = ln; st.hair_step = 5; st.use_advanced_hair = True; ps.seed = len(ob.particle_systems) * 7
        st.normal_factor = nf * ln; st.object_align_factor = [a * ln for a in up]; st.factor_random = .2 * ln; st.child_type = 'INTERPOLATED'; st.rendered_child_count = kids; st.child_percent = 1; st.clump_factor = clump; st.clump_shape = .25; st.child_length = 1; st.child_length_threshold = .3
        st.roughness_1 = .004; st.roughness_1_size = .25; st.roughness_2 = .006; st.roughness_2_size = .6; st.roughness_2_threshold = .3; st.roughness_endpoint = .006; st.root_radius = .6; st.tip_radius = .05; st.radius_scale = .00034; st.render_step = 3; st.material = 2
        if den: ps.vertex_group_density = den
        if lenvg: ps.vertex_group_length = lenvg
    under = o.vertex_groups.new(name='under'); [under.add([v.index], min(1, sum(g_.weight for g_ in v.groups if vg['back'].index <= g_.group <= vg['side'].index)), 'REPLACE') for v in me.vertices]
    coat(o, 26000, .013, 8, 'under', (0, .16, -.12), .75)
    coat(o, 15000, .026, 12, 'back', (0, .5, -.06), .24, 'lenb'); coat(o, 15000, .034, 12, 'side', (0, .3, -.42), .26, 'lenb', clump=.45); coat(o, 11000, .0085, 9, 'leg', (0, -.22, -.08), .34)
    coat(o, 12000, .0105, 10, 'head', (0, .42, .05), .26); coat(o, 11000, .0062, 9, 'muzzle', (0, .5, -.12), .22); coat(o, 7000, .026, 12, 'ruff', (0, .46, -.16), .22, clump=.45); coat(o, 5000, .044, 12, 'tail', (.2, .3, -.16), .3, clump=.5)
    # ---- movement
    o.shape_key_add(name='Basis'); KB = {k: o.shape_key_add(name=k) for k in ('breath', 'lift', 'wag')}; piv = Vector((0, -.03, .1)); no = [v.normal.copy() for v in me.vertices]
    rot = Matrix.Rotation(R(-13), 3, 'X'); T0 = Vector(dog_curl((.03, .55, .07)))
    for v in me.vertices:
        p = v.co; o_ = dog_straight(v.co); b = sm(-.1, .1, o_.y) * (1 - sm(.34, .56, o_.y)) * sm(.03, .1, p.z); KB['breath'].data[v.index].co = p + no[v.index] * .0085 * b + Vector((0, 0, .004 * b))
        a = sm(-.02, -.13, p.y) * (1 if p.z > .066 else sm(.05, .066, p.z)); KB['lift'].data[v.index].co = p.lerp(piv + rot @ (p - piv), a)
        w = sm(.0, .3, (p - T0).length) if (o_.y > .5 and o_.x > .04) or o_.x > .2 and o_.y > .42 else 0; KB['wag'].data[v.index].co = p.lerp(T0 + Matrix.Rotation(R(22), 3, 'Z') @ (p - T0) + Vector((0, 0, .05)), w)
    for k in KB.values(): k.slider_min = -1; k.value = 0
    H = empty(piv); H.name = 'DOG_head'; H.parent = g; off = HC - piv; L = lambda x, y, z: Vector((x, y, z)) + off
    def on(ob, x, y, z, rx=0, ry=0, rz=0): ob.parent = H; ob.matrix_local = Matrix.Translation(L(x, y, z)) @ Euler((R(rx), R(ry), R(rz))).to_matrix().to_4x4(); return ob
    wet = mat('dognose', '#1b1211', .3, bump=.9, bscale=900, coat=.35); lidm = mat('doglidskin', '#94704a', .85); iris = mat('dogeye', '#2a1408', .05, coat=1); rim = mat('doglid', '#1a100d', .45)
    ns = grid(1, 1, 22, 16, None, wet)                                         # nose: broad on top, pinched below, with real nostrils
    for v in ns.data.vertices:
        u, t = (v.co.x + .5) * 2 - 1, v.co.z + .5; a = u * 1.75; w = .0148 * (.62 + .5 * math.sin(min(1, t * 1.15) * math.pi * .62)); z = (t - .5) * .024; bulge = math.cos(u * 1.4) * math.sin(min(1, .12 + t * .95) * math.pi) ** .5; no_ = math.exp(-((abs(u) - .47) / .17) ** 2 - ((t - .42) / .16) ** 2); v.co = (w * math.sin(a), -.013 * bulge + .0068 * no_ + .006 * abs(u) ** 3, z * .92 + .0034 * (1 - u * u) * t - .0012)
    sd = ns.modifiers.new('s', 'SUBSURF'); sd.render_levels = 1; on(ns, 0, -.1735, -.0085, -14)
    for s in (-1, 1):
        tube([L(0, -.1725, -.0205), L(s * .002, -.1695, -.0285), L(s * .0115, -.1575, -.034), L(s * .0205, -.136, -.0375), L(s * .0285, -.1, -.0405), L(s * .037, -.055, -.0425)], .0011, rim, H)          # the lip, all the way back
        for k in range(7):                                                    # whiskers
            a, b_ = k % 3, k // 3; p0 = L(s * (.0215 + .003 * a), -.15 + .017 * a, -.018 - .0065 * b_); q_ = p0 + Vector((s * (.03 + .007 * a), -.012 + .016 * a, -.004 - .006 * b_)); tube([p0, p0.lerp(q_, .55) + Vector((0, 0, .002)), q_], .00011, M['cream'], H)
    for s in (-1, 1):
        on(lathe([(0, -.0098)] + [(.0098 * math.sin(a / 10 * math.pi), -.0098 * math.cos(a / 10 * math.pi)) for a in range(1, 10)] + [(0, .0098)], iris, seg=32), s * .029, -.0572, .013)
        for nm, z0, z1, sg in (('U', 0, 1, 1), ('D', 0, 1, -1)):              # lids: two shells that meet when it sleeps
            sh = grid(1, 1, 20, 10, None, lidm)
            for v in sh.data.vertices: a = (v.co.x) * math.pi * .98; e = (v.co.z + .5) * math.pi * .5; rr = .0108; v.co = (rr * math.sin(a) * math.cos(e), -rr * math.cos(a) * math.cos(e), sg * rr * math.sin(e))
            if sg < 0: sh.data.flip_normals()
            sh.data.materials.append(fur); [sh.data.uv_layers.remove(q_) for q_ in list(sh.data.uv_layers)]; ut = sh.data.uv_layers.new(name='tone'); [setattr(q_, 'uv', (.66, .5)) for q_ in ut.data]; coat(sh, 260, .0046, 7, None, (0, .5, .1 * sg), .3)
            sd = sh.modifiers.new('t', 'SOLIDIFY'); sd.thickness = .0012; on(sh, s * .029, -.0572, .013, 0, s * 10, s * 20); sh.name = f'DOG_lid{nm}{"LR"[s > 0]}'
            ln = tube([(.0112 * math.sin(a), -.0112 * math.cos(a), 0) for a in [(-1 + 2 * i / 12) * 1.25 for i in range(13)]], .0015, rim, sh)
    for s in (-1, 1):                                                         # ears: broad at the root, hanging past the cheek, feathered
        def _(): pass
        e = grid(1, 1, 14, 20, None, None, parent=H)
        for v in e.data.vertices: u, t = v.co.x, .5 - v.co.z; wd = .074 * (.72 + .52 * math.sin(min(1, t * 1.05) * math.pi * .8)) * (1 if t < .7 else 1 - ((t - .7) / .3) ** 2 * .62); v.co = (u * wd, -.014 * math.sin(t * 2.7) - .012 * (abs(u) * 2) ** 2 * -1 - .004 * math.sin(u * 9 + t * 5), -t * .128)
        q = e.modifiers.new('t', 'SOLIDIFY'); q.thickness = .006; q.offset = 0; bpy.context.view_layer.update(); em = bpy.data.meshes.new_from_object(e.evaluated_get(bpy.context.evaluated_depsgraph_get())); e.modifiers.clear(); e.data = em; em.materials.clear(); em.materials.append(skin); em.materials.append(fur)
        for a in list(em.uv_layers): em.uv_layers.remove(a)
        u2 = em.uv_layers.new(name='tone'); [setattr(u2.data[lp.index], 'uv', (.4 + .2 * NZ.noise(em.vertices[lp.vertex_index].co * 40), .5)) for lp in em.loops]
        on(e, s * .053, -.002, .041, -24, -s * 12, s * 62); e.rotation_mode = 'XYZ'; e.name = 'DOG_ear' + 'LR'[s > 0]; coat(e, 4600, .02, 11, None, (0, .12, -.5), .16, clump=.5)
    lathe([(.092, -.011), (.0965, -.011), (.0965, .011), (.092, .011)], mat('collar', '#cf5418', .7, bump=.6, bscale=900), (0, -.09, .118), (R(74), 0, 0), parent=g, sy=1.0)
    return g
def pose(breath=0, lift=0, wag=0, eyes=0, ear=0):
    """0..1 each (wag -1..1)."""
    K = bpy.data.objects['DOG_body'].data.shape_keys.key_blocks; K['breath'].value = breath; K['lift'].value = lift; K['wag'].value = wag; H = bpy.data.objects['DOG_head']; H.rotation_euler = (R(-13 * lift), 0, 0)
    for s in 'LR':
        for nm, a in (('U', -58), ('D', 26)): q = bpy.data.objects[f'DOG_lid{nm}{s}']; b = q.get('rest') or q.rotation_euler.x; q['rest'] = b; q.rotation_euler.x = b + R(a) * eyes
        e = bpy.data.objects['DOG_ear' + s]; b = e.get('rest'); b = e.rotation_euler.y if b is None else b; e['rest'] = b; e.rotation_euler.y = b + R(7 if s == 'L' else -13) * ear
