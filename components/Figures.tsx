"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { poke } from "@/components/Scene";
import type { FigureName, Tests } from "@/lib/content";

/** True once the element has come into view, so a figure draws itself when it is looked at. */
function useSeen() {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.35 });
    if (ref.current) watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);
  return { ref, "data-seen": seen || undefined };
}

/** Average share of charging ports in use for each hour, from the 1,054,200 rows of ISFEST 2026 training data. */
const IN_USE = [17, 12.1, 8.6, 7, 7, 9.1, 15.2, 29.3, 44.8, 52.2, 58.4, 63.7, 66.1, 62.8, 59.5, 58.7, 59.8, 63.7, 63.5, 61.9, 54.5, 45.9, 33.5, 23.9];
const clock = (h: number) => `${String(h).padStart(2, "0")}:00`;

function Charging() {
  const [now, setNow] = useState<number>();
  const [picked, setPicked] = useState<number>();
  useEffect(() => setNow(new Date().getHours()), []);
  const hour = picked ?? now ?? 12;
  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setPicked(Math.min(23, Math.max(0, Math.floor((((e.clientX - box.left) / box.width) * 400 - 8) / 16))));
  };
  return (
    <figure className="figure" {...useSeen()}>
      <svg viewBox="0 0 400 200" role="img" aria-label="Average charging by hour: lowest at 3 and 4 in the morning, highest at noon, and high again in the early evening" onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setPicked(undefined)}>
        {IN_USE.map((v, h) => (
          <rect key={h} className="bar" data-on={h === hour || undefined} x={10 + h * 16} y={172 - v * 2.4} width="12" height={v * 2.4} rx="2" style={{ "--i": h } as CSSProperties} />
        ))}
        {[0, 6, 12, 18].map((h) => <text key={h} x={16 + h * 16} y="192" textAnchor="middle">{clock(h)}</text>)}
      </svg>
      <figcaption>
        {picked === undefined && now !== undefined ? `It is past ${clock(hour)} where you are` : `At ${clock(hour)}`}: on average, <b>{Math.round(IN_USE[hour])}%</b> of charging ports were in use.
      </figcaption>
    </figure>
  );
}

/** How much wording a headline shares with its article, in 30 steps from 0 to 0.9. IFEST 2026 training data, 14,397 headlines. */
const WRONG = [0, 0, 0, 0.12, 0.12, 0.67, 0.93, 1.58, 2.78, 2.71, 3.6, 4.15, 3.39, 3.09, 2.78, 2.32, 1.79, 1.28, 0.74, 0.56, 0.23, 0.19, 0.21, 0.07, 0.02, 0.02, 0, 0, 0, 0];
const RIGHT = [0.02, 0, 0.01, 0.02, 0.12, 0.29, 0.57, 0.66, 1.07, 1.62, 2.28, 2.98, 3.22, 3.56, 3.52, 3.24, 2.76, 2.37, 1.68, 1.26, 0.84, 0.57, 0.37, 0.19, 0.06, 0.03, 0.02, 0.01, 0, 0];

function curve(values: number[]) {
  const at = values.map((v, i) => [6 + i * 13.4, 170 - v * 34]);
  let d = `M${at[0]}`;
  for (let i = 1; i < at.length; i++) {
    const [x0, y0] = at[i - 1], [x1, y1] = at[i], half = (x0 + x1) / 2;
    d += `C${half} ${y0} ${half} ${y1} ${x1} ${y1}`;
  }
  return d;
}

function Headline() {
  return (
    <figure className="figure" {...useSeen()}>
      <svg viewBox="0 0 400 200" role="img" aria-label="Two overlapping curves: matching headlines share only slightly more wording with their article than mismatched ones">
        <g className="sweep">
          <path className="area wrong" d={`${curve(WRONG)}V170H6Z`} />
          <path className="area right" d={`${curve(RIGHT)}V170H6Z`} />
          <path className="line wrong" d={curve(WRONG)} />
          <path className="line right" d={curve(RIGHT)} />
        </g>
        <text x="118" y="52" textAnchor="end">Mismatched</text>
        <text x="226" y="60" className="strong">Matching</text>
        <text x="6" y="192">Less shared wording</text>
        <text x="394" y="192" textAnchor="end">More</text>
      </svg>
      <figcaption>How much wording each headline shares with its article. The two kinds overlap almost completely.</figcaption>
    </figure>
  );
}

/** What was different in 626 pairs of a true and a wrong headline for the same article, counted in words. IFEST 2026 training data. */
const SWAPPED = [["Names and places", 2946], ["Other words", 237], ["Numbers", 216]] as const;
const ALL_SWAPPED = SWAPPED.reduce((sum, [, n]) => sum + n, 0);

export function Swaps() {
  return (
    <figure className="figure" {...useSeen()}>
      <svg viewBox="0 0 400 200" role="img" aria-label={`Words that differ between a true and a wrong headline: ${SWAPPED.map(([name, n]) => `${name.toLowerCase()} ${n}`).join(", ")}`}>
        {SWAPPED.map(([name, n], i) => (
          <g key={name} className="swap">
            <rect className="hit" x="0" y={6 + i * 62} width="400" height="58" />
            <text x="6" y={24 + i * 62} className="strong">{name}</text>
            <rect className="bar flat" x="6" y={33 + i * 62} width={(n / 2946) * 318} height="20" rx="2" style={{ "--i": i * 6 } as CSSProperties} />
            <text x={14 + (n / 2946) * 318} y={48 + i * 62}>{n.toLocaleString("en")}</text>
            <title>{`${name}: ${Math.round((n / ALL_SWAPPED) * 100)}% of the words that changed`}</title>
          </g>
        ))}
      </svg>
      <figcaption>The words that differ between a true and a wrong headline for the same article, in 626 pairs.</figcaption>
    </figure>
  );
}

/** A few results on one line, so the gap between them is easy to see. */
export function Scores({ title, from, to, digits, unit = "", rows, note }: Tests) {
  const at = (v: number) => 8 + ((v - from) / (to - from)) * 318;
  return (
    <figure className="scores" {...useSeen()}>
      <figcaption><strong>{title}</strong></figcaption>
      <svg viewBox={`0 0 400 ${rows.length * 48 + 2}`} role="img" aria-label={rows.map((r) => `${r.name}: ${r.value.toFixed(digits)}${unit}`).join("; ")}>
        {rows.map((r, i) => (
          <g key={r.name} className="score" data-best={r.best || undefined} style={{ "--i": i } as CSSProperties}>
            <rect className="hit" x="0" y={i * 48} width="400" height="46" />
            <text x="6" y={15 + i * 48}>{r.name}</text>
            <path className="track" d={`M8 ${31 + i * 48}H326`} />
            <path className="reach" d={`M8 ${31 + i * 48}H${at(r.value)}`} />
            <circle cx={at(r.value)} cy={31 + i * 48} r="7" />
            <text x="394" y={36 + i * 48} textAnchor="end" className="strong">{r.value.toFixed(digits)}{unit}</text>
          </g>
        ))}
      </svg>
      <p className="quiet">{note}</p>
    </figure>
  );
}

/** Stops placed from the project's own distance table, so their positions are approximate. The first is the hub. */
const STOPS = [["Hub", 196, 67], ["Conggeang", 92, 112], ["Tanjungsari", 41, 147], ["Bumiaji", 80, 170], ["Sumedang Utara", 237, 142], ["Cibeur", 213, 186], ["Sumedang Selatan", 212, 164], ["Cimanuk", 277, 204], ["Jatinangor", 30, 203], ["Pagadungan", 288, 20], ["Cimalaka", 369, 138], ["Ujungjaya", 60, 88], ["Darmaraja", 319, 192]] as const;
const ROUTES = {
  quick: { name: "Quick", km: 144, stops: [0, 4, 6, 12, 7, 5, 3, 8, 2, 11, 1, 9, 10, 0] },
  exact: { name: "Exact", km: 125, stops: [0, 9, 10, 12, 7, 4, 6, 5, 3, 8, 2, 11, 1, 0] },
};

function Route() {
  const [way, setWay] = useState<keyof typeof ROUTES>("quick");
  const { stops, km } = ROUTES[way];
  return (
    <figure className="figure" {...useSeen()}>
      <svg viewBox="0 0 400 224" role="img" aria-label={`Map of the ${way} route: ${km} kilometres through 13 stops`}>
        <path key={way} className="route" pathLength="1" d={`M${stops.map((s) => `${STOPS[s][1]} ${STOPS[s][2]}`).join("L")}`} />
        {STOPS.map(([name, x, y], i) => <circle key={name} className="stop" cx={x} cy={y} r={i ? 5 : 8}><title>{name}</title></circle>)}
        <text x="182" y="63" textAnchor="end" className="strong">Hub</text>
      </svg>
      <figcaption>
        <span className="switch">
          {(Object.keys(ROUTES) as (keyof typeof ROUTES)[]).map((w) => (
            <button key={w} type="button" aria-pressed={w === way} onClick={() => setWay(w)}>{ROUTES[w].name}, {ROUTES[w].km} km</button>
          ))}
        </span>
        Positions are estimated from the distances between stops.
      </figcaption>
    </figure>
  );
}

/** Three windows in the three panels nfwm has: [x, y, width, height] on a 400 by 236 screen. */
const PANELS = {
  Columns: [[14, 14, 119, 184], [141, 14, 119, 184], [268, 14, 118, 184]],
  Rows: [[14, 14, 372, 56], [14, 78, 372, 56], [14, 142, 372, 56]],
  Stack: [[14, 14, 372, 184], [14, 36, 372, 162], [14, 58, 372, 140]],
};

function Windows() {
  const [panel, setPanel] = useState<keyof typeof PANELS>("Columns");
  return (
    <figure className="figure" {...useSeen()}>
      <svg viewBox="0 0 400 236" role="img" aria-label={`A screen with three windows arranged by nfwm: ${panel.toLowerCase()}`}>
        <rect className="screen" x="3" y="3" width="394" height="230" rx="9" />
        <path className="screen" d="M4 209H396M14 221H30M38 221H54M62 221H78M358 221H386" />
        {PANELS[panel].map(([x, y, width, height], i) => {
          const at = { x, y, width, height }, bar = { x, y, width, height: 17 };
          return (
            <g key={i} className="window" style={{ "--i": i } as CSSProperties}>
              <rect className="back" {...at} style={at} />
              <rect className="tint" {...at} style={at} fill={`url(#hatch-${["blue", "orange", "red"][i]})`} />
              <rect className="back" {...bar} style={bar} />
              <rect className="edge" {...bar} style={bar} />
              <rect className="edge" {...at} style={at} />
            </g>
          );
        })}
      </svg>
      <figcaption>
        <span className="switch">
          {(Object.keys(PANELS) as (keyof typeof PANELS)[]).map((name) => (
            <button key={name} type="button" aria-pressed={name === panel} onClick={() => { setPanel(name); poke("tidier"); }}>{name}</button>
          ))}
        </span>
        A drawing of the three ways nfwm arranges windows.
      </figcaption>
    </figure>
  );
}

const FIGURES: Record<FigureName, () => React.JSX.Element> = { charging: Charging, headline: Headline, route: Route, windows: Windows };

/** A project's result, drawn from its real data instead of a screenshot. */
export default function Figure({ name }: { name: FigureName }) {
  const Chosen = FIGURES[name];
  return <Chosen />;
}
