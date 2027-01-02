// A picture on a rope. The rope is a chain of light points, the picture is four heavy corners and a ring
// that always keep their distance, and every step pulls them back into shape (Verlet integration).

import { clamp, noise } from "./stick";

const LINKS = 9, STEP = 1 / 120, ROUNDS = 12, GRAVITY = 2700, DRAG = 0.9938;
/** How fast a stretched rope reels the picture back in, in pixels a second. */
const REEL = 950;
/** The picture never tips over further than this, in radians, so nobody hangs upside down. */
const TIP = 0.95;

/** `ring` is where the rope is tied, `w` and `h` the size of the picture, all in pixels from the top of `box`. */
export function createSwing({ w, h, ring, nail, x }) {
  const point = (px, py, light) => ({ x: px, y: py, ox: px, oy: py, light });
  const rope = Array.from({ length: LINKS + 1 }, (_, i) => point(x, nail + ((ring - nail) * i) / LINKS, i ? 1 : 0));
  const tie = rope[LINKS], length = ring - nail;
  tie.light = 0.25;
  const top = ring + h * 0.18, low = ring + h * 0.92, half = w * 0.42;
  const corners = [point(x - half, top, 0.1), point(x + half, top, 0.1), point(x - half, low, 0.1), point(x + half, low, 0.1)];
  const all = [...rope, ...corners], body = [tie, ...corners], rods = [];
  const rod = (a, b) => rods.push([a, b, Math.hypot(a.x - b.x, a.y - b.y)]);
  for (let i = 0; i < LINKS; i++) rod(rope[i], rope[i + 1]);
  const links = rods.length;
  body.forEach((a, i) => body.slice(i + 1).forEach((b) => rod(a, b)));
  let held = null, spare = 0, time = 0, give = 1;

  const pull = (a, b, want, hard) => {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, k = (hard * (d - want)) / d / (a.light + b.light);
    a.x += dx * k * a.light; a.y += dy * k * a.light;
    b.x -= dx * k * b.light; b.y -= dy * k * b.light;
  };
  function step() {
    time += STEP;
    // A breeze that never quite stops.
    const wind = 46 * Math.sin(time * 1.1) + 30 * Math.sin(time * 2.3 + 1);
    const drag = !held && give > 1.05 ? 0.982 : DRAG; // no wild spinning on the way back
    for (const p of all) {
      if (!p.light) continue;
      const vx = clamp((p.x - p.ox) * drag, -26, 26), vy = clamp((p.y - p.oy) * drag, -26, 26);
      p.ox = p.x; p.oy = p.y;
      p.x += vx + wind * STEP * STEP; p.y += vy + GRAVITY * STEP * STEP;
    }
    // The rope gets as long as it takes to follow the pointer. Let go and it reels itself in, slower near the end.
    const spot = (axis) => corners.reduce((s, c, i) => s + c[axis] * held.share[i], 0), from = rope[0];
    if (held) {
      const dx = tie.x - from.x, dy = tie.y - from.y, d = Math.hypot(dx, dy) || 1;
      const short = ((held.to.x - spot("x")) * dx + (held.to.y - spot("y")) * dy) / d;
      give += (Math.max(1, (d + short) / length) - give) * 0.3;
    } else give -= Math.min(REEL / length, (give - 1) * 6) * STEP;
    for (let n = 0; n < ROUNDS; n++) {
      if (held) {
        // Carry the spot that was grabbed towards the pointer, shared between the corners around it.
        const { share, to } = held, sum = share.reduce((s, k) => s + k * k, 0);
        const dx = to.x - spot("x"), dy = to.y - spot("y");
        corners.forEach((c, i) => { c.x += (dx * 0.4 * share[i]) / sum; c.y += (dy * 0.4 * share[i]) / sum; });
      }
      rods.forEach(([p, q, far], i) => pull(p, q, i < links ? far * give : far, 1));
      const a = rope[0];
      if (Math.hypot(tie.x - a.x, tie.y - a.y) > length * give) pull(a, tie, length * give, 1);
    }
  }
  /** Turns a picture that tips too far back towards upright, and pays out rope so that it can turn. */
  function level() {
    const a = angle(), over = a - clamp(a, -TIP, TIP);
    if (!over) return;
    const turn = -over * 0.22, c = Math.cos(turn), s = Math.sin(turn);
    const mx = corners.reduce((n, p) => n + p.x / 4, 0), my = corners.reduce((n, p) => n + p.y / 4, 0);
    for (const p of body) {
      const x = p.x - mx, y = p.y - my, vx = p.x - p.ox, vy = p.y - p.oy;
      p.x = mx + x * c - y * s; p.y = my + x * s + y * c;
      p.ox = p.x - vx; p.oy = p.y - vy;
    }
    if (held) give = Math.max(give, Math.hypot(tie.x - rope[0].x, tie.y - rope[0].y) / length);
  }
  const angle = () => Math.atan2(corners[1].y - corners[0].y + corners[3].y - corners[2].y, corners[1].x - corners[0].x + corners[3].x - corners[2].x);

  return {
    /** Moves everything on by `dt` seconds. */
    run(dt) { spare = Math.min(spare + dt, 0.05); while (spare >= STEP) { step(); level(); spare -= STEP; } },
    grab(px, py) {
      const a = -angle(), dx = px - tie.x, dy = py - tie.y;
      const u = (dx * Math.cos(a) - dy * Math.sin(a) + half) / (2 * half), v = (dx * Math.sin(a) + dy * Math.cos(a) - (top - ring)) / (low - top);
      held = { share: [(1 - u) * (1 - v), u * (1 - v), (1 - u) * v, u * v], to: { x: px, y: py } };
    },
    drag(px, py) { if (held) held.to = { x: px, y: py }; },
    drop() { held = null; },
    /** A push to the side, in pixels a second. */
    push(speed) { for (const c of corners) c.ox -= speed * STEP; },
    get state() { return { x: tie.x, y: tie.y, angle: angle(), rope }; },
  };
}

/** The rope as an SVG path, redrawn a little differently on every beat. */
export function ropePath(rope, beat = 0) {
  const p = rope.map(({ x, y }, i) => [x + (i && i < rope.length - 1 ? noise(beat * 31 + i) * 0.9 : 0), y]);
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 1; i < p.length - 1; i++) d += `Q${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)} ${((p[i][0] + p[i + 1][0]) / 2).toFixed(1)} ${((p[i][1] + p[i + 1][1]) / 2).toFixed(1)}`;
  const end = p[p.length - 1];
  return `${d}L${end[0].toFixed(1)} ${end[1].toFixed(1)}`;
}
