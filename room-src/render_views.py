"""python3 room-src/render_views.py ROOM.blend OUTDIR view[,view] [scale] [samples]
   Each view is a slice of an equirectangular panorama plus its depth, taken from the camera spots in views.json."""
import bpy, sys, json, os, math
blend, out, names = sys.argv[1:4]; scale = float(sys.argv[4]) if len(sys.argv) > 4 else 1; spp = int(sys.argv[5]) if len(sys.argv) > 5 else 96
V = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'views.json')))
bpy.ops.wm.open_mainfile(filepath=blend); s = bpy.context.scene
s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .04; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
c.max_bounces = 7; c.diffuse_bounces = 4; c.glossy_bounces = 3; c.transmission_bounces = 4; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 6
s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .55
s.render.use_simplify = True; s.render.simplify_subdivision_render = 2; c.texture_limit_render = '2048'      # keeps a render under a few GB
for p in bpy.data.particles: p.render_step = 3                                 # 8 segments to a hair, not 32: the same picture for a quarter of the memory
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); s.collection.objects.link(co); s.camera = co; s.render.use_persistent_data = False
for n in names.split(','):
    for o in bpy.data.objects:                                                 # the coat is half the memory, and only these two can see it
        p_ = o
        while p_.parent: p_ = p_.parent
        if p_.name == 'DOG': o.hide_render = n not in ('home', 'dog')
    v = V[n]; co.location = v['pos']; co.rotation_euler = (math.radians(90), 0, math.radians(-v['yaw']))       # yaw 0 looks at +y, positive turns right
    if v.get('persp'):
        cam.type = 'PERSP'; cam.lens_unit = 'FOV'; cam.angle = math.radians(v['persp']); co.rotation_euler[0] += math.radians(v.get('pitch', 0)); s.render.resolution_x, s.render.resolution_y = int(1440 * scale), int(810 * scale)
    else:
        cam.type = 'PANO'; cam.panorama_type = 'EQUIRECTANGULAR'; a, b = math.radians(v['lon'] / 2), math.radians(v['lat'] / 2); p = math.radians(v.get('pitch', 0))
        cam.longitude_min, cam.longitude_max, cam.latitude_min, cam.latitude_max = -a, a, p - b, p + b
        s.render.resolution_x, s.render.resolution_y = int(v['lon'] * v['ppd'] * scale), int(v['lat'] * v['ppd'] * scale)
    s.render.resolution_percentage = 100; s.render.image_settings.file_format = 'PNG'; s.render.filepath = os.path.join(out, n + '.png'); bpy.ops.render.render(write_still=True); print('DONE', n, flush=True)
