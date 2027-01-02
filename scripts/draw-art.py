"""Draws the crayon, pencil and watercolour textures in public/art, one uneven stroke at a time.

Run with: python scripts/draw-art.py   (needs numpy, scipy and Pillow)
"""
import colorsys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates

OUT = Path(__file__).resolve().parent.parent / "public" / "art"
rng = np.random.default_rng(20)

# Every crayon has neighbours that get picked up by mistake, so no colour stays pure.
BOX = {
    "red": ["#e5484d", "#d9343f", "#ef6a4c", "#c93a5c"],
    "orange": ["#f2902f", "#ee7a22", "#f6ab3c", "#e8664a"],
    "yellow": ["#f9c832", "#f5b81f", "#ffd957", "#f0a92e"],
    "green": ["#43a35c", "#2f8f5b", "#76b350", "#3aa083"],
    "blue": ["#3b8fd1", "#2b76bd", "#4fb0d6", "#5a7fd0"],
    "purple": ["#9a6bd0", "#8455bd", "#b57bd0", "#7a74d6"],
    "brown": ["#a8703f", "#8f5a30", "#bd8550"],
    "ink": ["#23293a", "#2d3040", "#1e2b45", "#3a3340"],
    "sky": ["#a9d4ee", "#bfe0f2", "#8fc6e6", "#b9d3f0", "#a6dcdc", "#c9cdf0"],
}


def noise(h, w, size, wrap=False):
    """Smooth noise spread evenly between 0 and 1."""
    n = gaussian_filter(rng.random((h, w)), size, mode="wrap" if wrap else "reflect")
    return np.argsort(np.argsort(n, axis=None)).reshape(h, w) / (h * w)


def tone(name):
    shades = BOX[name]
    c = shades[0] if rng.random() < 0.5 else shades[rng.integers(len(shades))]
    h, s, v = colorsys.rgb_to_hsv(*(int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)))
    return np.array(colorsys.hsv_to_rgb((h + rng.normal(0, 0.008)) % 1, np.clip(s * rng.uniform(0.85, 1.12), 0, 1), np.clip(v * rng.uniform(0.92, 1.06), 0, 1)))


class Page:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.rgb, self.a = np.zeros((h, w, 3)), np.zeros((h, w))
        self.tooth = 0.65 * noise(h, w, 1.1) + 0.35 * noise(h, w, 4)

    def stroke(self, pts, width, press, color, inside=None):
        """One pass of wax: it catches the high spots of the paper and misses the low ones."""
        pts = np.asarray(pts, float)
        d = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
        n = max(2, int(d[-1] / max(1, width * 0.18)))
        at = np.linspace(0, d[-1], n)
        x, y = np.interp(at, d, pts[:, 0]), np.interp(at, d, pts[:, 1])
        slow = lambda amount: np.interp(at, np.linspace(0, d[-1] + 1, max(3, int(d[-1] / 45) + 2)), rng.normal(0, amount, max(3, int(d[-1] / 45) + 2)))
        x, y = x + slow(width * 0.16), y + slow(width * 0.16)
        r = width / 2 * np.clip(1 + slow(0.22), 0.45, 1.6)
        p = np.clip(press + slow(0.13), 0.12, 1) * np.clip(np.minimum(at + 4, d[-1] - at + 4) / (width * 1.2 + 4), 0.45, 1)
        x0, y0 = max(0, int(x.min() - width) - 2), max(0, int(y.min() - width) - 2)
        x1, y1 = min(self.w, int(x.max() + width) + 3), min(self.h, int(y.max() + width) + 3)
        if x1 <= x0 or y1 <= y0:
            return
        m = Image.new("L", (x1 - x0, y1 - y0))
        draw = ImageDraw.Draw(m)
        for a, b, q, s in zip(x - x0, y - y0, r, p):
            draw.ellipse([a - q, b - q, a + q, b + q], fill=int(255 * s))
        m = gaussian_filter(np.asarray(m) / 255, 0.7)
        box = np.s_[y0:y1, x0:x1]
        if inside is not None:
            m = m * inside[box]
        k = np.clip((m - self.tooth[box] * 0.92) * 5, 0, 1) * 0.94 * (m > 0.02)
        c = tone(color) if isinstance(color, str) else color
        old = self.a[box]
        new = k + old * (1 - k)
        self.rgb[box] = np.where(new[..., None] > 0, (c * k[..., None] * (1 - (0 if not isinstance(color, str) or color == "yellow" else 0.12) * old[..., None]) + self.rgb[box] * (old * (1 - k))[..., None]) / np.maximum(new, 1e-6)[..., None], 0)
        self.a[box] = new

    def line(self, pts, color="ink", width=5, press=0.8, passes=2):
        for i in range(passes):
            self.stroke(np.asarray(pts) + rng.normal(0, width * 0.28, 2), width * rng.uniform(0.7, 1.1), press - 0.22 * i, color)

    def scribble(self, region, color, width=12, angle=-0.9, gap=0.8, press=0.62, turn=0.12):
        """Colours in a region by hand: uneven spacing, drifting angle, a little over the line."""
        inside = np.clip(gaussian_filter(region.astype(float), width * 0.28) * 2.1 - 0.35, 0, 1)
        ys, xs = np.nonzero(region)
        cx, cy, reach = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2, np.hypot(np.ptp(xs), np.ptp(ys)) / 2 + width
        o = -reach
        while o < reach:
            a = angle + rng.normal(0, turn)
            u, v = np.array([np.cos(a), np.sin(a)]), np.array([-np.sin(a), np.cos(a)])
            t = np.linspace(-reach, reach, 7)
            bow = rng.normal(0, width * 0.5) * (1 - (t / reach) ** 2)
            p = np.array([cx, cy]) + np.outer(t, u) + np.outer(o + bow, v)
            self.stroke(p, width * rng.uniform(0.6, 1.3), press + rng.normal(0, 0.09), color, inside)
            o += width * gap * rng.uniform(0.45, 1.5)

    def save(self, name, quality=72):
        im = Image.fromarray((np.dstack([self.rgb, self.a]).clip(0, 1) * 255).astype("uint8"), "RGBA")
        im.save(OUT / f"{name}.webp", quality=quality, alpha_quality=70, method=6)


def shape(w, h, pts):
    im = Image.new("L", (w, h))
    ImageDraw.Draw(im).polygon([tuple(p) for p in pts], fill=1)
    return np.asarray(im) > 0


def bezier(*p):
    t = np.linspace(0, 1, 30)[:, None]
    a, b, c, d = map(np.array, p)
    return (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d


def sky():
    w, h = 1800, 740
    pg = Page(w, h)
    for y in np.arange(-60, h + 60, 15):
        for _ in range(7):
            x, l = rng.uniform(-200, w), rng.uniform(140, 420)
            fade = 0.56 - 0.24 * max(0, y) / h
            a = -0.42 + rng.normal(0, 0.16)
            t = np.linspace(0, 1, 6)
            pts = np.c_[x + t * l * np.cos(a), y + t * l * np.sin(a) + np.sin(t * 3) * rng.normal(0, 14)]
            pg.stroke(pts, rng.uniform(12, 32), fade + rng.normal(0, 0.1), "sky")
    pg.a *= 0.85
    pg.save("sky", 48)


def frame(name, color, width, seed_bow=5):
    s, e = 480, 26
    pg = Page(s, s)
    for (x0, y0), (x1, y1) in (((e, e), (s - e, e)), ((s - e, e), (s - e, s - e)), ((s - e, s - e), (e, s - e)), ((e, s - e), (e, e))):
        for i in range(2 if width < 9 else 3):
            t = np.linspace(-rng.uniform(0.01, 0.045), 1 + rng.uniform(0.01, 0.045), 9)[:, None]
            p = np.array([x0, y0]) * (1 - t) + np.array([x1, y1]) * t + rng.normal(0, seed_bow * 0.5, 2) + rng.normal(0, 1.1, (9, 2))
            pg.stroke(p, width * rng.uniform(0.65, 1.15), 0.8 - 0.14 * i, color)
    pg.save(name, 80)


def zigzag(w, h, x0, x1, n, lean=10):
    xs = np.linspace(x0, x1, n) + rng.normal(0, 4, n)
    ys = np.where(np.arange(n) % 2, h * 0.14, h * 0.86) + rng.normal(0, h * 0.06, n)
    return np.c_[xs + np.where(np.arange(n) % 2, lean, -lean), ys]


def blot(name, colors, w=760, h=620):
    """A watercolour puddle: torn edge, pigment gathered at the rim, colours running together."""
    yy, xx = np.mgrid[0:h, 0:w]
    warp = [(noise(h, w, s) - 0.5) * a for s, a in ((70, 150), (70, 150), (16, 46), (16, 46))]
    dx, dy = (xx - w / 2 + warp[0] + warp[2]) / (w * 0.34), (yy - h / 2 + warp[1] + warp[3]) / (h * 0.33)
    f = np.hypot(dx, dy) + (noise(h, w, 2.2) - 0.5) * 0.03
    body = np.clip((1 - f) * 26, 0, 1)
    rim = np.exp(-(((1 - f) - 0.02) / 0.022) ** 2) * (noise(h, w, 26) > 0.3)
    pool = noise(h, w, 46)
    alpha = body * (0.2 + 0.3 * pool + 0.09 * (noise(h, w, 1.2) - 0.5)) + rim * body * 0.2
    mix = np.clip((noise(h, w, 60) - 0.5) * 2.6 + 0.5, 0, 1)[..., None]
    a, b = (np.array([int(BOX[c][0][i:i + 2], 16) / 255 for i in (1, 3, 5)]) for c in colors)
    rgb = a * mix + b * (1 - mix)
    for _ in range(26):  # splashes
        t, r, q = rng.uniform(0, 6.28), rng.uniform(1.02, 1.35), rng.exponential(4) + 1.5
        cx, cy = w / 2 + np.cos(t) * r * w * 0.34, h / 2 + np.sin(t) * r * h * 0.33
        alpha = np.maximum(alpha, np.clip(q - np.hypot(xx - cx, (yy - cy) * rng.uniform(0.8, 1.2)), 0, 1) * rng.uniform(0.25, 0.55))
    im = Image.fromarray((np.dstack([rgb, alpha]).clip(0, 1) * 255).astype("uint8"), "RGBA")
    im.save(OUT / f"{name}.webp", quality=55, alpha_quality=60, method=6)


def margins():
    """The things people do at the edge of a page: testing colours, loops, hatching, nothing in particular."""
    for n in range(3):
        pg = Page(300, 900)
        y = 60
        kinds = rng.permutation(["swatch", "loop", "hatch", "spiral", "knot", "dots"])
        for kind in kinds:
            c = str(rng.choice(["red", "orange", "yellow", "green", "blue", "purple"]))
            x = rng.uniform(90, 200)
            t = np.linspace(0, 1, 90)
            if kind == "swatch":
                for i in range(3):
                    pg.stroke(zigzag(110, 44, 60 + i * 62, 112 + i * 62, 7, 5) + [0, y - 20 + rng.normal(0, 7)], 10, 0.6, str(rng.choice(["red", "orange", "yellow", "green", "blue", "purple"])))
            elif kind == "loop":
                pg.stroke(np.c_[50 + t * 190 + 17 * np.cos(t * 44), y + 24 * np.sin(t * 44) * (1 - t * 0.5)], 6, 0.7, c)
            elif kind == "hatch":
                for i in range(9):
                    pg.stroke([[x - 50 + i * 12 + rng.normal(0, 3), y + 38 + rng.normal(0, 7)], [x - 28 + i * 12, y - 34 + rng.normal(0, 9)]], rng.uniform(3, 8), 0.65, c)
            elif kind == "spiral":
                r = t * 46
                pg.stroke(np.c_[x + r * np.cos(t * 23) * 1.15, y + r * np.sin(t * 23)], 5, 0.72, "ink")
            elif kind == "knot":
                p = np.cumsum(rng.normal(0, 1, (26, 2)), 0)
                p = (p - p.mean(0)) / np.abs(p - p.mean(0)).max() * 48
                p = np.c_[np.interp(np.linspace(0, 25, 160), range(26), p[:, 0]), np.interp(np.linspace(0, 25, 160), range(26), p[:, 1])]
                pg.stroke(gaussian_filter(p, (3, 0)) + [x, y], 7, 0.66, c)
            else:
                for _ in range(8):
                    q = rng.normal(0, 30, 2) + [x, y]
                    pg.stroke([q, q + rng.normal(0, 5, 2)], rng.uniform(6, 17), 0.75, str(rng.choice(["red", "yellow", "blue", "green"])))
            y += 146
        pg.save(f"margin-{n + 1}", 72)


def brush(w, h, lines, width):
    """The shape a loaded brush leaves: it swells, thins and wanders along each line."""
    im = Image.new("L", (w, h))
    draw = ImageDraw.Draw(im)
    for pts in lines:
        pts = np.asarray(pts, float)
        d = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
        at = np.linspace(0, d[-1], int(d[-1]))
        drift = lambda amount: np.interp(at, np.linspace(0, d[-1], 7), rng.normal(0, amount, 7))
        for x, y, r in zip(np.interp(at, d, pts[:, 0]) + drift(2.5), np.interp(at, d, pts[:, 1]) + drift(2.5), width / 2 * (1 + drift(0.13))):
            draw.ellipse([x - r, y - r, x + r, y + r], fill=255)
    soft = gaussian_filter(np.asarray(im) / 255, 3)
    return soft + (noise(h, w, 5) - 0.5) * 0.45 > 0.5


def painted(pg, region, colors, line="ink", width=6, slip=3, shade=None):
    """White paint, crayon over it in two directions, then an outline that misses the edge a little."""
    far = distance_transform_edt(~region) - distance_transform_edt(region)
    base = np.clip(5 + (noise(pg.h, pg.w, 9) - 0.5) * 7 - far, 0, 1)
    pg.rgb[:], pg.a = 1.0, np.maximum(pg.a, base)
    for i, c in enumerate(colors):
        pg.scribble(region if shade is None else region & shade, c, 15 - 3 * i, rng.uniform(-1.3, -0.4) - 0.5 * i, 0.62 + 0.7 * i, 0.68, 0.2)
    for i in range(2):  # twice round, never in the same place
        off = rng.normal(0, slip, 2)
        yy, xx = np.mgrid[0:pg.h, 0:pg.w]
        wander = [(noise(pg.h, pg.w, 24) - 0.5) * 9 for _ in range(2)]
        edge = np.abs(map_coordinates(far, [yy + off[0] + wander[0], xx + off[1] + wander[1]], order=1, mode="nearest"))
        thick = width * (0.28 + 0.5 * noise(pg.h, pg.w, 18)) * (1 - 0.4 * i)
        press = np.clip(thick + 0.7 - edge, 0, 1) * (0.9 - 0.25 * i) * (0.55 + 0.6 * noise(pg.h, pg.w, 22))
        k = np.clip((press - pg.tooth * 0.5) * 5, 0, 1)
        c = tone(line)
        new = k + pg.a * (1 - k)
        pg.rgb = (c * k[..., None] + pg.rgb * (pg.a * (1 - k))[..., None]) / np.maximum(new, 1e-6)[..., None]
        pg.a = new


def title():
    """WILD, painted with a full brush."""
    letters = {
        "w": (262, [[(30, 48), (58, 130), (84, 212)], [(84, 212), (108, 150), (134, 84)], [(134, 84), (154, 150), (178, 216)], [(178, 216), (206, 130), (232, 34)]]),
        "i": (116, [[(62, 36), (55, 120), (58, 214)], [(28, 40), (92, 34)], [(26, 216), (90, 210)]]),
        "l": (172, [[(44, 32), (38, 120), (42, 212)], [(42, 212), (90, 214), (142, 202)]]),
        "d": (206, [[(46, 40), (42, 130), (48, 214)], bezier((34, 38), (150, 22), (216, 132), (150, 184)), bezier((150, 184), (122, 212), (80, 218), (36, 214))]),
    }
    ink = np.array([0x23, 0x29, 0x3a]) / 255  # the same ink as the rest of the title
    for name, (w, lines) in letters.items():
        w, h = w + 24, 270
        region = brush(w, h, [np.asarray(l) + [12, 10] for l in lines], 38)
        pg = Page(w, h)
        far = distance_transform_edt(~region) - distance_transform_edt(region)
        pg.rgb[:] = ink
        pg.a = np.clip(0.5 - far + (pg.tooth - 0.5) * 3.2, 0, 1)
        pg.save(f"wild-{name}", 80)


def weather():
    """Three clouds and a sun, drawn the way anyone would with a box of crayons."""
    lumps = [
        [(70, 130, 42), (118, 88, 50), (186, 74, 62), (248, 104, 48), (292, 136, 36), (180, 138, 54)],
        [(64, 128, 34), (112, 104, 46), (170, 112, 40), (224, 78, 56), (284, 124, 42), (180, 142, 40)],
        [(60, 120, 36), (124, 80, 58), (194, 106, 44), (250, 120, 46), (306, 142, 26), (150, 140, 42)],
    ]
    for n, circles in enumerate(lumps):
        w, h = 350, 210
        yy, xx = np.mgrid[0:h, 0:w]
        dx, dy = ((noise(h, w, 16) - 0.5) * 22 for _ in range(2))
        region = np.zeros((h, w), bool)
        for x, y, r in circles:
            region |= np.hypot((xx + dx - x) * rng.uniform(0.9, 1.05), (yy + dy - y) * rng.uniform(0.95, 1.15)) < r
        region &= yy + dy * 0.8 + 7 * np.sin(xx / 31 + n) < 152  # a flatter underside
        pg = Page(w, h)
        painted(pg, region, ["sky", "sky"], "ink" if n == 0 else "blue", 6, 4, yy + dx * 2 > 112 - 14 * n)
        pg.save(f"cloud-{n + 1}", 76)
    pg = Page(360, 360)
    t = np.linspace(0, 1, 160)
    for i in range(2):  # round and round until it is full
        r = 8 + 66 * t
        pg.stroke(np.c_[180 + r * np.cos(t * 40 + i) * 1.06, 182 + r * np.sin(t * 40 + i)] + rng.normal(0, 1.6, (160, 2)), 16 - 7 * i, 0.8 - 0.25 * i, "yellow" if i == 0 else "orange")
    a = 0.2
    while a < 6.3:
        r0, r1, bend = rng.uniform(90, 102), rng.uniform(124, 170), rng.normal(0, 0.07)
        ray = [[180 + r * np.cos(a + b), 182 + r * np.sin(a + b)] for r, b in ((r0, 0), ((r0 + r1) / 2, bend), (r1, bend * 0.4))]
        pg.line(ray, str(rng.choice(["yellow", "orange", "yellow"])), rng.uniform(9, 17), 0.8, int(rng.integers(1, 3)))
        a += rng.uniform(0.36, 0.62)
    pg.save("sun", 80)


def ring():
    """A circle gone round a few times, for the badge of a role."""
    global rng
    rng = np.random.default_rng(3)
    pg = Page(240, 240)
    t = np.linspace(0, 1, 90)
    for i in range(3):
        a = 0.6 + i * 2 + t * 6.7
        pg.stroke(np.c_[120 + (100 + rng.normal(0, 3)) * np.cos(a), 120 + (99 + rng.normal(0, 3)) * np.sin(a)] + rng.normal(0, 3, 2), rng.uniform(5, 9), 0.84 - i * 0.12, "ink")
    pg.save("ring", 80)


def airplane():
    """A toy plane in the same crayons, drawn part by part, with its propeller on a sheet of its own."""
    global rng
    rng = np.random.default_rng(12)
    w, h = 640, 250
    sheet = Page(w, h)

    def add(pts, colors, width=6, dx=0):
        part = Page(w, h)
        painted(part, shape(w, h, np.asarray(pts, float) + rng.normal(0, 1.5, (len(pts), 2))), colors, "ink", width, 2.5)
        k = part.a[..., None]
        new = k + sheet.a[..., None] * (1 - k)
        sheet.rgb = (part.rgb * k + sheet.rgb * sheet.a[..., None] * (1 - k)) / np.maximum(new, 1e-6)
        sheet.a = new[..., 0]

    t = np.linspace(0, 1, 120)  # puffs of smoke left behind, looping a little
    sheet.stroke(np.c_[18 + t * 172 + 15 * np.cos(t * 26), 142 + 15 * np.sin(t * 26) * t], 7, 0.66, "blue")
    for y, x0 in ((112, 96), (172, 74)):
        sheet.stroke([[x0, y], [x0 + 46, y + rng.normal(0, 4)], [x0 + 92, y]], 6, 0.6, "sky")
    add([(330, 96), (372, 42), (412, 38), (404, 98)], ["orange", "yellow"])  # the far wing
    add([(214, 120), (186, 42), (226, 36), (282, 108)], ["blue", "purple"])  # the fin
    add(np.vstack([bezier((206, 124), (290, 88), (420, 76), (520, 104)), bezier((520, 104), (572, 120), (568, 168), (508, 180)), bezier((508, 180), (400, 196), (290, 172), (206, 142))]), ["red", "orange"], 7)
    add([(200, 126), (160, 112), (168, 98), (258, 120), (248, 136)], ["blue", "purple"])  # the tailplane
    add(np.vstack([bezier((398, 92), (410, 46), (462, 48), (478, 96))]), ["sky", "sky"])  # the window
    for x in (292, 330, 368):
        a = np.linspace(0, 6.28, 14)
        add(np.c_[x + 11 * np.cos(a), 124 + 12 * np.sin(a)], ["sky", "sky"], 5)
    add([(344, 146), (420, 146), (372, 228), (318, 232)], ["yellow", "orange"])  # the near wing
    add(np.vstack([bezier((526, 108), (566, 118), (564, 164), (518, 176)), [[530, 142]]]), ["yellow", "orange"])  # the nose
    for x in (446, 486):  # the wheels
        sheet.line([[x, 184], [x + 3, 206]], "ink", 5)
        a = np.linspace(0, 6.28, 16)
        add(np.c_[x + 4 + 14 * np.cos(a), 218 + 14 * np.sin(a)], ["ink", "blue"], 5)
    sheet.save("plane", 80)
    blade = Page(60, 190)
    painted(blade, brush(60, 190, [[(30, 18), (26, 60), (30, 95)], [(30, 95), (35, 132), (30, 172)]], 19), ["brown", "orange"], "ink", 5, 2)
    blade.save("propeller", 80)


def royal():
    """A gold frame fit for a king, with a crown and a ring for the rope. The window in it stays empty for the photo."""
    global rng
    rng = np.random.default_rng(31)
    w, h = 900, 1180
    sheet = Page(w, h)

    def add(region, colors, width=7, slip=3):
        part = Page(w, h)
        painted(part, region, colors, "ink", width, slip)
        k = part.a[..., None]
        new = k + sheet.a[..., None] * (1 - k)
        sheet.rgb = (part.rgb * k + sheet.rgb * sheet.a[..., None] * (1 - k)) / np.maximum(new, 1e-6)
        sheet.a = new[..., 0]

    def disc(x, y, r, squash=1.0):
        a = np.linspace(0, 6.28, 22)
        return shape(w, h, np.c_[x + r * np.cos(a), y + r * squash * np.sin(a)] + rng.normal(0, r * 0.04, (22, 2)))

    def curl(x, y, sx, sy, size):
        """A scroll of carved gold, drawn as one turning line."""
        t = np.linspace(0, 1, 40)
        r, a = size * (1 - 0.82 * t), 0.4 + t * 8.2
        sheet.line(np.c_[x + sx * r * np.cos(a), y + sy * r * np.sin(a)], "ink", 7, 0.85)

    yy, xx = np.mgrid[0:h, 0:w]
    x0, x1, y0, y1 = 88, 812, 268, 1112  # the rails
    wave = lambda v, a, b: 9 * np.abs(np.sin((v - a) / (b - a) * np.pi * 7))
    outer = (xx > x0 - wave(yy, y0, y1)) & (xx < x1 + wave(yy, y0, y1)) & (yy > y0 - wave(xx, x0, x1)) & (yy < y1 + wave(xx, x0, x1))
    inner = (xx > 196) & (xx < 704) & (yy > 376) & (yy < 1004)
    add(outer & ~inner, ["yellow", "orange"], 9)
    groove = [(140, 320), (760, 320), (760, 1060), (140, 1060), (140, 320)]
    for a, b in zip(groove, groove[1:]):
        sheet.line(np.linspace(a, b, 7) + rng.normal(0, 2, (7, 2)), "brown", 6, 0.7)
    rim = [(196, 376), (704, 376), (704, 1004), (196, 1004), (196, 376)]
    for a, b in zip(rim, rim[1:]):
        sheet.line(np.linspace(a, b, 7) + rng.normal(0, 1.5, (7, 2)), "ink", 8, 0.9)
    for x, sx in ((108, 1), (792, -1)):  # carved corners
        for y, sy in ((288, 1), (1092, -1)):
            add(disc(x, y, 62), ["yellow", "orange"], 8)
            curl(x, y, sx, sy, 42)
    for x, y, c in ((108, 690, "red"), (792, 690, "red"), (450, 1086, "blue")):  # a jewel on each rail
        add(disc(x, y, 46, 1.25 if c == "red" else 0.9), ["yellow", "orange"], 8)
        add(disc(x, y, 21, 1.25 if c == "red" else 0.9), [c, c], 6)

    a = np.linspace(0, 6.28, 40)  # the ring for the rope
    sheet.line(np.c_[450 + 25 * np.cos(a), 44 + 27 * np.sin(a)], "ink", 11, 0.95)
    add(shape(w, h, np.vstack([bezier((335, 232), (322, 120), (400, 84), (450, 80)), bezier((450, 80), (500, 84), (578, 120), (565, 232))])), ["red", "purple"], 7)  # velvet
    add(shape(w, h, [(318, 250), (286, 120), (362, 186), (392, 92), (450, 172), (508, 92), (538, 186), (614, 120), (582, 250)]) & ~shape(w, h, [(372, 214), (396, 150), (440, 214)]) & ~shape(w, h, [(528, 214), (504, 150), (460, 214)]), ["yellow", "orange"], 8)
    for x, y in ((286, 112), (392, 84), (508, 84), (614, 112)):
        add(disc(x, y, 16), ["yellow", "orange"], 6)
    add(shape(w, h, [(306, 236), (594, 236), (588, 288), (312, 288)]), ["yellow", "yellow"], 8)
    for x, c in ((360, "blue"), (450, "red"), (540, "green")):
        add(disc(x, 262, 14), [c, c], 5)
    sheet.save("royal", 82)


def hero():
    global rng
    rng = np.random.default_rng(7)
    title()
    weather()


# Each section of the page is a sheet of its own colour: the paper, and the crayons rubbed over it.
# Read from top to bottom they are one day, from noon to dusk.
SHEETS = {
    "noon": ("#ffe48f", ["#ffdb74", "#ffeeb8", "#ffe07f", "#ffd35f"], ["#f5b81f", "#f2902f", "#ffc93d"]),
    "sunset": ("#ffc7b0", ["#ffb99d", "#ffdac9", "#ffc0a6", "#ffb7ab"], ["#ef7f5c", "#e5636d", "#f6ab3c"]),
    "dusk": ("#d3c6f3", ["#c8b8f0", "#e2dafa", "#ccc0f2", "#c3c3f4"], ["#9a6bd0", "#7a74d6", "#b57bd0"]),
}


def colour(hexa):
    return np.array([int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5)])


def sheet(name):
    """A seamless piece of coloured paper. A stroke that leaves on one side comes back in on the other."""
    base, rubs, _ = SHEETS[name]
    s = 720
    pg = Page(s, s)
    pg.tooth = 0.65 * noise(s, s, 1.1, True) + 0.35 * noise(s, s, 4, True)
    for _ in range(330):
        x, y, l = rng.uniform(0, s), rng.uniform(0, s), rng.uniform(70, 260)
        a = {"noon": -0.9, "sunset": 0.06, "dusk": 0.85}[name] + rng.normal(0, 0.2)
        t = np.linspace(0, 1, 6)
        pts = np.c_[x + t * l * np.cos(a), y + t * l * np.sin(a) + np.sin(t * 3) * rng.normal(0, 12)]
        width, press, c = rng.uniform(9, 26), 0.5 + rng.normal(0, 0.1), colour(str(rng.choice(rubs)))
        state = rng.bit_generator.state
        for dx in (-s, 0, s):
            for dy in (-s, 0, s):
                rng.bit_generator.state = state
                pg.stroke(pts + [dx, dy], width, press, c)
    flat = colour(base) * (1 - pg.a[..., None]) + pg.rgb * pg.a[..., None]
    Image.fromarray((flat.clip(0, 1) * 255).astype("uint8")).save(OUT / f"sheet-{name}.webp", quality=62, method=6)


def glow(name):
    """What shines behind a section's title: rays at noon, a low sun at sunset, circles of stars at dusk."""
    w, h = 1500, 640
    pg = Page(w, h)
    colours = [colour(c) for c in SHEETS[name][2]]
    pick = lambda: colours[int(rng.integers(len(colours)))]
    if name == "noon":
        for a in np.linspace(0, 2 * np.pi, 46, endpoint=False):
            a += rng.normal(0, 0.03)
            d = np.array([np.cos(a), np.sin(a) * 0.43])
            r0, r1 = rng.uniform(480, 530), rng.uniform(590, 690)
            pg.stroke(np.array([w / 2, h / 2]) + np.outer([r0, (r0 + r1) / 2, r1], d), rng.uniform(13, 24), 0.7, pick())
    elif name == "sunset":
        for r in np.arange(190, 640, 50):
            r += rng.normal(0, 7)
            t = np.linspace(np.pi * 1.02, np.pi * 1.98, 60)
            pg.stroke(np.c_[w / 2 + r * 1.14 * np.cos(t), h - 30 + r * 0.92 * np.sin(t) + gaussian_filter(rng.normal(0, 14, 60), 4)], rng.uniform(13, 24), 0.62 - r / 2600, pick())
    else:
        for i in range(32):
            a, r = i / 32 * 2 * np.pi + rng.normal(0, 0.06), rng.uniform(0.78, 0.98)
            x, y, q = w / 2 + np.cos(a) * r * 690, h / 2 + np.sin(a) * r * 270, rng.uniform(13, 36)
            if i % 3:
                t = np.linspace(0.1, 1, 60)
                pg.stroke(np.c_[x + q * t * np.cos(t * 13 + i), y + q * t * np.sin(t * 13 + i)], rng.uniform(4, 6), 0.74, pick())
            else:
                for k in range(4):
                    d = np.array([np.cos(k * np.pi / 4 + 0.2), np.sin(k * np.pi / 4 + 0.2)]) * q
                    pg.stroke([[x, y] - d, [x, y] + d], rng.uniform(5, 9), 0.76, pick())
    pg.save(f"glow-{name}", 66)


def sections():
    global rng
    rng = np.random.default_rng(23)
    for name in SHEETS:
        sheet(name)
        glow(name)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    sky()
    for name, c, w in (("frame-ink-1", "ink", 6), ("frame-ink-2", "ink", 7), ("frame-yellow-1", "yellow", 15), ("frame-yellow-2", "yellow", 17), ("frame-purple", "purple", 12)):
        frame(name, c, w)
    for c in ("red", "orange", "yellow", "green", "blue", "purple"):
        pg = Page(520, 84)  # a heading gone over with crayon
        for i in range(3):
            t = np.linspace(0, 1, 9)
            pg.stroke(np.c_[14 + t * rng.uniform(470, 490), 26 + i * 17 + rng.normal(0, 3, 9) + t * rng.normal(0, 8)], 22, 0.55 + rng.normal(0, 0.06), c)
        pg.save(f"swash-{c}")
        pg = Page(170, 170)  # a patch behind an icon
        pg.stroke(zigzag(170, 170, 26, 144, int(rng.integers(8, 12)), rng.uniform(8, 24)), 17, 0.56, c)
        pg.save(f"patch-{c}")
    for c in ("red", "orange", "blue"):
        pg = Page(460, 460)  # colouring for the charts
        pg.scribble(np.ones((460, 460), bool), c, 9, -0.95, 0.62, 0.62, 0.1)
        pg.save(f"fill-{c}")
    pg = Page(420, 130)  # the big yellow button
    pg.scribble(shape(420, 130, [(10, 14), (408, 8), (412, 120), (14, 122)]), "yellow", 20, -0.35, 0.5, 0.74)
    pg.scribble(shape(420, 130, [(14, 18), (404, 12), (408, 116), (18, 118)]), "yellow", 24, -0.12, 0.42, 0.8)
    pg.save("button")
    pg = Page(1400, 18)
    pg.line(np.c_[np.linspace(-20, 1420, 60), 9 + gaussian_filter(rng.normal(0, 5, 60), 2)], width=5)
    pg.w, pg.rgb, pg.a = 2800, np.hstack([pg.rgb, pg.rgb[:, ::-1]]), np.hstack([pg.a, pg.a[:, ::-1]])  # mirrored, so it repeats without a step
    pg.save("rule")
    for c, n in (("blue", "done"), ("sky", "ahead")):
        pg = Page(28, 900)
        pg.line(np.c_[14 + gaussian_filter(rng.normal(0, 6, 50), 1.6), np.linspace(-20, 920, 50)], c, 10, 0.8)
        pg.save(f"years-{n}")
    for i, c in enumerate([("yellow", "orange"), ("blue", "green"), ("purple", "red"), ("green", "yellow"), ("blue", "purple")]):
        blot(f"blot-{i + 1}", c)
    margins()
    # Paper: a seamless grain for the page, and its tooth, which pencil lines skip over.
    g = 0.6 * noise(420, 420, 0.8, True) + 0.4 * noise(420, 420, 3, True) - 0.5
    Image.fromarray(np.dstack([np.full((420, 420, 3), 70) + (g[..., None] < 0) * 185, np.abs(g) * 26]).astype("uint8"), "RGBA").save(OUT / "paper.webp", quality=50, alpha_quality=60, method=6)
    tooth = np.clip((0.7 * noise(300, 300, 0.75, True) + 0.3 * noise(300, 300, 2.5, True) - 0.6) * 5, 0, 1)
    Image.fromarray(np.dstack([np.zeros((300, 300, 3)), tooth * 255]).astype("uint8"), "RGBA").save(OUT / "tooth.webp", quality=40, alpha_quality=70, method=6)
    Image.fromarray(np.dstack([np.zeros((300, 300, 3)), 255 - tooth * 190]).astype("uint8"), "RGBA").save(OUT / "wax.webp", quality=40, alpha_quality=70, method=6)
    hero()
    ring()
    airplane()
    royal()
    sections()


if __name__ == "__main__":
    main()
