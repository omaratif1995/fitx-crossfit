"""Gym equipment for the pictures. Places are (forward, left, up) like in pose.py."""
import bpy, bmesh, math
import numpy as np
from mathutils import Vector, Matrix
from athlete import toon, lin
from pose import W
made = []


def clear():
    for n in made:
        o = bpy.data.objects.get(n)
        if o: me = o.data; bpy.data.objects.remove(o); (bpy.data.meshes if isinstance(me, bpy.types.Mesh) else bpy.data.curves).remove(me)
    made.clear()


def add(name, me, mat, smooth=True):
    o = bpy.data.objects.new("prop_"+name, me); bpy.context.scene.collection.objects.link(o); made.append(o.name); me.materials.append(mat)
    if smooth and isinstance(me, bpy.types.Mesh): me.polygons.foreach_set("use_smooth", [True]*len(me.polygons))
    return o


IRON = lambda: toon("iron", "#3a4554", "#1b222d", glow=False)
WOOD = lambda: toon("wood", "#c99a63", "#9a6f42", glow=False)
STRAP = lambda: toon("strap", "#10151d", "#0a0e14", glow=False)
BAG = lambda: toon("bag", "#4b5a45", "#2f3a2c", glow=False)
BAND = lambda: toon("band", "#22d3ee", "#1597ac", glow=False)
MAT = lambda: toon("mat", "#33455f", "#2a3950", glow=False)
STEEL = lambda: toon("steel", "#4a586b", "#2c3746", glow=False)
ROPE = lambda: toon("rope", "#c9ab7a", "#957a4f", glow=False)


def tube(name, pts, r, mat, cyclic=False, smooth=True):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.use_fill_caps = True; c.resolution_u = 12
    if smooth and len(pts) > 2:
        sp = c.splines.new('NURBS'); sp.points.add(len(pts)-1); sp.order_u = 4; sp.use_endpoint_u = not cyclic; sp.use_cyclic_u = cyclic
    else: sp = c.splines.new('POLY'); sp.points.add(len(pts)-1); sp.use_cyclic_u = cyclic
    for p, q in zip(sp.points, pts): p.co = (*W(q), 1)
    return add(name, c, mat, False)


def solid(name, bm, mat, smooth=True, sub=0):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = add(name, me, mat, smooth)
    if sub: m = o.modifiers.new("s", 'SUBSURF'); m.levels = m.render_levels = sub
    return o


def ball(name, at, r, mat, squash=(1, 1, 1)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=r); o = solid(name, bm, mat); o.scale = (squash[1], squash[0], squash[2]); o.location = W(at); return o


def dome(r, h, at=(0, 0)):
    """half ball on a flat base"""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=r); bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True)
    for v in bm.verts: v.co.z = v.co.z*(h-.03)/r+.03
    o = solid("dome", bm, toon("dome", "#3f7fb0", "#28587d", glow=False)); o.location = W((at[0], at[1], 0)); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=64, radius1=r+.012, radius2=r+.012, depth=.035); o = solid("base", bm, IRON(), False); o.location = W((at[0], at[1], .0175))


def box(name, at, size, mat, turn=0, bevel=.012):
    """at = middle of the underside; size = (forward, left, up)"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x*size[1], v.co.y*size[0], (v.co.z+.5)*size[2]))
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:]+bm.verts[:], offset=bevel, segments=3, affect='EDGES', profile=.5)
    o = solid(name, bm, mat, False); o.location = W(at); o.rotation_euler.z = math.radians(turn); return o


def kettlebell(grip, down=(0, 0, -1), across=(0, 1, 0), size=1.0):
    """grip = middle of the handle, down = from the handle to the ball, across = direction of the handle bar"""
    d, a = W(down).normalized(), W(across); a = (a-d*a.dot(d)).normalized(); g = W(grip); k = size; back = lambda v: (-v.y, v.x, v.z)
    c = g+d*.150*k; bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=.098*k); o = solid("bell", bm, IRON()); o.location = c
    P = [(-.050, .105), (-.068, .060), (-.066, .018), (-.040, -.002), (0, -.004), (.040, -.002), (.066, .018), (.068, .060), (.050, .105)]; tube("handle", [back(g+a*x*k+d*y*k) for x, y in P], .0155*k, IRON())


def bar(y0, y1, at=(0, 2.35), r=.017, mat=None): return tube("bar", [(at[0], y0, at[1]), (at[0], y1, at[1])], r, mat or STEEL())
def post(fwd, left, h=2.6, r=.032): return tube("post", [(fwd, left, 0), (fwd, left, h)], r, STEEL())


def rings(places, top=3.6, face=(1, 0, 0), r=.112, strap=None):
    """wooden rings; places = middle of each ring; face = direction you look through the ring"""
    for i, p in enumerate(places):
        f = W(face).normalized(); u = Vector((0, 0, 1)); q = u.cross(f).normalized(); c = W(p); t = [c+(q*math.cos(a)+u*math.sin(a))*r for a in np.linspace(0, 2*math.pi, 25)[:-1]]; tube("ring%d" % i, [(-v.y, v.x, v.z) for v in t], .0145, WOOD(), cyclic=True)
        e = strap[i] if strap else (p[0], p[1], top); tube("strap%d" % i, [(p[0], p[1], p[2]+r+.004), e], .013, STRAP())


def mat(at=(0, 0), size=(1.9, .72), turn=0): return box("mat", (at[0], at[1], -.012), (size[0], size[1], .012), MAT(), turn, 0)


def sandbag(at, along=(0, 1, 0), length=.52, r=.135):
    a = W(along).normalized(); bm = bmesh.new(); n, k = 13, 24; rows = []; u = a.orthogonal().normalized(); v = a.cross(u)
    for i in range(n):
        t = -1+2*i/(n-1); rr = r*(1-.55*abs(t)**6); rows.append([bm.verts.new(a*t*length/2+(u*math.cos(q)+v*math.sin(q))*rr) for q in np.linspace(0, 2*math.pi, k+1)[:-1]])
    for p, q in zip(rows, rows[1:]):
        for j in range(k): bm.faces.new((p[j], q[j], q[(j+1) % k], p[(j+1) % k]))
    bm.faces.new(rows[0]); bm.faces.new(rows[-1]); o = solid("sandbag", bm, BAG(), sub=1); o.location = W(at); return o


def rower(seat):
    """rowing machine, flywheel in front; seat = forward place of the seat"""
    X = STEEL(); D = IRON(); tube("rail", [(-.82, 0, .27), (1.10, 0, .30)], .030, X, smooth=False); tube("legb", [(-.80, 0, .27), (-.80, 0, .02)], .022, X); tube("footb", [(-.80, -.22, .02), (-.80, .22, .02)], .020, D)
    tube("legf", [(1.02, 0, .30), (1.36, 0, .02)], .024, X); tube("footf", [(1.36, -.26, .02), (1.36, .26, .02)], .020, D)
    for r, d, m, n in ((.265, .15, D, "wheel"), (.205, .165, X, "wheelin"), (.05, .18, D, "hub")):
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=64, radius1=r, radius2=r, depth=d); bmesh.ops.rotate(bm, verts=bm.verts, matrix=Matrix.Rotation(math.pi/2, 3, 'Y')); o = solid(n, bm, m, False); o.location = W((1.22, 0, .44))
    tube("arm", [(1.06, .0, .52), (.98, 0, .95)], .016, X, smooth=False); box("screen", (.96, 0, .95), (.05, .17, .14), D); box("seat", (seat, 0, .315), (.24, .28, .05), D)
    for y in (-.115, .115):
        o = box("plate", (.575, y, .165), (.30, .12, .025), D); o.rotation_euler.x = math.radians(45); tube("brace", [(.60, y, .24), (.60, 0, .28)], .015, X)


def hull(P):
    P = sorted(set(map(tuple, np.round(P, 4)))); half = lambda Q: [h for h in _half(Q)]
    return half(P)[:-1]+half(P[::-1])[:-1]


def _half(Q):
    h = []
    for p in Q:
        while len(h) > 1 and (h[-1][0]-h[-2][0])*(p[1]-h[-2][1])-(h[-1][1]-h[-2][1])*(p[0]-h[-2][0]) <= 0: h.pop()
        h.append(p)
    return h


def shadow(mode=None):
    """soft-edged dark patch where the body is close to the floor"""
    if mode is False: return
    dg = bpy.context.evaluated_depsgraph_get(); P = []
    for o in bpy.data.objects:
        if o.type == 'MESH' and (o.parent or o.name.startswith("prop_")) and not o.name.startswith(("prop_mat", "prop_wall")):
            e = o.evaluated_get(dg); me = e.to_mesh(); n = len(me.vertices); a = np.empty(n*3, np.float32); me.vertices.foreach_get("co", a); a = a.reshape(-1, 3)[::7]; M = np.array(e.matrix_world); P.append(a@M[:3, :3].T+M[:3, 3]); e.to_mesh_clear()
    P = np.concatenate(P); low = P[P[:, 2] < (mode or .16)][:, :2]
    if len(low) < 5: return
    # groups that lie apart get their own patch
    cells = {}
    for p in low: cells.setdefault((round(p[0]/.09), round(p[1]/.09)), []).append(p)
    todo, groups = set(cells), []
    while todo:
        st = [todo.pop()]; g = []
        while st:
            c = st.pop(); g += cells[c]
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    q = (c[0]+dx, c[1]+dy)
                    if q in todo: todo.remove(q); st.append(q)
        groups.append(np.array(g))
    m = bpy.data.materials.get("shadow")
    if not m: m = bpy.data.materials.new("shadow"); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = t.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = lin("#141d2f"); o = t.nodes.new("ShaderNodeOutputMaterial"); t.links.new(e.outputs[0], o.inputs[0])
    for g in groups:
        if len(g) < 5: continue
        h = np.array(hull(g)); c = h.mean(0)
        if len(h) < 3: continue
        v = h-c; h = c+v*(1+.055/np.maximum(np.linalg.norm(v, axis=1), .05))[:, None]+np.array([.02, .02]); me = bpy.data.meshes.new("shadow"); z = .002 if any(n.startswith("prop_mat") for n in made) else -.0135; me.from_pydata([(x, y, z) for x, y in h], [], [list(range(len(h)))]); o = add("shadow", me, m); o.visible_shadow = False
