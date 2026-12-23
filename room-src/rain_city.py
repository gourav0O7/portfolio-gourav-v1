"""python3 room-src/rain_city.py — the view from the window: a wet city at night, well out of focus (rain.png). The falling rain and the drops on the glass are live, in room.js."""
import os, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
random.seed(5); W, H = 2048, 1024; S = 1
y = np.linspace(0, 1, H)[:, None]; k = np.clip(y / .62, 0, 1)
a = np.array([24, 30, 46]) * (1 - k[..., None]) + np.array([74, 80, 98]) * k[..., None]; im = Image.fromarray(np.broadcast_to(a, (H, W, 3)).astype(np.uint8).copy())
for depth in range(4):                                                         # towers, each row nearer, darker and clearer of the mist
    t = depth / 3; base = [66 - 40 * t, 72 - 43 * t, 90 - 52 * t]; l = Image.new('RGBA', (W, H), tuple(int(v) for v in base) + (0,)); d = ImageDraw.Draw(l); x = -40
    while x < W:
        w = random.randint(70, 150) + int(50 * t); top = int(H * (.2 + .17 * t) + random.random() ** 1.5 * H * .26); c = [v * random.uniform(.9, 1.1) for v in base]
        d.rectangle((x, top, x + w, H), fill=tuple(int(v) for v in c) + (int(150 + 105 * t),)); 
        if random.random() < .4: d.rectangle((x + w * .3, top - 40, x + w * .62, top), fill=tuple(int(v) for v in c) + (int(150 + 105 * t),))
        x += w + random.randint(0, 30)
    im.paste(l.filter(ImageFilter.GaussianBlur(11 - 3 * t)), (0, 0), l.filter(ImageFilter.GaussianBlur(11 - 3 * t)))
light = np.zeros((H, W, 3), np.float32)
def disc(cx, cy, r, c, v):                                                    # a lamp out of focus is a flat disc with a slightly bright rim
    x0, x1, y0, y1 = max(0, int(cx - r - 3)), min(W, int(cx + r + 4)), max(0, int(cy - r - 3)), min(H, int(cy + r + 4))
    if x0 >= x1 or y0 >= y1: return
    yy, xx = np.mgrid[y0:y1, x0:x1]; q = np.hypot(xx - cx, yy - cy); m = np.clip(r - q, 0, 1.6) / 1.6 * (.62 + .38 * (q / r) ** 4); light[y0:y1, x0:x1] += m[..., None] * np.array(c, np.float32) * v
WARM = [(255, 178, 92), (255, 196, 122), (255, 160, 70), (255, 214, 160)]
for i in range(330):
    x, yy = random.uniform(0, W), H * (.36 + .62 * random.random() ** .8); c = random.choice(WARM) if random.random() < .82 else random.choice([(255, 74, 54), (120, 200, 220), (150, 170, 255), (255, 120, 150)]); disc(x, yy, random.uniform(5, 13), c, random.uniform(.12, .5))
for i in range(46): disc(random.uniform(0, W), H * random.uniform(.8, 1), random.uniform(14, 26), random.choice(WARM + [(255, 74, 54)]), random.uniform(.25, .6))
g = Image.fromarray(np.clip(light, 0, 255).astype(np.uint8)); glow = np.asarray(g.resize((W // 8, H // 8)).filter(ImageFilter.GaussianBlur(9)).resize((W, H), Image.BICUBIC), np.float32)
out = np.asarray(im, np.float32) * .82 + light + glow * 1.1; mist = np.clip((y - .3) / .5, 0, 1)[..., None] * np.array([26, 18, 14]); Image.fromarray(np.clip(out + mist, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6)).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rain.png'))
