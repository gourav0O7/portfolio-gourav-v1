"""A wet evening: fairy lights over the window, and the dog's toys on the sofa. exec'd by build_room.py after its helpers."""
def fairy_lights():
    rnd = random.Random(4); wire = mat('fairywire', '#2a2622', .7); bulb = mat('fairy', '#ffb45e', .4, emit=16); ys = [W0 - .3 + (W1 - W0 + .6) * k / 6 for k in range(7)]; pts = []
    for a, b in zip(ys, ys[1:]):
        for t in range(7): t /= 7; pts.append((2.545 + .012 * math.sin(t * 9 + a), a + (b - a) * t, 2.5 - .17 * 4 * t * (1 - t) * (.8 + .4 * math.sin(a * 5))))
    pts += [(2.55, ys[-1], 2.5 - .12 * k + .0 * k) for k in range(0, 13)]; tube(pts, .0016, wire, kind='POLY')
    for k, p in enumerate(pts):
        if k % 2: continue
        s = lathe([(0, -.011), (.0055, -.008), (.0068, -.002), (.0045, .006), (.002, .009), (0, .0095)], bulb, (p[0] - .004, p[1] + rnd.uniform(-.004, .004), p[2] - .012), (rnd.uniform(-.4, .4), rnd.uniform(-.4, .4), 0), seg=10)
    for k in range(5): point((2.42, W0 + (W1 - W0) * k / 4, 2.34), 1.5, '#ffae5c', .05)
def toys():
    seat = lambda x, y: (x, y, .492)
    felt = mat('tennis', '#c8dc3a', .95, bump=1, bscale=1400, sheen=.6); seam = mat('tennisseam', '#f3f1e6', .8); g = empty((1.9, .5, .528), (.6, .3, .2))                  # tennis ball
    lathe([(.0335 * math.sin(k / 24 * math.pi), -.0335 * math.cos(k / 24 * math.pi)) for k in range(25)], felt, seg=48, parent=g)
    tube([(lambda v: v.normalized() * .0333)(Vector((math.cos(t) + .32 * math.cos(3 * t), math.sin(t) - .32 * math.sin(3 * t), .98 * math.sin(2 * t)))) for t in [k / 72 * math.tau for k in range(72)]], .0014, seam, g, True)
    g = empty((1.95, .84, .515), (0, .05, R(38))); cols = [mat('ropeA', '#d23a2c', .95, bump=1, bscale=900), mat('ropeB', '#f1ead9', .95, bump=1, bscale=900), mat('ropeC', '#2f5fa8', .95, bump=1, bscale=900)]      # rope toy: three strands, a knot near each end, frayed tips
    axis = lambda t: Vector(((t - .5) * .3, .03 * math.sin(t * math.pi * 1.4), .004 * math.sin(t * 9)))
    for k in range(3): tube([axis(t) + Vector((0, .0105 * math.cos(t * 46 + k * 2.094), .0105 * math.sin(t * 46 + k * 2.094))) for t in [q / 90 for q in range(91)]], .0098, cols[k], g)
    for e in (.13, .87):
        c = axis(e)
        for k in range(3): tube([c + Vector((.012 * math.sin(a * 2 + k) + (k - 1) * .011, .0215 * math.cos(a + k), .0215 * math.sin(a + k))) for a in [q / 20 * math.tau for q in range(20)]], .0105, cols[k], g, True)
        for q in range(46): a = q * 2.4; r = .017 * (q / 46) ** .5; o = axis(0 if e < .5 else 1); d = -1 if e < .5 else 1; tube([o + Vector((-d * .008, r * .6 * math.cos(a), r * .6 * math.sin(a))), o + Vector((d * .02, r * math.cos(a), r * math.sin(a))), o + Vector((d * random.uniform(.034, .046), r * 1.7 * math.cos(a), r * 1.7 * math.sin(a) - .004))], .0014, cols[q % 3], g)
fairy_lights(); toys()
