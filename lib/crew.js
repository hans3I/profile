// Four stick figures who live on the wave. When the reader reaches "About me", three of them drop
// in from the top of the window: one sits on the "About me" card, one strolls along it, and one slides
// down the timeline, marking how far the reader has come.

import { CRAYON, pen } from "./pen";
import { watchSky } from "./sky";
import { POSES, TAU, clamp, mix } from "./stick";

/* Each friend has a pencil, a scarf and a size of their own. */
const LOOKS = [["#3b3448", CRAYON.red, 1.15], ["#25426a", CRAYON.green, 1.28], ["#4a342c", CRAYON.yellow, 1.2], ["#2c4440", CRAYON.purple, 1.1]];
const BOX = 150, FOOT = [75, 104];

/** Starts the figures inside `stage` and returns a function that stops them. */
export function startCrew(stage, rub) {
  const stop = new AbortController(), signal = stop.signal;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const water = stage.querySelector(".hero .front"), wrap = stage.querySelector(".hero .wrap");
  const card = stage.querySelector(".me"), years = stage.querySelector(".time"), stops = [...years.querySelectorAll("li")];
  const crew = [...stage.querySelectorAll(".crew canvas")].map((el, i) => ({
    el, ctx: el.getContext("2d"), seed: Math.floor(Math.random() * 900), glad: 9,
    i, x: 0, y: 0, dir: 1, below: false, hop: null, pose: POSES.stand(0), clock: i * 1.7,
  }));
  let pointer = null, frame = 0, last = 0, filled = -1, drawn = 0, t = performance.now() / 1000;

  function read() {
    const s = stage.getBoundingClientRect(), w = water.getBoundingClientRect(), c = card.getBoundingClientRect();
    const y = years.getBoundingClientRect(), h = wrap.getBoundingClientRect();
    return { s, w, c, y, h, small: innerWidth <= 760 };
  }
  // The same sine the water is drawn with, in app/page.tsx.
  const surface = (r, x) => r.w.top + ((45 - 32 * Math.sin((TAU * 2 * (x - r.w.left)) / r.w.width)) / 90) * r.w.height;

  /** Where a figure wants to be, in window coordinates, and what it does there. */
  function wish(f, r, t) {
    const stroll = (a, b, speed) => { // back and forth, with a rest at each end
      const k = (t * speed) % 2, go = clamp((k % 1) * 1.5), there = k < 1;
      return { x: mix(a, b, there ? go : 1 - go), dir: there ? 1 : -1, pose: go < 1 ? "walk" : "stand" };
    };
    if (!f.below) {
      const at = (r.small ? [0.03, 0.13, 0.86, 0.97] : [0.03, 0.17, 0.35, 0.5])[f.i], x = r.h.left + at * r.h.width;
      if (f.i === 1) { const s = stroll(x - (r.small ? 3 : 24), x + (r.small ? 6 : 70), 0.17); return { ...s, y: surface(r, s.x) + 2 }; }
      return { x, y: surface(r, x) + 2, dir: f.i === 3 && r.small ? -1 : 1, pose: ["wave", "", "balance", "cheer"][f.i] };
    }
    if (f.i === 0) return { x: r.c.left + 0.14 * r.c.width, y: r.c.top, dir: 1, pose: t % 9 < 2.4 ? "sitWave" : "sit" };
    if (f.i === 2) return { ...stroll(r.c.left + 0.34 * r.c.width, r.c.left + 0.92 * r.c.width, 0.11), y: r.c.top };
    const line = r.y.left + 7, done = filled >= 0.995;
    return { x: line - (done ? 22 : 7), y: r.y.top + 29 + filled * (r.y.height - 35) + (done ? 0 : 10), dir: 1, pose: done ? "wave" : "slide" };
  }

  function step(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016), r = read(), sky = watchSky(now);
    if (!sky.on) t += dt; // they stand still while the airplane passes
    last = now;
    const redraw = now - drawn > 62 || still.matches;
    if (redraw) drawn = now;
    const fill = still.matches ? 1 : clamp((innerHeight * 0.56 - r.y.top - 29) / (r.y.height - 35));
    const marks = stops.map((li) => li.offsetTop + 29 <= 30 + fill * (r.y.height - 35) + 2);

    // They go home once the card has left the window again, so nobody sees them cross the projects.
    const leave = !still.matches && r.c.top < innerHeight * (crew[0].below ? 1.2 : 0.72);
    for (const f of crew) {
      if (f.i !== 1 && f.below !== leave && !f.hop) {
        if (leave) f.hop = { x: f.x, y: Math.max(f.y, -r.s.top - 70), t: -0.13 * f.i };
        f.below = leave;
      }
      if (!sky.on) f.glad += dt;
      const w = wish(f, r, t + f.clock);
      let { x, y, dir, pose } = w;
      x -= r.s.left; y -= r.s.top;
      if (f.hop) {
        f.hop.t += dt / 0.85;
        const k = clamp(f.hop.t), e = k * k * (3 - 2 * k);
        dir = x >= f.hop.x ? 1 : -1;
        x = mix(f.hop.x, x, e); y = mix(f.hop.y, y, k * k) - Math.sin(k * Math.PI) * 46;
        if (k > 0) pose = "hop";
        if (k === 1) f.hop = null;
      } else if (pointer && !sky.on && !still.matches && pose !== "slide" && Math.hypot(pointer.x - r.s.left - x, pointer.y - r.s.top - y + 26) < 80) {
        dir = pointer.x - r.s.left >= x ? 1 : -1;
        pose = pose.startsWith("sit") ? "sitWave" : "wave";
        if (w.pose === "walk") { x = f.x; y = f.y; }
      }
      if (f.glad < 1.3 && !sky.on && !f.hop && pose !== "slide") pose = pose.startsWith("sit") ? "sitWave" : "cheer";
      f.x = x; f.y = y;
      const goal = POSES[pose](t + f.clock), ease = still.matches ? 1 : 1 - Math.exp(-dt * 16);
      f.pose = f.pose.map((v, n) => mix(v, goal[n], ease));
      f.dir = still.matches ? dir : mix(f.dir, dir, ease);
      const size = r.small ? 0.8 : 1;
      f.el.style.transform = `translate(${(x - FOOT[0] * size).toFixed(1)}px, ${(y - FOOT[1] * size).toFixed(1)}px) scale(${size})`;
      if (!redraw || y + r.s.top < -BOX || y + r.s.top > innerHeight + BOX) continue;
      const scale = Math.min(2, devicePixelRatio), { ctx } = f, [pencil, scarf, tall] = LOOKS[f.i];
      // A new canvas is 300 by 150, so the height has to be checked as well as the width.
      const pixels = Math.round(BOX * scale);
      if (f.el.width !== pixels || f.el.height !== pixels) f.el.width = f.el.height = pixels;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, BOX, BOX);
      ctx.lineCap = ctx.lineJoin = "round";
      const gaze = { x: (sky.x - r.s.left - x) / size + FOOT[0], y: (sky.y - r.s.top - y) / size + FOOT[1], look: sky.look };
      pen(ctx, t + f.i, pencil, "#fff", f.seed, now / 1000, gaze).person(...FOOT, f.pose, { dir: f.dir, s: tall, scarf });
      rub(ctx, scale);
    }
    if (fill !== filled) {
      filled = fill;
      years.style.setProperty("--fill", fill.toFixed(4));
      years.toggleAttribute("data-done", fill >= 0.995);
      stops.forEach((li, n) => li.toggleAttribute("data-reached", marks[n]));
    }
  }

  const loop = (now) => { step(now); frame = requestAnimationFrame(loop); };
  const watch = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(frame);
    if (still.matches) step(performance.now());
    else if (e.isIntersecting) frame = requestAnimationFrame(loop);
  });
  watch.observe(stage);
  addEventListener("pointermove", (e) => { pointer = e.pointerType === "mouse" ? { x: e.clientX, y: e.clientY } : null; }, { passive: true, signal });
  // A click close to a figure makes it jump for joy.
  addEventListener("pointerdown", (e) => {
    const s = stage.getBoundingClientRect();
    for (const f of crew) if (Math.hypot(e.clientX - s.left - f.x, e.clientY - s.top - f.y + 28) < 38) f.glad = 0;
  }, { passive: true, signal });
  addEventListener("resize", () => still.matches && step(performance.now()), { signal });
  return () => { stop.abort(); watch.disconnect(); cancelAnimationFrame(frame); };
}
