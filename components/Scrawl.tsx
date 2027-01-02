import type { CSSProperties } from "react";
import { noise } from "@/lib/stick";

/** Lettering in which no two letters sit the same way. Screen readers get the plain words. */
export default function Scrawl({ children, seed = 1, by = 1 }: { children: string; seed?: number; by?: number }) {
  let n = seed * 31;
  return (
    <>
      <span className="sr">{children}</span>
      <span aria-hidden="true">
        {children.split(" ").map((word, w) => (
          <span key={w}>
            {w > 0 && " "}
            <span className="word" style={{ "--n": w } as CSSProperties}>
              {[...word].map((letter, i) => (
                <span key={i} style={{ "--r": `${(noise(n++) * 11 * by).toFixed(1)}deg`, "--y": `${(noise(n++) * 0.13 * by).toFixed(3)}em`, "--z": (1 + noise(n++) * 0.16 * by).toFixed(3) } as CSSProperties}>{letter}</span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}
