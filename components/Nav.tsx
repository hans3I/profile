"use client";

import { useEffect, useRef, useState } from "react";
import { SECTIONS } from "@/lib/content";

/** Page navigation with a marker that slides to the section being read. */
export default function Nav() {
  const [active, setActive] = useState("");
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
          else setActive((now) => (now === e.target.id ? "" : now));
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    for (const { id } of SECTIONS) {
      const el = document.getElementById(id);
      if (el) seen.observe(el);
    }
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    const place = () => {
      const link = list.current?.querySelector<HTMLElement>("[aria-current]");
      list.current?.style.setProperty("--x", `${link?.offsetLeft ?? 0}px`);
      list.current?.style.setProperty("--w", `${link?.offsetWidth ?? 0}px`);
    };
    place();
    addEventListener("resize", place);
    return () => removeEventListener("resize", place);
  }, [active]);

  return (
    <nav className="nav" aria-label="Sections" data-reading={active ? "" : undefined}>
      <ul ref={list}>
        {SECTIONS.map(({ id, label }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={active === id ? "true" : undefined}>{label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
