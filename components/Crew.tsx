"use client";

import { useEffect, useRef } from "react";
import { rub } from "@/components/Scene";
import { startCrew } from "@/lib/crew";

/** The four friends. lib/crew.js moves them; they are decoration, so screen readers skip them. */
export default function Crew() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const stage = ref.current?.parentElement;
    return stage ? startCrew(stage, rub) : undefined;
  }, []);
  return <div ref={ref} className="crew" aria-hidden="true">{[0, 1, 2, 3].map((i) => <canvas key={i} />)}</div>;
}
