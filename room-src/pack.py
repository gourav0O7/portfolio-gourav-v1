"""python3 room-src/pack.py RENDERDIR — turns the finished renders into the files room.js loads (assets/room/)."""
import os, sys
from PIL import Image, ImageFilter
src, out = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'room'); os.makedirs(out, exist_ok=True)
for n in 'home work off about words toolkit contact nift dog shoes watch shuttle e30'.split():
    if not os.path.exists(f'{src}/{n}.png'): print('not rendered yet:', n); continue
    im = Image.open(f'{src}/{n}.png').convert('RGB'); im.save(f'{out}/{n}.webp', quality=84, method=6)
    w = 2800 if n == 'home' else 1500; im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(f'{out}/{n}-m.webp', quality=80, method=6)   # phones
    Image.open(f'{src}/{n}-depth.png').save(f'{out}/{n}-depth.png', optimize=True)
    Image.open(f'{src}/{n}-mask.png').point(lambda v: 255 if v else 0).filter(ImageFilter.GaussianBlur(1)).save(f'{out}/{n}-mask.png', optimize=True)      # soft edge, so the live screens are not stepped
