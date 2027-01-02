"use client";

import { useEffect } from "react";

/** How quickly the page catches up with the wheel. Higher is snappier. */
const PACE = 10;

/** Makes the clicks of a mouse wheel glide. Trackpads and touch screens are smooth already, so they are left alone. */
export default function Glide() {
  useEffect(() => {
    const stop = new AbortController(), { signal } = stop;
    const still = matchMedia("(prefers-reduced-motion: reduce)"), page = document.documentElement;
    let goal = 0, at = 0, set = 0, last = 0, frame = 0;
    const end = () => { cancelAnimationFrame(frame); frame = 0; };
    const step = (now: number) => {
      // Something else moved the page, such as a link or the scrollbar: let it.
      if (Math.abs(scrollY - set) > 2) return end();
      at += (goal - at) * (1 - Math.exp((-PACE * Math.min(50, now - last)) / 1000));
      last = now;
      if (Math.abs(goal - at) < 0.5) at = goal;
      scrollTo({ top: at, behavior: "instant" });
      set = scrollY;
      frame = at === goal ? 0 : requestAnimationFrame(step);
    };
    /** A popup or a box with its own scrollbar keeps its wheel. */
    const inside = (el: Element | null): boolean => {
      for (; el && el !== document.body && el !== page; el = el.parentElement) {
        if (el instanceof HTMLDialogElement) return true;
        if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true;
      }
      return false;
    };
    addEventListener("wheel", (e) => {
      const notch = (e as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY ?? 0;
      if (still.matches || e.defaultPrevented || e.ctrlKey || e.shiftKey || !e.deltaY || e.deltaX || !notch || notch % 120 || document.querySelector("dialog[open]") || inside(e.target as Element)) return end();
      e.preventDefault();
      if (!frame) { goal = at = set = scrollY; last = performance.now(); }
      goal = Math.max(0, Math.min(page.scrollHeight - innerHeight, goal + e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1)));
      frame ||= requestAnimationFrame(step);
    }, { passive: false, signal });
    for (const type of ["keydown", "pointerdown"]) addEventListener(type, end, { passive: true, signal });
    return () => { stop.abort(); end(); };
  }, []);
  return null;
}
