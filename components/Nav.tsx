"use client";

import { useEffect, useRef, useState } from "react";
import { SECTIONS } from "@/lib/content";

/** Slim bar at the top of the page. It marks the section being read. */
export default function Nav() {
  const [active, setActive] = useState("");
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const mark = () => {
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      const reached = SECTIONS.filter(({ id }) => atEnd || (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.45);
      setActive(reached.at(-1)?.id ?? "");
    };
    mark();
    addEventListener("scroll", mark, { passive: true });
    addEventListener("resize", mark);
    return () => {
      removeEventListener("scroll", mark);
      removeEventListener("resize", mark);
    };
  }, []);

  // The line under the menu slides to the section being read.
  useEffect(() => {
    const place = () => {
      const link = list.current?.querySelector<HTMLElement>("[aria-current]");
      if (!link) return;
      list.current?.style.setProperty("--x", `${link.offsetLeft}px`);
      list.current?.style.setProperty("--w", `${link.offsetWidth}`);
    };
    place();
    addEventListener("resize", place);
    return () => removeEventListener("resize", place);
  }, [active]);

  return (
    <nav className="nav" aria-label="Sections">
      <div className="wrap">
        <a className="home" href="#hero">Hansel Stevan Boike</a>
        <ul ref={list} data-reading={active ? "" : undefined}>
          {SECTIONS.map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={active === id ? "true" : undefined}>{label}</a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
