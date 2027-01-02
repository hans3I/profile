"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Scene from "@/components/Scene";
import Scrawl from "@/components/Scrawl";

/** The rest of the projects, on a page of their own laid over the sketchbook.
    A link to a project on that page opens it at the right place. */
export default function MoreWorks({ count, children }: { count: number; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  const open = () => {
    const page = ref.current, root = document.documentElement;
    if (!page || page.open) return;
    // The page behind stops scrolling; its missing scrollbar must not shift the layout.
    root.style.setProperty("--bar", `${innerWidth - root.clientWidth}px`);
    page.showModal();
    page.scrollTop = 0;
  };

  useEffect(() => {
    const reveal = (hash: string) => {
      const target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
      if (!target || !ref.current?.contains(target)) return;
      open();
      requestAnimationFrame(() => target.scrollIntoView());
    };
    const click = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      if (link) reveal(link.hash);
    };
    reveal(location.hash);
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);

  const close = () => ref.current?.close();
  return (
    <div className="more-works">
      <button type="button" className="open-works" aria-haspopup="dialog" onClick={open}><Scene name="puller" className="puller" />See {count} more projects</button>
      <dialog ref={ref} className="works-page" aria-labelledby="works-name" onClick={(e) => e.target === e.currentTarget && close()}>
        <header>
          <h2 id="works-name"><Scrawl seed={10}>More projects</Scrawl></h2>
          <button type="button" className="shut" aria-label="Close" onClick={close}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 5.2Q12 11 19.6 19.4M19 4.4Q11.6 12.6 5.2 19.8" /></svg>
          </button>
        </header>
        <div className="works-list">{children}</div>
      </dialog>
    </div>
  );
}
