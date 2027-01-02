"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Scene from "@/components/Scene";

/** The rest of the projects, behind one button. A link to a project inside opens it first. */
export default function MoreWorks({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const reveal = (hash: string) => {
      const box = ref.current, target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
      if (!box || box.open || !target || !box.contains(target)) return;
      box.dataset.instant = "";
      box.open = true;
      requestAnimationFrame(() => {
        target.scrollIntoView();
        delete box.dataset.instant;
      });
    };
    const click = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      if (link) reveal(link.hash);
    };
    reveal(location.hash);
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);

  return (
    <details ref={ref} className="more-works" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary><Scene name="puller" className="puller" />{open ? "Fewer works" : "More works"}</summary>
      {children}
    </details>
  );
}
