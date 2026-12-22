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
    g = empty(loc, (0, 0, R(ang)), scale); g.name = 'DOG'; LISTS = [([], [])]
    US = [(math.sin(j / 16 * math.pi) * math.cos(i / 24 * math.tau), math.sin(j / 16 * math.pi) * math.sin(i / 24 * math.tau), math.cos(j / 16 * math.pi)) for j in range(17) for i in range(24)]
    UF = [(j * 24 + i, (j + 1) * 24 + i, (j + 1) * 24 + (i + 1) % 24, j * 24 + (i + 1) % 24) for j in range(16) for i in range(24)]
    def ball(p, r, rot=(0, 0, 0)):
        r = (r,) * 3 if isinstance(r, (int, float)) else r; T = Matrix.Translation(p) @ Euler([R(a) for a in rot]).to_matrix().to_4x4() @ Matrix.Diagonal((*r, 1)); L_ = LISTS[-1]; k = len(L_[0]); L_[0].extend((T @ Vector(q))[:] for q in US); L_[1].extend(tuple(k + i for i in q) for q in UF)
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
    limb([(0, -.13, .108, .074), (0, -.165, .11, .062)]); LISTS.append(([], []))                          # the head is its own piece, so it can turn without pulling the skin
    HC = Vector((0, -.2, .112)); hp = lambda x, y, z: (HC.x + x, HC.y + y, HC.z + z)                                  # skull centre; the chin rests on the paws
    hl = lambda *ps: limb([(*hp(*p_[:3]), p_[3]) for p_ in ps], 12)
    ball(hp(0, .012, .002), (.066, .066, .056)); ball(hp(0, .078, -.004), (.066, .078, .062)); ball(hp(0, -.022, .02), (.05, .04, .034))         # a broad, gently domed skull
    hl((0, -.05, .0, .0285), (0, -.085, -.0105, .0265), (0, -.118, -.0145, .0245), (0, -.139, -.017, .0205))                                  # the bridge, a step down from the brow
    hl((0, -.04, -.036, .034), (0, -.09, -.045, .0225), (0, -.127, -.045, .0155))                                                            # jaw
    for s in (-1, 1):
        ball(hp(s * .043, -.004, -.014), (.032, .044, .036)); ball(hp(s * .025, -.045, .0285), (.02, .0165, .0125))                            # cheek, brow
        hl((s * .024, -.04, -.02, .032), (s * .0225, -.085, -.0255, .0265), (s * .0185, -.118, -.0275, .0235), (s * .0115, -.138, -.0265, .02))   # deep, square flews
    def skinned(name, data, vox):
        me = bpy.data.meshes.new(name); me.from_pydata([dog_curl(q) for q in data[0]], [], data[1]); o = add(name, me, None, smooth=True, parent=g)
        q = o.modifiers.new('r', 'REMESH'); q.mode = 'VOXEL'; q.voxel_size = vox; q.use_smooth_shade = True; q = o.modifiers.new('s', 'SMOOTH'); q.factor = .6; q.iterations = 6
        bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me; return o
    o = skinned('DOG_body', LISTS[0], .0058); hd = skinned('DOG_skull', LISTS[1], .0042)
    # ---- coat
    skin = mat('dogskin', '#a98a5e', .95)
    fur = bpy.data.materials.new('dogfur'); fur.use_nodes = True; n, l = fur.node_tree.nodes, fur.node_tree.links; n.remove(n['Principled BSDF'])
    df = n.new('ShaderNodeBsdfDiffuse'); tr = n.new('ShaderNodeBsdfTranslucent'); gl = n.new('ShaderNodeBsdfHair'); gl.component = 'Reflection'; gl.inputs['RoughnessU'].default_value = .22; gl.inputs['RoughnessV'].default_value = .35; m1 = n.new('ShaderNodeMixShader'); m1.inputs[0].default_value = .34; m2 = n.new('ShaderNodeMixShader'); m2.inputs[0].default_value = .16
    l.new(df.outputs[0], m1.inputs[1]); l.new(tr.outputs[0], m1.inputs[2]); l.new(m1.outputs[0], m2.inputs[1]); l.new(gl.outputs[0], m2.inputs[2]); l.new(m2.outputs[0], n['Material Output'].inputs[0])
    uv = n.new('ShaderNodeUVMap'); uv.uv_map = 'tone'; sp = n.new('ShaderNodeSeparateXYZ'); cr = n.new('ShaderNodeValToRGB'); l.new(uv.outputs[0], sp.inputs[0]); l.new(sp.outputs[0], cr.inputs[0]); E = cr.color_ramp.elements; E[0].color = srgb('#b67c42'); E[1].color = srgb('#fbeccb'); [setattr(E.new(p), 'color', srgb(c)) for p, c in ((.35, '#dcaa6c'), (.65, '#f2d6a6'))]
    hi = n.new('ShaderNodeHairInfo'); rv = n.new('ShaderNodeMapRange'); rv.inputs[3].default_value = .74; rv.inputs[4].default_value = 1.2; ri = n.new('ShaderNodeMapRange'); ri.inputs[3].default_value = .62; ri.inputs[4].default_value = 1.12; mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; hs = n.new('ShaderNodeHueSaturation')
    l.new(hi.outputs['Random'], rv.inputs[0]); l.new(hi.outputs['Intercept'], ri.inputs[0]); l.new(rv.outputs[0], mu.inputs[0]); l.new(ri.outputs[0], mu.inputs[1]); l.new(mu.outputs[0], hs.inputs['Value']); l.new(cr.outputs[0], hs.inputs['Color']); [l.new(hs.outputs[0], q.inputs['Color']) for q in (df, tr)]
    from mathutils import noise as NZ; from mathutils.bvhtree import BVHTree
    tree = BVHTree.FromPolygons([v.co[:] for v in hd.data.vertices], [tuple(q_.vertices) for q_ in hd.data.polygons]); EYE = [tree.ray_cast(Vector(hp(s * .0335, -.3, .0105)), Vector((0, 1, 0)))[0] for s in (-1, 1)]; NOSE = tree.ray_cast(Vector(hp(0, -.3, -.012)), Vector((0, 1, 0)))[0]
    KEYS = ('back', 'side', 'leg', 'head', 'muzzle', 'tail', 'lenb', 'ruff')
    def dress(o, ishead):
        me = o.data; me.materials.clear(); me.materials.append(skin); me.materials.append(fur); ul = me.uv_layers.new(name='tone'); vg = {k: o.vertex_groups.new(name=k) for k in KEYS}; tone = []
        for v in me.vertices:
            p = dog_straight(v.co); h = p - HC; nz = NZ.noise(p * 9); w = dict.fromkeys(KEYS, 0.0); t = .52
            istail = not ishead and (p.y > .5 and (p - Vector((.02, .5, .115))).length > .115 or (p.x > .2 and p.y > .42))
            if istail: w['tail'] = 1; t = .74
            elif ishead:
                m = sm(-.045, -.08, h.y); near = min((p - e).length for e in EYE); bare = near < .0105 or (p - NOSE).length < .0165; w['head'] = 0 if bare else 1 - m; w['muzzle'] = 0 if bare else m; w['ruff'] = sm(-.004, .04, h.y) * (0 if bare else 1)
                t = .58 + .19 * m - .14 * m * sm(.014, .0, abs(p.x)) * sm(-.02, .004, h.z) - .18 * sm(.0, .05, h.z) * (1 - m) + .24 * sm(.0, -.04, h.z) * (1 - m) + .2 * max(0, 1 - min((p - e - Vector((0, 0, .012))).length for e in EYE) / .02)
            elif p.z < .062 and (p.y < .02 or abs(p.x) > .15): w['leg'] = 1; t = .7
            else: k = max(sm(-.15, .45, v.normal.z), sm(.14, .2, p.z)); w['back'] = k; w['side'] = 1 - k; t = .44 + .22 * (1 - k) + .1 * sm(.1, -.1, p.y)
            w['lenb'] = min(1, .72 + .3 * sm(.12, .5, p.y) + .25 * nz); tone.append(t + .13 * nz)
            for k, x in w.items(): vg[k].add([v.index], max(0, x), 'REPLACE')
        for lp in me.loops: ul.data[lp.index].uv = (tone[lp.vertex_index], .5)
        return vg
    vg = dress(o, False); dress(hd, True); me = o.data
    def coat(ob, count, ln, kids, den, up, nf, lenvg=None, curl=.0, clump=.3):
        ob.modifiers.new(den or 'fur', 'PARTICLE_SYSTEM'); ps = ob.particle_systems[-1]; st = ps.settings; st.type = 'HAIR'; st.count = int(count * hair); st.hair_length = ln; st.hair_step = 5; st.use_advanced_hair = True; ps.seed = len(ob.particle_systems) * 7
        st.normal_factor = nf * ln; st.object_align_factor = [a * ln for a in up]; st.factor_random = .2 * ln; st.child_type = 'INTERPOLATED'; st.rendered_child_count = kids; st.child_percent = 1; st.clump_factor = clump; st.clump_shape = .25; st.child_length = 1; st.child_length_threshold = .3
        st.roughness_1 = .004; st.roughness_1_size = .25; st.roughness_2 = .006; st.roughness_2_size = .6; st.roughness_2_threshold = .3; st.roughness_endpoint = .006; st.root_radius = .6; st.tip_radius = .05; st.radius_scale = .00034; st.render_step = 3; st.material = 2
        if den: ps.vertex_group_density = den
        if lenvg: ps.vertex_group_length = lenvg
    under = o.vertex_groups.new(name='under'); [under.add([v.index], min(1, sum(g_.weight for g_ in v.groups if vg['back'].index <= g_.group <= vg['side'].index)), 'REPLACE') for v in me.vertices]
    coat(o, 26000, .013, 8, 'under', (0, .16, -.12), .75)
    coat(o, 15000, .026, 12, 'back', (0, .5, -.06), .24, 'lenb'); coat(o, 15000, .034, 12, 'side', (0, .3, -.42), .26, 'lenb', clump=.45); coat(o, 11000, .0085, 9, 'leg', (0, -.22, -.08), .34)
    coat(hd, 13000, .0105, 10, 'head', (0, .42, .05), .26); coat(hd, 12000, .0058, 9, 'muzzle', (0, .5, -.12), .2); coat(hd, 7000, .027, 12, 'ruff', (0, .46, -.16), .22, clump=.45); coat(o, 5000, .044, 12, 'tail', (.2, .3, -.16), .3, clump=.5)
    # ---- movement
    o.shape_key_add(name='Basis'); KB = {k: o.shape_key_add(name=k) for k in ('breath', 'lift', 'wag')}; piv = Vector((0, -.06, .1)); no = [v.normal.copy() for v in me.vertices]
    T0 = Vector(dog_curl((.03, .55, .07)))
    for v in me.vertices:
        p = v.co; o_ = dog_straight(v.co); b = sm(-.1, .1, o_.y) * (1 - sm(.34, .56, o_.y)) * sm(.03, .1, p.z); KB['breath'].data[v.index].co = p + no[v.index] * .0085 * b + Vector((0, 0, .004 * b))
        a = sm(.05, -.13, p.y) * sm(.06, .105, p.z); KB['lift'].data[v.index].co = p + Vector((0, .012, .078)) * a
        w = sm(.0, .3, (p - T0).length) if (o_.y > .5 and o_.x > .04) or o_.x > .2 and o_.y > .42 else 0; KB['wag'].data[v.index].co = p.lerp(T0 + Matrix.Rotation(R(22), 3, 'Z') @ (p - T0) + Vector((0, 0, .05)), w)
    for k in KB.values(): k.slider_min = -1; k.value = 0
    H = empty(piv); H.name = 'DOG_head'; H.parent = g; H.scale = (1.13,) * 3; hd.parent = H; hd.matrix_local = Matrix.Translation(-piv); off = HC - piv; L = lambda x, y, z: Vector((x, y, z)) + off
    def on(ob, x, y, z, rx=0, ry=0, rz=0): ob.parent = H; ob.matrix_local = Matrix.Translation(L(x, y, z)) @ Euler((R(rx), R(ry), R(rz))).to_matrix().to_4x4(); return ob
    wet = mat('dognose', '#1b1211', .3, bump=.9, bscale=900, coat=.35); lidm = mat('doglidskin', '#94704a', .85); iris = mat('dogeye', '#2a1408', .05, coat=1); rim = mat('doglid', '#1a100d', .45)
    ns = grid(1, 1, 22, 16, None, wet)                                         # nose: broad on top, pinched below, with real nostrils
    for v in ns.data.vertices:
        u, t = (v.co.x + .5) * 2 - 1, v.co.z + .5; a = u * 1.75; w = .0165 * (.62 + .5 * math.sin(min(1, t * 1.15) * math.pi * .62)); z = (t - .5) * .026; bulge = math.cos(u * 1.4) * math.sin(min(1, .12 + t * .95) * math.pi) ** .5; no_ = math.exp(-((abs(u) - .47) / .17) ** 2 - ((t - .42) / .16) ** 2); v.co = (w * math.sin(a), -.0135 * bulge + .0068 * no_ + .006 * abs(u) ** 3, z * .92 + .0052 * (1 - u * u) * t - .0062 * u ** 4 * t - .0012)
    sd = ns.modifiers.new('s', 'SUBSURF'); sd.render_levels = 1; NL = NOSE - HC; on(ns, 0, NL.y + .0045, NL.z + .005, -10)
    for s in (-1, 1):
        K_ = [Vector((0, -.17, -.026)), Vector((.001, -.168, -.036)), Vector((.012, -.163, -.043)), Vector((.03, -.15, -.0475)), Vector((.046, -.12, -.05)), Vector((.055, -.09, -.05)), Vector((.062, -.055, -.044)), Vector((.066, -.036, -.034))]
        lip = [tree.find_nearest(Vector(hp(*(Vector((s * q_.x, q_.y, q_.z))))))[0] for a_, b__ in zip(K_, K_[1:]) for q_ in [a_.lerp(b__, t_ / 4) for t_ in range(4)]]; tube([q_ - piv for q_ in lip], .0011, rim, H)          # the lip, all the way back
        for k in range(7):                                                    # whiskers
            a, b_ = k % 3, k // 3; p0 = tree.find_nearest(Vector(hp(s * (.04 + .004 * a), -.135 + .017 * a, -.02 - .0065 * b_)))[0] - piv; q_ = p0 + Vector((s * (.03 + .007 * a), -.012 + .016 * a, -.004 - .006 * b_)); tube([p0, p0.lerp(q_, .55) + Vector((0, 0, .002)), q_], .00011, M['cream'], H)
    EL_ = [(q_ - HC) + Vector((0, .0052, 0)) for q_ in EYE]
    for s in (-1, 1):
        on(lathe([(0, -.0106)] + [(.0106 * math.sin(a / 10 * math.pi), -.0106 * math.cos(a / 10 * math.pi)) for a in range(1, 10)] + [(0, .0106)], iris, seg=32), *(EL_[s > 0]))
        for nm, z0, z1, sg in (('U', 0, 1, 1), ('D', 0, 1, -1)):              # lids: two shells that meet when it sleeps
            sh = grid(1, 1, 20, 10, None, lidm)
            for v in sh.data.vertices: a = (v.co.x) * math.pi * .98; e = (v.co.z + .5) * math.pi * .5; rr = .0116; v.co = (rr * math.sin(a) * math.cos(e), -rr * math.cos(a) * math.cos(e), sg * rr * math.sin(e))
            if sg < 0: sh.data.flip_normals()
            sh.data.materials.append(fur); [sh.data.uv_layers.remove(q_) for q_ in list(sh.data.uv_layers)]; ut = sh.data.uv_layers.new(name='tone'); [setattr(q_, 'uv', (.66, .5)) for q_ in ut.data]; coat(sh, 260, .0046, 7, None, (0, .5, .1 * sg), .3)
            sd = sh.modifiers.new('t', 'SOLIDIFY'); sd.thickness = .0012; on(sh, *(EL_[s > 0]), 0, s * 10, s * 20); sh.name = f'DOG_lid{nm}{"LR"[s > 0]}'
            ln = tube([(.012 * math.sin(a), -.012 * math.cos(a), 0) for a in [(-1 + 2 * i / 12) * 1.25 for i in range(13)]], .0015, rim, sh)
    for s in (-1, 1):                                                         # ears: broad at the root, hanging past the cheek, feathered
        def _(): pass
        e = grid(1, 1, 14, 20, None, None, parent=H)
        for v in e.data.vertices: u, t = v.co.x, .5 - v.co.z; wd = .066 * (.72 + .52 * math.sin(min(1, t * 1.05) * math.pi * .8)) * (1 if t < .7 else 1 - ((t - .7) / .3) ** 2 * .62); v.co = (u * wd, -.014 * math.sin(t * 2.7) - .012 * (abs(u) * 2) ** 2 * -1 - .004 * math.sin(u * 9 + t * 5), -t * .1)
        q = e.modifiers.new('t', 'SOLIDIFY'); q.thickness = .006; q.offset = 0; bpy.context.view_layer.update(); em = bpy.data.meshes.new_from_object(e.evaluated_get(bpy.context.evaluated_depsgraph_get())); e.modifiers.clear(); e.data = em; em.materials.clear(); em.materials.append(mat('dogear', '#9a6636', .95)); em.materials.append(fur)
        for a in list(em.uv_layers): em.uv_layers.remove(a)
        u2 = em.uv_layers.new(name='tone'); [setattr(u2.data[lp.index], 'uv', (.33 + .2 * NZ.noise(em.vertices[lp.vertex_index].co * 40), .5)) for lp in em.loops]
        on(e, s * .058, -.004, .03, -20, -s * 12, s * 64); e.rotation_mode = 'XYZ'; e.name = 'DOG_ear' + 'LR'[s > 0]; coat(e, 4600, .02, 11, None, (0, .12, -.5), .16, clump=.5); coat(e, 4200, .009, 9, None, (0, .05, -.3), .45)
    lathe([(.092, -.011), (.0965, -.011), (.0965, .011), (.092, .011)], mat('collar', '#cf5418', .7, bump=.6, bscale=900), (0, -.09, .118), (R(74), 0, 0), parent=g, sy=1.0)
    return g
def pose(breath=0, lift=0, wag=0, eyes=0, ear=0, turn=0, tilt=0):
    """0..1 each (wag -1..1)."""
    K = bpy.data.objects['DOG_body'].data.shape_keys.key_blocks; K['breath'].value = breath; K['lift'].value = lift; K['wag'].value = wag; H = bpy.data.objects['DOG_head']; H.rotation_euler = (R(-7 * lift), R(tilt), R(turn)); H['z0'] = H.get('z0', H.location.z); H['y0'] = H.get('y0', H.location.y); H.location.z = H['z0'] + .078 * lift; H.location.y = H['y0'] + .012 * lift
    for s in 'LR':
        for nm, a in (('U', -46), ('D', 24)): q = bpy.data.objects[f'DOG_lid{nm}{s}']; b = q.get('rest') or q.rotation_euler.x; q['rest'] = b; q.rotation_euler.x = b + R(a) * eyes
        e = bpy.data.objects['DOG_ear' + s]; b = e.get('rest'); b = e.rotation_euler.y if b is None else b; e['rest'] = b; e.rotation_euler.y = b + R(7 if s == 'L' else -13) * ear
