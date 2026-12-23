"""Draws the small textures the room needs: dusk skyline, hand sketches, degree, TV still."""
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps
import random, math, os, subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__))); random.seed(3)
# dusk over the city, out of focus
W, H = 2048, 1024; im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
stops = [(0, (28, 38, 78)), (.45, (74, 88, 140)), (.66, (188, 140, 150)), (.76, (240, 178, 130)), (1, (60, 50, 70))]
for y in range(H):
    t = y / H
    for (a, c), (b, e) in zip(stops, stops[1:]):
        if a <= t <= b: k = (t - a) / (b - a); d.line([(0, y), (W, y)], fill=tuple(int(c[i] + (e[i] - c[i]) * k) for i in range(3)))
for layer, (base, tone) in enumerate([(700, (92, 84, 118)), (760, (52, 52, 82)), (840, (24, 26, 44))]):
    x = 0
    while x < W:
        w = random.randint(50, 150); h = random.randint(40, 330 - layer * 50); d.rectangle([x, base - h, x + w, H], fill=tone)
        for yy in range(base - h + 12, H, 20):
            for xx in range(x + 8, x + w - 8, 16):
                if random.random() < .1 + .09 * layer: d.rectangle([xx, yy, xx + 6, yy + 9], fill=random.choice([(255, 205, 130), (255, 225, 170), (180, 210, 255)]))
        x += w + random.randint(-6, 26)
im.filter(ImageFilter.GaussianBlur(5)).save('dusk.png')
# sketches
def wob(d, pts, lw=3, c=(40, 44, 60)):
    out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(2, int(math.hypot(x1 - x0, y1 - y0) / 14))
        for i in range(n + 1): t = i / n; out.append((x0 + (x1 - x0) * t + random.uniform(-1.3, 1.3), y0 + (y1 - y0) * t + random.uniform(-1.3, 1.3)))
    d.line(out, fill=c, width=lw, joint='curve')
def rect(d, x, y, w, h, **k): wob(d, [(x, y), (x + w, y + 1), (x + w, y + h), (x, y + h), (x, y)], **k)
def page(w=720, h=960):
    p = Image.new('RGB', (w, h), (244, 241, 232)); q = ImageDraw.Draw(p)
    for yy in range(24, h, 24):
        for xx in range(24, w, 24): q.point((xx, yy), fill=(170, 176, 190)); q.point((xx + 1, yy), fill=(170, 176, 190))
    return p, q
Y, B = (236, 178, 20), (70, 104, 220)
p, d = page()
for i in range(3):
    x = 60 + i * 215; rect(d, x, 90, 180, 350); wob(d, [(x + 20, 130), (x + 130, 130)]); [rect(d, x + 18, 165 + k * 58, 144, 42) for k in range(3)]; rect(d, x + 18, 385, 144, 36, c=B, lw=5)
    if i < 2: wob(d, [(x + 184, 265), (x + 212, 265)], c=Y, lw=5)
for k in range(9): wob(d, [(60, 520 + k * 40), (60 + random.randint(280, 600), 520 + k * 40)], lw=2, c=(110, 112, 125))
p.save('sketch1.png')
p, d = page(); pts = [(110, 200), (560, 180), (600, 420), (170, 480), (140, 740), (580, 780)]; wob(d, pts, c=B, lw=5)
for i, (x, y) in enumerate(pts): wob(d, [(x + 34 * math.cos(a / 6), y + 34 * math.sin(a / 6)) for a in range(39)], lw=4); d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=Y)
p.save('sketch2.png')
p, d = page(960, 720); rect(d, 60, 60, 840, 600); rect(d, 60, 60, 170, 600); [wob(d, [(85, 130 + k * 52), (200, 130 + k * 52)]) for k in range(8)]; wob(d, [(280, 330), (390, 270), (480, 300), (600, 180), (720, 210), (850, 110)], c=B, lw=6); wob(d, [(270, 350), (860, 350)]); [rect(d, 275 + k * 152, 400, 130, 90) for k in range(4)]; [wob(d, [(275, 540 + k * 34), (860, 540 + k * 34)], lw=2) for k in range(3)]; p.save('sketch3.png')
p, d = page(720, 720); wob(d, [(90, 470), (110, 400), (230, 385), (300, 300), (470, 300), (540, 390), (640, 410), (650, 470), (90, 470)], lw=5); [wob(d, [(x + 48 * math.cos(a / 6), 475 + 48 * math.sin(a / 6)) for a in range(39)], lw=5) for x in (200, 540)]; wob(d, [(255, 385), (315, 318), (380, 318), (380, 385), (255, 385)], c=B); wob(d, [(400, 318), (460, 318), (510, 385), (400, 385), (400, 318)], c=B); p.save('sketch4.png')
# degree: a plain keepsake, no seal or signature of the real institute
p = Image.new('RGB', (1100, 800), (242, 234, 214)); d = ImageDraw.Draw(p); d.rectangle([40, 40, 1060, 760], outline=(150, 120, 60), width=5); d.rectangle([54, 54, 1046, 746], outline=(150, 120, 60), width=1)
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf', s)
for t, y, s in (('Bachelor of Design', 230, 66), ('Gourav Sharma', 370, 54), ('NIFT Kolkata', 490, 40), ('2018 — 2022', 560, 32)): d.text((550, y), t, font=F(s), anchor='mm', fill=(54, 44, 34))
p.save('degree.png')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '19.5', '-i', '../assets/hero-reel.mp4', '-frames:v', '1', '-vf', 'transpose=2,scale=1280:-1', 'tv.jpg'])
