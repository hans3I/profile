// How every stick figure on the page stands, moves and holds things.

const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (k) => k * k * (3 - 2 * k);

// Limb lengths, in units of a figure about 52 tall.
const TORSO = 17, THIGH = 11, SHIN = 11, UPPER = 8.5, FORE = 8.5;
export const HEAD = 5.8;

/* A pose is [hip height, lean, thigh, shin, thigh, shin, upper arm, forearm, upper arm, forearm].
   Angles are measured from straight down; positive swings forward. */
export const POSES = {
  stand: (t) => [21.6, 0.02, 0.14, 0.1, -0.16, -0.2, 0.25 + 0.05 * Math.sin(t * 2), 0.45, -0.28, -0.1],
  walk: (t) => {
    const s = t * 7.5, leg = (o) => { const a = 0.52 * Math.sin(s + o); return [a, a - 0.75 * clamp(Math.cos(s + o))]; };
    return [21 + 0.7 * Math.cos(s * 2), 0.1, ...leg(0), ...leg(Math.PI), -0.5 * Math.sin(s), 0.35 - 0.5 * Math.sin(s), 0.5 * Math.sin(s), 0.35 + 0.5 * Math.sin(s)];
  },
  sit: (t) => [1, -0.12, 1.45, 0.1 + 0.3 * Math.sin(t * 2.4), 1.35, -0.05 + 0.3 * Math.sin(t * 2.4 + 2), -0.5, -0.7, 0.7, 0.95],
  sitWave: (t) => [1, -0.08, 1.45, 0.1 + 0.3 * Math.sin(t * 2.4), 1.35, -0.05 + 0.3 * Math.sin(t * 2.4 + 2), -0.5, -0.7, 2.35, 2.9 + 0.4 * Math.sin(t * 9)],
  wave: (t) => [21.6, 0, 0.16, 0.1, -0.18, -0.2, 2.3, 2.9 + 0.4 * Math.sin(t * 9), -0.3, -0.1],
  balance: (t) => [21, 0.12 * Math.sin(t * 1.7), 0.3, 0.05, -0.3, -0.35, 1.5 + 0.25 * Math.sin(t * 1.7), 1.7, -1.5 + 0.25 * Math.sin(t * 1.7), -1.7],
  cheer: (t) => { const h = Math.abs(Math.sin(t * 3.2)); return [21 + 5 * h, 0, 0.2 + 0.2 * h, -0.1, -0.2, -0.3 - 0.3 * h, 2.2, 2.65, -2.2, -2.65]; },
  hop: () => [21, 0.15, 1, 0.1, 0.35, -0.8, 2.3, 2.6, -2, -2.4],
  slide: (t) => [16, -0.12, 0.95, -0.25, 0.7, -0.5, 2.1, 1.5, 1.75, 1.2 + 0.04 * Math.sin(t * 2)],
  brace: (t) => [17.5 + 0.8 * Math.sin(t * 3), -0.5, 0.95, 0.2, 0.3, -0.35, 1.5, 1.7, 1.4, 1.6],
};

/** Bends a two-part limb so that it ends at `to`. */
function reach(from, to, a, b, bend) {
  const dx = to[0] - from[0], dy = to[1] - from[1], d = clamp(Math.hypot(dx, dy), 0.1, a + b - 0.05);
  const at = Math.atan2(dy, dx), k = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)) * bend;
  const joint = [from[0] + Math.cos(at + k) * a, from[1] + Math.sin(at + k) * a];
  return [from, joint, [from[0] + Math.cos(at) * d, from[1] + Math.sin(at) * d]];
}

/**
 * Turns a pose into lines, with the feet at 0,0 and facing right.
 * `hold` can pin a hand or foot to a point: { a1, a2, l1, l2 }.
 */
export function figure(pose, hold = {}) {
  const [hip, lean, t1, s1, t2, s2, u1, f1, u2, f2] = pose;
  const from = ([x, y], a, l) => [x + Math.sin(a) * l, y + Math.cos(a) * l];
  const limb = (o, a, l, b, m) => { const j = from(o, a, l); return [o, j, from(j, b, m)]; };
  const H = [0, -hip], N = [Math.sin(lean) * TORSO, -hip - Math.cos(lean) * TORSO];
  const C = [mix(H[0], N[0], 0.86), mix(H[1], N[1], 0.86)];
  return {
    hip: H, neck: N,
    leg1: hold.l1 ? reach(H, hold.l1, THIGH, SHIN, -1) : limb(H, t1, THIGH, s1, SHIN),
    leg2: hold.l2 ? reach(H, hold.l2, THIGH, SHIN, -1) : limb(H, t2, THIGH, s2, SHIN),
    arm1: hold.a1 ? reach(C, hold.a1, UPPER, FORE, 1) : limb(C, u1, UPPER, f1, FORE),
    arm2: hold.a2 ? reach(C, hold.a2, UPPER, FORE, 1) : limb(C, u2, UPPER, f2, FORE),
    head: [N[0] + Math.sin(lean) * HEAD, N[1] - Math.cos(lean) * HEAD],
  };
}

/** A steady random number for each whole number, so a drawing only changes when it is redrawn. */
export const noise = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) - 0.5; };
export { TAU };
