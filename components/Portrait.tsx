"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import Scene, { poke } from "@/components/Scene";
import { createSwing, ropePath } from "@/lib/swing";

/** Hansel's picture in a thin wooden frame on a rope. Pull it, throw it, or click it with a mouse; lib/swing.js does the physics.
    Touch does nothing, so a finger on the picture simply scrolls the page.
    Without scripts, or for visitors who prefer less motion, it simply hangs there. */
export default function Portrait() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = ref.current!, hang = box.querySelector<HTMLElement>(".hang")!, lines = box.querySelectorAll("path.rope");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const stop = new AbortController(), { signal } = stop;
    let swing: ReturnType<typeof createSwing>, home = { x: 0, y: 0 }, size = "", frame = 0, last = 0, visible = false;
    let finger: { id: number; x: number; y: number; moved: boolean } | null = null;

    const measure = () => {
      const now = `${box.clientWidth} ${hang.offsetTop} ${hang.offsetHeight}`;
      if (now === size) return;
      size = now;
      home = { x: box.clientWidth / 2, y: hang.offsetTop + hang.offsetHeight * 0.0373 };
      // The rope goes up behind the menu, or to the nail where there is one.
      const nail = box.querySelector<HTMLElement>(".nail")!;
      swing = createSwing({ w: hang.offsetWidth, h: hang.offsetHeight, ring: home.y, x: home.x, nail: nail.offsetHeight ? nail.offsetTop + nail.offsetHeight * 0.55 : -6 });
      show(0);
    };
    const show = (now: number) => {
      const { x, y, angle, rope } = swing.state, d = ropePath(rope, Math.floor(now / 140));
      hang.style.transform = `translate(${(x - home.x).toFixed(2)}px, ${(y - home.y).toFixed(2)}px) rotate(${angle.toFixed(4)}rad)`;
      lines.forEach((line) => line.setAttribute("d", d));
    };
    const tick = (now: number) => {
      swing.run(Math.min(0.05, (now - last) / 1000));
      last = now;
      show(now);
      frame = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      measure();
      if (still.matches) { size = ""; measure(); finger = null; }
      else if (visible) { last = performance.now(); frame = requestAnimationFrame(tick); }
    };
    const place = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      // Nobody can carry the picture out of the window.
      return [Math.max(12, Math.min(innerWidth - 12, e.clientX)) - r.left, Math.max(60, Math.min(innerHeight - 12, e.clientY)) - r.top] as const;
    };

    hang.addEventListener("pointerdown", (e) => {
      if (still.matches || e.pointerType === "touch" || e.button || finger) return;
      finger = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      swing.grab(...place(e));
      box.dataset.held = "";
    }, { signal });
    addEventListener("pointermove", (e) => {
      if (e.pointerId !== finger?.id) return;
      if (!finger.moved && Math.hypot(e.clientX - finger.x, e.clientY - finger.y) > 6) { finger.moved = true; poke("peek"); }
      swing.drag(...place(e));
    }, { passive: true, signal });
    const drop = (e: PointerEvent) => {
      if (e.pointerId !== finger?.id) return;
      swing.drop();
      // A tap that pulls nothing still gives the picture a nudge, away from the side that was tapped.
      if (!finger.moved && e.type === "pointerup") swing.push(e.clientX < box.getBoundingClientRect().left + home.x ? 420 : -420);
      finger = null;
      delete box.dataset.held;
    };
    addEventListener("pointerup", drop, { signal });
    addEventListener("pointercancel", drop, { signal });
    addEventListener("resize", measure, { signal });
    still.addEventListener("change", update, { signal });

    const watch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); });
    watch.observe(box);
    measure();
    if (!still.matches) swing!.push(190); // it has only just been hung up
    return () => { stop.abort(); watch.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  return (
    <div className="photo" ref={ref}>
      <svg className="ropes" aria-hidden="true">{["edge", "core", "twist"].map((part) => <path key={part} className={`rope ${part}`} />)}</svg>
      <span className="nail" aria-hidden="true" />
      <div className="hang">
        {/* A moving picture that loops. Visitors who prefer less motion get its first frame. */}
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet="/hansel-still.webp" />
          <Image className="portrait" src="/hansel.webp" width={297} height={412} alt="Hansel laughing in a photo booth, then sticking out his tongue next to someone else" unoptimized loading="eager" draggable={false} />
        </picture>
        <Image className="wood" src="/art/wood.webp" width={900} height={1180} alt="" sizes="380px" loading="eager" draggable={false} />
        <Scene name="peek" className="peek" />
      </div>
    </div>
  );
}
