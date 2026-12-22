"""python3 room-src/render_moves.py ROOM.blend OUTDIR view what [samples]
   The parts of a view that move, as small crops of the same panorama: what = dog (16 of waking, 8 of wagging, 2 of a blink; the breathing is done live) or arm (3 tone-arm positions).
   Writes OUTDIR/VIEW-WHAT-NN.png and VIEW-WHAT.json (the crop, as a fraction of the panorama)."""
import bpy, sys, os, math, json
from mathutils import Vector
sys.argv, args = [sys.argv[0]] + [sys.argv[1], sys.argv[2], '', '1', sys.argv[5] if len(sys.argv) > 5 else '24'], sys.argv
H = os.path.dirname(os.path.abspath(__file__)); view, what = args[3], args[4]; out = args[2]
exec(open(H + '/render_views.py').read().split('for n in names')[0]); exec(open(H + '/dog.py').read().split('def pose')[1].join(['def pose', '']))
v = V[view]; R = math.radians; co.location = v['pos']; co.rotation_euler = (R(90), 0, R(-v['yaw'])); cam.type = 'PANO'; cam.panorama_type = 'EQUIRECTANGULAR'; a, b, p = R(v['lon'] / 2), R(v['lat'] / 2), R(v['pitch'])
cam.longitude_min, cam.longitude_max, cam.latitude_min, cam.latitude_max = -a, a, p - b, p + b; Q = 1.5 if view == 'home' else 1; W, Hh = int(v['lon'] * v['ppd'] * Q), int(v['lat'] * v['ppd'] * Q); s.render.resolution_x, s.render.resolution_y = W, Hh; s.render.resolution_percentage = 100
if what == 'dog':
    root = [o for o in bpy.data.objects if o.name.startswith('DOG')]; up = dict(lift=1, eyes=1, ear=1, turn=-18, tilt=6); sm = lambda a, b, v: (lambda k: k * k * (3 - 2 * k))(max(0, min(1, (v - a) / (b - a))))
    frames = [dict(lift=sm(.05, 1, e), eyes=sm(.0, .45, e), ear=sm(0, .8, e), turn=-18 * sm(.1, 1, e), tilt=6 * sm(.4, 1, e)) for e in [k / 15 for k in range(16)]]
    frames += [dict(up, wag=math.sin(k / 8 * math.tau)) for k in range(8)] + [dict(up, eyes=.5), dict(up, eyes=.05)]
    act = lambda f: pose(**f); pad = 26
else:
    for o in bpy.data.objects:
        if o.name.startswith('DOG') or (o.parent and o.parent.name.startswith('DOG')): o.hide_render = True
    arm = bpy.data.objects['TONEARM']; root = list(arm.children); frames = [-20, -28, -36]
    def act(f): arm.rotation_euler[2] = R(f)
    pad = 10
px = []
for f in ([frames[0], frames[15], frames[18], frames[22]] if what == 'dog' else [0] + frames):
    act(f); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    for o in root:
        if o.type not in ('MESH', 'CURVE'): continue
        e_ = o.evaluated_get(dg); pts = [w_.co.copy() for w_ in e_.to_mesh().vertices]; e_.to_mesh_clear()          # not bound_box: for curves that is a made-up unit cube
        for c in pts[::3]:
            q = o.matrix_world @ c - co.location; lo = (math.atan2(q.x, q.y) - R(v['yaw']) + math.pi) % math.tau - math.pi; la = math.asin(q.z / q.length); px.append(((math.degrees(lo) / v['lon'] + .5) * W, (.5 - (math.degrees(la) - v['pitch']) / v['lat']) * Hh))
x0, x1 = (int(min(q[0] for q in px)) - pad) // 8 * 8, (int(max(q[0] for q in px)) + pad) // 8 * 8 + 8; y0, y1 = (int(min(q[1] for q in px)) - pad) // 8 * 8, min(Hh, (int(max(q[1] for q in px)) + pad) // 8 * 8 + 8)
s.render.use_border = s.render.use_crop_to_border = True; s.render.border_min_x, s.render.border_max_x = (x0 + .1) / W, (x1 + .1) / W; s.render.border_min_y, s.render.border_max_y = 1 - (y1 - .1) / Hh, 1 - (y0 - .1) / Hh
json.dump(dict(box=[x0 / W, y0 / Hh, (x1 - x0) / W, (y1 - y0) / Hh], n=len(frames)), open(f'{out}/{view}-{what}.json', 'w')); s.render.resolution_percentage = min(100, round(76000 / (x1 - x0)));          # pack.py keeps no more than 760 px
print('CROP', view, what, x1 - x0, y1 - y0, flush=True); s.render.use_persistent_data = False; s.render.image_settings.file_format = 'PNG'; s.cycles.seed = 3
for k, f in sorted(enumerate(frames), key=lambda q: q[0] not in (0, 15, 25)):          # the telling ones first
    if os.path.exists(f'{out}/{view}-{what}-{k:02d}.png') and '--again' not in args: continue
    act(f); s.render.filepath = f'{out}/{view}-{what}-{k:02d}.png'; bpy.ops.render.render(write_still=True); print('MOVE', view, what, k, flush=True)
