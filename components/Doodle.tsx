import type { CSSProperties } from "react";
import { DOODLES, type DoodleName } from "@/lib/doodles";

/** A hand-drawn icon over a patch of crayon. Each one is turned a little differently. */
export default function Doodle({ name, color, className = "" }: { name: DoodleName; color: string; className?: string }) {
  const turn = ((name.length * 47 + name.charCodeAt(1) * 13) % 50) - 25;
  return (
    <span className={`doodle ${className}`} aria-hidden="true" style={{ "--patch": `url(/art/patch-${color}.webp)`, "--turn": `${turn}deg` } as CSSProperties}>
      <svg viewBox="0 0 48 48">{DOODLES[name].map((d, i) => <path key={d} strokeWidth={2.2 + ((i * 7 + name.length) % 5) * 0.32} d={d} />)}</svg>
    </span>
  );
}
