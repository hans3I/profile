"use client";

import { useEffect } from "react";

/** What answers the pointer: every sheet of paper on the page. Rows of text lift a little but do not tilt. */
const CARDS = ".project, .row, .card, .me, .history, .note, .time li, .socials a";

/** One listener for all cards. The one under the pointer tilts towards it, and its stick figure notices. */
export default function Lively() {
  useEffect(() => {
    if (!matchMedia("(hover: hover)").matches) return;
    const stop = new AbortController(), { signal } = stop;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let card: HTMLElement | null = null;
    const pick = (next: HTMLElement | null) => {
      if (next === card) return;
      card?.removeAttribute("data-live");
      card = next;
      card?.setAttribute("data-live", "");
      card?.querySelectorAll("canvas").forEach((figure) => document.dispatchEvent(new CustomEvent("poke", { detail: figure })));
    };
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || still.matches) return;
      pick(e.target instanceof Element ? e.target.closest<HTMLElement>(CARDS) : null);
      if (!card) return;
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      // A big sheet turns less than a small one, so its edges travel about as far.
      const most = Math.min(7, 1700 / Math.max(r.width, r.height));
      card.style.setProperty("--tx", `${(-y * 2 * most).toFixed(2)}deg`);
      card.style.setProperty("--ty", `${(x * 2 * most).toFixed(2)}deg`);
    }, { passive: true, signal });
    document.documentElement.addEventListener("pointerleave", () => pick(null), { signal });
    return () => stop.abort();
  }, []);
  return null;
}
