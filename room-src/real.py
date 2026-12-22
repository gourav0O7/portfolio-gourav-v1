"""Makes the room look lived in. exec'd by build_room.py: wood() with real grain, and age(), which gives every
plain material uneven gloss, finger marks, faint colour drift and dirt in the corners."""
def wood(name, dark, light, rough=.45, axis='x', rnd=False, scale=1):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord'); vec = tc.outputs['Object']; k = 'xyz'.index(axis)
    oi = n.new('ShaderNodeObjectInfo'); sh = n.new('ShaderNodeVectorMath'); sh.operation = 'SCALE'; sh.inputs[0].default_value = (3.7, 5.9, 4.3); l.new(oi.outputs['Random'], sh.inputs['Scale']); ad = n.new('ShaderNodeVectorMath'); l.new(vec, ad.inputs[0]); l.new(sh.outputs[0], ad.inputs[1])
    def mapped(s):
        q = n.new('ShaderNodeMapping'); q.inputs['Scale'].default_value = s; l.new(ad.outputs[0], q.inputs[0]); return q.outputs[0]
    along = lambda a, c: tuple(a if i == k else c for i in range(3))
    warp = n.new('ShaderNodeTexNoise'); warp.inputs['Scale'].default_value = 1; warp.inputs['Detail'].default_value = 3; l.new(mapped(along(.9, 5)), warp.inputs[0])                           # slow drift, so the rings wander along the board
    ring = n.new('ShaderNodeTexWave'); ring.wave_type = 'RINGS'; ring.rings_direction = axis.upper(); ring.inputs['Scale'].default_value = 5.5 * scale; ring.inputs['Distortion'].default_value = 5; ring.inputs['Detail'].default_value = 4; ring.inputs['Detail Scale'].default_value = 1.4
    mx = n.new('ShaderNodeVectorMath'); mx.operation = 'MULTIPLY_ADD'; l.new(warp.outputs['Color'], mx.inputs[0]); mx.inputs[1].default_value = (.35, .35, .35); l.new(mapped(along(.13, 1.6)), mx.inputs[2]); l.new(mx.outputs[0], ring.inputs[0])
    pore = n.new('ShaderNodeTexNoise'); pore.inputs['Scale'].default_value = 1; pore.inputs['Detail'].default_value = 5; pore.inputs['Roughness'].default_value = .65; l.new(mapped(along(7, 330)), pore.inputs[0])       # fine open pores
    fib = n.new('ShaderNodeTexNoise'); fib.inputs['Scale'].default_value = 1; fib.inputs['Detail'].default_value = 6; l.new(mapped(along(1.6, 46)), fib.inputs[0])
    cr = n.new('ShaderNodeValToRGB'); D, L = srgb(dark), srgb(light); e = cr.color_ramp.elements; e[0].position = .12; e[1].position = .92; e[0].color = [c * .8 for c in D[:3]] + [1]; e[1].color = L; q = e.new(.5); q.color = [(a + c) / 2 for a, c in zip(D, L)]
    a1 = n.new('ShaderNodeMath'); a1.operation = 'MULTIPLY_ADD'; l.new(ring.outputs['Fac'], a1.inputs[0]); a1.inputs[1].default_value = .42
    a2 = n.new('ShaderNodeMath'); a2.operation = 'MULTIPLY'; l.new(fib.outputs[0], a2.inputs[0]); a2.inputs[1].default_value = .62; l.new(a2.outputs[0], a1.inputs[2]); l.new(a1.outputs[0], cr.inputs[0])
    pr = n.new('ShaderNodeMapRange'); l.new(pore.outputs[0], pr.inputs[0]); pr.inputs[1].default_value = .3; pr.inputs[2].default_value = .5; pr.inputs[3].default_value = .62; pr.inputs[4].default_value = 1
    tone = n.new('ShaderNodeMapRange'); l.new(oi.outputs['Random'], tone.inputs[0]); tone.inputs[3].default_value = .74 if rnd else .94; tone.inputs[4].default_value = 1.14 if rnd else 1.05
    v = n.new('ShaderNodeMath'); v.operation = 'MULTIPLY'; l.new(pr.outputs[0], v.inputs[0]); l.new(tone.outputs[0], v.inputs[1]); hs = n.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = .9; l.new(v.outputs[0], hs.inputs['Value']); l.new(cr.outputs[0], hs.inputs['Color']); l.new(hs.outputs[0], b.inputs['Base Color'])
    rr = n.new('ShaderNodeMapRange'); l.new(a1.outputs[0], rr.inputs[0]); rr.inputs[3].default_value = rough + .12; rr.inputs[4].default_value = rough - .05; l.new(rr.outputs[0], b.inputs['Roughness'])
    bm = n.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .35; bm.inputs['Distance'].default_value = .0012; l.new(pr.outputs[0], bm.inputs['Height']); l.new(bm.outputs[0], b.inputs['Normal'])
    m['aged'] = 1; m['rough'] = rough; return m

def age(mats):
    for m in mats:
        if m.get('dirt'): continue
        n, l = m.node_tree.nodes, m.node_tree.links; b = n.get('Principled BSDF')
        if not b or b.inputs['Transmission Weight'].default_value > 0: continue
        m['dirt'] = 1; tc = n.new('ShaderNodeTexCoord'); r0 = b.inputs['Roughness']; base = m.get('rough', r0.default_value)
        # finger marks and wear: broad smears broken up by finer ones
        s1 = n.new('ShaderNodeTexNoise'); s1.inputs['Scale'].default_value = 9; s1.inputs['Detail'].default_value = 9; s1.inputs['Roughness'].default_value = .68; s1.inputs['Distortion'].default_value = .8; l.new(tc.outputs['Object'], s1.inputs[0])
        r = n.new('ShaderNodeMapRange'); l.new(s1.outputs[0], r.inputs[0]); r.inputs[1].default_value = .32; r.inputs[2].default_value = .7; w = .06 if base > .7 else .15; r.inputs[3].default_value = max(.03, base - w * .6); r.inputs[4].default_value = min(1, base + w)
        if r0.is_linked:
            a = n.new('ShaderNodeMath'); a.operation = 'ADD'; l.new(r0.links[0].from_socket, a.inputs[0]); r.inputs[3].default_value = -.06; r.inputs[4].default_value = .1; l.new(r.outputs[0], a.inputs[1]); l.new(a.outputs[0], r0)
        else: l.new(r.outputs[0], r0)
        # colour drifts a little, and gathers dirt where surfaces meet
        c0 = b.inputs['Base Color']; mix = n.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'; mix.inputs['Factor'].default_value = 1
        if c0.is_linked: l.new(c0.links[0].from_socket, mix.inputs[6])
        else: mix.inputs[6].default_value = c0.default_value
        s2 = n.new('ShaderNodeTexNoise'); s2.inputs['Scale'].default_value = 3.1; s2.inputs['Detail'].default_value = 7; l.new(tc.outputs['Object'], s2.inputs[0]); q = n.new('ShaderNodeMapRange'); l.new(s2.outputs[0], q.inputs[0]); q.inputs[1].default_value = .3; q.inputs[2].default_value = .72; q.inputs[3].default_value = .86; q.inputs[4].default_value = 1.05
        ao = n.new('ShaderNodeAmbientOcclusion'); ao.samples = 4; ao.inputs['Distance'].default_value = .05; p = n.new('ShaderNodeMapRange'); l.new(ao.outputs['AO'], p.inputs[0]); p.inputs[1].default_value = .35; p.inputs[2].default_value = .85; p.inputs[3].default_value = .58; p.inputs[4].default_value = 1
        k = n.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; l.new(q.outputs[0], k.inputs[0]); l.new(p.outputs[0], k.inputs[1]); g = n.new('ShaderNodeCombineColor'); [l.new(k.outputs[0], g.inputs[i]) for i in range(3)]; l.new(g.outputs[0], mix.inputs[7]); l.new(mix.outputs[2], c0)
