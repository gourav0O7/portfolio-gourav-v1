"""python3 room-src/tex_props.py — draws the shoe uppers (colour + relief) and the watch dials props.py uses, into room-src/tex/."""
import math, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex'); os.makedirs(OUT, exist_ok=True)
F = lambda s, n='LiberationSans-Bold': ImageFont.truetype(f'/usr/share/fonts/truetype/liberation/{n}.ttf', s)

# ---- shoes: x = heel to toe, y = up one side, over the top, down the other
W, H = 2048, 1536
def curve(p, n=14):
    o, q = [], [p[-1]] + p + p[:2]
    for i in range(1, len(p) + 1):
        a, b, c, d = q[i - 1], q[i], q[i + 1], q[i + 2]
        for k in range(n):
            t = k / n; o.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)))
    return o
PANELS = [                                                               # name, outline (t, s), smooth, thickness
    ('toebox', [(.74, .16), (.8, .26), (.81, .5), (.99, .5), (.99, .0), (.86, .0), (.76, .08)], False, .35),
    ('fox', [(-.02, .0), (.33, .0), (.3, .07), (.2, .115), (.13, .17), (-.02, .19)], False, .75),
    ('tip', [(1.02, .0), (.7, .0), (.73, .065), (.8, .135), (.86, .2), (.9, .3), (.915, .5), (1.02, .5)], False, .8),
    ('stay', [(.33, .32), (.43, .25), (.55, .17), (.7, .165), (.78, .22), (.795, .34), (.75, .36), (.7, .335), (.55, .335), (.42, .37), (.36, .4)], False, .85),
    ('collar', [(-.02, .19), (.13, .17), (.24, .235), (.36, .29), (.42, .37), (.36, .42), (-.02, .42)], False, .55),
    ('heel', [(-.02, .2), (.055, .2), (.075, .27), (.06, .36), (-.02, .36)], False, .95),
    ('swoosh', [(.045, .235), (.2, .155), (.36, .085), (.5, .052), (.6, .062), (.655, .105), (.66, .165), (.625, .135), (.56, .118), (.46, .128), (.3, .175)], True, 1.0),
]
def shoe(name, c):
    im = Image.new('RGB', (W, H), c['base']); hm = Image.new('L', (W, H), 90)
    for half in (0, 1):
        for n, p, sm, th in PANELS:
            pts = [(x * W, (y if not half else 1 - y) * H) for x, y in p]
            if sm and n == 'swoosh': tip = pts[0]; pts = [tip] + [q for q in curve(pts)[14:-14]]
            elif sm: pts = curve(pts)
            m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon(pts, fill=255)
            im.paste(Image.new('RGB', (W, H), c.get(n, c['base'])), (0, 0), m)
            hm.paste(int(90 + 150 * th), (0, 0), m)
            sh = m.filter(ImageFilter.GaussianBlur(5)); edge = ImageChops.subtract(sh, m); im = Image.composite(Image.eval(im, lambda v: int(v * .55)), im, edge.point(lambda v: int(v * .8)))    # soft seam shadow
            d = ImageDraw.Draw(im); dh = ImageDraw.Draw(hm); inner = m.filter(ImageFilter.MinFilter(15)); ed = ImageChops.subtract(inner, inner.filter(ImageFilter.MinFilter(5)))
            px = Image.new('L', (W, H)); pd = ImageDraw.Draw(px)
            for i in range(0, W, 13): pd.rectangle((i, 0, i + 7, H), fill=255)
            for i in range(0, H, 13): pass
            st = ImageChops.multiply(ed, px); im.paste(Image.new('RGB', (W, H), tuple(int(v * .72 + 40) for v in c.get(n, c['base']))), (0, 0), st); hm.paste(40, (0, 0), st)
        d = ImageDraw.Draw(im); dh = ImageDraw.Draw(hm)
        for i in range(7):                                                # eyelets
            x, y = .455 + i * .043, .345 - .0 * i; y = y if not half else 1 - y
            for q, col in ((d, tuple(v // 3 for v in c.get('stay', c['base']))), (dh, 20)): q.ellipse((x * W - 9, y * H - 11, x * W + 9, y * H + 11), fill=col)
    d = ImageDraw.Draw(im); dh = ImageDraw.Draw(hm)
    for i in range(5):
        for j in range(-3, 4):                                            # toe perforations
            x, y = .815 + i * .017, .5 + j * (.034 - .003 * i)
            for q, col in ((d, tuple(int(v * .35) for v in c.get('toebox', c['base']))), (dh, 25)): q.ellipse((x * W - 6, y * H - 8, x * W + 6, y * H + 8), fill=col)
    im.filter(ImageFilter.GaussianBlur(.8)).save(f'{OUT}/shoe-{name}.png'); hm.filter(ImageFilter.GaussianBlur(2.2)).save(f'{OUT}/shoe-{name}-h.png')
h = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
def cw(name, **k): shoe(name, {a: h(b) for a, b in k.items()})
cw('red', base='#f2efe8', fox='#b3131d', tip='#b3131d', stay='#b3131d', collar='#17171a', heel='#b3131d', swoosh='#17171a', toebox='#f2efe8')
cw('panda', base='#f3f1ec', fox='#141416', tip='#141416', stay='#141416', collar='#141416', heel='#141416', swoosh='#141416', toebox='#f3f1ec')
cw('blue', base='#efeee9', fox='#1d4fa8', tip='#1d4fa8', stay='#1d4fa8', collar='#efeee9', heel='#1d4fa8', swoosh='#1d4fa8', toebox='#efeee9')
cw('green', base='#ece8da', fox='#1f5a3c', tip='#1f5a3c', stay='#ece8da', collar='#1f5a3c', heel='#e8a21c', swoosh='#1f5a3c', toebox='#ece8da')
cw('yellow', base='#f0be1a', fox='#151517', tip='#151517', stay='#151517', collar='#151517', heel='#f0be1a', swoosh='#151517', toebox='#f0be1a')
cw('grey', base='#e9e6df', fox='#8f9296', tip='#8f9296', stay='#8f9296', collar='#c9cacb', heel='#e4572e', swoosh='#e4572e', toebox='#e9e6df')

# ---- watch dials
S = 1024; C = S / 2
def dial(name, bg, bg2=None, ink='#f4f2ea', style='diver', sub=None, accent='#e2b13c', text='AUTOMATIC'):
    im = Image.new('RGB', (S, S), bg); px = im.load(); a, b = h(bg), h(bg2 or bg)
    g = Image.radial_gradient('L').resize((S, S)); im = Image.composite(Image.new('RGB', (S, S), b), im, g); d = ImageDraw.Draw(im)
    if style == 'dress':                                                  # sunray guilloche
        for i in range(720): t = i / 720 * math.tau; v = 12 if i % 2 else -8; d.line((C, C, C + C * math.cos(t), C + C * math.sin(t)), fill=tuple(max(0, min(255, q + v)) for q in b), width=2)
        g2 = Image.composite(im, Image.new('RGB', (S, S), a), g.point(lambda v: min(255, v + 90))); im = g2; d = ImageDraw.Draw(im)
    pt = lambda r, t: (C + r * C * math.sin(t), C - r * C * math.cos(t))
    for i in range(60):
        t = i / 60 * math.tau; d.line((*pt(.955, t), *pt(.905 if i % 5 else .88, t)), fill=ink, width=4 if i % 5 else 8)
    for i in range(12):
        t = i / 12 * math.tau
        if sub and i in (3, 6, 9): continue
        if style == 'diver':
            if i == 0: d.polygon([pt(.6, 0), pt(.84, -.085), pt(.84, .085)], fill=ink)
            elif i % 3 == 0: q = .035; d.polygon([pt(.6, t - q * 1.3), pt(.6, t + q * 1.3), pt(.82, t + q), pt(.82, t - q)], fill=ink)
            else: x, y = pt(.74, t); d.ellipse((x - 40, y - 40, x + 40, y + 40), fill=ink)
        elif style == 'field' and i % 2 == 0:
            x, y = pt(.7, t); d.text((x, y), str(i or 12), font=F(130), fill=accent, anchor='mm')
        else: q = .014; d.polygon([pt(.55, t - q * 1.4), pt(.55, t + q * 1.4), pt(.85, t + q), pt(.85, t - q)], fill=accent if style != 'chrono' else ink)
    if sub:
        for i in (3, 6, 9):
            x, y = pt(.48, i / 12 * math.tau); r = 128; d.ellipse((x - r, y - r, x + r, y + r), fill=sub)
            for k in range(24): t = k / 24 * math.tau; d.line((x + r * .9 * math.sin(t), y - r * .9 * math.cos(t), x + r * .74 * math.sin(t), y - r * .74 * math.cos(t)), fill='#ddd', width=3)
            d.line((x, y, x + r * .6, y - r * .5), fill='#e8e4da', width=8)
    d.text((C, C - 235), 'SEIKO', font=F(92), fill=ink, anchor='mm')
    if not sub: d.text((C, C + 190), text, font=F(38), fill=ink, anchor='mm'); x, y = pt(.72, math.pi / 2); d.rectangle((x - 62, y - 48, x + 62, y + 48), fill='#f6f4ee', outline='#999', width=4); d.text((x, y), '22', font=F(80), fill='#111', anchor='mm')
    im.save(f'{OUT}/dial-{name}.png')
def bezel(name, c1, c2=None, ink='#f0eee6'):
    im = Image.new('RGB', (S, S), c1); d = ImageDraw.Draw(im)
    if c2: d.pieslice((0, 0, S, S), -90, 0, fill=c2)
    for i in range(60):
        t = i / 60 * math.tau; r0, r1 = (.83, .95) if i % 5 == 0 else (.9, .95)
        if i % 10 and (i % 5 == 0 or i < 15): d.line((C + r0 * C * math.sin(t), C - r0 * C * math.cos(t), C + r1 * C * math.sin(t), C - r1 * C * math.cos(t)), fill=ink, width=14 if i % 5 == 0 else 6)
        if i and i % 10 == 0:
            n = Image.new('L', (140, 100)); ImageDraw.Draw(n).text((70, 50), str(i), font=F(92), fill=255, anchor='mm'); n = n.rotate(-i * 6, expand=True, resample=Image.BICUBIC); im.paste(ink, (int(C + .89 * C * math.sin(t) - n.width / 2), int(C - .89 * C * math.cos(t) - n.height / 2)), n)
    d.polygon([(C, 95), (C - 42, 22), (C + 42, 22)], fill=ink); im.save(f'{OUT}/bezel-{name}.png')
dial('black', '#141416', '#08080a'); bezel('black', '#101012')
dial('green', '#1e4a34', '#0d2b1d', style='field', ink='#efe6c8'); 
dial('blue', '#123c74', '#071d40'); bezel('pepsi', '#14376f', '#a81f2b')
dial('ice', '#eef3f6', '#a9c4d6', style='dress', ink='#26323c', accent='#5c6b76')
dial('panda', '#ece8dd', '#dcd7ca', style='chrono', ink='#17171a', sub='#17171a'); bezel('panda', '#151517')
dial('sunset', '#f2b84a', '#8c2f18', style='dress', ink='#fff3dc', accent='#fff3dc')
