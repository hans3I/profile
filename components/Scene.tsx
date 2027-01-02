"use client";

import { useEffect, useRef } from "react";
import { pen } from "@/lib/pen";
import { SCENES } from "@/lib/scenes";
import { watchSky } from "@/lib/sky";

type State = { hit: number; near: number; dt: number };
/** Pencils of different colours lie on the desk; each scene picks one up. */
const PENCILS = ["#23293a", "#3b3448", "#2c4440", "#4a342c", "#25426a"];
const any = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

/* The tooth of the paper, which a pencil skips over. */
let tooth: HTMLImageElement | undefined;
export function rub(ctx: CanvasRenderingContext2D, scale: number) {
  if (!tooth) { tooth = new Image(); tooth.src = "/art/tooth.webp"; }
  if (!tooth.complete || !tooth.naturalWidth) return;
  const grain = ctx.createPattern(tooth, "repeat");
  if (!grain) return;
  ctx.save();
  ctx.setTransform(scale * 0.8, 0, 0, scale * 0.8, 0, 0);
  ctx.globalCompositeOperation = "destination-out"; ctx.globalAlpha = 0.45; ctx.fillStyle = grain;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
}

type Running = (now: number) => void;

/* One clock drives every scene on screen, at 15 drawings a second as in hand-drawn film.
   Half of them are drawn on each tick, so the work is spread out. */
const running = new Set<Running>();
let frame = 0, last = 0, turn = 0;
function tick(now: number) {
  frame = running.size ? requestAnimationFrame(tick) : 0;
  if (now - last < 30) return;
  last = now;
  turn ^= 1;
  [...running].forEach((draw, i) => { if (i % 2 === turn) draw(now); });
}
function start(draw: Running) {
  running.add(draw);
  frame ||= requestAnimationFrame(tick);
}

/** Lets another part of the page set off a scene, such as the Copy button and the paper plane. Lively.tsx sends the canvas itself. */
export const poke = (name: string) => document.dispatchEvent(new CustomEvent("poke", { detail: name }));

/** A small drawing that moves. It is decoration, so screen readers skip it. */
export default function Scene({ name, className = "" }: { name: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { size: [w, h], draw, click } = SCENES[name];

  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const stop = new AbortController(), { signal } = stop;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const s: State = { hit: 99, near: 0, dt: 0 };
    let over = false, before = 0, seconds = 1 + name.length * 1.37, visible = false, live = 0;
    const seed = Math.floor(Math.random() * 900), style = getComputedStyle(canvas), dark = !!canvas.closest(".ending");
    const ink = dark ? style.color : any(PENCILS), paper = style.getPropertyValue("--sheet").trim() || "#fff";

    const render: Running = (now) => {
      // While the airplane passes, everything in the scene stops except the eyes.
      const sky = watchSky(now), dt = before ? Math.min(0.12, (now - before) / 1000) : 0;
      s.dt = sky.on ? 0 : dt;
      before = now; live += dt;
      seconds += s.dt; s.hit += s.dt;
      s.near += ((over ? 1 : 0) - s.near) * (1 - Math.exp(-dt * 9));
      const scale = (canvas.clientWidth / w) * Math.min(2, devicePixelRatio), width = Math.round(w * scale), height = Math.round(h * scale);
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = ctx.lineJoin = "round";
      let gaze = null;
      if (sky.look > 0) {
        const r = canvas.getBoundingClientRect(), k = w / r.width;
        gaze = { x: (sky.x - r.left) * k, y: (sky.y - r.top) * k, look: sky.look };
      }
      draw(pen(ctx, seconds, ink, paper, seed, live, gaze), seconds, s, { w, h, canvas });
      rub(ctx, scale);
    };
    const update = () => {
      running.delete(render);
      before = 0;
      if (!visible) return;
      if (still.matches) render(performance.now()); else start(render);
    };
    const go = () => { if (still.matches) return; s.hit = 0; click?.(canvas, s); };

    const watch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); });
    watch.observe(canvas);
    still.addEventListener("change", update, { signal });
    addEventListener("resize", () => still.matches && update(), { signal });
    document.fonts.ready.then(update);
    canvas.addEventListener("pointerenter", () => { over = true; }, { signal });
    canvas.addEventListener("pointerleave", () => { over = false; }, { signal });
    canvas.addEventListener("click", go, { signal });
    document.addEventListener("poke", (e) => [name, canvas].includes((e as CustomEvent).detail) && go(), { signal });
    return () => { stop.abort(); watch.disconnect(); running.delete(render); visible = false; };
  }, [name, w, h, draw, click]);

  return <canvas ref={ref} className={`scene ${className}`} aria-hidden="true" style={{ width: w, aspectRatio: `${w} / ${h}` }} />;
}
