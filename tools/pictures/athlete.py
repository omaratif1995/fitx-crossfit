"""The athlete of the exercise pictures: a neutral MakeHuman body (MPFB add-on, results are CC0) with shirt, shorts, shoes and hair.
He is nobody's likeness. Units are metres; he faces -Y, his left is +X."""
import bpy, bmesh, math
import numpy as np
from mathutils import Vector, Matrix
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.targetservice import TargetService

SKIN, SKIN2, HAIR, SHIRT, SHIRT2 = "#f2b48e", "#cf8a64", "#2e221d", "#3b4a5c", "#27333f"
SHORTS, SHORTS2, SHOE, SHOE2, LINE, LIME = "#1d232c", "#11151b", "#2c3644", "#161c25", "#0a0e15", "#c8ff2e"


def lin(h):
    c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]
    return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)


def toon(name, light, dark, glow=True, edge=.02):
    """two flat tones from a fixed light, darker in the folds; the point attribute "glow" turns the surface lime"""
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new
    N = lambda k, **p: (lambda n: [setattr(n, a, b) for a, b in p.items()] and n or n)(t.nodes.new(k))
    geo = N("ShaderNodeNewGeometry"); dot = N("ShaderNodeVectorMath", operation='DOT_PRODUCT'); dot.name = "sun"; dot.inputs[1].default_value = (0, 0, 1); L(geo.outputs["Normal"], dot.inputs[0])
    ao = N("ShaderNodeAmbientOcclusion"); ao.inputs["Distance"].default_value = .10
    mul = N("ShaderNodeMath", operation='MULTIPLY_ADD'); L(ao.outputs["AO"], mul.inputs[0]); mul.inputs[1].default_value = .7; mul.inputs[2].default_value = -.52
    add = N("ShaderNodeMath", operation='ADD'); L(dot.outputs["Value"], add.inputs[0]); L(mul.outputs[0], add.inputs[1])
    st = N("ShaderNodeMapRange", interpolation_type='SMOOTHSTEP'); L(add.outputs[0], st.inputs[0]); st.inputs[1].default_value = .02-edge; st.inputs[2].default_value = .02+edge
    mix = N("ShaderNodeMix", data_type='RGBA'); L(st.outputs[0], mix.inputs[0]); mix.inputs[6].default_value = lin(dark); mix.inputs[7].default_value = lin(light); out = mix.outputs[2]
    if glow:
        at = N("ShaderNodeAttribute", attribute_name="glow"); g = N("ShaderNodeMapRange", interpolation_type='SMOOTHSTEP'); L(at.outputs["Fac"], g.inputs[0]); g.inputs[1].default_value = .30; g.inputs[2].default_value = .62
        tone = N("ShaderNodeMix", data_type='RGBA'); L(st.outputs[0], tone.inputs[0]); tone.inputs[6].default_value = lin("#9fd41c"); tone.inputs[7].default_value = lin(LIME)
        m2 = N("ShaderNodeMix", data_type='RGBA'); L(g.outputs[0], m2.inputs[0]); L(out, m2.inputs[6]); L(tone.outputs[2], m2.inputs[7]); out = m2.outputs[2]
    em = N("ShaderNodeEmission"); L(out, em.inputs[0]); o = N("ShaderNodeOutputMaterial"); L(em.outputs[0], o.inputs[0])
    return m


def build():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    macro = TargetService.get_default_macro_info_dict()
    macro.update(gender=1.0, age=.5, muscle=.80, weight=.42, height=.55, proportions=.95); macro["race"] = {"african": .1, "asian": .1, "caucasian": .8}
    body = HumanService.create_human(macro_detail_dict=macro)
    for k, w in {"torso-vshape-incr": .3, "head-age-decr": .2, "chin-prominent-incr": .3, "nose-scale-vert-decr": .1}.items():
        p = TargetService.target_full_path(k)
        if p: TargetService.load_target(body, p, weight=w)
    TargetService.bake_targets(body); rig = HumanService.add_builtin_rig(body, "game_engine"); rig.name = "rig"; bpy.context.view_layer.update()
    for m in list(body.modifiers): body.modifiers.remove(m)
    J = {b.name: b.head_local.copy() for b in rig.data.bones}
    gi = {g.name: g.index for g in body.vertex_groups}; bones = set(J)
    n = len(body.data.vertices); W = {}
    for key in ("body", "helper-tights", "scalp", "helper-l-eye", "helper-r-eye", "lips", "ears"):
        a = np.zeros(n, bool); i = gi[key]
        for v in body.data.vertices:
            if any(g.group == i and g.weight > .5 for g in v.groups): a[v.index] = True
        W[key] = a

    def part(name, keep, mat, cuts=(), push=None, smooth=0, sub=2, only=None):
        """copy the chosen vertices, cut clean hems, move outwards along the normals"""
        o = body.copy(); o.data = body.data.copy(); o.name = name; bpy.context.scene.collection.objects.link(o)
        bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table()
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not keep[v.index]], context='VERTS')
        for point, normal, where in cuts:   # everything on the normal's side goes away
            point, normal = Vector(point), Vector(normal)
            fs = [f for f in bm.faces if where(f.calc_center_median())]
            geom = list({e for f in fs for e in f.verts} | {e for f in fs for e in f.edges} | set(fs))
            bmesh.ops.bisect_plane(bm, geom=geom, plane_co=point, plane_no=normal, dist=1e-5)
            bad = [f for f in bm.faces if where(f.calc_center_median()) and (f.calc_center_median()-point).dot(normal) > 0]
            bmesh.ops.delete(bm, geom=bad, context='FACES')
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
        for _ in range(smooth): bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if not v.is_boundary], factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
        bm.normal_update()
        if push:
            new = [v.co + v.normal*push(v.co, v.normal) for v in bm.verts]
            for v, c in zip(bm.verts, new): v.co = c
        bm.to_mesh(o.data); bm.free()
        if name in ("skin", "shirt", "shorts"):   # finer mesh, so the muscle patches get clean edges
            m = o.modifiers.new("fine", 'SUBSURF'); m.levels = 1; bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.remove(m); o.data = me; sub = 0   # line drawing gets very slow on finer meshes
        finish(o, mat, sub); return o

    def finish(o, mat, sub):
        o.data.materials.clear(); o.data.materials.append(mat)
        o.data.polygons.foreach_set("material_index", [0]*len(o.data.polygons)); o.data.polygons.foreach_set("use_smooth", [True]*len(o.data.polygons))
        for g in [g for g in o.vertex_groups if g.name not in bones]: o.vertex_groups.remove(g)
        co = np.empty(len(o.data.vertices)*3, np.float32); o.data.vertices.foreach_get("co", co); at = o.data.attributes.new("rest", 'FLOAT_VECTOR', 'POINT'); at.data.foreach_set("vector", co)
        no = np.empty(len(o.data.vertices)*3, np.float32); o.data.vertices.foreach_get("normal", no); at = o.data.attributes.new("rnor", 'FLOAT_VECTOR', 'POINT'); at.data.foreach_set("vector", no)
        o.data.attributes.new("glow", 'FLOAT', 'POINT')
        a = o.modifiers.new("rig", 'ARMATURE'); a.object = rig; a.use_deform_preserve_volume = o.name in ("skin",)
        s = o.modifiers.new("sub", 'SUBSURF'); s.levels = s.render_levels = sub; o.parent = rig

    ankle = J["foot_l"].z
    # shirt: sleeves to the middle of the upper arm, loose hem over the shorts, round neck
    cuts = []
    for s, x in (("l", 1), ("r", -1)):
        a, b = J["upperarm_"+s], J["lowerarm_"+s]; d = (b-a).normalized(); cuts.append((a+(b-a)*.62, d, lambda c, x=x: c.x*x > .20 and c.z < 1.60))
    hem = J["thigh_l"].z-.045
    cuts += [((0, 0, hem), (0, 0, -1), lambda c: abs(c.x) < .30 and c.z < 1.2), ((0, -.02, J["neck_01"].z-.012), (0, -.36, 1), lambda c: abs(c.x) < .20 and c.z > 1.35)]
    def shirt(c, nn):
        arm = max(0., (abs(c.x)-.21)/.12); low = max(0., min(1., (1.30-c.z)/.32)); return .011+.010*min(arm, 1.)+.015*low
    part("shirt", W["helper-tights"], toon("shirt", SHIRT, SHIRT2), cuts, shirt, smooth=5)
    knee = J["calf_l"].z
    def shorts(c, nn): return .004+.028*max(0., min(1., (hem+.02-c.z)/.30))
    legs = W["helper-tights"].copy()
    for v in body.data.vertices:
        if abs(v.co.x) > .30: legs[v.index] = False
    part("shorts", legs, toon("shorts", SHORTS, SHORTS2), [((0, 0, knee+.115), (0, 0, -1), lambda c: c.z < 1.0 and abs(c.x) < .4), ((0, 0, hem+.21), (0, 0, 1), lambda c: c.z > .95)], shorts, smooth=5)
    keep = W["body"].copy()
    for v in body.data.vertices:
        c = v.co; q = "l" if c.x > 0 else "r"; a, b = J["upperarm_"+q], J["lowerarm_"+q]; t = (c-a).dot(b-a)/(b-a).length_squared
        if (abs(c.x) > .085 and 1.2 < c.z < J["neck_01"].z-.035 and t < .50) or (abs(c.x) < .24 and hem-.30 < c.z < J["neck_01"].z-.085) or (abs(c.x) >= .15 and c.z > 1.0 and t < .50 and abs(c.x) < .40 and c.z < J["neck_01"].z-.04) or (knee+.23 < c.z < hem and abs(c.x) < .30): keep[v.index] = False
    part("skin", keep, toon("skin", SKIN, SKIN2), cuts=[((0, 0, ankle+.02), (0, 0, -1), lambda c: c.z < .3)])
    ztop = max(body.data.vertices[i].co.z for i in np.where(W["scalp"])[0])
    def hair(c, nn): return .004+.017*max(0., min(1., (c.z-(ztop-.115))/.07))+(.007 if c.y < -.05 and c.z > ztop-.05 else 0)
    part("hair", W["scalp"], toon("hair", HAIR, "#1b1310"), push=hair, smooth=2)
    part("eyes", W["helper-l-eye"] | W["helper-r-eye"], eye_material(J, body, W), sub=1)
    face(body, rig, W, finish)
    for s, x in (("l", 1), ("r", -1)): shoe(body, rig, J, s, x, W, finish)
    bpy.data.objects.remove(body)
    return rig


def eye_material(J, body, W):
    m = toon("eye", "#f4f1ec", "#cfc8c0", glow=False); t = m.node_tree; em = next(n for n in t.nodes if n.type == 'EMISSION'); src = em.inputs[0].links[0].from_socket
    at = t.nodes.new("ShaderNodeAttribute"); at.attribute_name = "rnor"; sep = t.nodes.new("ShaderNodeSeparateXYZ"); t.links.new(at.outputs["Vector"], sep.inputs[0])
    lt = t.nodes.new("ShaderNodeMath"); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = -.80; t.links.new(sep.outputs["Y"], lt.inputs[0])
    mx = t.nodes.new("ShaderNodeMix"); mx.data_type = 'RGBA'; t.links.new(lt.outputs[0], mx.inputs[0]); t.links.new(src, mx.inputs[6]); mx.inputs[7].default_value = lin("#2a1c16"); t.links.new(mx.outputs[2], em.inputs[0]); return m


def ribbon(name, pts, width, body, W, mat, finish):
    """a flat drawn line that lies on the face; pts are (x, z)"""
    from mathutils.bvhtree import BVHTree
    keep = W["body"]; polys = [p.vertices[:] for p in body.data.polygons if all(keep[i] for i in p.vertices)]; tree = BVHTree.FromPolygons([v.co for v in body.data.vertices], polys)
    V, F = [], []
    for i, (x, z, w) in enumerate(pts):
        a, b = pts[max(i-1, 0)], pts[min(i+1, len(pts)-1)]; d = Vector((b[0]-a[0], b[1]-a[1])).normalized(); n = Vector((-d.y, d.x))
        for s in (-1, 0, 1):
            px, pz = x+n.x*w*width*s, z+n.y*w*width*s; hit = tree.ray_cast(Vector((px, -.5, pz)), Vector((0, 1, 0)))
            V.append(hit[0]+hit[1]*(.0022 if s == 0 else .0008) if hit[0] else Vector((px, -.12, pz)))
        if i: k = 3*i; F += [(k-3, k-2, k+1, k), (k-2, k-1, k+2, k+1)]
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); g = o.vertex_groups.new(name="head"); g.add(list(range(len(V))), 1, 'REPLACE'); finish(o, mat, 1)


def face(body, rig, W, finish):
    V = body.data.vertices; dark = toon("brow", "#2a1e19", "#2a1e19", glow=False); lip = toon("lip", "#a85e48", "#a85e48", glow=False)
    for s, k in ((1, "helper-l-eye"), (-1, "helper-r-eye")):
        e = np.array([V[i].co[:] for i in np.where(W[k])[0]]); c = e.mean(0); r = (e[:, 0].max()-e[:, 0].min())/2
        ribbon("brow%d" % s, [(c[0]+s*r*u, c[2]+r*v, w) for u, v, w in ((-1.0, 1.35, .7), (-.4, 1.62, 1), (.4, 1.72, .9), (1.1, 1.50, .6), (1.55, 1.18, .2))], .0042, body, W, dark, finish)
        ribbon("lid%d" % s, [(c[0]+s*r*u, c[2]+r*v, w) for u, v, w in ((-.95, .02, .3), (-.5, .42, .8), (0, .58, 1), (.55, .45, 1), (1.05, .06, .7))], .0016, body, W, dark, finish)
    l = np.array([V[i].co[:] for i in np.where(W["lips"])[0]]); hx = l[:, 0].max(); z = (l[:, 2].max()*.45+l[:, 2].min()*.55)
    ribbon("mouth", [(hx*u, z+.0015*abs(u), w) for u, w in ((-.95, .3), (-.5, .8), (0, 1), (.5, .8), (.95, .3))], .0016, body, W, lip, finish)


def shoe(body, rig, J, s, x, W, finish):
    """a trainer: the hull of the foot, rounded, with a sole"""
    a, b = J["foot_"+s], J["ball_"+s]; P = [v.co.copy() for v in body.data.vertices if W["body"][v.index] and v.co.z < a.z+.035 and v.co.x*x > 0]
    top = max(p.z for p in P); y0, y1 = min(p.y for p in P), max(p.y for p in P); bm = bmesh.new()
    # outline of the foot in slices from heel to toe
    ring, slices, rows = 16, 15, []
    for i in range(slices):
        t = i/(slices-1); y = y1+(y0-y1)*t; near = [p for p in P if abs(p.y-y) < .016] or [min(P, key=lambda p: abs(p.y-y))]
        xa, xb = min(p.x for p in near), max(p.x for p in near); zt = max(p.z for p in near); cx = (xa+xb)/2; hw = (xb-xa)/2+.007; zt = min(zt, top)+.004
        if t == 0: hw *= .74; zt = min(zt, a.z+.022)
        if t == 1: hw *= .60; zt = max(zt*.62, .034)
        yy = y+(.010 if t == 0 else -.012 if t == 1 else 0); row = []
        for k in range(ring):
            an = 2*math.pi*k/ring; c, sn = math.cos(an), math.sin(an); q = .62
            px = cx+hw*math.copysign(abs(c)**q, c); pz = (zt-.012)/2+(zt+.012)/2*math.copysign(abs(sn)**(.80 if sn > 0 else .45), sn); row.append(bm.verts.new((px, yy, pz)))
        rows.append(row)
    for r0, r1 in zip(rows, rows[1:]):
        for k in range(ring): bm.faces.new((r0[k], r0[(k+1) % ring], r1[(k+1) % ring], r1[k]))
    bm.faces.new(rows[0]); bm.faces.new(rows[-1][::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("shoe_"+s); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new("shoe_"+s, me); bpy.context.scene.collection.objects.link(o)
    f, g = o.vertex_groups.new(name="foot_"+s), o.vertex_groups.new(name="ball_"+s)
    for v in me.vertices:
        w = max(0., min(1., (b.y+.012-v.co.y)/.03)); f.add([v.index], 1-w, 'REPLACE'); g.add([v.index], w, 'REPLACE')
    m = toon("shoe", SHOE, SHOE2); finish(o, m, 2)
    # laces: short light strips across the instep
    V, F = [], []
    for i in (6, 7, 8, 9):
        r0 = [Vector(me.vertices[i*ring+k].co) for k in (2, 3, 4, 5, 6)]; r1 = [Vector(me.vertices[(i+1)*ring+k].co) for k in (2, 3, 4, 5, 6)]; n = len(V)
        for u in (.30, .62):
            for p, q in zip(r0, r1): V.append(p.lerp(q, u)+Vector((0, -.001, .0045)))
        F += [(n+k, n+k+1, n+k+6, n+k+5) for k in range(4)]
    lm = bpy.data.meshes.new("lace_"+s); lm.from_pydata(V, [], F); l = bpy.data.objects.new("lace_"+s, lm); bpy.context.scene.collection.objects.link(l); g = l.vertex_groups.new(name="foot_"+s); g.add(list(range(len(V))), 1, 'REPLACE'); finish(l, toon("lace", "#8794a6", "#6b788a", glow=False), 1)
    if not m.get("sole"):
        m["sole"] = 1; t = m.node_tree; em = next(n for n in t.nodes if n.type == 'EMISSION'); src = em.inputs[0].links[0].from_socket; at = t.nodes.new("ShaderNodeAttribute"); at.attribute_name = "rest"; sep = t.nodes.new("ShaderNodeSeparateXYZ"); t.links.new(at.outputs["Vector"], sep.inputs[0])
        lt = t.nodes.new("ShaderNodeMath"); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = .012; t.links.new(sep.outputs["Z"], lt.inputs[0]); mx = t.nodes.new("ShaderNodeMix"); mx.data_type = 'RGBA'; t.links.new(lt.outputs[0], mx.inputs[0]); t.links.new(src, mx.inputs[6]); mx.inputs[7].default_value = lin("#8794a6"); t.links.new(mx.outputs[2], em.inputs[0])
