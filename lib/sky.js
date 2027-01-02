// Where the airplane is right now, so that every stick figure on screen can stop and watch it.

import { clamp } from "./stick";

const sky = { on: false, x: 0, y: 0, look: 0 };
let plane = null, still = null, at = 0;

/** The plane in window coordinates. `on` while it is in view; `look` eases from 0 to 1 as heads turn. */
export function watchSky(now) {
  if (now - at < 15) return sky;
  const dt = Math.min(0.1, (now - at) / 1000);
  at = now;
  if (!plane?.isConnected) plane = document.querySelector(".plane");
  still ??= matchMedia("(prefers-reduced-motion: reduce)");
  sky.on = false;
  if (plane && "flying" in plane.dataset && !still.matches) {
    const r = plane.getBoundingClientRect();
    // The menu bar covers the first 48 pixels.
    sky.on = r.right > 0 && r.left < innerWidth && r.bottom > 60 && r.top < innerHeight;
    if (sky.on) { sky.x = r.left + r.width * 0.6; sky.y = r.top + r.height / 2; }
  }
  sky.look = clamp(sky.look + (sky.on ? dt : -dt) / 0.35);
  return sky;
}
