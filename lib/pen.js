// A pencil and a box of crayons for a canvas. No two strokes are alike: width, pressure and colour
// all drift, and everything is redrawn seven times a second, the way hand-drawn animation "boils".

import { TAU, HEAD, POSES, clamp, figure, mix, noise } from "./stick";

export const CRAYON = { red: "#e5484d", orange: "#f2902f", yellow: "#f9c832", green: "#43a35c", blue: "#3b8fd1", purple: "#9a6bd0", pink: "#ef86a8", brown: "#a8703f", grey: "#9aa5b1" };

/* The crayon next to it in the box, which finds its way into every patch of colour. */
const NEIGHBOUR = { "#e5484d": "#f2803f", "#f2902f": "#e5543f", "#f9c832": "#f0982c", "#43a35c": "#8fbf3f", "#3b8fd1": "#5b6fd6", "#9a6bd0": "#d06bb0", "#ef86a8": "#e5585d", "#a8703f": "#7d4a2a", "#9aa5b1": "#7f8ca8", "#cfe6f5": "#a9cfea" };

const shades = new Map();
/** One of six slightly different versions of a colour. */
function shade(hex, k) {
  const pick = Math.floor((k + 0.5) * 6), key = hex + pick;
  if (!shades.has(key)) {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), light = [-26, -12, 0, 8, 18, -4][pick] ?? 0;
    shades.set(key, `rgb(${c.map((v, i) => clamp(v + light + [6, 0, -8][(i + pick) % 3], 0, 255) | 0).join(" ")})`);
  }
  return shades.get(key);
}

/** `seed` is different on every visit, so nobody sees quite the same drawing twice. `live` keeps the lines moving
    while `t` stands still, and `gaze` is a point that every figure looks at: { x, y, look }.
    @param {{ x: number, y: number, look: number } | null} gaze */
export function pen(ctx, t, ink, paper, seed = 0, live = t, gaze = null) {
  const beat = Math.floor(live * 7) * 53;
  let n = seed * 1000;
  // What the hand meant to draw stays put; only a little of it changes on each beat.
  const fixed = (a) => noise(n++) * a;
  const j = (a) => noise(n) * a * 0.9 + noise(n++ + beat) * a * 0.5;

  function trace(points, closed, wobble) {
    ctx.beginPath();
    points.forEach(([x, y], i) => {
      const q = [x + j(wobble), y + j(wobble)];
      if (!i) return ctx.moveTo(...q);
      const [a, b] = points[i - 1];
      ctx.quadraticCurveTo((a + x) / 2 + j(wobble * 2), (b + y) / 2 + j(wobble * 2), ...q);
    });
    if (closed) ctx.closePath();
  }

  /** A pencil stroke: it swells and thins, and sometimes the hand goes over it again. */
  function pencil(points, c, w, wobble) {
    // Each pass is one filled shape with two uneven edges, which is far cheaper than many short strokes.
    const pass = (off, width, alpha) => {
      const spots = [[points[0][0] + j(wobble) + off, points[0][1] + j(wobble) + off]];
      for (let i = 1; i < points.length; i++) {
        const [ax, ay] = points[i - 1], [bx, by] = points[i], len = Math.hypot(bx - ax, by - ay), steps = clamp(Math.round(len / 9), 1, 24);
        const bow = j(Math.min(3, len * 0.09) * wobble), nx = -(by - ay) / (len || 1), ny = (bx - ax) / (len || 1);
        for (let k = 1; k <= steps; k++) {
          const q = k / steps, lift = Math.sin(q * Math.PI) * bow;
          spots.push([ax + (bx - ax) * q + nx * lift + j(wobble * 0.6) + off, ay + (by - ay) * q + ny * lift + j(wobble * 0.6) + off]);
        }
      }
      const left = [], right = [], end = spots.length - 1;
      let press = 0.95 + fixed(0.5);
      spots.forEach(([x, y], i) => {
        const a = spots[Math.max(0, i - 1)], b = spots[Math.min(end, i + 1)], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        press = clamp(press + fixed(0.55), 0.55, 1.45);
        const r = (width * press) / 2 - width * 0.12, nx = (-(b[1] - a[1]) / len) * r, ny = ((b[0] - a[0]) / len) * r;
        left.push([x + nx, y + ny]); right.push([x - nx, y - ny]);
      });
      ctx.globalAlpha *= alpha; ctx.fillStyle = ctx.strokeStyle = c; ctx.lineWidth = width * 0.35;
      ctx.beginPath();
      [...left, ...right.reverse()].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath(); ctx.fill("nonzero"); ctx.stroke();
      ctx.globalAlpha /= alpha;
    };
    pass(0, w, 1);
    if (noise(n++) > 0.05) pass(0.7 + fixed(1.6), w * 0.45, 0.5);
  }

  const p = {
    ctx, ink, paper,
    line: (points, c = ink, w = 2.2, wobble = 0.9) => pencil(points, c === ink ? c : shade(c, noise(n++)), w, wobble),
    /** A shape coloured in by hand: gaps, mixed crayons, and a little over the line. */
    shape(points, fill, { c = ink, w = 2.2, wobble = 0.9 } = {}) {
      if (fill) {
        const xs = points.map((q) => q[0]), ys = points.map((q) => q[1]);
        const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, r = Math.hypot(Math.max(...xs) - cx, Math.max(...ys) - cy) + 2;
        trace(points, true, wobble); ctx.fillStyle = paper; ctx.fill();
        if (fill !== paper) {
          const slipX = fixed(2.4), slipY = fixed(2.4), over = 1.04 + Math.abs(fixed(0.12)), base = ctx.globalAlpha;
          ctx.save();
          trace(points.map(([x, y]) => [cx + (x - cx) * over + slipX, cy + (y - cy) * over + slipY]), true, wobble * 1.6);
          ctx.globalAlpha = base * 0.34; ctx.fillStyle = shade(fill, noise(n++)); ctx.fill(); ctx.clip();
          ctx.translate(cx, cy); ctx.rotate(-0.9 + fixed(0.9));
          for (let o = -r; o < r; o += 2.6 + Math.abs(fixed(4.8))) {
            const mixed = noise(n++) > 0.28 ? NEIGHBOUR[fill] ?? fill : fill;
            ctx.strokeStyle = shade(mixed, noise(n++)); ctx.globalAlpha = base * (0.75 + fixed(0.5)); ctx.lineWidth = 2.4 + fixed(2.6);
            ctx.beginPath(); ctx.moveTo(-r, o + j(2.4)); ctx.quadraticCurveTo(0, o + j(4), r, o + j(2.4)); ctx.stroke();
          }
          ctx.restore();
        }
      }
      if (c) pencil([...points, points[0]], c, w, wobble);
    },
    round(x, y, rx, fill, opts = {}) {
      const ry = opts.ry ?? rx, k = Math.max(9, Math.round(rx));
      const egg = fixed(0.16), from = fixed(6);
      p.shape(Array.from({ length: k }, (_, i) => { const a = from + (i / k) * TAU, d = 1 + fixed(0.13) + egg * Math.cos(a * 2); return [x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d]; }), fill, { wobble: 0.6, ...opts });
    },
    box: (x, y, w, h, fill, opts) => p.shape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, opts),
    text(s, x, y, size, c = ink) {
      ctx.fillStyle = c === ink ? c : shade(c, 0); ctx.textAlign = "center";
      ctx.font = `${size}px ${getComputedStyle(ctx.canvas).fontFamily}`;
      ctx.fillText(s, x + j(0.8), y + j(0.8));
    },
    /** A stick figure with its feet at x, y. Hands and feet in `hold` are canvas points. */
    person(x, y, pose, { dir = 1, s = 1.3, scarf = CRAYON.red, hold = {}, sleep = false } = {}) {
      const local = Object.fromEntries(Object.entries(hold).map(([k, [a, b]]) => [k, [((a - x) * dir) / s, (b - y) / s]]));
      const f = figure(Array.isArray(pose) ? pose : POSES[pose](t), local), at = ([a, b]) => [x + a * dir * s, y + b * s];
      for (const limb of [f.leg2, f.leg1, [f.hip, f.neck], f.arm2, f.arm1]) p.line(limb.map(at), ink, 2.5 + fixed(0.9), 0.8);
      const [nx, ny] = at(f.neck), flap = Math.sin(t * 5 + x) * 3;
      p.line([[nx - 4 * dir, ny + 1], [nx + 4 * dir, ny + 1]], scarf, 4.5, 0.5);
      p.line([[nx - 3 * dir, ny + 2], [nx - 9 * dir, ny + 4 + flap], [nx - 15 * dir, ny + 3 - flap]], scarf, 3.5, 0.5);
      const [hx, hy] = at(f.head), r = HEAD * s;
      p.round(hx, hy, r, paper, { w: 2.5, wobble: 0.4 });
      const look = sleep || !gaze ? 0 : gaze.look, shut = sleep || (!look && (t + x) % 3.7 < 0.13);
      // The face slides towards whatever the figure is watching.
      let fx = 0.3 * r * dir, fy = 0;
      if (look) {
        const gx = gaze.x - hx, gy = gaze.y - hy, far = Math.hypot(gx, gy) || 1;
        fx = mix(fx, (gx / far) * r * 0.46, look); fy = (gy / far) * r * 0.4 * look;
      }
      for (const e of [-0.25, 0.25]) {
        const ex = hx + fx + e * r, ey = hy - r * 0.12 + fy;
        if (shut) p.line([[ex - 1.5, ey], [ex + 1.5, ey]], ink, 1.4, 0);
        else { ctx.beginPath(); ctx.arc(ex, ey, 1.35, 0, TAU); ctx.fillStyle = ink; ctx.fill(); }
      }
      const my = hy + fy * 0.8;
      if (look > 0.5) { ctx.beginPath(); ctx.ellipse(hx + fx, my + r * 0.42, r * 0.13, r * 0.17, 0, 0, TAU); ctx.strokeStyle = ink; ctx.lineWidth = 1.4; ctx.stroke(); } // "ooh"
      else if (!sleep) p.line([[hx + fx - r * 0.3, my + r * 0.35], [hx + fx, my + r * 0.52], [hx + fx + r * 0.3, my + r * 0.32]], ink, 1.4, 0.2);
      return { head: [hx, hy], a1: at(f.arm1[2]), a2: at(f.arm2[2]), l1: at(f.leg1[2]), hip: at(f.hip) };
    },
    car(x, y, fill, s = 1) {
      const q = (a, b) => [x + a * s, y + b * s];
      p.shape([q(-30, -8), q(-29, -19), q(-17, -21), q(-10, -33), q(11, -33), q(19, -21), q(30, -18), q(31, -8)], fill);
      p.shape([q(-13, -21), q(-8, -30), q(0, -30), q(0, -21)], "#cfe6f5", { w: 1.6 });
      p.shape([q(4, -21), q(4, -30), q(9, -30), q(14, -21)], "#cfe6f5", { w: 1.6 });
      for (const wx of [-16, 17]) { p.round(...q(wx, -7), 7 * s, CRAYON.grey); p.round(...q(wx, -7), 2 * s, null, { w: 1.5 }); }
    },
    bird(x, y, fill, { flap = 0, dir = 1, open = false } = {}) {
      p.shape([[x - 9 * dir, y - 1], [x - 17 * dir, y - 5], [x - 16 * dir, y + 3]], fill, { w: 1.8 });
      p.round(x, y, 10, fill, { ry: 7.5 });
      p.round(x + 9 * dir, y - 7, 5.5, fill);
      const b = open ? 3 : 0.5;
      p.line([[x + 20 * dir, y - 7 - b], [x + 14 * dir, y - 7], [x + 20 * dir, y - 6 + b]], CRAYON.orange, 2.6, 0.3);
      ctx.beginPath(); ctx.arc(x + 10 * dir, y - 8, 1.3, 0, TAU); ctx.fillStyle = ink; ctx.fill();
      p.shape([[x + 4 * dir, y - 2], [x - 3 * dir, y - 2 - flap * 15], [x - 8 * dir, y + 1]], fill, { w: 1.8 });
    },
    fish(x, y, fill, angle = 0) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
      p.shape([[-7, 0], [-15, -6], [-14, 6]], fill, { w: 1.8 });
      p.round(0, 0, 9, fill, { ry: 5.5 });
      ctx.beginPath(); ctx.arc(5, -1, 1.2, 0, TAU); ctx.fillStyle = ink; ctx.fill();
      ctx.restore();
    },
    plane(x, y, angle = 0, s = 1) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(s, s);
      p.shape([[16, 0], [-14, -10], [-7, 0]], paper, { w: 1.9 });
      p.shape([[16, 0], [-7, 0], [-10, 8]], CRAYON.yellow, { w: 1.9 });
      ctx.restore();
    },
    /** Paper scraps thrown from x, y, `age` seconds ago. */
    confetti(x, y, age, count = 16) {
      const colours = Object.values(CRAYON);
      for (let i = 0; i < count && age < 2; i++) {
        const vx = noise(i * 3 + 1) * 130, vy = -60 - 90 * (noise(i * 5 + 2) + 0.5);
        ctx.save(); ctx.globalAlpha = clamp(2 - age); ctx.translate(x + vx * age, y + vy * age + 110 * age * age); ctx.rotate(age * 6 + i);
        ctx.fillStyle = colours[i % 7]; ctx.fillRect(-3, -2, 6, 4); ctx.restore();
      }
    },
  };
  return p;
}
