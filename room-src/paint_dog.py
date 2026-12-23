"""python3 room-src/paint_dog.py — the oil painting on the easel. Lays real brush strokes, big to small, following the forms in Gourav's own photo of his dog (assets/profile/04.jpg).
   Writes assets/room/painting.webp (colour) and painting-t.webp (how thick the paint lies; room.js lights it)."""
import os, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
H_ = os.path.dirname(os.path.abspath(__file__)); random.seed(3); rng = np.random.default_rng(3)
W, H = 960, 1216
X0, Y0, CW = 231, 869, 136; CH = CW * H / W; K = W / CW
photo = Image.open(H_ + '/../assets/profile/04.jpg').convert('RGB').crop((X0, Y0, X0 + CW, int(Y0 + CH) + 1)).resize((W, round((int(CH) + 1) * K)), Image.BICUBIC).crop((0, 0, W, H))
OUTLINE = [(80, 262), (100, 236), (150, 212), (186, 196), (188, 150), (205, 122), (240, 90), (300, 78), (360, 83), (405, 98), (440, 128), (480, 163), (520, 213), (560, 268), (600, 313), (680, 358), (760, 403), (850, 463), (900, 498), (950, 548), (1000, 610), (1000, 1160), (450, 1160), (450, 850), (440, 790), (410, 740), (365, 695), (340, 650), (315, 600), (300, 545), (300, 505), (265, 490), (253, 440), (268, 397), (210, 400), (150, 388), (123, 357), (128, 330), (98, 300), (80, 280)]          # five to a pixel of the photo, from (225, 868)
m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([((225 + x / 5 - X0) * K, (868 + y / 5 - Y0) * K) for x, y in OUTLINE], fill=255); m = m.filter(ImageFilter.MinFilter(11)).filter(ImageFilter.GaussianBlur(3)); mask = np.asarray(m, np.float32)[..., None] / 255
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); u, v = xx / W, yy / H
back = np.stack([70 + 62 * (1 - u) + 20 * np.sin(v * 5), 92 + 52 * (1 - u) + 12 * np.sin(v * 4 + 1), 98 + 34 * (1 - u) + 10 * np.sin(u * 6)], -1) * (1.08 - .5 * v)[..., None]          # a plain studio ground: grey-green, lit from the left, dark at the foot
dog = np.asarray(photo, np.float32); l = dog.mean(-1, keepdims=True); dog = l + (dog - l) * 1.3; dog = 255 * (np.clip(dog / 255, 0, 1) ** 1.12); target = np.clip(dog * mask + back * (1 - mask), 0, 255)
col = Image.new('RGB', (W, H), (124, 88, 54)); thk = Image.new('L', (W, H), 40); dc, dt = ImageDraw.Draw(col), ImageDraw.Draw(thk)
face = np.exp(-(((xx - (225 + 200 / 5 - X0) * K) / 260) ** 2 + ((yy - (868 + 240 / 5 - Y0) * K) / 240) ** 2))
def blur(a, r): return np.stack([np.asarray(Image.fromarray(a[..., k].astype(np.float32)).filter(ImageFilter.GaussianBlur(r))) if False else np.asarray(Image.fromarray(np.clip(a[..., k], 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) for k in range(a.shape[-1])], -1)
for R, thr, n in ((58, 0, 5), (30, 12, 6), (15, 15, 6), (9, 17, 6), (4.6, 21, 5)):
    ref = blur(target, R * .45 + .1); lum = ref @ np.array([.3, .59, .11]); gy, gx = np.gradient(lum)
    J = blur(np.stack([gx * gx, gy * gy, gx * gy + 40], -1) * np.array([1, 1, 1]) if False else np.stack([np.clip(gx * gx * 9, 0, 255), np.clip(gy * gy * 9, 0, 255), np.clip(gx * gy * 9 + 128, 0, 255)], -1), R * .8); ang = .5 * np.arctan2(2 * (J[..., 2] - 128), J[..., 0] - J[..., 1]) + math.pi / 2          # along the form, not across it
    now = blur(np.asarray(col, np.float32), R * .3 + .1); err = np.sqrt(((ref - now) ** 2).sum(-1)); st = R * .8; pts = []
    for y in np.arange(0, H, st):
        for x in np.arange(0, W, st):
            a, b = int(min(W - 1, max(0, x + random.uniform(-.5, .5) * st))), int(min(H - 1, max(0, y + random.uniform(-.5, .5) * st))); e = err[b, a]
            if e > thr * ((1.25 if R > 10 else 2.6 if R > 5 else 4.6) - (.75 if R > 10 else 2.1 if R > 5 else 4) * face[b, a]) and not (R < 8 and mask[b, a, 0] < .3): pts.append((a, b))
    random.shuffle(pts)
    for x, y in pts:
        c = ref[y, x] + rng.normal(0, 7, 3) + rng.normal(0, 8); L = R * random.uniform(2.2, 4.6); P = [(x, y)]; th = ang[y, x] + random.uniform(-.2, .2); prev = None; px, py = x, y; bg = mask[y, x, 0] < .5
        if bg: th = .9 + .5 * math.sin(x * .004 + y * .006) + random.uniform(-.5, .5)
        for q in range(n):
            ix, iy = int(min(W - 1, max(0, px))), int(min(H - 1, max(0, py))); t = th if bg else ang[iy, ix]
            if prev is not None and math.cos(t - prev) < 0: t += math.pi
            if q and np.abs(ref[iy, ix] - ref[y, x]).sum() > 95: break
            t = t if prev is None else prev + math.atan2(math.sin(t - prev), math.cos(t - prev)) * .6; prev = t; px += math.cos(t) * L / n; py += math.sin(t) * L / n; P.append((px, py))
        if len(P) < 3: P = [(x, y), (x + math.cos(th) * R, y + math.sin(th) * R)]
        hairs = max(4, int(R * .8)); load = random.uniform(.55, 1)
        for h in range(hairs):
            o = ((h + .5) / hairs * 2 - 1) * R * .5; j = rng.normal(0, 7); f = [int(max(0, min(255, k + j))) for k in c]; Q = []
            for i, (a, b) in enumerate(P):
                a2, b2 = P[min(i + 1, len(P) - 1)]; a1, b1 = P[max(0, i - 1)]; t = math.atan2(b2 - b1, a2 - a1); w = 1 - .25 * i / len(P); Q.append((a - math.sin(t) * o * w, b + math.cos(t) * o * w))
            Q = Q[:max(2, len(Q) - (random.random() < .35))]; wd = max(1, round(R / hairs * random.uniform(1, 1.9))); dc.line(Q, fill=tuple(f), width=wd, joint='curve'); z = int(60 + 150 * load * random.random() ** .7 + 40 * (abs(o) > R * .4)); dt.line(Q, fill=min(255, z), width=wd)
    print('brush', R, len(pts), flush=True)
def spot(x, y, r, c, z=235):                                                 # the last touches: eye, its light, the nose
    x, y = (225 + x / 5 - X0) * K, (868 + y / 5 - Y0) * K; dc.ellipse((x - r, y - r * .8, x + r, y + r * .8), fill=c); dt.ellipse((x - r, y - r * .8, x + r, y + r * .8), fill=z)
spot(238, 212, 11, (38, 24, 20)); spot(234, 209, 3.2, (236, 228, 214)); spot(94, 262, 5, (176, 184, 192))
col.filter(ImageFilter.GaussianBlur(.6)).save(H_ + '/../assets/room/painting.webp', quality=88, method=6); thk.filter(ImageFilter.GaussianBlur(1)).save(H_ + '/../assets/room/painting-t.webp', quality=80, method=6)
