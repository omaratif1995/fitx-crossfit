"""Poses the athlete. Every place is (forward, left, up) in metres from the point under his hips; angles are degrees."""
import bpy, math
import numpy as np
from mathutils import Vector, Matrix
R = math.radians


def W(p): return Vector((p[1], -p[0], p[2]))
def rot(axis, deg): return Matrix.Rotation(R(deg), 3, Vector(axis))


def frame(d, h):
    d = Vector(d).normalized(); h = Vector(h); h = (h-d*h.dot(d)).normalized(); return Matrix((d, h, d.cross(h))).transposed()


class Athlete:
    def __init__(s, rig):
        s.rig = rig; s.P = rig.pose.bones; B = rig.data.bones
        s.J = {b.name: b.head_local.copy() for b in B}; s.R0 = {b.name: b.matrix_local.to_3x3() for b in B}; J = s.J; s.rest = {}
        for q in "lr":
            fwd = Vector((0, -1, 0)); d = J["calf_"+q]-J["thigh_"+q]; h = d.cross(fwd).normalized(); s.rest["leg_"+q] = h
            u = J["lowerarm_"+q]-J["upperarm_"+q]; l = J["hand_"+q]-J["lowerarm_"+q]; t = (J["hand_"+q]-J["upperarm_"+q]).normalized(); p = u-t*u.dot(t); s.rest["arm_"+q] = u.cross(p).normalized()
            F = (J["middle_01_"+q]-J["hand_"+q]).normalized(); N = F.cross(J["index_01_"+q]-J["pinky_01_"+q]).normalized(); N = N if N.z < 0 else -N; s.rest["hand_"+q] = (F, N)

    def upd(s): bpy.context.view_layer.update()
    def head(s, n): return s.P[n].head.copy()
    def reset(s):
        for b in s.P: b.matrix_basis = Matrix()
        s.upd()

    def put(s, n, M, at=None):
        """world rotation M (away from rest) for bone n"""
        m = (M @ s.R0[n]).to_4x4(); m.translation = Vector(at) if at is not None else s.P[n].head; s.P[n].matrix = m; s.upd()

    def turn(s, n, M):
        b = s.P[n]; h = b.head.copy(); b.matrix = Matrix.Translation(h) @ M.to_4x4() @ Matrix.Translation(-h) @ b.matrix; s.upd()

    def limb(s, a, b, c, key, T, pole):
        J = s.J; A = s.head(a); l1, l2 = (J[b]-J[a]).length, (J[c]-J[b]).length; v = T-A; d = min(v.length, (l1+l2)*.9992); u = v.normalized(); pole = Vector(pole)
        p = pole-u*u.dot(pole); p.normalize(); x = (l1*l1-l2*l2+d*d)/(2*d); K = A+u*x+p*math.sqrt(max(0, l1*l1-x*x)); C = A+u*d; h1 = u.cross(p); h0 = s.rest[key]
        s.put(a, frame(K-A, h1) @ frame(J[b]-J[a], h0).transposed()); s.put(b, frame(C-K, h1) @ frame(J[c]-J[b], h0).transposed())
        if v.length > (l1+l2)*1.002: print("   REACH %s short by %.3f" % (a, v.length-(l1+l2)))
        return K

    def leg(s, q, foot, knee=(1, 0, 0), toe=(1, 0, 0), up=(0, 0, 1), ball=None):
        """foot = ankle place, knee = where the knee points, toe = where the toes point, ball = toe direction when the heel is up"""
        s.limb("thigh_"+q, "calf_"+q, "foot_"+q, "leg_"+q, W(foot), W(knee)); F0 = frame((0, -1, 0), (0, 0, 1)); T, U = W(toe), W(up)
        s.put("foot_"+q, frame(T, U) @ F0.transposed())
        if ball: s.put("ball_"+q, frame(W(ball), W((0, 0, 1)) if abs(ball[2]) < .7 else W((-1, 0, 0))) @ F0.transposed())

    def arm(s, q, hand, elbow=(-1, 0, -1), finger=None, palm=None, curl=0, grip=False, thumb=None, clav=True):
        """hand = wrist place, or the middle of the grip when grip is True"""
        F0, N0 = s.rest["hand_"+q]; T = W(hand); f = W(finger).normalized() if finger else None; n = W(palm) if palm else None
        if f and n: n = (n-f*n.dot(f)).normalized()
        if grip: T = T-f*.092-n*.034
        if clav: s.clavicle(q, T)
        E = s.limb("upperarm_"+q, "lowerarm_"+q, "hand_"+q, "arm_"+q, T, W(elbow))
        if f is None: f = (s.head("hand_"+q)-E).normalized()
        if n is None: n = s.P["lowerarm_"+q].matrix.to_3x3() @ s.R0["lowerarm_"+q].transposed() @ N0; n = (n-f*n.dot(f)).normalized()
        # share the twist between forearm and hand, so the wrist does not look wrung out
        ax = (s.head("hand_"+q)-E).normalized(); cur = s.P["lowerarm_"+q].matrix.to_3x3() @ s.R0["lowerarm_"+q].transposed() @ N0
        a = cur-ax*cur.dot(ax); b = n-ax*n.dot(ax)
        if b.length > .3 and a.length > .1:
            an = math.atan2(ax.dot(a.cross(b)), a.dot(b)); s.turn("lowerarm_"+q, Matrix.Rotation(an*.6, 3, ax))
        s.put("hand_"+q, frame(f, n) @ frame(F0, N0).transposed()); axis = f.cross(n)
        c = curl if isinstance(curl, (tuple, list)) else (curl, curl*1.15, curl*.7)
        for k in ("index", "middle", "ring", "pinky"):
            for i, x in enumerate(c):
                if x: s.turn("%s_0%d_%s" % (k, i+1, q), Matrix.Rotation(R(x), 3, axis))
        if c[0] > 40:
            A = s.head("index_01_"+q)-s.head("pinky_01_"+q); A.normalize()
            for i, d in ((1, f*.75+n*.62+A*.25), (2, f*.55+n*.65-A*.35)):
                v = s.head("thumb_0%d_%s" % (i+1, q))-s.head("thumb_0%d_%s" % (i, q)); s.turn("thumb_0%d_%s" % (i, q), v.rotation_difference(d).to_matrix())

    def clavicle(s, q, T):
        c = s.P["spine_03"].matrix.to_3x3() @ s.R0["spine_03"].transposed(); x = 1 if q == "l" else -1; d = (T-s.head("upperarm_"+q)).normalized(); d = c.transposed() @ d
        up = max(0, min(26, .30*(math.degrees(math.asin(max(-1, min(1, d.z))))+30))); fw = 14*max(-.6, -d.y)
        s.turn("clavicle_"+q, (c @ Vector((0, 1, 0))).normalized() and Matrix.Rotation(R(-x*up), 3, c @ Vector((0, 1, 0))) @ Matrix.Rotation(R(-x*fw), 3, c @ Vector((0, 0, 1))))

    def body(s, hips, pitch=0, yaw=0, roll=0, bend=0, twist=0, side=0, neck=0, head=0, look=0, tilt=0):
        """pitch 90 = face down, -90 = on the back. bend rounds the spine forwards, twist turns the chest to his left"""
        M = rot((0, 0, 1), yaw) @ rot((1, 0, 0), pitch) @ rot((0, -1, 0), roll); mid = (s.J["thigh_l"]+s.J["thigh_r"])/2; s.put("pelvis", M, W(hips)+M @ (s.J["pelvis"]-mid))
        for i, k in enumerate(("spine_01", "spine_02", "spine_03")):
            b = bend[i] if isinstance(bend, (tuple, list)) else bend/3; C = s.now(k)
            s.turn(k, Matrix.Rotation(R(b), 3, C @ Vector((1, 0, 0))) @ Matrix.Rotation(R(side/3), 3, C @ Vector((0, -1, 0))) @ Matrix.Rotation(R(twist/3), 3, C @ Vector((0, 0, 1))))
        for k, a in (("neck_01", neck), ("head", head)):
            C = s.now(k); s.turn(k, Matrix.Rotation(R(a), 3, C @ Vector((1, 0, 0))) @ Matrix.Rotation(R(tilt/2), 3, C @ Vector((0, -1, 0))) @ Matrix.Rotation(R(look/2), 3, C @ Vector((0, 0, 1))))

    def now(s, n): return s.P[n].matrix.to_3x3() @ s.R0[n].transposed()
    def at(s, n): p = s.head(n); return (-p.y, p.x, p.z)


# working muscles, painted where the resting body has them
def _s(x, a, b): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)


def muscles(names, co, no, J):
    x, y, z = co.T; nx, ny, nz = no.T; ax = np.abs(x); box = lambda v, a, b, e=.03: _s(v, a-e, a+e)*(1-_s(v, b-e, b+e)); front, back = _s(-ny, .05, .45), _s(ny, .05, .45); torso = 1-_s(ax, .19, .23)
    K, H = J["calf_l"].z, J["thigh_l"].z; S = J["upperarm_l"]; E = J["lowerarm_l"]; Hn = J["hand_l"]; c = np.stack([ax, y, z], 1); near = lambda p, r: 1-_s(np.linalg.norm(c-np.array(p), axis=1), r*.72, r)
    def tube(a, b): a, b = np.array(a), np.array(b); d = b-a; t = (c-a)@d/(d@d); return t, np.linalg.norm(c-a-np.outer(t, d), axis=1)
    t, r = tube(S, E); up = (1-_s(r, .07, .09)); t2, r2 = tube(E, Hn); side = np.sign(x)
    # patches with round ends: el(places, middles, half sizes)
    def el(*v): return 1-_s(np.sqrt(sum(((q-m)/h)**2 for q, m, h in v)), .80, 1.06)
    lx = (J["thigh_l"].x*(z-K)+J["calf_l"].x*(H-z))/(H-K); th = np.arctan2((ax-lx), -(y-(J["thigh_l"].y+J["calf_l"].y)/2)); tb = np.arctan2((ax-lx), (y-(J["thigh_l"].y+J["calf_l"].y)/2)); leg = z < H+.12
    A = {"quads": el((z, K+.20, .155), (th, .10, .82))*leg, "hams": np.maximum(el((z, K+.21, .15), (tb, .42, .38)), el((z, K+.21, .15), (tb, -.42, .38)))*leg,
         "glutes": el((z, H-.03, .105), (ax, .092, .088))*back, "calves": np.maximum(el((z, K-.16, .13), (tb, .42, .42)), el((z, K-.17, .13), (tb, -.45, .42)))*(z < K), "shins": el((z, K-.22, .15), (th, .2, .4))*(z < K),
         "abs": el((z, H+.17, .15), (ax, .035, .055))*_s(-ny, .3, .6), "obliques": el((z, H+.15, .13), (y, J["spine_01"].y-.05, .085))*_s(np.abs(nx), .35, .6)*torso, "chest": el((z, S.z-.105, .068), (ax, .088, .085))*_s(-ny, .15, .45),
         "upback": el((z, S.z-.08, .125), (ax, .075, .078))*_s(ny, .15, .45), "lats": el((z, S.z-.20, .15), (ax, .115, .070))*_s(ny, -.15, .2)*torso, "lowback": el((z, H+.12, .115), (ax, .040, .046))*_s(ny, .3, .6),
         "shoulders": near(S-Vector((-.02, 0, .01)), .105), "biceps": up*el((t, .62, .33))*_s(-ny, .0, .4), "triceps": up*el((t, .58, .36))*_s(ny, .0, .4), "forearms": (1-_s(r2, .06, .08))*el((t2, .42, .36)),
         "wrists": near(Hn, .075), "elbows": near(E, .085), "neck": box(z, J["neck_01"].z-.05, J["head"].z-.005, .02)*(1-_s(np.hypot(x, y-(J["neck_01"].y+(z-J["neck_01"].z)*(J["head"].y-J["neck_01"].y)/(J["head"].z-J["neck_01"].z))+.0), .074, .088)), "hipflex": near((J["thigh_l"].x, -.09, H-.02), .11)*front, "adductors": el((z, K+.24, .16), (th, -1.15, .45))*leg,
         "ankles": near(J["foot_l"], .10), "spine": el((z, (H+S.z)/2+.02, .24), (ax, .0, .065))*_s(ny, .3, .6), "knees": near(J["calf_l"], .085)*front}
    g = np.zeros(len(co))
    for n in names:
        q = None
        if n[-2:] in (":l", ":r"): n, q = n[:-2], n[-1]
        m = A[n]; g = np.maximum(g, m if q is None else m*((x > 0) if q == "l" else (x < 0)))
    return g


def paint(names):
    J = {b.name: b.head_local for b in bpy.data.objects["rig"].data.bones}
    for o in bpy.data.objects:
        if o.type != 'MESH' or "glow" not in o.data.attributes: continue
        n = len(o.data.vertices); a, b = np.empty(n*3, np.float32), np.empty(n*3, np.float32); o.data.attributes["rest"].data.foreach_get("vector", a); o.data.attributes["rnor"].data.foreach_get("vector", b)
        g = muscles(names, a.reshape(-1, 3), b.reshape(-1, 3), J) if names and o.name in ("skin", "shirt", "shorts") else np.zeros(n)
        o.data.attributes["glow"].data.foreach_set("value", g.astype(np.float32)); o.data.update()


def below_floor():
    """names of body parts that sink into the floor"""
    dg = bpy.context.evaluated_depsgraph_get(); out = []
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.parent:
            e = o.evaluated_get(dg); me = e.to_mesh(); a = np.empty(len(me.vertices)*3, np.float32); me.vertices.foreach_get("co", a); z = a[2::3].min(); e.to_mesh_clear()
            if z < -.032: out.append("%s %.3f" % (o.name, z))
    return out
