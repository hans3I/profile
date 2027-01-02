"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Scene from "@/components/Scene";
import Scrawl from "@/components/Scrawl";
import type { Role as RoleInfo } from "@/lib/content";

/** A button on the timeline that opens a page of the sketchbook about one role. */
export default function Role({ name, when, role }: { name: string; when: string; role: RoleInfo }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const { badge, color, kind, title, did, learned, scene, photos = [] } = role;

  useEffect(() => {
    if (!open) return;
    // The page behind stops scrolling; its missing scrollbar must not shift the layout.
    const root = document.documentElement;
    root.style.setProperty("--bar", `${innerWidth - root.clientWidth}px`);
    ref.current?.showModal();
  }, [open]);
  const close = () => ref.current?.close();

  return (
    <>
      <button type="button" className="see-role" aria-haspopup="dialog" aria-label={`What I did at ${name}`} onClick={() => setOpen(true)}>What I did</button>
      {open && createPortal(
        <dialog ref={ref} className="role" aria-labelledby="role-name" onClose={() => setOpen(false)} onClick={(e) => e.target === e.currentTarget && close()}>
          <div className="role-page">
            <header>
              <span className="badge" aria-hidden="true" style={{ "--patch": `url(/art/patch-${color}.webp)` } as CSSProperties}>{badge}</span>
              <div>
                <h2 id="role-name"><Scrawl seed={name.length}>{name}</Scrawl></h2>
                <p><span className="kind" style={{ "--swash": `url(/art/swash-${color}.webp)` } as CSSProperties}>{kind}</span><span className="quiet">{when}</span></p>
              </div>
              <button type="button" className="shut" aria-label="Close" onClick={close}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 5.2Q12 11 19.6 19.4M19 4.4Q11.6 12.6 5.2 19.8" /></svg>
              </button>
            </header>
            {photos.length > 0
              ? <div className="photos" data-count={Math.min(photos.length, 3)}>{photos.slice(0, 3).map((p) => <div key={p.src} className="shot" style={{ "--ratio": p.width / p.height } as CSSProperties}><Image src={p.src} alt={p.alt} fill sizes="(max-width: 760px) 90vw, 540px" /></div>)}</div>
              : <div className="shot"><Scene name={scene} /></div>}
            <div className="did">
              <h3>{title}</h3>
              <ul>{did.map((d) => <li key={d}>{d}</li>)}</ul>
              {learned && <><h3>What I learned</h3><p>{learned}</p></>}
            </div>
          </div>
        </dialog>, document.body)}
    </>
  );
}
