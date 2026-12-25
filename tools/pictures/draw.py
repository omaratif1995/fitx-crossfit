"""Draws the exercise cards: blender -b --python draw.py -- <out folder> <card names or all> [quick]
Each card is one or two poses from cards.py on the app's dark background, joined by the lime arrow."""
import bpy, os, sys, math, time
import numpy as np
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import athlete, pose, props, cards
from athlete import lin, LINE
args = sys.argv[sys.argv.index("--")+1:]; OUT = args[0]; quick = "quick" in args; names = [a for a in args[1:] if a != "quick"]
if names == ["all"]: names = list(cards.CARDS)
SC = .5 if quick else 1.   # drafts: half size, coarse mesh
WPX, HPX = int(1440*SC), int(810*SC); TMP = os.path.join(OUT, "_pose.png"); os.makedirs(OUT, exist_ok=True)
rig = athlete.build(); A = pose.Athlete(rig); s = bpy.context.scene

s.render.engine = 'BLENDER_EEVEE'; s.render.film_transparent = True; s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.eevee.taa_render_samples = 6 if quick else 24; s.render.use_simplify = quick; s.render.simplify_subdivision_render = s.render.simplify_subdivision = 0 if quick else 6
s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.resolution_percentage = 100
s.render.use_freestyle = True; vl = s.view_layers[0]; fs = vl.freestyle_settings; fs.crease_angle = math.radians(100)
for l in list(fs.linesets): fs.linesets.remove(l)
def lines(name, thick, **on):
    l = fs.linesets.new(name)
    for k in ("select_silhouette", "select_border", "select_crease", "select_contour", "select_external_contour", "select_material_boundary", "select_edge_mark", "select_ridge_valley", "select_suggestive_contour"): setattr(l, k, k in on)
    st = l.linestyle or bpy.data.linestyles.new(name); l.linestyle = st; st.color = lin(LINE)[:3]; st.thickness = thick*SC; st.caps = 'ROUND'; st.use_chaining = True; st.use_length_min = True; st.length_min = 16*SC; st.thickness_position = 'CENTER'; return l
lines("inner", 2.6, select_silhouette=1, select_border=1, select_material_boundary=1); lines("outer", 4.6, select_external_contour=1)
cam = bpy.data.cameras.new("cam"); cam.type = 'ORTHO'; cam.clip_start = .01; cam.clip_end = 60; co = bpy.data.objects.new("cam", cam); s.collection.objects.link(co); s.camera = co


def shot(p, card):
    """one pose -> RGBA picture; the floor point (0,0,0) lands at a fixed place"""
    props.clear(); A.reset(); p["do"](A); A.upd(); low = pose.below_floor(); print("   FLOOR", low) if low else None; pose.paint(p.get("glow", card.get("glow", ())))
    turn, tilt = p.get("turn", card.get("turn", 55)), card.get("tilt", 7); H = card.get("height", 2.15); d = Vector((-math.sin(math.radians(turn)), -math.cos(math.radians(turn)), 0))
    d = Matrix.Rotation(math.radians(0), 3, 'Z') @ d; cd = (d*math.cos(math.radians(tilt))+Vector((0, 0, math.sin(math.radians(tilt))))).normalized(); q = cd.to_track_quat('Z', 'Y'); right, up = q @ Vector((1, 0, 0)), q @ Vector((0, 1, 0))
    wpx = int(p.get("wpx", 960)*SC); s.render.resolution_x, s.render.resolution_y = wpx, HPX; ppm = HPX/H; cam.sensor_fit = 'HORIZONTAL'; cam.ortho_scale = wpx/ppm; c = p.get("center", (0, 0, 0)); c = pose.W((c[0], c[1], 0))
    floor = card.get("floor", .115); co.location = c+up*(H*(.5-floor))+cd*20; co.rotation_euler = q.to_euler()
    sun = (cd*.55+up*.62-right*.52).normalized()
    for m in bpy.data.materials:
        if m.node_tree and "sun" in m.node_tree.nodes: m.node_tree.nodes["sun"].inputs[1].default_value = sun
    if card.get("shadow", True): props.shadow(p.get("shadow"))
    s.render.filepath = TMP; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(TMP, check_existing=False); a = np.empty(wpx*HPX*4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(HPX, wpx, 4), right, up, ppm


def blur(a, r):
    k = np.exp(-.5*(np.arange(-3*r, 3*r+1)/r)**2); k /= k.sum()
    for ax in (0, 1): a = np.apply_along_axis(lambda v: np.convolve(v, k, 'same'), ax, a)
    return a


def hexa(h): return np.array([int(h[i:i+2], 16)/255 for i in (1, 3, 5)], np.float32)


def arrow(img, p0, p1, bow):
    """tapered bent arrow, pixels from the bottom left"""
    p0, p1 = np.array(p0, float), np.array(p1, float); d = p1-p0; n = np.array([-d[1], d[0]]); m = (p0+p1)/2+n*bow; t = np.linspace(0, 1, 90)[:, None]; C = (1-t)**2*p0+2*t*(1-t)*m+t*t*p1; e = (p1-m)/np.linalg.norm(p1-m); hl, hw = 44*SC, 25*SC; tip = p1; base = tip-e*hl
    keep = [i for i in range(90) if (C[i]-base)@e < 2]; C = C[keep]; w = np.linspace(1.2, 7.5, len(C))*SC; Y, X = np.mgrid[0:HPX, 0:WPX].astype(np.float32); x0, x1 = int(min(C[:, 0].min(), tip[0])-60), int(max(C[:, 0].max(), tip[0])+60); y0, y1 = int(min(C[:, 1].min(), tip[1])-60), int(max(C[:, 1].max(), tip[1])+60)
    x0, y0 = max(x0, 0), max(y0, 0); X, Y = X[y0:y1, x0:x1], Y[y0:y1, x0:x1]; a = np.zeros(X.shape, np.float32)
    for c, r in zip(C, w): a = np.maximum(a, np.clip(r+.5-np.hypot(X-c[0], Y-c[1]), 0, 1))
    u = (X-base[0])*e[0]+(Y-base[1])*e[1]; v = np.abs(-(X-base[0])*e[1]+(Y-base[1])*e[0]); a = np.maximum(a, np.clip(np.minimum((hw*(1-u/hl)-v)*.87, u+9*SC*(v/hw))+.5, 0, 1)*(v < hw+1))
    full = np.zeros((HPX, WPX), np.float32); full[y0:y1, x0:x1] = a; return full


def draw(name):
    card = cards.CARDS[name]; ps = card["poses"]; floor = card.get("floor", .115); fy = int(floor*HPX); hor = fy+int(card.get("horizon", .052)*HPX)
    img = np.ones((HPX, WPX, 3), np.float32)*hexa("#17223a"); yy = np.linspace(0, 1, HPX)[:, None, None]; img = img*(1.04-.12*yy); img[:max(hor, 0)] = hexa("#22304a"); over = np.zeros((HPX, WPX), np.float32); xs = card.get("x", (.25, .75) if len(ps) == 2 else (.5,))
    for p, x in zip(ps, xs):
        a, right, up, ppm = shot(p, card); w = a.shape[1]; x0 = int(x*WPX-w/2); l, r = max(0, x0), min(WPX, x0+w); q = a[:, l-x0:r-x0]; al = q[..., 3:]; img[:, l:r] = img[:, l:r]*(1-al)+q[..., :3]*al
        lim = (np.abs(q[..., 0]-.784) < .10) & (q[..., 1] > .9) & (q[..., 2] < .35) & (q[..., 3] > .9); over[:, l:r] = np.maximum(over[:, l:r]*(1-q[..., 3]), lim.astype(np.float32))
    halo = blur(over[::3, ::3], int(6*SC)); halo = np.repeat(np.repeat(halo, 3, 0), 3, 1)[:HPX, :WPX]
    ar = card.get("arrow", [((.43, .60), (.57, .60), .22)] if len(ps) == 2 else [])
    for p0, p1, bow in ar:
        m = arrow(img, (p0[0]*WPX, p0[1]*HPX), (p1[0]*WPX, p1[1]*HPX), bow); h2 = blur(m[::3, ::3], max(2, int(5*SC))); h2 = np.repeat(np.repeat(h2, 3, 0), 3, 1)[:HPX, :WPX]
        img = img*(1-m[..., None])+hexa("#c8ff2e")*m[..., None]; halo = halo+h2*(1-m)*.9
    img = 1-(1-img)*(1-np.clip(halo*.55, 0, .6)[..., None]*hexa("#c8ff2e")*(1-over[..., None])); px = np.ones((HPX, WPX, 4), np.float32); px[..., :3] = np.clip(img, 0, 1)
    im = bpy.data.images.new("card", WPX, HPX); im.pixels.foreach_set(px.ravel()); im.file_format = 'PNG'; im.filepath_raw = os.path.join(OUT, name+".png"); im.save()
    if not quick:
        im.scale(1080, 608); st = s.render.image_settings; st.file_format = 'WEBP'; st.color_mode = 'RGB'; st.quality = 82; im.save_render(os.path.join(OUT, name+".webp"), scene=s); st.file_format = 'PNG'; st.color_mode = 'RGBA'
    bpy.data.images.remove(im)


for n in names:
    t = time.time(); print("CARD", n, flush=True); draw(n); print("DONE %s %.1fs" % (n, time.time()-t), flush=True)
if os.path.exists(TMP): os.remove(TMP)
