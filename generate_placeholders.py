#!/usr/bin/env python3
"""
Procedural placeholder artwork for the portfolio.

Every project, category, the hero and the About portrait get cinematic "film
stills" drawn as SVG (light, haze, grain, silhouettes). They exist only so the
site looks finished on day one: drop your own JPG/WebP/MP4 files in assets/ and
point js/data.js at them. You never need to run this script again.

    python3 tools/generate_placeholders.py
"""
import math
import os
import random

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "img")

# ---------------------------------------------------------------- palettes
# a = dark/top, b = mid/warm, hi = highlight, ac = accent, dp = deepest, gl = glow
PAL = {
    "gold":    dict(a="#1b1510", b="#7a6143", hi="#f4e4c6", ac="#c6a56b", dp="#0b0907", gl="#e9c88a"),
    "burgundy": dict(a="#2a0f15", b="#7a3a45", hi="#ead8c6", ac="#c6a56b", dp="#0c0507", gl="#d9a58f"),
    "dusk":    dict(a="#0f121a", b="#5c4a50", hi="#f0c08f", ac="#c6a56b", dp="#06070a", gl="#f3b76e"),
    "teal":    dict(a="#0a1719", b="#35595c", hi="#d4e3d9", ac="#c6a56b", dp="#04090a", gl="#9fc4bd"),
    "golden":  dict(a="#3a2616", b="#c98f4f", hi="#fbe6c0", ac="#f0cf94", dp="#150c06", gl="#ffd89a"),
    "mist":    dict(a="#171c21", b="#8a9aa0", hi="#e9ecea", ac="#c6a56b", dp="#0a0d10", gl="#dfe6e4"),
    "noir":    dict(a="#0b0b0b", b="#2b2926", hi="#f4f0e8", ac="#c6a56b", dp="#000000", gl="#f1dfba"),
    "emerald": dict(a="#0b1812", b="#3b6a52", hi="#dbe7c9", ac="#c6a56b", dp="#040a07", gl="#cfe0a8"),
    "indigo":  dict(a="#0c0919", b="#3b1f4c", hi="#f0d4c8", ac="#c6a56b", dp="#04030a", gl="#c9566e"),
    "sand":    dict(a="#2a1f17", b="#b39a74", hi="#f3e6cf", ac="#c6a56b", dp="#0f0b08", gl="#f0d6a6"),
    "rose":    dict(a="#2a1618", b="#b4757a", hi="#fae0d6", ac="#d8b27a", dp="#100708", gl="#f3b9a7"),
    "marigold": dict(a="#2a1a08", b="#d49a2e", hi="#ffe9a8", ac="#f6cf6a", dp="#120a03", gl="#ffd36b"),
    "cream":   dict(a="#bfae94", b="#efe4d0", hi="#fffaf0", ac="#c6a56b", dp="#3a2c20", gl="#fff2d6"),
    "sienna":  dict(a="#1c0c06", b="#a4532b", hi="#f2c9a0", ac="#c6a56b", dp="#0a0402", gl="#f0a060"),
    "salt":    dict(a="#1c2226", b="#b9c2c4", hi="#ffffff", ac="#c6a56b", dp="#0b0e10", gl="#f4f7f7"),
}

# ---------------------------------------------------------------- canvas


class Cv:
    def __init__(self, w, h, pal, seed):
        self.w, self.h, self.p = w, h, pal
        self.r = random.Random(seed)
        self.m = min(w, h)
        self.defs, self.out, self.k, self.bl = [], [], 0, {}

    def id(self, p="i"):
        self.k += 1
        return f"{p}{self.k}"

    def add(self, s):
        self.out.append(s)

    @staticmethod
    def _stops(stops):
        s = ""
        for t in stops:
            o, c = t[0], t[1]
            a = t[2] if len(t) > 2 else 1
            s += f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{a}"' if a < 1 else "") + "/>"
        return s

    def lin(self, stops, x1=0, y1=0, x2=0, y2=1):
        i = self.id("l")
        self.defs.append(f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">{self._stops(stops)}</linearGradient>')
        return f"url(#{i})"

    def rad(self, stops, cx, cy, r):
        i = self.id("r")
        self.defs.append(
            f'<radialGradient id="{i}" gradientUnits="userSpaceOnUse" cx="{cx:.0f}" cy="{cy:.0f}" r="{r:.0f}">{self._stops(stops)}</radialGradient>'
        )
        return f"url(#{i})"

    def blur(self, sd):
        sd = round(sd, 1)
        if sd not in self.bl:
            i = self.id("b")
            self.bl[sd] = i
            self.defs.append(
                f'<filter id="{i}" filterUnits="userSpaceOnUse" x="{-self.w*.2:.0f}" y="{-self.h*.2:.0f}" '
                f'width="{self.w*1.4:.0f}" height="{self.h*1.4:.0f}"><feGaussianBlur stdDeviation="{sd}"/></filter>'
            )
        return f"url(#{self.bl[sd]})"

    def svg(self, grain=0.16, vig=0.62, bars=False):
        w, h = self.w, self.h
        vg = self.rad([(0.45, "#000", 0), (1, "#000", vig)], w / 2, h / 2, math.hypot(w, h) * 0.58)
        gid = self.id("g")
        self.defs.append(
            f'<filter id="{gid}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" '
            f'baseFrequency="0.85" numOctaves="2" seed="{self.r.randint(1, 99)}" stitchTiles="stitch"/>'
            f'<feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .9 0"/></filter>'
        )
        body = "".join(self.out)
        extra = ""
        if bars:
            bh = h * 0.115
            extra = f'<rect width="{w}" height="{bh:.0f}" fill="#000"/><rect y="{h-bh:.0f}" width="{w}" height="{bh:.0f}" fill="#000"/>'
        return (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="xMidYMid slice">'
            f"<defs>{''.join(self.defs)}</defs>{body}"
            f'<rect width="{w}" height="{h}" fill="{vg}"/>'
            f'<rect width="{w}" height="{h}" filter="url(#{gid})" opacity="{grain}" style="mix-blend-mode:overlay"/>{extra}</svg>'
        )


# ---------------------------------------------------------------- helpers


def rect(x, y, w, h, fill, extra=""):
    return f'<rect x="{x:.0f}" y="{y:.0f}" width="{w:.0f}" height="{h:.0f}" fill="{fill}" {extra}/>'


def bokeh(c, n, x0, y0, x1, y1, cols, rmin, rmax, op=(0.12, 0.5), bl=2.5):
    g = []
    for _ in range(n):
        g.append(
            f'<circle cx="{c.r.uniform(x0,x1):.0f}" cy="{c.r.uniform(y0,y1):.0f}" r="{c.r.uniform(rmin,rmax):.0f}" '
            f'fill="{c.r.choice(cols)}" opacity="{c.r.uniform(*op):.2f}"/>'
        )
    c.add(f'<g filter="{c.blur(bl)}">' + "".join(g) + "</g>")


def haze(c, n, y0, y1, col, op=0.18, bl=40, wmin=0.3, wmax=0.8):
    g = []
    for _ in range(n):
        rx = c.w * c.r.uniform(wmin, wmax) / 2
        g.append(
            f'<ellipse cx="{c.r.uniform(0,c.w):.0f}" cy="{c.r.uniform(y0,y1):.0f}" rx="{rx:.0f}" ry="{rx*c.r.uniform(.08,.2):.0f}" '
            f'fill="{col}" opacity="{op*c.r.uniform(.5,1):.2f}"/>'
        )
    c.add(f'<g filter="{c.blur(bl)}">' + "".join(g) + "</g>")


def ridge(c, y, amp, col, op=1, step=40):
    r = c.r
    f1, f2, f3 = r.uniform(1.2, 2.4), r.uniform(3, 5.5), r.uniform(7, 12)
    p1, p2, p3 = r.uniform(0, 6.3), r.uniform(0, 6.3), r.uniform(0, 6.3)
    pts = []
    x = -step
    while x <= c.w + step:
        t = x / c.w
        v = math.sin(t * f1 * 3 + p1) * 0.5 + math.sin(t * f2 * 3 + p2) * 0.3 + math.sin(t * f3 * 3 + p3) * 0.2
        pts.append(f"{x:.0f},{y + v * amp:.0f}")
        x += step
    c.add(f'<polygon points="{" ".join(pts)} {c.w+step},{c.h+10} -{step},{c.h+10}" fill="{col}" opacity="{op}"/>')


def person(x, yb, H, fill, style="coat", op=1):
    r = H * 0.058
    hy = yb - H + r
    sw = H * 0.115
    sy = yb - H + 2 * r + H * 0.012
    head = f'<ellipse cx="{x:.0f}" cy="{hy:.0f}" rx="{r*.86:.0f}" ry="{r:.0f}"/>'
    neck = f'<rect x="{x-H*.017:.0f}" y="{hy:.0f}" width="{H*.034:.0f}" height="{r*1.6:.0f}"/>'
    if style == "dress":
        bw = H * 0.2
        body = (
            f'<path d="M{x-sw:.0f},{sy+H*.025:.0f} Q{x-sw:.0f},{sy:.0f} {x:.0f},{sy:.0f} Q{x+sw:.0f},{sy:.0f} {x+sw:.0f},{sy+H*.025:.0f} '
            f'L{x+sw*.55:.0f},{sy+H*.28:.0f} Q{x+bw*1.15:.0f},{yb-H*.2:.0f} {x+bw:.0f},{yb:.0f} L{x-bw:.0f},{yb:.0f} '
            f'Q{x-bw*1.15:.0f},{yb-H*.2:.0f} {x-sw*.55:.0f},{sy+H*.28:.0f} Z"/>'
        )
    else:
        hem = yb - H * 0.40
        body = (
            f'<path d="M{x-sw:.0f},{sy+H*.025:.0f} Q{x-sw:.0f},{sy:.0f} {x:.0f},{sy:.0f} Q{x+sw:.0f},{sy:.0f} {x+sw:.0f},{sy+H*.025:.0f} '
            f'L{x+sw*1.05:.0f},{hem:.0f} L{x-sw*1.05:.0f},{hem:.0f} Z"/>'
            f'<rect x="{x-H*.05:.0f}" y="{hem-2:.0f}" width="{H*.04:.0f}" height="{yb-hem+2:.0f}"/>'
            f'<rect x="{x+H*.01:.0f}" y="{hem-2:.0f}" width="{H*.04:.0f}" height="{yb-hem+2:.0f}"/>'
        )
    return f'<g fill="{fill}" opacity="{op}">{head}{neck}{body}</g>'


def sky(c, top, bot, hz):
    c.add(rect(0, 0, c.w, c.h, c.lin([(0, top), (hz / c.h, bot), (1, c.p["dp"])])))


def sun(c, x, y, rad, col=None, core=True):
    col = col or c.p["gl"]
    c.add(rect(0, 0, c.w, c.h, c.rad([(0, col, 0.95), (0.25, col, 0.35), (1, col, 0)], x, y, rad)))
    if core:
        c.add(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rad*.07:.0f}" fill="{c.p["hi"]}" opacity=".95"/>')


def beams(c, n, x0, x1, ytop, ybot, cols, op=0.22, bl=10):
    g = []
    for i in range(n):
        tx = c.r.uniform(x0, x1)
        bx = tx + c.r.uniform(-c.w * 0.45, c.w * 0.45)
        wd = c.w * c.r.uniform(0.03, 0.07)
        gr = c.lin([(0, cols[i % len(cols)], op * 1.4), (1, cols[i % len(cols)], 0)], 0, 0, 0, 1)
        g.append(f'<polygon points="{tx-wd/4:.0f},{ytop:.0f} {tx+wd/4:.0f},{ytop:.0f} {bx+wd:.0f},{ybot:.0f} {bx-wd:.0f},{ybot:.0f}" fill="{gr}"/>')
    c.add(f'<g filter="{c.blur(bl)}" style="mix-blend-mode:screen">' + "".join(g) + "</g>")


def crowd(c, y, rows=2, fill=None, hands=True):
    fill = fill or c.p["dp"]
    g = []
    for row in range(rows):
        s = c.h * (0.07 + row * 0.03)
        x = -s
        while x < c.w + s:
            yy = y + row * s * 0.55 + c.r.uniform(-s * .12, s * .12)
            g.append(f'<ellipse cx="{x:.0f}" cy="{yy:.0f}" rx="{s*.34:.0f}" ry="{s*.4:.0f}"/>')
            g.append(f'<path d="M{x-s*.75:.0f},{c.h+5} Q{x-s*.7:.0f},{yy+s*.5:.0f} {x:.0f},{yy+s*.45:.0f} Q{x+s*.7:.0f},{yy+s*.5:.0f} {x+s*.75:.0f},{c.h+5} Z"/>')
            if hands and c.r.random() < 0.22:
                g.append(f'<rect x="{x+s*.25:.0f}" y="{yy-s*1.1:.0f}" width="{s*.12:.0f}" height="{s*.95:.0f}" rx="{s*.06:.0f}" transform="rotate({c.r.uniform(-18,18):.0f} {x:.0f} {yy:.0f})"/>')
            x += s * c.r.uniform(0.85, 1.15)
    c.add(f'<g fill="{fill}">' + "".join(g) + "</g>")


# ---------------------------------------------------------------- scenes


def sc_portrait(c, v):
    w, h, p, r = c.w, c.h, c.p, c.r
    c.add(rect(0, 0, w, h, c.lin([(0, p["a"]), (1, p["b"])], 0, 0.1, 1, 1)))
    lx = w * r.uniform(0.0, 0.25)
    gl = c.lin([(0, p["hi"], 0.55), (1, p["hi"], 0)], 0, 0, 0.9, 1)
    c.add(f'<polygon points="{lx:.0f},0 {lx+w*.34:.0f},0 {lx+w*.7:.0f},{h} {lx+w*.2:.0f},{h}" fill="{gl}" filter="{c.blur(c.m*.025)}" opacity=".6"/>')
    bokeh(c, 14, 0, 0, w, h * .7, [p["gl"], p["hi"], p["ac"]], c.m * .02, c.m * .07, (0.05, 0.25), c.m * .012)
    cx = w * r.uniform(0.44, 0.58)
    hy = h * r.uniform(0.38, 0.44)
    ry = h * 0.145
    rx = ry * 0.78
    sh = min(w * 0.42, h * 0.55)
    sy = h * 0.69

    def bust(dx, fill, op=1, extra=""):
        x = cx + dx
        return (
            f'<g fill="{fill}" opacity="{op}" {extra}>'
            f'<ellipse cx="{x:.0f}" cy="{hy:.0f}" rx="{rx:.0f}" ry="{ry:.0f}"/>'
            f'<path d="M{x-rx*1.02:.0f},{hy-ry*.15:.0f} Q{x-rx*1.1:.0f},{hy-ry*1.12:.0f} {x:.0f},{hy-ry*1.1:.0f} Q{x+rx*1.15:.0f},{hy-ry*1.08:.0f} {x+rx*1.0:.0f},{hy-ry*.1:.0f} Q{x+rx*.7:.0f},{hy-ry*.7:.0f} {x:.0f},{hy-ry*.72:.0f} Q{x-rx*.7:.0f},{hy-ry*.7:.0f} {x-rx*1.02:.0f},{hy-ry*.15:.0f}Z"/>'
            f'<rect x="{x-rx*.36:.0f}" y="{hy+ry*.6:.0f}" width="{rx*.72:.0f}" height="{sy-hy:.0f}"/>'
            f'<path d="M{x-sh:.0f},{h+4} C{x-sh*.95:.0f},{h*.82:.0f} {x-sh*.5:.0f},{sy+h*.02:.0f} {x-rx*.4:.0f},{sy-h*.03:.0f} L{x+rx*.4:.0f},{sy-h*.03:.0f} C{x+sh*.5:.0f},{sy+h*.02:.0f} {x+sh*.95:.0f},{h*.82:.0f} {x+sh:.0f},{h+4}Z"/>'
            "</g>"
        )

    c.add(bust(-c.m * 0.012, p["hi"], 0.55, f'filter="{c.blur(c.m*.006)}"'))
    body = c.lin([(0, p["dp"]), (1, p["a"])], 0, 0, 1, 0)
    c.add(bust(0, body))
    c.add(f'<ellipse cx="{cx-rx*.35:.0f}" cy="{hy+ry*.05:.0f}" rx="{rx*.45:.0f}" ry="{ry*.7:.0f}" fill="{p["hi"]}" opacity=".08" filter="{c.blur(c.m*.02)}"/>')


def sc_street(c, v):
    w, h, p, r = c.w, c.h, c.p, c.r
    hz = h * 0.62
    sky(c, p["a"], p["b"], hz)
    sun(c, w * r.uniform(.3, .7), hz * .9, c.m * .6, p["gl"], core=False)
    for layer, (col, op, hmin, hmax) in enumerate([(p["a"], .55, .2, .45), (p["dp"], .95, .25, .7)]):
        x = -20
        while x < w + 20:
            bw = r.uniform(w * .06, w * .16)
            bh = hz * r.uniform(hmin, hmax)
            c.add(rect(x, hz - bh, bw + 2, bh + 4, col, f'opacity="{op}"'))
            if layer == 1:
                ws = []
                for _ in range(int(bw * bh / 9000)):
                    ws.append(rect(x + r.uniform(8, bw - 18), hz - bh + r.uniform(10, bh - 10), 7, 11, p["gl"], f'opacity="{r.uniform(.25,.9):.2f}"'))
                c.add("".join(ws))
            x += bw
    c.add(rect(0, hz, w, h - hz, c.lin([(0, p["b"], .55), (0.12, p["a"]), (1, p["dp"])])))
    lamps = [w * r.uniform(.1, .9) for _ in range(3)]
    for lx in lamps:
        c.add(f'<ellipse cx="{lx:.0f}" cy="{hz+(h-hz)*.45:.0f}" rx="{c.m*.025:.0f}" ry="{(h-hz)*.5:.0f}" fill="{p["gl"]}" opacity=".28" filter="{c.blur(c.m*.012)}"/>')
        c.add(rect(lx - 3, hz - h * .26, 6, h * .26, p["dp"]))
        c.add(f'<circle cx="{lx:.0f}" cy="{hz-h*.26:.0f}" r="{c.m*.11:.0f}" fill="{p["gl"]}" opacity=".5" filter="{c.blur(c.m*.03)}"/>')
        c.add(f'<circle cx="{lx:.0f}" cy="{hz-h*.26:.0f}" r="{c.m*.011:.0f}" fill="{p["hi"]}"/>')
    px = w * r.uniform(.3, .7)
    H = h * .36
    c.add(person(px, hz + (h - hz) * .62, H, p["dp"], "coat"))
    yb = hz + (h - hz) * .62
    c.add(f'<path d="M{px-H*.34:.0f},{yb-H*.86:.0f} Q{px:.0f},{yb-H*1.22:.0f} {px+H*.34:.0f},{yb-H*.86:.0f} Z" fill="{p["dp"]}"/>')
    c.add(f'<ellipse cx="{px:.0f}" cy="{yb+H*.04:.0f}" rx="{H*.26:.0f}" ry="{H*.03:.0f}" fill="{p["gl"]}" opacity=".12"/>')
    rain = "".join(
        f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x-14:.0f}" y2="{y+60:.0f}"/>'
        for x, y in ((r.uniform(0, w + 100), r.uniform(0, h)) for _ in range(int(w / 12)))
    )
    c.add(f'<g stroke="{p["hi"]}" stroke-width="1.2" opacity=".14">{rain}</g>')
    haze(c, 4, hz, h * .9, p["gl"], .1, c.m * .05)


def sc_wedding(c, v):
    w, h, p, r = c.w, c.h, c.p, c.r
    c.add(rect(0, 0, w, h, c.lin([(0, p["a"]), (0.55, p["b"]), (1, p["dp"])])))
    sx, sy = w * r.uniform(.4, .6), h * .42
    sun(c, sx, sy, c.m * .95, p["gl"], core=False)
    bokeh(c, 46, 0, 0, w, h * .75, [p["hi"], p["gl"], p["ac"]], c.m * .012, c.m * .05, (0.12, 0.6), c.m * .006)
    H = h * .62
    yb = h * .93
    cx = w * r.uniform(.45, .55)
    veil = c.lin([(0, p["hi"], .45), (1, p["hi"], 0)], 0, 0, 1, 0)
    c.add(f'<path d="M{cx+H*.12:.0f},{yb-H*.9:.0f} C{cx+H*.6:.0f},{yb-H*.95:.0f} {cx+H*.9:.0f},{yb-H*.5:.0f} {cx+H*1.1:.0f},{yb:.0f} L{cx+H*.2:.0f},{yb:.0f}Z" fill="{veil}" filter="{c.blur(c.m*.004)}"/>')
    c.add(person(cx - H * .13, yb, H, p["dp"], "coat"))
    c.add(person(cx + H * .13, yb, H * .94, p["dp"], "dress"))
    c.add(rect(0, yb - 4, w, h - yb + 8, c.lin([(0, p["dp"], .0), (1, p["dp"])])))
    leaves = []
    for _ in range(9):
        side = r.choice([0, w])
        leaves.append(f'<ellipse cx="{side+r.uniform(-w*.08,w*.08):.0f}" cy="{r.uniform(h*.1,h*1.0):.0f}" rx="{c.m*r.uniform(.05,.14):.0f}" ry="{c.m*r.uniform(.12,.26):.0f}" transform="rotate({r.uniform(-50,50):.0f})"/>')
    c.add(f'<g fill="{p["dp"]}" opacity=".85" filter="{c.blur(c.m*.02)}">' + "".join(leaves) + "</g>")


def sc_event(c, v, singer=False):
    w, h, p, r = c.w, c.h, c.p, c.r
    c.add(rect(0, 0, w, h, c.lin([(0, p["dp"]), (0.7, p["a"]), (1, p["b"], .6)])))
    c.add(rect(0, 0, w, h, c.rad([(0, p["gl"], .55), (1, p["gl"], 0)], w / 2, h * .78, c.m * .8)))
    beams(c, 8, w * .1, w * .9, -10, h * .85, [p["gl"], p["ac"], p["hi"]], .26, c.m * .012)
    haze(c, 5, h * .3, h * .8, p["hi"], .09, c.m * .06)
    bokeh(c, 24, 0, 0, w, h * .7, [p["gl"], p["hi"], p["ac"]], c.m * .012, c.m * .04, (0.1, 0.45), c.m * .007)
    if singer:
        cx = w * r.uniform(.42, .58)
        H = h * .62
        c.add(rect(0, 0, w, h, c.rad([(0, p["hi"], .75), (.3, p["gl"], .3), (1, p["gl"], 0)], cx, h * .45, c.m * .5)))
        c.add(person(cx, h * 1.0, H, p["dp"], "coat"))
        c.add(f'<rect x="{cx+H*.1:.0f}" y="{h-H*.78:.0f}" width="{H*.012:.0f}" height="{H*.2:.0f}" fill="{p["dp"]}" transform="rotate(18 {cx:.0f} {h-H*.8:.0f})"/>')
    crowd(c, h * .93, 2, p["dp"])


def sc_fashion(c, v):
    w, h, p, r = c.w, c.h, c.p, c.r
    c.add(rect(0, 0, w, h, c.lin([(0, p["a"]), (1, p["b"])], 0, 0, 1, 1)))
    cx = w * r.uniform(.42, .58)
    c.add(f'<circle cx="{cx+c.m*.12:.0f}" cy="{h*.42:.0f}" r="{c.m*.34:.0f}" fill="{p["ac"]}" opacity=".85"/>')
    c.add(f'<circle cx="{cx+c.m*.12:.0f}" cy="{h*.42:.0f}" r="{c.m*.34:.0f}" fill="{c.rad([(0,p["hi"],.4),(1,p["hi"],0)],cx,h*.35,c.m*.4)}"/>')
    fy = h * .86
    c.add(rect(0, fy, w, h - fy, c.lin([(0, p["dp"], .85), (1, p["dp"])])))
    H = h * .78
    c.add(f'<g transform="translate(0,{fy:.0f}) skewX(-38) translate(0,{-fy:.0f})" opacity=".32">{person(cx-c.m*.02, fy, H, p["dp"], "dress")}</g>')
    c.add(person(cx, fy, H, p["dp"], "dress"))
    c.add(f'<path d="M{cx-H*.1:.0f},{fy-H*.28:.0f} C{cx-H*.5:.0f},{fy-H*.2:.0f} {cx-H*.55:.0f},{fy-H*.06:.0f} {cx-H*.62:.0f},{fy:.0f}" stroke="{p["dp"]}" stroke-width="{H*.05:.0f}" fill="none" opacity=".92" stroke-linecap="round"/>')
    haze(c, 3, h * .8, h, p["hi"], .06, c.m * .04)


def sc_landscape(c, v):
    w, h, p, r = c.w, c.h, c.p, c.r
    hz = h * .58
    sky(c, p["a"], p["b"], hz)
    sx = w * r.uniform(.25, .75)
    sun(c, sx, hz * r.uniform(.55, .85), c.m * .8, p["gl"])
    cols = [p["b"], p["a"], p["a"], p["dp"], p["dp"]]
    ys = [hz - h * .04, hz + h * .02, hz + h * .1, hz + h * .2, hz + h * .34]
    for i in range(5):
        ridge(c, ys[i], h * (.07 - i * .006), cols[i], .55 + i * .11)
        haze(c, 2, ys[i] + h * .02, ys[i] + h * .1, p["gl"] if i < 3 else p["hi"], .22 - i * .03, c.m * .04, .6, 1.2)
    trees = []
    for _ in range(26):
        tx, th = r.uniform(0, w), r.uniform(h * .05, h * .13)
        ty = h * r.uniform(.88, 1.0)
        trees.append(f'<polygon points="{tx:.0f},{ty-th:.0f} {tx-th*.22:.0f},{ty:.0f} {tx+th*.22:.0f},{ty:.0f}"/>')
    c.add(f'<g fill="{p["dp"]}">' + "".join(trees) + "</g>")
    if v % 2 == 0:
        c.add(person(w * r.uniform(.2, .8), h * 1.0, h * .17, p["dp"], "coat"))


def sc_concept(c, v):
    w, h, p, r = c.w, c.h, c.p, c.r
    c.add(rect(0, 0, w, h, c.lin([(0, p["dp"]), (1, p["a"])])))
    mx, my = w * r.uniform(.4, .6), h * .38
    var = v % 3
    c.add(rect(0, 0, w, h, c.rad([(0, p["gl"], .5), (1, p["gl"], 0)], mx, my, c.m * .8)))
    if var == 0:  # a doorway standing in nothing
        dw, dh = c.m * .22, c.m * .42
        c.add(f'<polygon points="{mx-dw/2:.0f},{h*.78-dh:.0f} {mx+dw/2:.0f},{h*.78-dh:.0f} {mx+dw*2.6:.0f},{h:.0f} {mx-dw*2.6:.0f},{h:.0f}" fill="{p["gl"]}" opacity=".25" filter="{c.blur(c.m*.02)}"/>')
        c.add(rect(mx - dw / 2 - 8, h * .78 - dh - 8, dw + 16, dh + 8, p["dp"]))
        c.add(rect(mx - dw / 2, h * .78 - dh, dw, dh, c.lin([(0, p["hi"]), (1, p["gl"])])))
        c.add(person(mx, h * .93, h * .2, p["dp"], "coat"))
    elif var == 1:  # eclipse + long shadow
        c.add(f'<circle cx="{mx:.0f}" cy="{my:.0f}" r="{c.m*.2:.0f}" fill="{p["dp"]}"/>')
        c.add(f'<circle cx="{mx:.0f}" cy="{my:.0f}" r="{c.m*.2:.0f}" fill="none" stroke="{p["hi"]}" stroke-width="3" opacity=".8" filter="{c.blur(2)}"/>')
        c.add(rect(0, h * .78, w, h * .22, p["dp"]))
        px = w * .3
        c.add(person(px, h * .78, h * .24, p["a"], "coat"))
        c.add(f'<polygon points="{px-8:.0f},{h*.78:.0f} {px+8:.0f},{h*.78:.0f} {w*.95:.0f},{h*.97:.0f} {w*.7:.0f},{h*.97:.0f}" fill="{p["dp"]}" opacity=".9"/>')
    else:  # rings above still water
        for i in range(5):
            c.add(f'<ellipse cx="{mx:.0f}" cy="{h*.4:.0f}" rx="{c.m*(.1+i*.045):.0f}" ry="{c.m*(.1+i*.045)*.28:.0f}" fill="none" stroke="{p["ac"] if i%2 else p["hi"]}" stroke-width="2.5" opacity="{.9-i*.12:.2f}" transform="rotate({-8+i*3} {mx:.0f} {h*.4:.0f})"/>')
        c.add(rect(0, h * .72, w, h * .28, c.lin([(0, p["a"]), (1, p["dp"])])))
        c.add(f'<ellipse cx="{mx:.0f}" cy="{h*.8:.0f}" rx="{c.m*.2:.0f}" ry="{c.m*.03:.0f}" fill="{p["gl"]}" opacity=".35" filter="{c.blur(c.m*.01)}"/>')
    bokeh(c, 14, 0, 0, w, h, [p["hi"], p["ac"]], 2, c.m * .008, (0.2, 0.7), 1)


def sc_lifestyle(c, v):
    w, h, p, r = c.w, c.h, c.p, c.r
    c.add(rect(0, 0, w, h, c.lin([(0, p["a"]), (0.7, p["b"]), (1, p["dp"], .9)], 0, 0, .3, 1)))
    lx = w * r.uniform(.1, .45)
    lw, lh = w * .36, h * .62
    gl = c.lin([(0, p["hi"], .9), (1, p["hi"], .45)], 0, 0, 1, 1)
    c.add(f'<g transform="skewX(-12)"><rect x="{lx+h*.08:.0f}" y="{h*.06:.0f}" width="{lw:.0f}" height="{lh:.0f}" fill="{gl}" filter="{c.blur(c.m*.006)}"/>'
          f'<g stroke="{p["a"]}" stroke-width="{c.m*.008:.0f}" opacity=".5"><line x1="{lx+h*.08+lw/2:.0f}" y1="{h*.06:.0f}" x2="{lx+h*.08+lw/2:.0f}" y2="{h*.06+lh:.0f}"/><line x1="{lx+h*.08:.0f}" y1="{h*.06+lh/2:.0f}" x2="{lx+h*.08+lw:.0f}" y2="{h*.06+lh/2:.0f}"/></g></g>')
    ty = h * .74
    c.add(rect(0, ty, w, h - ty, c.lin([(0, p["b"]), (1, p["dp"])])))
    cx = w * r.uniform(.5, .72)
    c.add(f'<ellipse cx="{cx:.0f}" cy="{ty+h*.05:.0f}" rx="{c.m*.11:.0f}" ry="{c.m*.02:.0f}" fill="{p["dp"]}" opacity=".35"/>')
    c.add(rect(cx - c.m * .05, ty - c.m * .1, c.m * .1, c.m * .11, p["hi"], f'rx="{c.m*.012:.0f}"'))
    c.add(f'<ellipse cx="{cx:.0f}" cy="{ty-c.m*.1:.0f}" rx="{c.m*.05:.0f}" ry="{c.m*.012:.0f}" fill="{p["dp"]}" opacity=".7"/>')
    c.add(f'<path d="M{cx:.0f},{ty-c.m*.11:.0f} q{c.m*.03:.0f},-{c.m*.06:.0f} 0,-{c.m*.12:.0f} q-{c.m*.03:.0f},-{c.m*.06:.0f} 0,-{c.m*.1:.0f}" stroke="{p["hi"]}" stroke-width="3" fill="none" opacity=".35" filter="{c.blur(3)}"/>')
    pl = []
    px = w * r.uniform(.06, .2)
    for i in range(7):
        a = -70 + i * 24
        pl.append(f'<ellipse cx="{px:.0f}" cy="{ty-c.m*.2:.0f}" rx="{c.m*.04:.0f}" ry="{c.m*.16:.0f}" transform="rotate({a} {px:.0f} {ty:.0f})"/>')
    c.add(f'<g fill="{p["dp"]}" opacity=".78" filter="{c.blur(c.m*.004)}">' + "".join(pl) + f'<rect x="{px-c.m*.05:.0f}" y="{ty-c.m*.04:.0f}" width="{c.m*.1:.0f}" height="{c.m*.1:.0f}" rx="6"/></g>')


def sc_product(c, v, item="bottle"):
    w, h, p, r = c.w, c.h, c.p, c.r
    c.add(rect(0, 0, w, h, c.rad([(0, p["b"], .85), (0.6, p["a"]), (1, p["dp"])], w / 2, h * .42, math.hypot(w, h) * .55)))
    cx = w * r.uniform(.47, .53)
    base = h * .78
    c.add(f'<polygon points="{cx-c.m*.06:.0f},0 {cx+c.m*.06:.0f},0 {cx+c.m*.34:.0f},{base:.0f} {cx-c.m*.34:.0f},{base:.0f}" fill="{c.lin([(0,p["hi"],.4),(1,p["hi"],0)])}" filter="{c.blur(c.m*.015)}"/>')
    c.add(rect(0, base, w, h - base, c.lin([(0, p["a"]), (1, p["dp"])])))
    pw = c.m * .3
    c.add(f'<ellipse cx="{cx:.0f}" cy="{base+h*.06:.0f}" rx="{pw*1.05:.0f}" ry="{pw*.2:.0f}" fill="{p["dp"]}"/>')
    c.add(rect(cx - pw, base - h * .01, pw * 2, h * .07, c.lin([(0, p["a"]), (.5, p["b"], .6), (1, p["a"])], 0, 0, 1, 0)))
    c.add(f'<ellipse cx="{cx:.0f}" cy="{base-h*.01:.0f}" rx="{pw:.0f}" ry="{pw*.19:.0f}" fill="{c.lin([(0,p["b"]),(1,p["a"])])}"/>')
    if item == "bottle":
        bw, bh = c.m * .2, c.m * .38
        top = base - bh - h * .01
        glass = c.lin([(0, p["dp"]), (.35, p["b"], .8), (.5, p["ac"], .9), (1, p["dp"])], 0, 0, 1, 0)
        c.add(f'<rect x="{cx-bw/2:.0f}" y="{top:.0f}" width="{bw:.0f}" height="{bh:.0f}" rx="{bw*.1:.0f}" fill="{glass}"/>')
        c.add(rect(cx - bw * .18, top - c.m * .07, bw * .36, c.m * .075, p["ac"], f'rx="3"'))
        c.add(rect(cx - bw * .22, top - c.m * .1, bw * .44, c.m * .035, p["hi"], f'rx="3" opacity=".9"'))
        c.add(rect(cx - bw * .4, top + bh * .08, bw * .06, bh * .8, p["hi"], 'opacity=".55" rx="3"'))
        c.add(rect(cx - bw * .28, top + bh * .38, bw * .56, bh * .26, p["dp"], 'opacity=".55"'))
        c.add(rect(cx - bw * .2, top + bh * .46, bw * .4, 3, p["ac"], ""))
        c.add(f'<g transform="translate(0,{2*(base-h*.01):.0f}) scale(1,-1)" opacity=".16"><rect x="{cx-bw/2:.0f}" y="{top:.0f}" width="{bw:.0f}" height="{bh:.0f}" fill="{p["hi"]}"/></g>')
    else:
        ry = c.m * .15
        cy = base - ry * 1.15
        c.add(f'<ellipse cx="{cx:.0f}" cy="{cy:.0f}" rx="{ry:.0f}" ry="{ry:.0f}" fill="none" stroke="{p["ac"]}" stroke-width="{c.m*.03:.0f}"/>')
        c.add(f'<ellipse cx="{cx-ry*.35:.0f}" cy="{cy-ry*.35:.0f}" rx="{ry*.6:.0f}" ry="{ry*.6:.0f}" fill="none" stroke="{p["hi"]}" stroke-width="3" opacity=".7" filter="{c.blur(1.5)}"/>')
        dx, dy, dr = cx, cy - ry - c.m * .02, c.m * .05
        c.add(f'<polygon points="{dx-dr:.0f},{dy:.0f} {dx-dr*.5:.0f},{dy-dr:.0f} {dx+dr*.5:.0f},{dy-dr:.0f} {dx+dr:.0f},{dy:.0f} {dx:.0f},{dy+dr*.8:.0f}" fill="{p["hi"]}"/>')
        c.add(f'<g stroke="{p["hi"]}" stroke-width="2" opacity=".9"><line x1="{dx-dr*2:.0f}" y1="{dy-dr*.6:.0f}" x2="{dx+dr*2:.0f}" y2="{dy-dr*.6:.0f}"/><line x1="{dx:.0f}" y1="{dy-dr*2.4:.0f}" x2="{dx:.0f}" y2="{dy+dr*1.2:.0f}"/></g>')
    bokeh(c, 18, 0, 0, w, h, [p["ac"], p["hi"]], 2, c.m * .02, (0.1, 0.55), 1.5)


def sc_short(c, v):
    w, h, p, r = c.w, c.h, c.p, c.r
    vx, vy = w * r.uniform(.46, .54), h * .5
    c.add(rect(0, 0, w, h, c.lin([(0, p["a"]), (.5, p["b"], .8), (1, p["dp"])])))
    c.add(rect(0, 0, w, h, c.rad([(0, p["gl"], .9), (.2, p["gl"], .35), (1, p["gl"], 0)], vx, vy, c.m * .6)))
    c.add(f'<polygon points="{vx-6:.0f},{vy:.0f} {vx+6:.0f},{vy:.0f} {w*.78:.0f},{h:.0f} {w*.22:.0f},{h:.0f}" fill="{p["dp"]}"/>')
    c.add(f'<polygon points="{vx-1:.0f},{vy:.0f} {vx+1:.0f},{vy:.0f} {w*.51:.0f},{h:.0f} {w*.49:.0f},{h:.0f}" fill="{p["hi"]}" opacity=".35"/>')
    for side in (-1, 1):
        for i in range(9):
            t = i / 9
            x = vx + side * (w * .12 + t * t * w * .6)
            hh = h * (.1 + t * t * .7)
            c.add(f'<polygon points="{x:.0f},{vy+t*t*h*.4-hh:.0f} {x-hh*.18:.0f},{vy+t*t*h*.4:.0f} {x+hh*.18:.0f},{vy+t*t*h*.4:.0f}" fill="{p["dp"]}" opacity="{.5+t*.5:.2f}"/>')
    haze(c, 4, vy, h * .85, p["hi"], .14, c.m * .05)
    c.add(person(vx + w * .02, vy + h * .17, h * .13, p["dp"], "coat"))
    sun(c, vx, vy, c.m * .4, p["hi"], core=False)
    c.add(f'<ellipse cx="{vx:.0f}" cy="{vy:.0f}" rx="{w*.32:.0f}" ry="{c.m*.012:.0f}" fill="{p["hi"]}" opacity=".5" filter="{c.blur(c.m*.006)}"/>')


def sc_narrative(c, v):
    w, h, p, r = c.w, c.h, c.p, c.r
    c.add(rect(0, 0, w, h, c.lin([(0, p["a"]), (1, p["dp"])], 0, 0, 1, 1)))
    ww, wh = w * .3, h * .58
    wx = w * r.uniform(.06, .16)
    c.add(rect(wx, h * .12, ww, wh, c.lin([(0, p["gl"], .75), (1, p["b"], .5)])))
    rn = "".join(f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x-5:.0f}" y2="{y+34:.0f}"/>' for x, y in ((r.uniform(wx, wx + ww), r.uniform(h * .12, h * .12 + wh)) for _ in range(70)))
    c.add(f'<g stroke="{p["hi"]}" stroke-width="1.3" opacity=".45">{rn}</g>')
    c.add(f'<g stroke="{p["dp"]}" stroke-width="{c.m*.012:.0f}"><line x1="{wx+ww/2:.0f}" y1="{h*.12:.0f}" x2="{wx+ww/2:.0f}" y2="{h*.12+wh:.0f}"/><line x1="{wx:.0f}" y1="{h*.12+wh*.5:.0f}" x2="{wx+ww:.0f}" y2="{h*.12+wh*.5:.0f}"/></g>')
    c.add(f'<polygon points="{wx:.0f},{h*.12:.0f} {wx+ww:.0f},{h*.12:.0f} {w*.85:.0f},{h:.0f} {wx+ww*.2:.0f},{h:.0f}" fill="{p["gl"]}" opacity=".07" filter="{c.blur(c.m*.02)}"/>')
    lx, ly = w * r.uniform(.72, .86), h * .38
    c.add(rect(0, 0, w, h, c.rad([(0, p["gl"], .8), (.3, p["ac"], .25), (1, p["ac"], 0)], lx, ly, c.m * .45)))
    c.add(f'<polygon points="{lx-c.m*.05:.0f},{ly-c.m*.05:.0f} {lx+c.m*.05:.0f},{ly-c.m*.05:.0f} {lx+c.m*.08:.0f},{ly+c.m*.03:.0f} {lx-c.m*.08:.0f},{ly+c.m*.03:.0f}" fill="{p["gl"]}"/>')
    c.add(rect(lx - 3, ly + c.m * .03, 6, h * .3, p["dp"]))
    ty = h * .72
    mx = w * .52
    for off, hh in ((-w * .13, h * .3), (w * .09, h * .27)):
        x = mx + off
        c.add(f'<ellipse cx="{x:.0f}" cy="{ty-hh*.82:.0f}" rx="{hh*.12:.0f}" ry="{hh*.15:.0f}" fill="{p["dp"]}"/>')
        c.add(f'<path d="M{x-hh*.36:.0f},{ty+4} Q{x-hh*.34:.0f},{ty-hh*.6:.0f} {x:.0f},{ty-hh*.62:.0f} Q{x+hh*.34:.0f},{ty-hh*.6:.0f} {x+hh*.36:.0f},{ty+4}Z" fill="{p["dp"]}"/>')
        c.add(f'<ellipse cx="{x+hh*.1:.0f}" cy="{ty-hh*.82:.0f}" rx="{hh*.04:.0f}" ry="{hh*.12:.0f}" fill="{p["gl"]}" opacity=".35" filter="{c.blur(3)}"/>')
    c.add(rect(w * .2, ty, w * .66, h * .3, c.lin([(0, p["b"], .65), (1, p["dp"])])))
    c.add(f'<ellipse cx="{w*.42:.0f}" cy="{h*.98:.0f}" rx="{c.m*.18:.0f}" ry="{c.m*.2:.0f}" fill="{p["dp"]}" filter="{c.blur(c.m*.03)}"/>')
    bokeh(c, 10, 0, 0, w, h, [p["gl"], p["hi"]], c.m * .01, c.m * .03, (0.08, .3), 3)


def sc_model(c, v):
    w, h, p, r = c.w, c.h, c.p, c.r
    c.add(rect(0, 0, w, h, c.lin([(0, p["dp"]), (1, p["a"])], 0, 0, 1, 1)))
    flip = -1 if v % 2 else 1
    c.add(rect(0, 0, w, h, c.rad([(0, p["gl"], .5), (1, p["gl"], 0)], w * (.5 - flip * .25), h * .4, c.m * .7)))
    H = h * r.uniform(.9, 1.05)
    x0 = w * .5 - H * .36
    y0 = h * .5 - H * .52
    d = (
        "M.35,.02 C.60,0 .80,.12 .82,.30 L.84,.40 Q.87,.45 .84,.48 L.93,.60 Q.92,.64 .86,.64 L.84,.66 Q.86,.69 .84,.71 "
        "Q.83,.73 .85,.75 Q.84,.78 .82,.79 Q.80,.83 .80,.87 L.74,.93 L.62,.90 L.60,1.1 L.12,1.1 L.10,.5 C.10,.2 .2,.05 .35,.02Z"
    )
    sc = H * .72
    tr = f'translate({x0:.0f},{y0:.0f}) scale({sc*flip:.0f},{H:.0f})' if flip == 1 else f'translate({x0+sc:.0f},{y0:.0f}) scale({-sc:.0f},{H:.0f})'
    lit = c.lin([(0, p["hi"]), (.38, p["b"]), (.62, p["dp"]), (1, p["dp"])], 0, 0, 1, 0)
    c.add(f'<path d="{d}" transform="{tr}" fill="{p["ac"]}" opacity=".7" filter="{c.blur(c.m*.006)}"/>')
    c.add(f'<g transform="translate({-flip*c.m*.006:.1f},0)"><path d="{d}" transform="{tr}" fill="{lit}" opacity=".96"/></g>')
    c.add(f'<ellipse cx="{w*.5+flip*H*.05:.0f}" cy="{h*.52:.0f}" rx="{c.m*.2:.0f}" ry="{c.m*.012:.0f}" fill="{p["hi"]}" opacity=".6" filter="{c.blur(c.m*.005)}"/>')
    bokeh(c, 12, 0, 0, w, h, [p["gl"], p["ac"]], c.m * .01, c.m * .035, (0.08, .35), 3)


def sc_fashionfilm(c, v):
    w, h, p, r = c.w, c.h, c.p, c.r
    c.add(rect(0, 0, w, h, c.lin([(0, p["a"]), (1, p["b"])], 0, 0, 1, 1)))
    c.add(f'<circle cx="{w*r.uniform(.3,.7):.0f}" cy="{h*.4:.0f}" r="{c.m*.3:.0f}" fill="{p["ac"]}" opacity=".5" filter="{c.blur(c.m*.02)}"/>')
    cols = [p["ac"], p["hi"], p["b"], p["gl"], p["dp"]]
    for i in range(9):
        y0 = h * r.uniform(.1, .9)
        d = (f"M-50,{y0:.0f} C{w*.25:.0f},{y0-h*r.uniform(.2,.5):.0f} {w*.55:.0f},{y0+h*r.uniform(.2,.5):.0f} {w+50},{y0+h*r.uniform(-.3,.3):.0f}")
        sw = c.m * r.uniform(.03, .12)
        blurred = i % 2 == 0
        c.add(f'<path d="{d}" fill="none" stroke="{cols[i%5]}" stroke-width="{sw:.0f}" stroke-linecap="round" opacity="{r.uniform(.25,.7):.2f}"' + (f' filter="{c.blur(c.m*.012)}"' if blurred else "") + "/>")
    c.add(person(w * r.uniform(.4, .6), h * 1.02, h * .8, p["dp"], "dress", .94))
    haze(c, 3, h * .5, h, p["hi"], .08, c.m * .05)


def sc_doc(c, v):
    w, h, p, r = c.w, c.h, c.p, c.r
    hz = h * .56
    sky(c, p["a"], p["b"], hz)
    sx = w * r.uniform(.3, .7)
    sun(c, sx, hz - h * .03, c.m * .75, p["gl"])
    c.add(rect(0, hz, w, h - hz, c.lin([(0, p["b"], .9), (.3, p["a"]), (1, p["dp"])])))
    c.add(f'<ellipse cx="{sx:.0f}" cy="{hz+h*.18:.0f}" rx="{c.m*.1:.0f}" ry="{(h-hz)*.4:.0f}" fill="{p["gl"]}" opacity=".45" filter="{c.blur(c.m*.02)}"/>')
    rp = "".join(f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x+r.uniform(30,160):.0f}" y2="{y:.0f}"/>' for x, y in ((r.uniform(0, w), r.uniform(hz + 6, h)) for _ in range(60)))
    c.add(f'<g stroke="{p["hi"]}" stroke-width="1.5" opacity=".13">{rp}</g>')
    ridge(c, hz + 2, h * .015, p["dp"], .9)
    bx, by = w * r.uniform(.3, .65), hz + h * .17
    bw = c.m * .5
    c.add(f'<path d="M{bx-bw:.0f},{by-c.m*.05:.0f} Q{bx:.0f},{by+c.m*.07:.0f} {bx+bw:.0f},{by-c.m*.07:.0f} L{bx+bw*.9:.0f},{by-c.m*.02:.0f} Q{bx:.0f},{by+c.m*.1:.0f} {bx-bw*.9:.0f},{by:.0f}Z" fill="{p["dp"]}"/>')
    c.add(person(bx - bw * .1, by - c.m * .02, c.m * .3, p["dp"], "coat"))
    c.add(f'<path d="M{bx+bw*.05:.0f},{by-c.m*.26:.0f} Q{bx+bw*.6:.0f},{by-c.m*.2:.0f} {bx+bw*.95:.0f},{by-c.m*.05:.0f}" stroke="{p["dp"]}" stroke-width="2.5" fill="none"/>')
    c.add(f'<ellipse cx="{bx:.0f}" cy="{by+c.m*.06:.0f}" rx="{bw*1.3:.0f}" ry="{c.m*.015:.0f}" fill="{p["hi"]}" opacity=".16" filter="{c.blur(3)}"/>')
    haze(c, 4, hz - h * .02, hz + h * .12, p["hi"], .2, c.m * .04, .5, 1.1)
    for _ in range(5):
        bxx, byy = r.uniform(w * .1, w * .9), r.uniform(h * .12, h * .4)
        c.add(f'<path d="M{bxx:.0f},{byy:.0f} q12,-10 24,0 q12,-10 24,0" stroke="{p["dp"]}" stroke-width="2" fill="none" opacity=".7"/>')


def sc_exp(c, v):
    w, h, p, r = c.w, c.h, c.p, c.r
    c.add(rect(0, 0, w, h, p["dp"]))
    cx, cy = w * r.uniform(.4, .6), h * r.uniform(.4, .6)
    g = []
    n = 34
    dx, dy = r.uniform(-1, 1) * c.m * .014, r.uniform(-1, 1) * c.m * .014
    for i in range(n):
        rad = c.m * (.04 + i * .017)
        g.append(f'<circle cx="{cx+dx*i:.0f}" cy="{cy+dy*i:.0f}" r="{rad:.0f}" stroke="{p["ac"] if i%3 else p["hi"]}" stroke-width="{1+ (i%4)*.6:.1f}" opacity="{max(.12,.75-i*.016):.2f}"/>')
    c.add(f'<g fill="none">{"".join(g)}</g>')
    c.add(f'<g fill="none">' + "".join(f'<circle cx="{cx-dx*i*1.6+c.m*.18:.0f}" cy="{cy-dy*i*1.6:.0f}" r="{c.m*(.06+i*.021):.0f}" stroke="{p["gl"]}" stroke-width="1" opacity=".22"/>' for i in range(24)) + "</g>")
    c.add(rect(0, 0, w, h, c.rad([(0, p["gl"], .5), (1, p["gl"], 0)], cx, cy, c.m * .35)))
    lines = "".join(f'<line x1="0" y1="{y:.0f}" x2="{w}" y2="{y:.0f}"/>' for y in range(0, int(h), int(c.m * .024)))
    c.add(f'<g stroke="{p["hi"]}" stroke-width="1" opacity=".05">{lines}</g>')


def sc_hero(c, v):
    p = c.p
    sc_landscape(c, 1)
    w, h = c.w, c.h
    tx, ty = w * .66, h * .86
    c.add(person(tx - c.m * .1, h * 1.0, h * .19, p["dp"], "coat"))
    leg = h * .17
    c.add(f'<g stroke="{p["dp"]}" stroke-width="{c.m*.005:.1f}" stroke-linecap="round"><line x1="{tx:.0f}" y1="{ty-leg:.0f}" x2="{tx-leg*.4:.0f}" y2="{h:.0f}"/><line x1="{tx:.0f}" y1="{ty-leg:.0f}" x2="{tx+leg*.4:.0f}" y2="{h:.0f}"/><line x1="{tx:.0f}" y1="{ty-leg:.0f}" x2="{tx:.0f}" y2="{h:.0f}"/></g>')
    c.add(f'<rect x="{tx-c.m*.03:.0f}" y="{ty-leg-c.m*.03:.0f}" width="{c.m*.06:.0f}" height="{c.m*.04:.0f}" fill="{p["dp"]}" rx="3"/>')
    c.add(f'<rect x="{tx-c.m*.085:.0f}" y="{ty-leg-c.m*.022:.0f}" width="{c.m*.055:.0f}" height="{c.m*.02:.0f}" fill="{p["dp"]}"/>')


SCENES = {
    "portrait": sc_portrait, "street": sc_street, "wedding": sc_wedding, "event": sc_event,
    "fashion": sc_fashion, "landscape": sc_landscape, "concept": sc_concept, "lifestyle": sc_lifestyle,
    "product": sc_product, "ring": lambda c, v: sc_product(c, v, "ring"), "music": lambda c, v: sc_event(c, v, True),
    "short": sc_short, "narrative": sc_narrative, "model": sc_model, "fashionfilm": sc_fashionfilm,
    "doc": sc_doc, "exp": sc_exp, "hero": sc_hero,
}

# slug -> (kind, scene, palette, seed)
SPEC = {
    # photography
    "quiet-hours": ("photo", "portrait", "mist", 11),
    "threads-of-rupganj": ("photo", "portrait", "sand", 12),
    "monsoon-hours": ("photo", "street", "dusk", 21),
    "golden-vows": ("photo", "wedding", "golden", 31),
    "holud-light": ("photo", "wedding", "marigold", 32),
    "aurora-night": ("photo", "event", "indigo", 41),
    "burgundy-season": ("photo", "fashion", "burgundy", 51),
    "where-the-hills-exhale": ("photo", "landscape", "mist", 61),
    "the-green-silence": ("photo", "landscape", "emerald", 62),
    "the-weight-of-light": ("photo", "concept", "noir", 71),
    "slow-mornings": ("photo", "lifestyle", "cream", 81),
    "oud-and-ember": ("photo", "product", "gold", 91),
    # cinematography
    "neon-requiem": ("cine", "music", "indigo", 101),
    "riverbound": ("cine", "doc", "teal", 102),
    "the-last-ferry": ("cine", "doc", "dusk", 111),
    "seven-minutes-of-rain": ("cine", "narrative", "teal", 112),
    "paper-moon-hotel": ("cine", "narrative", "gold", 121),
    "skin-of-light": ("cine", "model", "noir", 131),
    "burnt-sienna": ("cine", "fashionfilm", "sienna", 141),
    "aurum": ("cine", "ring", "gold", 151),
    "salt-men-of-kutubdia": ("cine", "doc", "salt", 161),
    "aurora-night-film": ("cine", "event", "indigo", 171),
    "interference": ("cine", "exp", "noir", 181),
}

# categories -> (scene, palette) for the large category covers
CATS = {
    "portrait": ("portrait", "gold", 301), "street": ("street", "dusk", 302), "wedding": ("wedding", "golden", 303),
    "event": ("event", "indigo", 304), "fashion": ("fashion", "burgundy", 305), "travel": ("landscape", "mist", 306),
    "conceptual": ("concept", "noir", 307), "lifestyle": ("lifestyle", "cream", 308), "product": ("product", "gold", 309),
    "music": ("music", "indigo", 311), "short": ("short", "teal", 312), "narrative": ("narrative", "gold", 313),
    "model": ("model", "noir", 314), "fashionfilm": ("fashionfilm", "sienna", 315), "brand": ("ring", "gold", 316),
    "documentary": ("doc", "mist", 317), "eventfilm": ("event", "burgundy", 318), "experimental": ("exp", "noir", 319),
}

PHOTO_GAL = [(1500, 1000), (1000, 1250), (1000, 1500), (1890, 810), (1100, 1100), (1500, 1000)]
CINE_GAL = [(1890, 810), (1600, 900), (1600, 900), (1890, 810), (1600, 900)]


def write(name, scene, pal, seed, w, h, v=0, bars=False):
    # Photos are rendered smaller than their nominal ratio would suggest;
    # SVG is resolution independent so only the aspect ratio matters.
    c = Cv(w, h, PAL[pal], seed)
    SCENES[scene](c, v)
    with open(os.path.join(OUT, name + ".svg"), "w") as f:
        f.write(c.svg(bars=bars))


def main():
    os.makedirs(OUT, exist_ok=True)
    n = 0
    for slug, (kind, scene, pal, seed) in SPEC.items():
        if kind == "photo":
            write(f"{slug}-cover", scene, pal, seed, 1500, 1000, 0)
            for i, (w, h) in enumerate(PHOTO_GAL):
                write(f"{slug}-{i+1}", scene, pal, seed + (i + 1) * 7, w, h, i + 1)
        else:
            write(f"{slug}-cover", scene, pal, seed, 1600, 900, 0)
            for i, (w, h) in enumerate(CINE_GAL):
                write(f"{slug}-{i+1}", scene, pal, seed + (i + 1) * 7, w, h, i + 1)
        n += 7 if kind == "photo" else 6
    for cid, (scene, pal, seed) in CATS.items():
        write(f"cat-{cid}", scene, pal, seed, 1600, 900, 2)
        n += 1
    write("hero", "hero", "golden", 9, 1920, 1080)
    write("about-portrait", "portrait", "gold", 5, 1000, 1250)
    write("about-studio", "lifestyle", "sand", 6, 1500, 1000, 1)
    write("about-set", "short", "dusk", 7, 1600, 900)
    write("og-image", "hero", "golden", 9, 1200, 630)
    n += 5
    print(f"wrote {n} files to {OUT}")


if __name__ == "__main__":
    main()
