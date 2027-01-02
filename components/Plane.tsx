"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

type Point = [x: number, y: number];

// Each flight is a few points: x from just off the left edge (0) to just off the right (1),
// y from the top of the sky (0) to the lowest dip (1). A third number shifts x by a part of the height,
// which keeps the loop round on every screen.
const FLIGHTS: [number, number, number?][][] = [
  // Up from the bottom, over, a dip, and up again.
  [[0, 1.04], [0.14, 0.94], [0.38, 0.05], [0.58, 0.62], [0.79, 0], [0.91, 0.07], [1, -0.1]],
  // A dive from the top left, then a long climb out.
  [[0, -0.1], [0.2, 0.05], [0.47, 0.88], [0.63, 0.5], [0.8, 0], [0.91, 0.02], [1, 0.25]],
  // A full loop in the open sky.
  [[0, 0.5], [0.25, 0.66], [0.53, 0.8], [0.56, 0.42, 0.38], [0.56, 0.03], [0.56, 0.42, -0.38], [0.59, 0.8], [0.8, 0.04], [0.91, 0.06], [1, -0.1]],
  // Quick hops all the way across.
  [[0, 0.5], [0.18, 0.02], [0.37, 0.6], [0.54, 0.02], [0.68, 0.5], [0.82, -0.02], [0.92, 0.3], [1, 0.1]],
];

/** A smooth curve through the points, as evenly timed keyframes with the nose along the path. */
function keyframes(points: Point[]) {
  const at = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))];
  const line: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < 24; k++) {
      const t = k / 24;
      const mix = (n: 0 | 1) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3);
      line.push([mix(0), mix(1)]);
    }
  }
  line.push(at(points.length - 1));

  // A little slower uphill, a little faster downhill.
  const time = [0], turn: number[] = [];
  for (let i = 1; i < line.length; i++) {
    const dx = line[i][0] - line[i - 1][0], dy = line[i][1] - line[i - 1][1], step = Math.hypot(dx, dy);
    time.push(time[i - 1] + step * (1 - 0.3 * (dy / (step || 1))));
    let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    const last = turn.at(-1) ?? 0;
    angle += Math.round((last - angle) / 360) * 360;
    turn.push(angle);
  }
  turn.push(turn[turn.length - 1]);
  const all = time[time.length - 1];
  return line.map(([x, y], i) => ({ offset: Math.min(1, time[i] / all), translate: `${x.toFixed(1)}px ${y.toFixed(1)}px`, rotate: `${turn[i].toFixed(1)}deg` }));
}

/** A crayon airplane that crosses the sky a different way each time. lib/sky.js lets the stick figures watch it. */
export default function Plane() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const plane = ref.current!, still = matchMedia("(prefers-reduced-motion: reduce)");
    let last = -1, timer = 0, flight: Animation | undefined;
    /** The current flight, measured for the window as it is now. */
    const route = () => {
      const wide = plane.offsetWidth * 1.15, drop = parseFloat(getComputedStyle(plane).getPropertyValue("--drop"));
      return keyframes(FLIGHTS[last].map(([x, y, side = 0]): Point => [x * (plane.parentElement!.clientWidth + wide) - wide + side * drop, y * drop]));
    };
    // Zooming or resizing in mid-air moves the edges of the sky.
    const refit = () => { if ("flying" in plane.dataset) (flight?.effect as KeyframeEffect).setKeyframes(route()); };
    addEventListener("resize", refit);
    const fly = () => {
      if (still.matches) { timer = window.setTimeout(fly, 5000); return; }
      // Any flight but the one just seen.
      const pick = last < 0 ? Math.floor(Math.random() * FLIGHTS.length) : (last + 1 + Math.floor(Math.random() * (FLIGHTS.length - 1))) % FLIGHTS.length;
      last = pick;
      flight = plane.animate(route(), { duration: pick === 2 ? 3300 : 2600 });
      plane.dataset.flying = "";
      flight.onfinish = () => {
        delete plane.dataset.flying; // out of sight until the next flight
        timer = window.setTimeout(fly, 5000 + Math.random() * 3000);
      };
    };
    timer = window.setTimeout(fly, 1500);
    return () => { clearTimeout(timer); flight?.cancel(); delete plane.dataset.flying; removeEventListener("resize", refit); };
  }, []);

  return (
    <div className="plane" ref={ref} aria-hidden="true">
      <Image src="/art/plane.webp" width={640} height={250} alt="" sizes="290px" loading="eager" />
      <Image className="propeller" src="/art/propeller.webp" width={60} height={190} alt="" sizes="20px" loading="eager" />
    </div>
  );
}
