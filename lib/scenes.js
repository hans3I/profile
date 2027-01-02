// The small scenes around the page. Each draws one frame from the time `t` and its own state `s`:
// s.hit is seconds since the last click, s.near eases to 1 under the pointer, s.dt is the last step.

import { CRAYON } from "./pen";
import { POSES, TAU, clamp, ease, mix, noise } from "./stick";

const C = CRAYON;
const blend = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const jump = (hit, h = 16) => (hit < 0.6 ? Math.sin((hit / 0.6) * Math.PI) * h : 0);

/** @type {Record<string, { size: [number, number], draw: Function, click?: Function }>} */
export const SCENES = {
  /* Painting the title from a cloud. Click: quick strokes and splashes. */
  painter: {
    size: [120, 170],
    draw(p, t, s) {
      const pot = "#23293a", y = 124 + Math.sin(t * 1.5) * 2;
      p.shape([[38, 18], [31, 11], [35, 2], [46, 0], [58, -3], [72, 0], [86, -3], [100, 0], [110, 4], [112, 13], [104, 19], [88, 22], [71, 19], [54, 22]].map(([a, b]) => [a, y + b]), p.paper, { w: 2.4 });
      p.line([[48, y + 12], [56, y + 15], [64, y + 12]], C.blue, 2); p.line([[84, y + 11], [93, y + 14], [101, y + 10]], C.blue, 2);
      p.box(88, y - 15, 17, 16, pot); p.line([[88, y - 15], [96, y - 25], [105, y - 15]], p.ink, 1.6);
      const sweep = s.hit < 1 ? t * 16 : t * 2.6, tip = [20 + 3 * Math.cos(sweep * 0.7), y - 46 + 15 * Math.sin(sweep)];
      const hand = [tip[0] + 27, tip[1] + 3];
      p.person(66, y, "stand", { dir: -1, s: 1.2, scarf: C.orange, hold: { a1: hand } });
      p.line([hand, [tip[0] + 6, tip[1] + 1]], C.brown, 3);
      p.shape([[tip[0] + 8, tip[1] - 3], [tip[0] - 3, tip[1]], [tip[0] + 8, tip[1] + 5]], pot, { w: 1.6 });
      const drip = (t * 0.5) % 1;
      p.round(tip[0] + 2, tip[1] + 6 + drip * drip * 70, 2.2 * (1 - drip) + 0.4, pot, { c: null });
      if (s.hit < 2) p.confetti(tip[0] + 14, tip[1] + 20, s.hit, 14);
    },
  },

  /* Keeping watch on top of the portrait. Click: startled, it jumps. */
  peek: {
    size: [110, 112],
    draw(p, t, s, { h }) {
      const y = h - 3 - jump(s.hit, 20), dir = Math.sin(t * 0.55) > 0 ? 1 : -1;
      p.person(55, y, s.hit < 0.7 ? "cheer" : s.near > 0.3 || t % 8 < 2 ? "wave" : t % 8 > 5.5 ? "balance" : "stand", { dir, s: 1.2, scarf: C.green });
      if (s.hit < 0.7) p.text("!", 90, 34, 30, C.red);
    },
  },

  /* A crossing. The officer follows the light. Click: the light changes. */
  traffic: {
    size: [250, 104],
    click: (_, s) => { s.clock = (s.clock ?? 0) % 9 < 4.5 ? 4.6 : 0; },
    draw(p, t, s, { w, h }) {
      const g = h - 4;
      s.clock = (s.clock ?? 0) + s.dt;
      const k = s.clock % 9, light = k < 4.5 ? 2 : k < 5.4 ? 1 : 0;
      s.cars ??= [-20, -130];
      s.cars = s.cars.map((x, i) => {
        const ahead = s.cars[1 - i] - x, stop = light < 2 && x > 40 && x < 92;
        const go = stop || (ahead > 0 && ahead < 76) ? 0 : 74;
        s.v ??= [0, 0]; s.v[i] = mix(s.v[i], go, 1 - Math.exp(-s.dt * 9));
        const to = x + s.v[i] * s.dt;
        return to > w + 45 ? Math.min(-45, s.cars[1 - i] - 90) : to;
      });
      p.line([[216, g], [216, 62]], p.ink, 3.2);
      p.box(206, 12, 20, 50, C.grey);
      [C.red, C.yellow, C.green].forEach((c, i) => p.round(216, 21 + i * 16, 5.5, i === light ? c : p.paper, { w: 1.6 }));
      const beat = Math.sin(t * 7) * 9;
      p.person(168, g, "stand", light === 2
        ? { scarf: C.blue, hold: { a1: [188 + beat, g - 46], a2: [150, g - 50] } }
        : { dir: -1, scarf: C.blue, hold: { a1: [145, g - 52], a2: [184, g - 68 - Math.abs(beat) / 3] } });
      s.cars.forEach((x, i) => p.car(x, g + Math.sin(t * 20 + i) * 0.5, [C.red, C.yellow][i], 0.95));
    },
  },

  /* Reading the news with its legs over the edge. Click: it doubts the headline. */
  reader: {
    size: [150, 110],
    draw(p, t, s) {
      const g = 82, shake = s.hit < 1.2 ? Math.sin(s.hit * 40) * 3 : 0, x = 84 + shake, y = g - 30;
      p.person(56, g, "sit", { scarf: C.purple, hold: { a1: [x + 2, y + 12], a2: [x - 4, y + 16] } });
      const turn = clamp(((t % 5) - 4) * 1.4), fold = Math.cos(turn * Math.PI);
      p.shape([[x, y - 12], [x + 24, y - 17], [x + 24, y + 15], [x, y + 20]], p.paper);
      p.shape([[x, y - 12], [x + 24 * fold, y - 17], [x + 24 * fold, y + 15], [x, y + 20]], p.paper);
      if (Math.abs(fold) > 0.5) {
        p.line([[x + 4 * fold, y - 7], [x + 20 * fold, y - 10]], C.red, 3.4);
        for (const o of [0, 6, 12]) p.line([[x + 4 * fold, y + o], [x + 20 * fold, y - 3 + o]], C.grey, 1.5);
      }
      if (s.hit < 2) p.text("?", 84, 38 - Math.min(s.hit, 1) * 6, 30, C.red);
    },
  },

  /* Watering a tree that grows. Click: it shoots up. */
  gardener: {
    size: [230, 130],
    click: (_, s) => { s.grow = Math.min(1, (s.grow ?? 0) + 0.35); },
    draw(p, t, s, { h }) {
      const g = h - 4;
      s.grow = (s.grow ?? 0.25) + s.dt / 16;
      if (s.grow > 1.35) s.grow = 0.12;
      const k = ease(clamp(s.grow)), top = g - 18 - 62 * k, sway = Math.sin(t * 1.4) * 3 * k, x = 172;
      p.line([[x, g], [x - 1, mix(g, top, 0.5)], [x + sway, top]], C.brown, 3 + 4 * k);
      if (k > 0.35) { p.line([[x, mix(g, top, 0.5)], [x - 18 * k, mix(g, top, 0.75)]], C.brown, 3); p.round(x - 20 * k + sway, mix(g, top, 0.8), 11 * k, C.green); }
      p.round(x + 15 * k + sway, top + 10, 5 + 14 * k, C.green);
      p.round(x - 9 * k + sway, top + 2, 4 + 15 * k, C.green);
      if (k > 0.9) for (const [a, b] of [[-12, 4], [8, 14], [20, 6]]) p.round(x + a + sway, top + b, 3.2, C.red, { w: 1.4 });
      const step = Math.sin(t * 0.5) * 6, px = 92 + step, tilt = 4 * Math.sin(t * 1.6), cx = px + 30, cy = g - 42 + tilt;
      p.person(px, g, "stand", { scarf: C.yellow, hold: { a1: [cx - 4, cy - 9], a2: [cx - 10, cy + 2] } });
      p.box(cx - 9, cy - 7, 17, 15, C.blue);
      p.line([[cx + 8, cy + 3], [cx + 22, cy - 5]], C.blue, 4);
      for (let i = 0; i < 5; i++) { const d = (t * 1.5 + i / 5) % 1; p.line([[cx + 23 + d * 10 + i, cy - 4 + d * d * 42], [cx + 24 + d * 10 + i, cy + 1 + d * d * 42]], C.blue, 2); }
    },
  },

  /* Pushing windows together until they fit. The last one hops back to the start. Click: they all jump. */
  tidier: {
    size: [250, 112],
    draw(p, t, s, { h }) {
      const g = h - 4, k = (t % 6) / 6, turn = Math.floor(t / 6), slot = (i) => 128 + i * 40;
      const colors = [C.blue, C.orange, C.red], push = ease(clamp(k / 0.55)), hop = clamp((k - 0.82) / 0.18), x = mix(66, slot(0), push);
      const pane = (px, py, c) => {
        p.box(px, py - 32, 36, 32, p.paper);
        p.box(px + 4, py - 21, 28, 17, c, { w: 1.4 });
        p.line([[px + 2, py - 25], [px + 34, py - 25]], p.ink, 1.6);
      };
      const up = (i) => jump(clamp(s.hit - i * 0.08, 0, 9), 14);
      // Everyone moves one place along while the last pane flies over their heads.
      pane(x + hop * 40, g - up(0), colors[(300 - turn) % 3]);
      pane(slot(1) + hop * 40, g - up(1), colors[(301 - turn) % 3]);
      pane(mix(slot(2), 66, hop), g - up(2) - Math.sin(hop * Math.PI) * 50, colors[(302 - turn) % 3]);
      const px = k < 0.55 ? x - 17 : mix(slot(0) - 17, 49, ease(clamp((k - 0.62) / 0.3)));
      if (k < 0.55) p.person(px, g, POSES.walk(x / 70), { scarf: C.purple, hold: { a1: [x, g - 25], a2: [x, g - 17] } });
      else p.person(px, g, k < 0.66 || s.hit < 0.7 ? "cheer" : "stand", { scarf: C.purple });
    },
  },

  /* Hauling on the button. When the works are open, it celebrates. */
  puller: {
    size: [150, 90],
    draw(p, t, s, { w, h, canvas }) {
      const g = h - 6, open = canvas.closest(".more-works")?.querySelector("dialog").open;
      if (open && !s.open) s.party = 0;
      s.open = open; s.party = (s.party ?? 9) + s.dt;
      if (open) {
        p.person(72, g, s.party < 3 ? "cheer" : "sit", { scarf: C.red });
        if (s.party < 2) p.confetti(72, 30, s.party);
        p.line([[w, 48], [w - 18, g - 2], [w - 40, g - 1]], C.brown, 2.8);
        return;
      }
      const heave = Math.pow(Math.max(0, Math.sin(t * (s.near > 0.3 ? 5 : 2.4))), 2) * 9, x = 62 - heave;
      const hand = [x + 25, g - 34];
      p.line([[w, 46], [hand[0], hand[1]], [x + 12, g - 24], [x - 14, g - 4]], C.brown, 2.8);
      p.person(x, g, "brace", { scarf: C.red, hold: { a1: hand, a2: [hand[0] - 9, hand[1] + 3] } });
      if (heave > 6) p.line([[x + 2, g - 68], [x + 8, g - 74]], C.blue, 2);
    },
  },

  /* Charging a car. Click: a burst of power. */
  charger: {
    size: [240, 112],
    draw(p, t, s, { h }) {
      const g = h - 4, full = s.hit < 2.5 ? 1 : (t * 0.16) % 1, hop = jump(s.hit);
      p.box(16, g - 56, 26, 56, C.green);
      p.box(21, g - 50, 16, 12, "#cfe6f5", { w: 1.6 });
      p.shape([[31, g - 32], [25, g - 20], [30, g - 20], [27, g - 9], [35, g - 23], [30, g - 23]], C.yellow, { w: 1.5 });
      const plug = [126 + Math.sin(t * 2) * 1.5, g - 18 - hop * 0.8];
      p.line([[42, g - 30], [62, g - 5 + Math.sin(t * 2) * 2], [96, g - 8], plug], p.ink, 2.6);
      p.person(94, g, "stand", { scarf: C.orange, hold: { a1: [plug[0] - 6, plug[1]], a2: s.hit < 2 ? [78, g - 72] : [80, g - 26] } });
      p.car(166, g - hop, C.blue, 1.15);
      const by = g - 72 - hop;
      p.box(146, by, 38, 17, p.paper); p.box(185, by + 5, 4, 7, p.ink, { w: 1 });
      for (let i = 0; i < 4; i++) if (full * 4 > i) p.box(149.5 + i * 8.4, by + 3.5, 5.6, 10, full < 0.3 ? C.red : C.green, { c: null });
      if (s.hit < 0.9) for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r = 42 + s.hit * 30; p.line([[166 + Math.cos(a) * r, g - 30 + Math.sin(a) * r * 0.7], [166 + Math.cos(a) * (r + 8), g - 30 + Math.sin(a) * (r + 8) * 0.7]], C.yellow, 3); }
    },
  },

  /* Listening to a bird. Click: it takes off and comes back. */
  listener: {
    size: [240, 130],
    draw(p, t, s, { h }) {
      const g = h - 4, air = s.hit < 3.4 ? s.hit / 3.4 : 0, a = ease(air) * TAU;
      p.line([[190, g], [188, g - 40], [192, g - 54]], C.brown, 5); p.line([[190, g - 40], [214, g - 50]], C.brown, 3.4);
      p.round(217, g - 54, 7, C.green);
      const bx = 186 - Math.sin(a) * 74 * (air > 0 ? 1 : 0), by = g - 66 - (1 - Math.cos(a)) * 20;
      const sing = !air && t % 3 < 1.9;
      p.bird(bx, by, C.yellow, { dir: air > 0.5 ? 1 : -1, flap: air ? Math.sin(t * 26) : 0.1 * Math.sin(t * 8), open: sing });
      if (sing) for (let i = 0; i < 3; i++) {
        const k = ((t % 3) / 1.9 + i / 3) % 1, x = bx - 26 - k * 46, y = by - 8 - Math.sin(k * 7) * 7;
        p.ctx.globalAlpha = 1 - k; p.round(x, y, 3.2, p.ink, { ry: 2.4, w: 1 }); p.line([[x + 3, y], [x + 3, y - 12], [x + 8, y - 9]], [C.red, C.blue, C.purple][i], 2); p.ctx.globalAlpha = 1;
      }
      const nod = sing ? Math.sin(t * 9) * 0.05 : 0, pose = POSES.stand(t); pose[1] = nod + 0.05;
      const me = p.person(66, g, pose, { scarf: C.green, hold: air ? { a1: [86, g - 74], a2: [44, g - 74] } : { a1: [82, g - 50] } });
      const [x, y] = me.head;
      p.line([[x - 8, y], [x - 6, y - 9], [x, y - 11], [x + 6, y - 9], [x + 8, y - 1]], C.red, 2.6);
      p.round(x - 8, y + 1, 3.4, C.red, { ry: 5, w: 1.6 });
    },
  },

  /* A courier on a bicycle. Click: a wheelie, and the bell. */
  courier: {
    size: [420, 110],
    draw(p, t, s, { w, h }) {
      const g = h - 4, lap = w + 160, x = ((t * 62) % lap) - 80, spin = (t * 62) / 15, tilt = s.hit < 1.3 ? -Math.sin((s.hit / 1.3) * Math.PI) * 0.55 : 0;
      for (let i = 0; i < 5; i++) { const px = 40 + i * 84; p.line([[px, g], [px, g - 9]], C.grey, 2); p.round(px, g - 12, 3.4, x > px ? C.green : p.paper, { w: 1.6 }); }
      const { ctx } = p;
      ctx.save(); ctx.translate(x - 20, g - 15); ctx.rotate(tilt); ctx.translate(20 - x, 15 - g);
      for (const wx of [x - 20, x + 24]) {
        p.round(wx, g - 15, 14, null);
        for (const o of [0, TAU / 4]) p.line([[wx - Math.cos(spin + o) * 13, g - 15 - Math.sin(spin + o) * 13], [wx + Math.cos(spin + o) * 13, g - 15 + Math.sin(spin + o) * 13]], C.grey, 1.2);
      }
      const crank = [x + 1, g - 16], foot = (o) => [crank[0] + Math.cos(spin + o) * 6, crank[1] + Math.sin(spin + o) * 6];
      p.line([[x - 20, g - 15], crank, [x + 17, g - 36], [x - 8, g - 36], [x - 20, g - 15]], C.red, 3); p.line([crank, [x - 8, g - 38]], C.red, 3);
      p.line([[x + 24, g - 15], [x + 16, g - 44], [x + 23, g - 46]], C.red, 3); p.line([[x - 14, g - 39], [x - 3, g - 39]], p.ink, 4);
      p.box(x - 40, g - 52, 22, 20, C.orange); p.line([[x - 29, g - 52], [x - 29, g - 32]], p.ink, 1.6); p.line([[x - 30, g - 31], [x - 18, g - 31]], p.ink, 2.4);
      const pose = POSES.stand(t); pose[0] = 0; pose[1] = 0.32;
      p.person(x - 8, g - 41, pose, { s: 1.15, scarf: C.blue, hold: { a1: [x + 20, g - 46], a2: [x + 18, g - 45], l1: foot(0), l2: foot(Math.PI) } });
      ctx.restore();
      if (s.hit < 1.3) p.text("ring!", x + 44, g - 62 - s.hit * 8, 22, C.red);
    },
  },

  /* Fishing over the edge. Click: a catch. */
  fisher: {
    size: [210, 190],
    draw(p, t, s) {
      const g = 78, pull = s.hit < 2.6 ? ease(clamp(s.hit / 0.9)) * ease(clamp((2.6 - s.hit) / 0.5)) : 0;
      const tip = [132 - pull * 10, 26 - pull * 12 + Math.sin(t * 2)], hook = [134 - pull * 12 + Math.sin(t * 1.3) * 2, mix(140, 62, pull) + Math.sin(t * 2.2) * 2];
      p.person(60, g, "sit", { scarf: C.blue, hold: { a1: [84, g - 24], a2: [78, g - 20] } });
      p.line([[74, g - 15], [100, 44 - pull * 6], tip], C.brown, 3);
      p.line([tip, [tip[0] + 1, (tip[1] + hook[1]) / 2], hook], p.ink, 1.2, 0.3);
      for (const [o, c] of [[0, 1], [9, 0.6]]) p.line(Array.from({ length: 9 }, (_, i) => [88 + i * 13, 156 + o + Math.sin(i * 1.3 + t * 3 + o) * 2.6]), C.blue, 3 * c);
      if (pull > 0.03) { p.fish(hook[0], hook[1] + 9, C.orange, 1.57 + Math.sin(t * 16) * 0.35); for (let i = 0; i < 4; i++) p.line([[hook[0] + noise(i) * 30, 146 - (s.hit * 40) % 20], [hook[0] + noise(i) * 34, 140 - (s.hit * 40) % 20]], C.blue, 2); }
      else {
        p.round(hook[0], 152 + Math.sin(t * 2.2) * 2, 4, C.red, { w: 1.6 });
        const k = (t % 6) / 1.1;
        if (k < 1) p.fish(160 + k * 34, 158 - Math.sin(k * Math.PI) * 40, C.orange, -0.9 + k * 1.8);
      }
    },
  },

  /* Juggling tools. Click, or pick a skill: higher, and one more. */
  juggler: {
    size: [170, 190],
    draw(p, t, s, { h }) {
      const g = h - 4, wild = s.hit < 3, n = wild ? 5 : 4, high = wild ? 92 : 66, beat = t * 0.95;
      const L = [62, g - 32], R = [108, g - 32];
      const lift = (o) => Math.sin(beat * TAU + o) * 4;
      p.person(85, g - jump(s.hit, 10), "stand", { s: 1.45, scarf: C.pink, hold: { a1: [R[0], R[1] + lift(0)], a2: [L[0], L[1] + lift(Math.PI)] } });
      for (let i = 0; i < n; i++) {
        const k = (beat * (wild ? 1.1 : 0.8) + i / n) % 1, out = k < 0.72, q = out ? k / 0.72 : (k - 0.72) / 0.28;
        const x = out ? mix(R[0], L[0], q) : mix(L[0], R[0], q), y = L[1] - 7 - (out ? Math.sin(q * Math.PI) * high : -5 * Math.sin(q * Math.PI));
        const { ctx } = p; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 5 + i);
        if (i === 0) { p.shape([[-11, -3], [7, -3], [13, 0], [7, 3], [-11, 3]], C.yellow, { w: 1.7 }); p.line([[-11, -3], [-11, 3]], C.pink, 4); }
        else if (i === 1) p.round(0, 0, 7.5, C.red);
        else if (i === 2) { for (let a = 0; a < 6; a++) p.line([[0, 0], [Math.cos(a * TAU / 6) * 10, Math.sin(a * TAU / 6) * 10]], p.ink, 3.4); p.round(0, 0, 6.5, C.grey); p.round(0, 0, 2, p.paper, { w: 1.3 }); }
        else if (i === 3) p.shape(Array.from({ length: 10 }, (_, a) => [Math.cos(a * TAU / 10) * (a % 2 ? 4.5 : 10), Math.sin(a * TAU / 10) * (a % 2 ? 4.5 : 10)]), C.green, { w: 1.7 });
        else p.box(-7, -7, 14, 14, C.purple);
        ctx.restore();
      }
    },
  },

  /* Posting a paper plane. Click, or copy the address: off it goes. */
  sender: {
    size: [330, 170],
    draw(p, t, s, { w, h }) {
      const g = h - 4;
      s.fly = s.hit < s.dt * 1.5 ? 0 : (s.fly ?? 0) + s.dt;
      if (s.fly > 6.5) s.fly = 0;
      p.line([[0, g], [w / 2, g + 1], [w, g]], p.ink, 2.2);
      const k = s.fly / 2.8, hand = [84, g - 50];
      p.person(58, g, "stand", { scarf: C.yellow, hold: k < 0.15 ? { a1: [90, g - 62 + k * 90] } : k < 1 ? { a1: [78, g - 72 - Math.sin(t * 9) * 4] } : { a1: hand } });
      if (k < 1) {
        const at = (q) => [90 + q * (w - 60) + Math.sin(q * TAU) * 34, g - 62 - q * 84 + (1 - Math.cos(q * TAU)) * -16 + Math.sin(q * 9) * 5];
        const [x, y] = at(k), [x2, y2] = at(k + 0.02);
        for (let q = Math.max(0, k - 0.42); q < k - 0.06; q += 0.045) p.line([at(q), at(q + 0.02)], C.grey, 1.8);
        p.plane(x, y, Math.atan2(y2 - y, x2 - x), 1.1);
      } else if (s.fly > 3.4) p.plane(hand[0] + 6, hand[1] - 4, -0.25);
    },
  },

  /* At the desk while it is day in Jakarta, asleep at night. Click: a wave. */
  desk: {
    size: [210, 120],
    draw(p, t, s, { w, h }) {
      const g = h - 4, hour = new Date(Date.now() + 7 * 36e5).getUTCHours(), night = hour < 6 && s.hit > 3, hello = s.hit < 2.4;
      p.line([[0, g], [w / 2, g + 1], [w, g]], p.ink, 2.2);
      p.line([[62, g - 24], [84, g - 24]], C.brown, 4); p.line([[66, g - 24], [64, g]], C.brown, 3); p.line([[81, g - 24], [84, g]], C.brown, 3);
      const pose = POSES.stand(t); pose[0] = 1; pose[1] = night ? 0.95 : 0.16; 
      p.person(74, g - 25, pose, { scarf: C.red, sleep: night, hold: { l1: [96, g], l2: [90, g], a1: hello ? [94, g - 92 + Math.sin(t * 10) * 4] : [112 + Math.sin(t * 17) * 2.5, g - 46], a2: [107 + Math.cos(t * 15) * 2.5, g - 46] } });
      p.line([[100, g - 42], [188, g - 42]], C.brown, 5); p.line([[108, g - 40], [106, g]], C.brown, 3.4); p.line([[181, g - 40], [184, g]], C.brown, 3.4);
      p.line([[108, g - 46], [134, g - 46]], p.ink, 3); p.shape([[134, g - 46], [143, g - 72], [146, g - 72], [137, g - 46]], C.blue, { w: 1.8 });
      p.box(163, g - 57, 12, 12, C.orange); p.line([[175, g - 54], [180, g - 52], [175, g - 48]], p.ink, 2);
      if (night) for (let i = 0; i < 3; i++) { const k = (t * 0.35 + i / 3) % 1; p.ctx.globalAlpha = 1 - k; p.text("z", 112 + k * 26, g - 66 - k * 36, 14 + k * 12); p.ctx.globalAlpha = 1; }
      else for (const o of [0, 5]) p.line(Array.from({ length: 5 }, (_, i) => [166 + o + Math.sin(t * 3 + i + o) * 2.4, g - 61 - i * 4.5]), C.grey, 1.6);
    },
  },

  /* The moon over the footer. It blinks, and smiles at the pointer. Click: it wakes up. */
  moon: {
    size: [110, 110],
    draw(p, t, s) {
      const y = 54 + Math.sin(t * 0.8) * 3, awake = s.hit < 2 || s.near > 0.3, face = "#4a3a12";
      const { ctx } = p;
      ctx.fillStyle = "#ffe9a3"; ctx.beginPath(); ctx.arc(54, y, 35, 0, TAU);
      ctx.save(); ctx.fill(); ctx.clip();
      // Crayon over the pale paper, with gaps, so that the face stays easy to see.
      for (let i = -8; i < 9; i++) p.line([[54 + i * 8.5 - 26, y + 40], [54 + i * 8.5 + 26, y - 40]], i % 3 ? C.yellow : "#f4b63a", 4.6);
      ctx.restore();
      p.round(54, y, 36, null);
      p.round(38, y - 16, 5, C.orange, { w: 1.4 }); p.round(72, y + 17, 4, C.orange, { w: 1.4 }); p.round(68, y - 22, 3, C.orange, { w: 1.2 });
      for (const x of [43, 66]) awake && t % 3 > 0.2 ? p.round(x, y - 3, 2.6, face, { c: null }) : p.line([[x - 5, y - 3], [x, y], [x + 5, y - 3]], face, 2.2);
      p.line(awake ? [[44, y + 9], [54, y + 16], [64, y + 9]] : [[50, y + 12], [58, y + 12]], face, 2.4);
      if (s.hit < 1.2) for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r = 41 + s.hit * 5; p.line([[54 + Math.cos(a) * r, y + Math.sin(a) * r], [54 + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7)]], C.yellow, 2.4); }
    },
  },

  /* On the button that goes back to the top. Under the pointer or on a click it jumps and shows the way. */
  jumper: {
    size: [150, 118],
    draw(p, t, s, { h }) {
      const g = h - 4, lively = s.near > 0.3 || s.hit < 1.4, up = lively ? Math.abs(Math.sin(t * 5)) * 20 : 0;
      if (lively) {
        p.person(75, g - up, up > 4 ? "hop" : "cheer", { scarf: C.green });
        for (const x of [48, 102]) p.line([[x, g - 6], [x, g - 10 - up * 0.5]], C.yellow, 2.4);
      } else p.person(75, g, t % 9 < 2.4 ? "wave" : t % 9 > 6.5 ? "balance" : "stand", { dir: -1, scarf: C.green });
    },
  },

  /* The four below are on the role pages. A student climbs while the organiser waves from the top. Click: confetti. */
  planner: {
    size: [640, 230],
    draw(p, t, s, { h }) {
      const g = h - 14, step = (i) => [250 + i * 92, g - 34 - i * 34], k = (t * 0.085) % 1;
      p.line([[24, g], [200, g + 1], [420, g - 1], [616, g]]);
      [C.yellow, C.green, C.blue].forEach((c, i) => p.box(step(i)[0], step(i)[1], 92, g - step(i)[1], c));
      [["Learn", 296, g - 11], ["Plan", 388, g - 28], ["Career", 480, g - 46]].forEach(([word, x, y]) => { p.box(x - 32, y - 17, 64, 23, p.paper, { c: null }); p.text(word, x, y, 19); });
      p.line([[590, g], [588, g - 190]], C.brown, 4);
      p.shape([[588, g - 190], [548, g - 180 + Math.sin(t * 4) * 4], [588, g - 164]], C.red);
      p.person(506, step(2)[1], s.hit < 2 ? "cheer" : "wave", { dir: -1, s: 1.7, scarf: C.orange });
      const x = mix(60, 436, ease(clamp(k * 1.25))), at = (x - 250) / 92, n = Math.floor(at);
      const y = at < -0.22 ? g : n < 0 ? mix(g, step(0)[1], (at + 0.22) / 0.22) : mix(step(n)[1], step(Math.min(1, n + 1))[1], n < 1 ? clamp((at - n - 0.78) / 0.22) : 0);
      p.person(x, y - jump(s.hit), k > 0.8 ? "cheer" : "walk", { s: 1.6, scarf: C.purple });
      if (s.hit < 2) p.confetti(500, 90, s.hit, 24);
    },
  },

  /* Three participants ask, the mentor answers. Click: everyone jumps. */
  mentor: {
    size: [640, 230],
    draw(p, t, s, { h }) {
      const g = h - 30, turn = Math.floor(t / 2.4) % 3, k = (t / 2.4) % 1, happy = s.hit < 1.6;
      p.line([[24, g], [220, g + 1], [430, g - 1], [616, g]]);
      for (const [a, b, c] of [[548, 514, 496], [556, 552, 540], [564, 586, 606]]) p.line([[a, g - 2], [b, g + 10], [c, g + 20]], C.brown, 4);
      p.shape([[544, g], [549, g - 74], [563, g - 74], [570, g]], C.brown);
      p.round(532, g - 92, 27, C.green); p.round(580, g - 98, 28, C.green); p.round(556, g - 124, 30, C.green);
      p.line([[88, g - 52], [84, g - 150]], C.brown, 3.4);
      p.shape([[84, g - 150], [140, g - 144 + Math.sin(t * 4) * 4], [138, g - 116 + Math.sin(t * 4 + 1) * 4], [85, g - 118]], C.yellow);
      p.text("AKAR", 111, g - 126, 17);
      p.person(112, g - jump(s.hit), "stand", { s: 1.9, scarf: C.green, hold: { a2: [88, g - 52 - jump(s.hit)], ...(k > 0.5 || happy ? { a1: [150, g - 72] } : {}) } });
      [C.red, C.blue, C.purple].forEach((c, i) => {
        const x = 270 + i * 74, asks = turn === i && !happy;
        p.person(x, g - jump(s.hit - i * 0.12 < 0 ? 9 : s.hit - i * 0.12), happy ? "cheer" : asks ? "wave" : "stand", { dir: -1, s: 1.55, scarf: c });
        if (asks) { p.round(x + 4, g - 120, 20, p.paper, { ry: 17 }); p.text(k < 0.5 ? "?" : "!", x + 4, g - 111, 26, k < 0.5 ? C.red : C.green); }
      });
    },
  },

  /* An experiment on the bench and its results on the board. Click: the flask goes off. */
  lab: {
    size: [640, 230],
    draw(p, t, s, { h }) {
      const g = h - 14, top = g - 62, boom = s.hit < 2;
      p.line([[24, g], [220, g + 1], [430, g - 1], [616, g]]);
      p.box(402, g - 176, 172, 108, p.paper); p.line([[430, g - 68], [418, g]], C.brown, 4); p.line([[546, g - 68], [558, g]], C.brown, 4);
      p.line([[420, g - 160], [420, g - 84], [558, g - 84]], p.ink, 2);
      [26, 40, 34, 58].forEach((v, i) => p.box(432 + i * 32, g - 84 - v * (0.85 + 0.15 * Math.sin(t * 1.4 + i)), 19, v * (0.85 + 0.15 * Math.sin(t * 1.4 + i)), [C.red, C.yellow, C.green, C.blue][i], { w: 1.8 }));
      p.person(368, g, boom ? "cheer" : "stand", { s: 1.8, scarf: C.yellow, hold: boom ? {} : { a1: [408, g - 112 + Math.sin(t * 2) * 8] } });
      p.line([[120, top], [318, top]], C.brown, 6); p.line([[136, top], [130, g]], C.brown, 4); p.line([[302, top], [308, g]], C.brown, 4);
      const level = 24 + Math.sin(t * 3) * 1.5;
      p.shape([[222, top - 62], [222, top - 36], [200, top - 4], [256, top - 4], [234, top - 36], [234, top - 62]], p.paper);
      p.shape([[228 - 17, top - level], [203, top - 6], [253, top - 6], [228 + 17, top - level]], s.hit < 99 && Math.floor(s.hit) % 2 === 0 ? C.pink : C.blue, { c: null });
      for (let i = 0; i < 4; i++) { const k = (t * 0.5 + i / 4) % 1; p.ctx.globalAlpha = 1 - k; p.round(228 + Math.sin(t * 2 + i * 2) * 8, top - 62 - k * 52, 3 + k * 6, null, { c: C.blue, w: 1.8 }); p.ctx.globalAlpha = 1; }
      p.box(278, top - 36, 15, 34, C.green); p.line([[274, top - 37], [297, top - 37]], p.ink, 2.4);
      p.person(162, g, boom ? "wave" : "stand", { s: 1.9, scarf: C.blue, hold: { a1: boom ? [176, g - 120] : [204, top - 46 + Math.sin(t * 5) * 3] } });
      if (boom) p.confetti(228, top - 62, s.hit, 26);
    },
  },

  /* Designing the clinic app: a screen gets drawn while the list is ticked off. Click: the heart races. */
  clinic: {
    size: [640, 230],
    draw(p, t, s, { h }) {
      const g = h - 14, k = (t / 7) % 1, fast = s.hit < 3, x0 = 268, y0 = g - 188;
      p.line([[24, g], [220, g + 1], [430, g - 1], [616, g]]);
      p.box(x0, y0, 108, 184, p.paper, { w: 3.4 }); p.line([[x0 + 42, y0 + 9], [x0 + 66, y0 + 9]], p.ink, 2.4);
      const beat = 1 + 0.14 * Math.max(0, Math.sin(t * (fast ? 14 : 5))), q = (a, b) => [x0 + 54 + a * beat, y0 + 46 + b * beat];
      p.shape([q(0, 18), q(-20, -2), q(-17, -15), q(-7, -17), q(0, -8), q(8, -17), q(18, -14), q(20, -2)], C.red);
      const pulse = Array.from({ length: 23 }, (_, i) => { const v = (i / 22 - t * (fast ? 1.1 : 0.4) + 99) % 0.5; return [x0 + 11 + i * 3.9, y0 + 88 - (v < 0.06 ? 15 : v < 0.12 ? -9 : 0)]; });
      p.line(pulse, C.blue, 2.4, 0.3);
      const rows = clamp(k * 1.5) * 3;
      for (let i = 0; i < 3; i++) if (rows > i) p.box(x0 + 13, y0 + 106 + i * 24, 82 * clamp(rows - i), 16, [C.yellow, C.green, C.purple][i], { w: 1.8 });
      const i = Math.min(2, Math.floor(rows)), tip = [x0 + 13 + 82 * clamp(rows - i), y0 + 114 + i * 24], reach = [Math.min(tip[0] - 22, 262), tip[1] - 8];
      const { a1: hand } = p.person(232, g, "stand", { s: 1.9, scarf: C.purple, hold: { a1: reach } });
      p.line([[hand[0] - 5, hand[1] - 2], [hand[0] + 23, hand[1] + 6]], C.orange, 5);
      p.box(424, g - 168, 118, 138, C.yellow); 
      for (let n = 0; n < 4; n++) {
        const y = g - 148 + n * 30;
        p.box(436, y, 14, 14, p.paper, { w: 1.8 }); p.line([[460, y + 8], [528 - (n % 2) * 16, y + 8]], p.ink, 2.4);
        if (fast || k * 5 > n + 0.6) p.line([[437, y + 7], [443, y + 14], [455, y - 5]], "#43a35c", 3.4);
      }
      p.person(580, g - jump(s.hit), fast ? "cheer" : "stand", { dir: -1, s: 1.8, scarf: C.blue, hold: fast ? {} : { a1: [548, g - 96 + Math.sin(t * 2) * 10] } });
    },
  },
};
