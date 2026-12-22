"""python3 room-src/pack.py RENDERDIR — turns the finished renders into the files room.js loads (assets/room/)."""
import os, sys, json
from PIL import Image, ImageFilter
src, out = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'room'); os.makedirs(out, exist_ok=True)
V = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'views.json')))
for n in 'home work off about words toolkit contact nift paint player dog e30'.split():
    if not os.path.exists(f'{src}/{n}.png'): print('not rendered yet:', n); continue
    im = Image.open(f'{src}/{n}.png').convert('RGB'); im.save(f'{out}/{n}-hd.webp', quality=80, method=6)      # only fetched when somebody zooms in
    w = int(V[n]['lon'] * V[n]['ppd']); im = im.resize((w, int(V[n]['lat'] * V[n]['ppd'])), Image.LANCZOS); im.save(f'{out}/{n}.webp', quality=84, method=6)
    w = 2800 if n == 'home' else 1500; im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(f'{out}/{n}-m.webp', quality=80, method=6)   # phones
    Image.open(f'{src}/{n}-depth.png').save(f'{out}/{n}-depth.png', optimize=True)
    Image.open(f'{src}/{n}-mask.png').point(lambda v: 255 if v else 0).filter(ImageFilter.GaussianBlur(1)).save(f'{out}/{n}-mask.png', optimize=True)      # soft edge, so the live screens are not stepped

# the moving parts (render_moves.py): every frame of a view on one sheet, plus moves.js, which tells room.js where they go
moves = {}
for view, what in (('home', 'dog'), ('dog', 'dog'), ('player', 'arm')):
    if not os.path.exists(f'{src}/{view}-{what}.json'): print('no movement yet:', view); continue
    m = json.load(open(f'{src}/{view}-{what}.json')); n = m['n']
    if not all(os.path.exists(f'{src}/{view}-{what}-{i:02d}.png') for i in range(n)): print('still rendering:', view, what); continue
    cols = 5 if n > 5 else n; rows = -(-n // cols); f0 = Image.open(f'{src}/{view}-{what}-00.png'); w, h = f0.size
    if view != 'home' and w > 760: k = 760 / w; w, h = 760, round(h * k)                 # a sheet over 4096 px will not load on some phones
    sheet = Image.new('RGB', (w * cols, h * rows))
    for i in range(n): sheet.paste(Image.open(f'{src}/{view}-{what}-{i:02d}.png').convert('RGB').resize((w, h), Image.LANCZOS), (i % cols * w, i // cols * h))
    sheet.save(f'{out}/{view}-{what}.webp', quality=82, method=6); sheet.resize((sheet.width * 5 // 9, sheet.height * 5 // 9), Image.LANCZOS).save(f'{out}/{view}-{what}-m.webp', quality=78, method=6)
    moves[view] = dict(what=what, box=[round(q, 6) for q in m['box']], cols=cols, rows=rows)
open(f'{out}/moves.js', 'w').write('// written by room-src/pack.py\nexport const MOVES = ' + json.dumps(moves) + ';\n')
