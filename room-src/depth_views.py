"""python3 room-src/depth_views.py ROOM.blend OUTDIR — distance maps (R,G = 16-bit, metres * 6000) and a third-size mask of the pixels where the live monitor (128) and TV (255) are really visible."""
import bpy, sys, json, os, math
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image
blend, out = sys.argv[1:3]; ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None; H = os.path.dirname(os.path.abspath(__file__)); V = json.load(open(H + '/views.json'))
bpy.ops.wm.open_mainfile(filepath=blend); s = bpy.context.scene; dg = bpy.context.evaluated_depsgraph_get()
SCREENS = {128: ((-.33, 2.1282, 1.089), .606, .342), 255: ((1.84, 2.2115, .932), 1.096, .6165)}
STEP = {'words': .25, 'dog': .3}                                                  # degrees between samples; finer where thin leaves and legs stand in front of something
# one tree for the whole room: asking the scene checks every object for every ray
co, tri, base = [], [], 0
for o in s.objects:
    if o.hide_render or o.type not in ('MESH', 'CURVE'): continue
    e = o.evaluated_get(dg); m = e.to_mesh()
    if m and len(m.polygons):
        m.calc_loop_triangles(); v_ = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('co', v_); t_ = np.empty(len(m.loop_triangles) * 3, np.int32); m.loop_triangles.foreach_get('vertices', t_); M_ = np.array(o.matrix_world)
        co.append(v_.reshape(-1, 3) @ M_[:3, :3].T + M_[:3, 3]); tri.append(t_.reshape(-1, 3) + base); base += len(m.vertices)
    e.to_mesh_clear()
T = BVHTree.FromPolygons(np.concatenate(co).tolist(), np.concatenate(tri).tolist(), all_triangles=True); print('TREE', base, flush=True); del co, tri
def ray(v, lon, lat):
    y = math.radians(v['yaw']) + lon; return Vector((math.sin(y) * math.cos(lat), math.cos(y) * math.cos(lat), math.sin(lat)))
for n, v in V.items():
    if ONLY and n not in ONLY: continue
    o = Vector(v['pos']); W, Hh = round(v['lon'] / STEP.get(n, .45)), round(v['lat'] / STEP.get(n, .45)); d = np.zeros((Hh + 1, W + 1))
    for j in range(Hh + 1):
        la = math.radians(v.get('pitch', 0) + v['lat'] / 2 - v['lat'] * j / Hh)
        for i in range(W + 1):
            r = ray(v, math.radians(-v['lon'] / 2 + v['lon'] * i / W), la); loc = T.ray_cast(o, r)[0]; d[j, i] = min(9, (loc - o).length if loc else 9)
    q = (d * 6000).astype(np.uint16); Image.fromarray(np.dstack([q >> 8, q & 255, q * 0]).astype(np.uint8)).save(f'{out}/{n}-depth.png')
    MS = 1.5 if n == 'words' else 3; w, h = int(v['lon'] * v['ppd'] / MS), int(v['lat'] * v['ppd'] / MS); m = np.zeros((h, w), np.uint8)
    for val, (c, sw, sh) in SCREENS.items():
        px = []
        for a in (-.5, .5):
            for b in (-.5, .5):
                p = Vector((c[0] + a * sw, c[1], c[2] + b * sh)) - o; lo = (math.atan2(p.x, p.y) - math.radians(v['yaw']) + math.pi) % (2 * math.pi) - math.pi; la = math.asin(p.z / p.length)
                px.append(((math.degrees(lo) / v['lon'] + .5) * w, (.5 - (math.degrees(la) - v.get('pitch', 0)) / v['lat']) * h))
        x0, x1 = max(0, int(min(p[0] for p in px)) - 3), min(w, int(max(p[0] for p in px)) + 4); y0, y1 = max(0, int(min(p[1] for p in px)) - 9), min(h, int(max(p[1] for p in px)) + 9)
        for y in range(y0, y1):
            la = math.radians(v.get('pitch', 0) + v['lat'] / 2 - v['lat'] * (y + .5) / h)
            for x in range(x0, x1):
                r = ray(v, math.radians(-v['lon'] / 2 + v['lon'] * (x + .5) / w), la)
                if r.y <= 0: continue
                t = (c[1] - o.y) / r.y; p = o + r * t
                if abs(p.x - c[0]) < sw / 2 and abs(p.z - c[2]) < sh / 2 and not T.ray_cast(o, r, t - .004)[0]: m[y, x] = val
    g = np.zeros((h, w), np.uint8)                                                 # green: what is seen through the window, where room.js lets it rain
    for y in range(h):
        la = math.radians(v.get('pitch', 0) + v['lat'] / 2 - v['lat'] * (y + .5) / h)
        for x in range(w):
            r = ray(v, math.radians(-v['lon'] / 2 + v['lon'] * (x + .5) / w), la)
            if r.x <= .05: continue
            p = o + r * ((2.76 - o.x) / r.x)
            if -.76 < p.y < 1.46 and .9 < p.z < 2.4 and (lambda q: q is None or q.x > 3)(T.ray_cast(o, r)[0]): g[y, x] = 255
    m = np.dstack([m, g, g * 0]); print('WINDOW', n, (g > 0).sum())
    Image.fromarray(m).save(f'{out}/{n}-mask.png'); print('DEPTH', n, (m > 0).sum(), flush=True)
