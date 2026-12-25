"""What each exercise picture shows. Places are (forward, left, up) in metres; see pose.py.
s is 1 for his left side and -1 for his right side, the side near the camera."""
import math
import props as X
K = .093    # ankle height when the shoe is flat
LR = (("l", 1), ("r", -1))
FLAT = dict(toe=(-1, 0, 0), up=(0, 0, -1))                      # shin on the floor, top of the foot down
TIP = dict(toe=(.15, 0, -1), up=(1, 0, .15), ball=(1, 0, 0))    # standing on the toes, as in a plank


def one(do, **k): return dict(do=do, **k)
def add(a, b): return tuple(x+y for x, y in zip(a, b))


def feet(a, f=0, w=.14, turn=12, z=0):
    for q, s in LR: t = math.radians(turn); a.leg(q, (f, s*w, K+z), (1, s*math.tan(t), 0), (math.cos(t), s*math.sin(t), 0))


def stand(a, f=0, z=0, w=.13, **k): a.body((f, 0, .985+z), **k); feet(a, f, w, z=z)
def loose(a, f=.05): [a.arm(q, (f+a.at("upperarm_"+q)[0], s*.30, a.at("upperarm_"+q)[2]-.53), (-1, s*.4, 0), palm=(0, -s, 0), curl=16) for q, s in LR]


def horns(a, g, size=1.0, down=(0, 0, -1), finger=(.15, 0, 1), elbow=None):
    """both hands on the sides of one kettlebell handle; g = middle of the handle"""
    for q, s in LR: a.arm(q, (g[0]-.02*0, s*.062, g[2]-.02*(1 if finger[2] > 0 else -1)), elbow or (-.1, s*.45, -1), finger=(finger[0], -s*.10, finger[2]), palm=(0, -s, 0), curl=(50, 60, 40), grip=True)
    X.kettlebell(g, down, size=size)


def goblet(up):
    def do(a):
        if up: stand(a, w=.17)
        else: a.body((-.27, 0, .50), 32, bend=-4, neck=-14, head=-10); feet(a, 0, .20, 24)
        c = a.at("spine_03"); horns(a, (c[0]+(.27 if up else .33), 0, c[2]+(.15 if up else .07)))
    return do


def racked(a):
    """a kettlebell on each forearm at the shoulders"""
    for q, s in LR:
        p = a.at("upperarm_"+q); g = (p[0]+.17, s*.135, p[2]-.045); a.arm(q, g, (.35, s*.25, -1), finger=(.05, -s*.55, .8), palm=(-.75, -s*.45, 0), curl=(55, 65, 45), grip=True); X.kettlebell(g, (.30, s*.85, -.45), (.5, -s*.2, .5), .92)


def overhead(a):
    for q, s in LR:
        p = a.at("upperarm_"+q); g = (p[0]+.0, s*.25, p[2]+.705); a.arm(q, g, (.3, s, 0), finger=(0, 0, 1), palm=(1, 0, 0), curl=(65, 75, 45), grip=True); X.kettlebell(g, (-.80, 0, -.60), (0, 1, 0), .92)


def hang(a, z=2.35, w=.25, f=0):
    for q, s in LR: a.arm(q, (f, s*w, z), (.2, s, -.3), finger=(0, 0, 1), palm=(1, 0, 0), curl=(62, 72, 50), grip=True)


def rig(w=.66, f=0, z=2.35):
    X.bar(-w-.1, w+.1, (f, z)); X.post(f, w); X.post(f, -w)


# --- squats, steps, jumps
def cossack(down):
    def do(a):
        if not down:
            a.body((0, 0, .85), 4)
            for q, s in LR: a.leg(q, (0, s*.50, K), (1, s*.35, 0), (.93, s*.35, 0))
        else:
            a.body((-.17, -.32, .40), 30, bend=-4, neck=-12, head=-8); a.leg("r", (0, -.47, K), (.8, -.6, 0), (.8, -.6, 0)); a.leg("l", (.02, .55, .065), (.1, 0, 1), (.42, .12, .9), (-.9, 0, .42))
        c = a.at("spine_03")
        for q, s in LR: a.arm(q, (c[0]+.30, c[1]+s*.062, c[2]+.09), (-.1, s*.45, -1), finger=(.15, -s*.1, 1), palm=(0, -s, 0), curl=(50, 60, 40), grip=True)
        X.kettlebell((c[0]+.30, c[1], c[2]+.11))
    return do


def step_up(top):
    def do(a):
        h = .42; X.box("box", (.48, 0, 0), (.50, .62, h), X.WOOD())
        if top: stand(a, .46, h, pitch=2)
        else: a.body((.10, 0, .90), 20, neck=-8, head=-6); a.leg("r", (.42, -.13, h+K), (1, 0, 0)); a.leg("l", (-.14, .13, .125), (1, 0, 0), (.93, 0, -.37), (.37, 0, .93), (1, 0, 0))
        for q, s in LR:
            p = a.at("upperarm_"+q); g = (p[0]+.03, s*.31, p[2]-.60); a.arm(q, g, (-1, 0, 0), finger=(0, 0, -1), palm=(0, -s, 0), curl=(65, 75, 45), grip=True); X.kettlebell(g, across=(1, 0, 0), size=.88)
    return do


def box_jump(top):
    def do(a):
        h = .50; X.box("box", (.80, 0, 0), (.55, .70, h), X.WOOD())
        if top:
            a.body((.60, 0, h+.70), 34, neck=-14, head=-10); feet(a, .76, .15, z=h)
            for q, s in LR: a.arm(q, (1.24, s*.20, h+.98), (0, s*.6, -1), palm=(0, -s, 0), curl=12)
        else:
            a.body((-.20, 0, .68), 44, neck=-18, head=-14); feet(a, 0, .14)
            for q, s in LR: a.arm(q, (-.34, s*.31, .83), (-1, 0, .6), palm=(0, -s, 0), curl=12)
    return do


def thruster(top):
    def do(a):
        if top: stand(a, w=.17); overhead(a)
        else: a.body((-.25, 0, .47), 24, bend=-4, neck=-8, head=-8); feet(a, 0, .20, 24); racked(a)
    return do


def push_press(top):
    def do(a):
        if top: stand(a, w=.15); overhead(a)
        else: a.body((-.05, 0, .92), 3); feet(a, 0, .15, 16); racked(a)
    return do


def bosu(a):
    h = .235; X.dome(.32, h, (.02, .02))
    a.body((-.01, .0, .97+h), 3); a.leg("l", (0, .03, K+h), (1, .1, 0), (1, .1, 0)); a.leg("r", (.02, -.13, h+.50), (1, -.15, .5), (.8, 0, -.6), (.6, 0, .8))
    for q, s in LR: a.arm(q, (.10, s*.68, h+1.36), (-.2, s*.2, -1), palm=(0, 0, -1), curl=8)


# --- pulling and hanging
def ring_row(top):
    def do(a):
        p = math.radians(43 if top else 62); d = (-math.sin(p), math.cos(p)); f = (math.cos(p), math.sin(p)); h = (.75+d[0]*.925, .09+d[1]*.925); a.body((h[0], 0, h[1]), -math.degrees(p), neck=4 if top else 8)
        for q, s in LR:
            a.leg(q, (.75, s*.10, .085), (f[0], 0, f[1]), (f[0], s*.12, f[1]), (d[0], 0, d[1])); g = (.04, s*.22, 1.15); a.arm(q, g, (-.9, s*.35, -.5), finger=(.3, 0, .95) if top else (.75, 0, .65), palm=(0, -s, 0), curl=(65, 75, 45), grip=True)
        X.rings([(.04+.10*0, s*.22, 1.15-.112) for _, s in LR], face=(0, 1, 0), strap=[(.04, s*.22, 3.2) for _, s in LR])
    return do


def ring_dip(top):
    def do(a):
        z = 1.20; sh = z+(.60 if top else .20); p = 6 if top else 20; r = math.radians(p); a.body((-.02-.485*math.sin(r)-(0 if top else .04), 0, sh-.485*math.cos(r)), p, neck=-4, head=-2); h = a.at("thigh_l")
        for q, s in LR:
            a.leg(q, (h[0]-.40, s*.06, h[2]-.52), (1, 0, -.2), (-.55, 0, -.83), (.83, 0, -.55)); a.arm(q, (.02, s*.255, z), (-1, s*.15, .1), finger=(.75, -s*.15, -.60), palm=(-.45, -s*.45, -.75), curl=(55, 65, 45), grip=True)
        X.rings([(.02, s*.255, z+.112) for _, s in LR], face=(0, 1, 0))
    return do


def rope_climb(top):
    def do(a):
        f = .30; X.tube("rope", [(f, 0, 0), (f, 0, 3.4)], .021, X.ROPE()); z = 1.20 if top else .93; a.body((-.06, 0, z), 2 if top else 14, neck=-10, head=-8)
        for q, s in LR: a.leg(q, (f-.05, s*.075, .40), (1, s*.55, .1), (.8, -s*.15, -.5), (.5, 0, .8))
        for q, s, g in (("l", 1, 1.76), ("r", -1, 1.64)): a.arm(q, (f, s*.004, g+(.0 if top else .24)), (-.2, s, -.8), finger=(.7, -s*.6, .3), palm=(.55, -s*.75, 0), curl=(60, 72, 50), grip=True)
    return do


def knee_raise(top):
    def do(a):
        for s in (1, -1): X.post(-.20, s*.42, 2.7)
        for i in range(12): X.tube("rung%d" % i, [(-.20, -.42, .20+i*.20), (-.20, .42, .20+i*.20)], .017, X.WOOD())
        X.bar(-.42, .42, (-.04, 2.40), mat=X.WOOD()); a.body((-.02, 0, 1.30), -10 if top else 0, bend=10 if top else 0); hang(a, 2.40, .23, -.04)
        for q, s in LR:
            if top: a.leg(q, (.36, s*.09, .98), (1, 0, 1), (.9, 0, -.35), (.35, 0, .9))
            else: a.leg(q, (.02, s*.09, .375), (1, 0, 0), (.6, 0, -.8), (.8, 0, .6))
    return do


def toes_to_bar(top):
    def do(a):
        X.bar(-.55, .95, (0, 2.40))
        if top: a.body((-.06, 0, 1.52), -36, bend=(-2, -4, -4), neck=16, head=8)
        else: a.body((-.0, 0, 1.30), 0)
        hang(a, 2.40, .28)
        for q, s in LR:
            if top: a.leg(q, (.10, s*.09, 2.36), (-1, 0, .2), (-.35, 0, .94), (-.94, 0, -.35))
            else: a.leg(q, (.06, s*.08, .385), (1, 0, 0), (.5, 0, -.86), (.86, 0, .5))
    return do


def easy_hang(a):
    rig(z=2.30); X.box("box", (.06, 0, 0), (.40, .60, .20), X.WOOD()); a.body((0, 0, 1.20), 0, neck=8, head=8); hang(a, 2.30, .24)
    for q, s in LR: a.leg(q, (-.02, s*.10, .355), (1, 0, 0), (.35, 0, -.94), (.94, 0, .35), (1, 0, 0))


# --- pressing, bracing
def pallof(out):
    def do(a):
        stand(a, w=.16); x = .56 if out else .20; z = 1.27; X.post(.12, -.86, 2.3); X.tube("band", [(.12, -.86, z), (x, -.02, z)], .012, X.BAND(), smooth=False)
        for q, s in LR: a.arm(q, (x, s*.030, z), (-.15, s, -.55), finger=(.9, -s*.25, .1), palm=(.1, -s, 0), curl=(55, 65, 45), grip=True)
    return do


def wall_walk(top):
    def do(a):
        X.box("wall", (-1.10, 0, 0), (.08, 1.5, 2.9), X.toon("wall", "#33425c", "#2a3750", glow=False), bevel=0)
        if top:
            p = 169; r = math.radians(p); sh = (-.62, .605); h = (sh[0]-.485*math.sin(r), sh[1]-.485*math.cos(r)); a.body((h[0], 0, h[1]), p, neck=-14, head=-8); e = (h[0]-.92*math.sin(r), h[1]-.92*math.cos(r))
            for q, s in LR: a.leg(q, (max(e[0], -.96), s*.09, e[1]), (-1, 0, 0), (-.18, 0, 1), (-1, 0, -.18)); a.arm(q, (-.58, s*.22, .05), (1, s*.6, 0), finger=(1, s*.1, 0), palm=(0, 0, -1), curl=3)
        else:
            a.body((-.045, 0, .60), 90, neck=-6, head=-4)
            for q, s in LR: a.leg(q, (-.965, s*.09, .62), (0, 0, -1), (0, 0, -1), (1, 0, 0)); a.arm(q, (.45, s*.22, .05), (-1, s*.5, 0), finger=(1, s*.1, 0), palm=(0, 0, -1), curl=3)
    return do


def plank(a, f=0):
    a.body((f-.01, 0, .455), 72, neck=-8, head=-8)
    for q, s in LR: a.leg(q, (f-.893, s*.09, .152), (0, 0, -1), **TIP); a.arm(q, (f+.45, s*.21, .05), (-1, s*.5, 0), finger=(1, s*.1, 0), palm=(0, 0, -1), curl=3)


def burpee(i):
    def do(a):
        if i == 0:
            a.body((-.20, 0, .42), 62, bend=(8, 8, 6), neck=-14, head=-14); feet(a, 0, .17, 16)
            for q, s in LR: a.arm(q, (.36, s*.20, .05), (-.6, s, 0), finger=(1, s*.1, 0), palm=(0, 0, -1), curl=3)
        elif i == 1: plank(a, .22)
        else:
            a.body((0, 0, 1.13), 0)
            for q, s in LR: a.leg(q, (-.03, s*.10, .215), (1, 0, 0), (.55, 0, -.83), (.83, 0, .55), (.75, 0, -.66)); a.arm(q, (.02, s*.13, 2.13), (.2, s, -.2), finger=(0, -s*.1, 1), palm=(0, -s, 0), curl=6)
    return do


def hollow(a):
    X.mat((.05, 0), (2.1, .72)); a.body((0, 0, .125), -90, bend=(2, 10, 22), neck=16, head=8)
    for q, s in LR: a.leg(q, (.89, s*.06, .36), (0, 0, 1), (.93, 0, .36), (-.36, 0, .93)); a.arm(q, (-.98, s*.13, .52), (0, s, .3), finger=(-1, 0, .35), palm=(0, -s, 0), curl=5)


def floor_press(top):
    def do(a):
        X.mat((-.12, 0), (1.46, .66)); a.body((0, 0, .125), -90, neck=4)
        for q, s in LR:
            a.leg(q, (.44, s*.15, K), (.2, 0, 1)); g = (-.45, s*.19, .775) if top else (-.34, s*.41, .45)
            a.arm(q, g, (.4, s, -.9), finger=(0, 0, 1), palm=(1, 0, 0), curl=(65, 75, 45), grip=True, clav=False); X.kettlebell(g, (-.80, 0, -.60) if top else (-.15, s*.90, -.45), (1, 0, .1), .88)
    return do


def bridge(top):
    def do(a):
        X.mat((-.12, 0), (1.46, .66)); a.body((-.02, 0, .335) if top else (0, 0, .125), -118 if top else -90, bend=(0, -2, 0) if top else 0, neck=24 if top else 4, head=6 if top else 0)
        for q, s in LR: a.leg(q, (.42, s*.14, K), (.2, 0, 1)); a.arm(q, (a.at("upperarm_"+q)[0]+.52, s*.34, .045), (0, s, .3), finger=(1, 0, 0), palm=(0, 0, -1), curl=6)
    return do


# --- kettlebell and bag
def kb_row(top):
    def do(a):
        X.box("bench", (.48, .12, 0), (.46, .34, .44), X.WOOD()); a.body((-.24, 0, .80), 70, bend=(-2, -2, 0), neck=-10, head=-8); a.leg("l", (.0, .15, K), (1, .1, 0)); a.leg("r", (-.42, -.15, K), (1, -.1, 0), (.96, -.25, 0))
        a.arm("l", (.36, .17, .49), (-1, .4, 0), finger=(1, 0, 0), palm=(0, 0, -1), curl=4); p = a.at("upperarm_r"); g = (-.02, -.245, .74) if top else (p[0]+.02, -.21, p[2]-.635)
        a.arm("r", g, (-1, -.15, .8), finger=(0, 0, -1), palm=(0, 1, 0), curl=(65, 75, 45), grip=True); X.kettlebell(g, across=(1, 0, 0))
    return do


def curl(top):
    def do(a):
        stand(a, w=.14)
        if top: horns(a, (.30, 0, 1.42))
        else: horns(a, (.21, 0, .85), finger=(.1, 0, -1), elbow=(-1, .0, 0))
    return do


def triceps(low):
    def do(a):
        stand(a, w=.14)
        if low: horns(a, (-.215, 0, 1.66), 1, (-.15, 0, -1), finger=(-.55, 0, -.85), elbow=(.7, .0, .8))
        else: horns(a, (.03, 0, 2.10), 1, (-.88, 0, -.35), finger=(0, 0, 1), elbow=(.6, .0, .2))
    return do


def bag_clean(top):
    def do(a):
        if top:
            stand(a, w=.18, tilt=-6); z = a.at("upperarm_l")[2]; X.sandbag((.03, .255, z+.175), (1, -.05, .04), .54, .125)
            a.arm("l", (.27, .27, z+.25), (.9, .7, -.2), finger=(-.45, -.2, .85), palm=(-1, 0, -.3), curl=12); a.arm("r", (.31, .13, z+.07), (.4, -.7, -.8), finger=(.0, 1, .30), palm=(-1, 0, .2), curl=14)
        else:
            a.body((-.36, 0, .60), 74, bend=(-2, -2, -2), neck=-18, head=-16); feet(a, 0, .27, 20); X.sandbag((.20, 0, .135), (0, 1, 0), .52, .135)
            for q, s in LR: a.arm(q, (.23, s*.285, .19), (-.4, s, .2), finger=(.35, -s*.35, -.85), palm=(-.1, -s, 0), curl=18)
    return do


def hug(a):
    c = a.at("spine_03"); p = a.at("neck_01"); d = (p[0]-c[0], p[2]-c[2]); n = math.hypot(*d); u = (d[0]/n, d[1]/n); f = (u[1], -u[0]); b = (c[0]+u[0]*.10+f[0]*.265, 0, c[2]+u[1]*.10+f[1]*.265); X.sandbag(b, (0, 1, 0), .50, .130)
    for (q, s), e in zip(LR, (-.045, .035)): a.arm(q, (b[0]+f[0]*.150, s*.085, b[2]+f[1]*.150+e), (.15, s, -.5), finger=(.0, -s, .06), palm=(-f[0], 0, -f[1]), curl=10)


def bag_squat(low):
    def do(a):
        if low: a.body((-.27, 0, .50), 30, bend=-4, neck=-12, head=-10); feet(a, 0, .20, 24)
        else: stand(a, w=.17)
        hug(a)
    return do


def bag_walk(q1):
    def do(a):
        q2, s = ("r", 1) if q1 == "l" else ("l", -1); a.body((0, 0, .945), 2); a.leg(q1, (.33, s*.10, .105), (1, 0, 0), (.97, 0, .22), (-.22, 0, .97)); a.leg(q2, (-.33, -s*.10, .165), (1, 0, 0), (.80, 0, -.60), (.60, 0, .80), (1, 0, 0)); hug(a)
    return do


def band_apart(wide):
    def do(a):
        stand(a, w=.15); z = 1.42; g = (.12, .72) if wide else (.60, .17)
        for q, s in LR: a.arm(q, (g[0], s*g[1], z), (-.2, s, -.5), finger=(.35, s*.95, 0) if wide else (1, 0, 0), palm=(0, 0, -1), curl=(60, 72, 50), grip=True)
        X.tube("band", [(g[0], g[1]+.02, z), (.21, 0, z)][:1]+([(.205, .20, z-.01), (.205, -.20, z-.01)] if wide else [(g[0]+.01, 0, z-.05)])+[(g[0], -g[1]-.02, z)], .012, X.BAND())
    return do


def pull_up(top):
    def do(a):
        rig()
        if top: a.body((-.15, 0, 1.70), -6, neck=-6, head=-6)
        else: a.body((0, 0, 1.25), 0)
        h = a.at("thigh_l")
        for q, s in LR: a.arm(q, (0, s*.31, 2.35), (-.5, s*.6, -1), finger=(0, 0, 1), palm=(1, 0, 0), curl=(62, 72, 50), grip=True); a.leg(q, (h[0]-.22, s*.07, h[2]-.86), (1, 0, 0), (.4, 0, -.92), (.92, 0, .4))
    return do


def dead_hang(a):
    rig(); a.body((0, 0, 1.25), 0); hang(a, 2.35, .25)
    for q, s in LR: a.leg(q, (.02, s*.09, .335), (1, 0, 0), (.6, 0, -.8), (.8, 0, .6))


def row(end):
    def do(a):
        x = -.40 if end else .13; X.rower(x-.02); a.body((x, 0, .470), -20 if end else 26, bend=0 if end else 6, neck=6 if end else -8, head=4 if end else -6); h = (-.215, .84) if end else (.90, .82)
        for q, s in LR: a.leg(q, (.50, s*.115, .335), (.2, 0, 1), (.71, 0, .71), (-.71, 0, .71)); a.arm(q, (h[0], s*.13, h[1]), (-1, s*.35, -.15) if end else (0, s, -.6), finger=(1, 0, .05), palm=(0, 0, -1), curl=(62, 72, 50), grip=True)
        X.tube("handle", [(h[0], -.23, h[1]), (h[0], .23, h[1])], .015, X.WOOD()); X.tube("chain", [(h[0], 0, h[1]), (1.08, 0, .56)], .006, X.STEEL(), smooth=False)
    return do


def ropes(a):
    a.body((-.16, 0, .80), 26, neck=-12, head=-10); feet(a, 0, .20, 16)
    for (q, s), z, ph in zip(LR, (.80, 1.22), (0, math.pi)):
        g = (.46, s*.21, z); a.arm(q, g, (-.6, s*.5, -.8), finger=(.8, 0, -.45 if z < 1 else .5), palm=(-.2, -s, -.2), curl=(65, 75, 45), grip=True)
        X.tube("rope"+q, [(.42, s*.21, z), (.50, s*.21, z)]+[(.50+i*.115, s*(.21-.008*i), max(.03, .03+(z-.03)*math.exp(-i*.30)+.26*math.exp(-i*.10)*(1+math.sin(i*.98+ph)))) for i in range(1, 19)]+[(2.9, s*.05, .06)], .021, X.ROPE())
    X.box("anchor", (2.95, 0, 0), (.14, .34, .14), X.STEEL())


# --- mobility
def allfours(a, f=0, hz=.53, sp=82, hands=True, **k):
    a.body((-.42+f, 0, hz), sp, **k)
    for q, s in LR:
        a.leg(q, (-.875, s*.12, .070), (.6, 0, -1), **FLAT)
        if hands: a.arm(q, (.06, s*.20, .045), (-1, s*.5, 0), finger=(1, s*.08, 0), palm=(0, 0, -1), curl=3)


def wrists(fwd):
    def do(a): X.mat((-.36, 0), (1.38, .66)); allfours(a, .15 if fwd else -.04, .505 if fwd else .53, 82, neck=-6, head=-6)
    return do


def catcow(cow):
    def do(a):
        X.mat((-.36, 0), (1.38, .66))
        if cow: allfours(a, 0, .53, 120, bend=(-25, -23, -14), neck=-20, head=-20)
        else: allfours(a, .02, .53, 34, bend=(26, 26, 24), neck=20, head=16)
    return do


def rotate(up):
    def do(a):
        X.mat((-.36, 0), (1.38, .66))
        if not up: allfours(a, neck=-4, head=-4); return
        allfours(a, twist=-62, look=-60, hands=False); a.arm("l", (.06, .16, .045), (-.6, 1, 0), finger=(1, 0, 0), palm=(0, 0, -1), curl=3); p = a.at("upperarm_r"); a.arm("r", (p[0]-.02, p[1]-.20, p[2]+.50), (-1, 0, 0), finger=(0, -.3, 1), palm=(1, -.2, 0), curl=4)
    return do


def lunge_reach(up):
    def do(a):
        a.body((-.17, 0, .47), 70, twist=-58 if up else 0, look=-58 if up else 0, neck=-6, head=-4); a.leg("r", (.50, -.20, K), (1, -.15, .2)); a.leg("l", (-1.03, .11, .152), (0, 0, -1), **TIP)
        a.arm("l", (.17, .14, .05), (-.8, .8, 0), finger=(1, 0, 0), palm=(0, 0, -1), curl=3)
        if up: p = a.at("upperarm_r"); a.arm("r", (p[0]-.03, p[1]-.20, p[2]+.50), (-1, 0, 0), finger=(0, -.3, 1), palm=(1, -.2, 0), curl=4)
        else: a.arm("r", (.21, -.03, .05), (-.8, -.5, 0), finger=(1, 0, 0), palm=(0, 0, -1), curl=3)
    return do


def ankle(fwd):
    def do(a):
        X.mat((-.18, 0), (1.35, .72)); f = .20 if fwd else 0; a.body((-.06+f, 0, .49 if fwd else .525), 16 if fwd else 6, neck=-4, head=-2); a.leg("r", (.34, -.13, K), (1, -.05, .2)); a.leg("l", (-.53, .12, .070), (.6, 0, -1), **FLAT)
        for q, s in LR: a.arm(q, (.27+f*1.0, -.13+s*.055, .66-f*.32), (-.6, s, -.2), finger=(.9, -s*.35, -.25), palm=(0, 0, -1), curl=14)
    return do


def bird_dog(a):
    X.mat((-.36, 0), (1.38, .66)); allfours(a, neck=-6, head=-6); a.leg("r", (-1.29, -.11, .56), (0, 0, -1), (-.1, 0, -1), (1, 0, -.1)); a.arm("l", (.64, .16, .68), (0, .6, -1), finger=(1, 0, .05), palm=(0, -1, 0), curl=3)


def curl_up(a):
    X.mat((.05, 0), (2.0, .72)); a.body((0, 0, .125), -90, bend=(0, 2, 12), neck=8, head=2); a.leg("r", (.925, -.10, .095), (0, 0, 1), (.25, 0, 1), (-1, 0, .25)); a.leg("l", (.44, .13, K), (.2, 0, 1))
    for q, s in LR: a.arm(q, (-.17, s*.17, .05), (0, s, -.1), finger=(.35, -s, 0), palm=(0, 0, -1), curl=4)


def side_plank(a):
    X.mat((0, -.15), (.72, 1.75)); a.body((0, 0, .395), 0, roll=-73, neck=2)
    a.leg("l", (0, -.872, .078), (1, 0, 0), (1, 0, 0), (0, .956, .292)); a.leg("r", (.02, -.90, .176), (1, 0, 0), (1, 0, 0), (0, .956, .292))
    a.arm("l", (.25, .53, .045), (-.1, 0, -1), finger=(1, 0, 0), palm=(0, 0, -1), curl=6, clav=False); a.arm("r", (.07, .035, .60), (-.3, .3, 1), finger=(.55, -.65, -.45), palm=(-.1, .3, -1), curl=12, clav=False)


def deep_squat(a):
    a.body((-.25, 0, .285), 24, bend=(6, 0, -6), neck=-10, head=-8)
    for q, s in LR: a.leg(q, (0, s*.245, K), (1, s*.72, 0), (.88, s*.47, 0)); a.arm(q, (.22, s*.022, .555), (.1, s, -.55), finger=(.22, 0, 1), palm=(0, -s, 0), curl=2)


def down_dog(near):
    def do(a):
        a.body((0, 0, .875), 139, bend=(-2, -2, 0), neck=2, head=2)
        for q, s in LR:
            a.arm(q, (.70, s*.20, .05), (-.3, s, .5), finger=(1, 0, 0), palm=(0, 0, -1), curl=3)
            if (s < 0) == near: a.leg(q, (-.47, s*.11, .098), (1, 0, 0), (1, 0, 0))
            else: a.leg(q, (-.40, s*.11, .165), (1, 0, 0), (.62, 0, -.78), (.78, 0, .62), (1, 0, 0))
    return do


def child(a):
    X.mat((.02, 0), (1.75, .72)); a.body((-.40, 0, .30), 62, bend=(16, 16, 10), neck=8, head=2)
    for q, s in LR: a.leg(q, (-.50, s*.10, .070), (1, s*.35, -.2), **FLAT); a.arm(q, (.56, s*.18, .040), (-.2, s, .4), finger=(1, 0, 0), palm=(0, 0, -1), curl=3)


def neck(k):
    def do(a): stand(a, neck=dict(down=26, up=-24, side=2)[k], head=dict(down=24, up=-22, side=2)[k], tilt=-52 if k == "side" else 0); loose(a)
    return do


def arms(k):
    def do(a):
        stand(a, w=.13)
        for q, s in LR:
            p = a.at("upperarm_"+q); d = dict(front=(.53, s*.02, .06), up=(.03, s*.02, .56), back=(-.30, s*.18, -.42))[k]; a.arm(q, add(p, d), (0, s, -.2), palm=(0, -s, 0) if k != "up" else (.3, -s, 0), curl=6)
    return do


def chest(out):
    def do(a):
        X.post(-.09, -.72, 2.4, .04); f, y = (.15, 34) if out else (0, 0); a.body((f, -.09 if out else 0, .955 if out else .985), 2, yaw=y, look=14 if out else 0)
        if out: a.leg("l", (.44, .04, K), (1, .2, 0), (.95, .3, 0)); a.leg("r", (-.14, -.18, .125), (1, 0, 0), (.95, 0, -.3), (.3, 0, .95), (1, 0, 0))
        else: feet(a)
        a.arm("r", (-.045, -.70, 1.42), (-.2, -.2, -1), finger=(0, -.1, 1), palm=(-1, -.1, 0), curl=5); p = a.at("upperarm_l"); a.arm("l", (p[0]+.04, p[1]+.10, p[2]-.53), (-1, .4, 0), curl=16)
    return do


A3 = lambda y, b=.25: [((.29, y), (.38, y), b), ((.62, y), (.71, y), b)]
CARDS = {
    "goblet_squat": dict(glow=["quads", "glutes"], turn=48, poses=[one(goblet(1)), one(goblet(0))]),
    "cossack_squat": dict(glow=["adductors:l", "quads:r"], turn=14, x=(.27, .75), arrow=[((.44, .62), (.555, .50), .2)], poses=[one(cossack(0)), one(cossack(1), center=(0, .02))]),
    "box_step_up": dict(glow=["quads:r", "glutes:r"], turn=66, height=2.5, floor=.08, poses=[one(step_up(0), center=(.25, 0)), one(step_up(1), center=(.35, 0))]),
    "box_jump": dict(glow=["quads", "glutes", "calves"], turn=66, height=2.55, floor=.08, x=(.25, .74), arrow=[((.43, .66), (.57, .66), .3)], poses=[one(box_jump(0), center=(.40, 0)), one(box_jump(1), center=(.40, 0))]),
    "kb_thruster": dict(glow=["quads", "shoulders"], turn=42, height=2.6, floor=.08, poses=[one(thruster(0)), one(thruster(1))]),
    "double_kb_push_press": dict(glow=["shoulders", "triceps"], turn=42, height=2.6, floor=.08, poses=[one(push_press(0)), one(push_press(1))]),
    "bosu_ankle_balance": dict(glow=["ankles:l", "calves:l", "shins:l"], turn=24, height=2.45, floor=.09, poses=[one(bosu, wpx=1440)]),
    "ring_row": dict(glow=["upback", "lats", "biceps"], turn=80, height=1.95, floor=.12, arrow=[((.44, .76), (.56, .82), .2)], poses=[one(ring_row(0), center=(.05, 0)), one(ring_row(1), center=(.15, 0))]),
    "ring_dip": dict(glow=["triceps", "chest"], turn=58, height=2.45, floor=.06, poses=[one(ring_dip(1)), one(ring_dip(0))]),
    "rope_climb": dict(glow=["lats", "forearms", "biceps"], turn=66, height=2.35, floor=.05, poses=[one(rope_climb(0)), one(rope_climb(1))]),
    "hanging_knee_raise": dict(glow=["abs", "hipflex"], turn=58, height=2.72, floor=.05, poses=[one(knee_raise(0)), one(knee_raise(1))]),
    "toes_to_bar": dict(glow=["abs", "lats"], turn=78, height=2.75, floor=.03, poses=[one(toes_to_bar(0)), one(toes_to_bar(1))]),
    "spine_decompression": dict(glow=["lowback", "lats"], turn=142, height=2.62, floor=.06, poses=[one(easy_hang, wpx=1440)]),
    "pallof_press": dict(glow=["abs", "obliques"], turn=48, height=2.15, x=(.29, .79), arrow=[((.43, .44), (.55, .44), .22)], poses=[one(pallof(0)), one(pallof(1))]),
    "wall_walk": dict(glow=["shoulders", "abs"], turn=76, height=2.45, floor=.07, x=(.27, .78), poses=[one(wall_walk(0), center=(-.28, 0)), one(wall_walk(1), center=(-.70, 0))]),
    "burpee_stepback": dict(glow=["quads", "chest", "shoulders"], turn=68, height=2.62, floor=.06, x=(.13, .50, .88), arrow=[((.215, .42), (.29, .42), .3), ((.70, .50), (.78, .58), .25)], poses=[one(burpee(0)), one(burpee(1)), one(burpee(2))]),
    "hollow_hold": dict(glow=["abs"], turn=78, height=1.5, tilt=13, floor=.26, horizon=.10, poses=[one(hollow, wpx=1440, center=(-.02, 0))]),
    "sandbag_clean": dict(glow=["glutes", "hams", "lowback", "upback"], turn=60, height=2.1, poses=[one(bag_clean(0)), one(bag_clean(1), turn=38)]),
    "battle_ropes": dict(glow=["shoulders", "forearms"], turn=64, height=1.95, floor=.12, poses=[one(ropes, wpx=1440, center=(1.15, 0))]),
    "glute_bridge": dict(glow=["glutes", "hams"], turn=76, height=1.9, tilt=11, floor=.22, horizon=.10, arrow=[((.44, .66), (.56, .66), .22)], poses=[one(bridge(0), center=(-.10, 0)), one(bridge(1), center=(-.10, 0))]),
    "kb_row": dict(glow=["lats:r", "upback", "biceps:r"], turn=68, height=1.9, floor=.12, poses=[one(kb_row(0), center=(.14, 0)), one(kb_row(1), center=(.14, 0))]),
    "kb_floor_press": dict(glow=["chest", "triceps", "shoulders"], turn=66, height=1.95, tilt=13, floor=.20, horizon=.10, arrow=[((.44, .70), (.56, .70), .22)], poses=[one(floor_press(0), center=(-.13, 0)), one(floor_press(1), center=(-.13, 0))]),
    "kb_curl": dict(glow=["biceps"], turn=52, poses=[one(curl(0)), one(curl(1))]),
    "kb_triceps": dict(glow=["triceps"], turn=66, height=2.5, floor=.08, poses=[one(triceps(0)), one(triceps(1))]),
    "neck_circles": dict(glow=["neck"], turn=40, height=.95, floor=-1.20, shadow=False, x=(.18, .50, .82), arrow=[((.295, .80), (.375, .80), .28), ((.615, .80), (.695, .80), .28)], poses=[one(neck("down"), wpx=560), one(neck("side"), wpx=560), one(neck("up"), wpx=560)]),
    "arm_circles": dict(glow=["shoulders"], turn=66, height=2.45, floor=.08, x=(.17, .50, .83), arrow=[((.30, .74), (.39, .80), .25), ((.61, .80), (.70, .74), .25)], poses=[one(arms("front")), one(arms("up")), one(arms("back"))]),
    "wrist_rocks": dict(glow=["wrists", "forearms"], turn=74, height=1.98, floor=.20, horizon=.10, arrow=[((.44, .70), (.56, .70), .22)], poses=[one(wrists(0), center=(-.36, 0)), one(wrists(1), center=(-.27, 0))]),
    "cat_cow": dict(glow=["spine"], turn=74, height=1.85, floor=.20, horizon=.10, arrow=[((.44, .74), (.56, .74), .22)], poses=[one(catcow(0), center=(-.36, 0)), one(catcow(1), center=(-.36, 0))]),
    "tspine_rotation": dict(glow=["upback", "shoulders:r"], turn=66, height=1.85, floor=.16, horizon=.08, arrow=[((.43, .66), (.55, .72), .22)], poses=[one(rotate(0), center=(-.36, 0)), one(rotate(1), center=(-.36, 0))]),
    "greatest_stretch": dict(glow=["hipflex:l", "quads:l", "glutes:r"], turn=70, height=2.05, floor=.13, arrow=[((.43, .66), (.56, .72), .22)], poses=[one(lunge_reach(0), center=(-.20, 0)), one(lunge_reach(1), center=(-.20, 0))]),
    "ankle_rock": dict(glow=["ankles:r", "calves:r"], turn=74, height=1.8, floor=.13, poses=[one(ankle(0), center=(-.05, 0)), one(ankle(1), center=(.0, 0))]),
    "deep_squat_hold": dict(glow=["adductors", "hipflex", "ankles"], turn=36, height=1.55, floor=.13, poses=[one(deep_squat, wpx=1440, center=(-.05, 0))]),
    "down_dog": dict(glow=["calves", "hams", "shoulders"], turn=80, height=1.88, floor=.16, horizon=.08, x=(.25, .75), arrow=[((.44, .82), (.56, .82), .22)], poses=[one(down_dog(1), center=(.12, 0)), one(down_dog(0), center=(.16, 0))]),
    "childs_pose": dict(glow=["lowback", "lats"], turn=74, height=1.25, floor=.26, horizon=.12, poses=[one(child, wpx=1440, center=(.03, 0))]),
    "chest_stretch": dict(glow=["chest:r", "shoulders:r"], turn=22, height=2.15, x=(.30, .76), arrow=[((.455, .34), (.57, .34), .22)], poses=[one(chest(0), center=(0, -.18)), one(chest(1), center=(.1, -.18))]),
    "mcgill_birddog": dict(glow=["lowback", "glutes"], turn=74, height=1.5, floor=.20, horizon=.10, poses=[one(bird_dog, wpx=1440, center=(-.32, 0))]),
    "mcgill_curlup": dict(glow=["abs"], turn=76, tilt=11, height=1.4, floor=.24, horizon=.10, poses=[one(curl_up, wpx=1440, center=(.0, 0))]),
    "mcgill_sideplank": dict(glow=["obliques:l", "abs"], turn=0, tilt=9, height=1.45, floor=.22, horizon=.10, poses=[one(side_plank, wpx=1440, center=(0, -.14))]),
    "sandbag_squat": dict(glow=["quads", "glutes"], turn=48, poses=[one(bag_squat(0)), one(bag_squat(1))]),
    "sandbag_carry": dict(glow=["abs", "obliques", "upback"], turn=62, poses=[one(bag_walk("l")), one(bag_walk("r"))]),
    "shoulder_band_prep": dict(glow=["shoulders", "upback"], turn=36, x=(.24, .74), poses=[one(band_apart(0)), one(band_apart(1))]),
    "strict_pullup": dict(glow=["lats", "upback", "biceps"], turn=148, height=2.78, floor=.05, x=(.24, .76), poses=[one(pull_up(0)), one(pull_up(1))]),
    "rig_hang": dict(glow=["lats", "forearms"], turn=32, height=2.72, floor=.06, poses=[one(dead_hang, wpx=1440)]),
    "c2_rower": dict(glow=["quads", "upback", "lats"], turn=82, height=2.72, floor=.20, horizon=.07, x=(.245, .75), arrow=[((.45, .78), (.55, .78), .22)], poses=[one(row(0), center=(.29, 0)), one(row(1), center=(.29, 0))]),
}
