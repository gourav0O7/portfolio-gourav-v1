# a rubber plant: upright stems, thick glossy leaves folded along a pale midrib, darker with age, each one bent its own way
def leaf_mat():
    m = bpy.data.materials.new('ficus'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    b.inputs['Roughness'].default_value = .34; b.inputs['Coat Weight'].default_value = .25; b.inputs['Coat Roughness'].default_value = .22; b.inputs['Subsurface Weight'].default_value = .08; b.inputs['Subsurface Radius'].default_value = (.004, .01, .002)
    uv = n.new('ShaderNodeUVMap'); uv.uv_map = 'leaf'; sp = n.new('ShaderNodeSeparateXYZ'); l.new(uv.outputs[0], sp.inputs[0])
    def math_(op, a, v=None, w=None):
        q = n.new('ShaderNodeMath'); q.operation = op
        for i, x in enumerate((a, v, w)):
            if x is None: continue
            if isinstance(x, (int, float)): q.inputs[i].default_value = x
            else: l.new(x, q.inputs[i])
        return q.outputs[0]
    off = math_('ABSOLUTE', math_('SUBTRACT', sp.outputs[0], .5)); rib = math_('SUBTRACT', 1, math_('SMOOTH_MIN', math_('MULTIPLY', off, 28), 1, .2))
    vein = math_('POWER', math_('ABSOLUTE', math_('SINE', math_('MULTIPLY', math_('SUBTRACT', sp.outputs[1], math_('MULTIPLY', off, .34)), 62))), 14)
    oi = n.new('ShaderNodeObjectInfo'); age_ = n.new('ShaderNodeValToRGB'); e = age_.color_ramp.elements; e[0].color = srgb('#16301a'); e[1].color = srgb('#3f6426'); e[1].position = .95; k = e.new(.6); k.color = srgb('#23451f'); l.new(oi.outputs['Random'], age_.inputs[0])
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 26; nz.inputs['Detail'].default_value = 5
    mot = n.new('ShaderNodeMix'); mot.data_type = 'RGBA'; mot.blend_type = 'OVERLAY'; mot.inputs[0].default_value = .35; l.new(age_.outputs[0], mot.inputs[6]); l.new(nz.outputs[0], mot.inputs[7])
    c = n.new('ShaderNodeMix'); c.data_type = 'RGBA'; l.new(math_('ADD', math_('MULTIPLY', rib, .75), math_('MULTIPLY', vein, .16), None), c.inputs[0]); l.new(mot.outputs[2], c.inputs[6]); c.inputs[7].default_value = srgb('#8ea25c'); l.new(c.outputs[2], b.inputs['Base Color'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .0015; l.new(math_('SUBTRACT', math_('MULTIPLY', rib, -1), math_('MULTIPLY', vein, .4)), bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal']); return m
def leaf(p, a, tilt, s, m, parent, rnd):
    NU, NV = 12, 26; vs, fs, uvs = [], [], []; bend = rnd.uniform(.5, 1.25); fold = rnd.uniform(.18, .5); tw = rnd.uniform(-.35, .35); ph = rnd.uniform(0, 6)
    for j in range(NV + 1):
        v = j / NV; w = s * .235 * (math.sin(math.pi * v ** .82) ** .72) * (1 - .35 * v ** 5) if 0 < v < 1 else 0
        ang = tilt - bend * v ** 1.6; x0 = s * v * math.cos(tilt - bend * .4 * v); z0 = s * v * math.sin(tilt - bend * .4 * v)
        for i in range(NU + 1):
            u = i / NU; q = 2 * u - 1; y = q * w * math.cos(fold); up = abs(q) ** 1.35 * w * math.sin(fold) + .035 * w * math.sin(v * 13 + ph + q * 2) * abs(q)
            y, up = y * math.cos(tw * v) - up * math.sin(tw * v), y * math.sin(tw * v) + up * math.cos(tw * v)
            vs.append((x0 - up * math.sin(ang), y, z0 + up * math.cos(ang))); uvs.append((u, v))
    for j in range(NV):
        for i in range(NU): k = j * (NU + 1) + i; fs.append((k, k + 1, k + NU + 2, k + NU + 1))
    me = bpy.data.meshes.new('leaf'); me.from_pydata(vs, [], fs); la = me.uv_layers.new(name='leaf')
    for lp in me.loops: la.data[lp.index].uv = uvs[lp.vertex_index]
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(m); o = bpy.data.objects.new('ficus-leaf', me); bpy.context.scene.collection.objects.link(o); o.parent = parent; o.location = p; o.rotation_euler = (0, 0, a)
    so = o.modifiers.new('t', 'SOLIDIFY'); so.thickness = .0011
def rubber_plant(loc, pot=.17, H=1.12):
    rnd = random.Random(11); g = empty(loc); m = leaf_mat()
    lathe([(0, .01), (pot * .75, .01), (pot * .8, .02), (pot, pot * 1.75), (pot * 1.03, pot * 1.8), (pot * .95, pot * 1.8), (pot * .92, pot * 1.6), (0, pot * 1.58)], M['terracotta'], parent=g); cyl(pot * .92, .01, M['soil'], (0, 0, pot * 1.6), bev=0, parent=g)
    for k in range(6):
        a = k * 1.05 + rnd.uniform(-.2, .2); h = H * rnd.uniform(.62, 1.0); lean = rnd.uniform(.1, .2); b0 = Vector((.05 * math.cos(a), .05 * math.sin(a), pot * 1.55)); pts = [b0 + Vector((lean * math.cos(a) * t ** 1.6 + .012 * math.sin(t * 7 + k), lean * math.sin(a) * t ** 1.6, h * t)) for t in (0, .25, .5, .75, 1)]
        tube(pts, .0075, M['oak'], g); n = int(h * 13)
        for i in range(n):
            t = .2 + .8 * (i / (n - 1)); j = min(3, int(t * 4)); p = pts[j].lerp(pts[j + 1], t * 4 - j); an = a + i * 2.4 + rnd.uniform(-.3, .3); top = i / (n - 1)
            r = .045; tl = .25 + .75 * top + rnd.uniform(-.15, .15); q = p + Vector((r * math.cos(an) * math.cos(tl), r * math.sin(an) * math.cos(tl), r * math.sin(tl))); tube([p, q], .0028, M['leaf2'], g)
            leaf(q, an, tl, .235 * (1 - .4 * top ** 3) * rnd.uniform(.82, 1.12), m, g, rnd)
        tube([pts[-1], pts[-1] + Vector((.004, 0, .05))], .004, M['red'], g)                       # the new leaf, still rolled up
