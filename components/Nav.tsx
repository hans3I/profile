"use client";

import { useEffect, useRef, useState } from "react";
import { SECTIONS } from "@/lib/content";

/** The bar at the top of the page. It marks the section being read, gets slimmer once the page moves,
    slides away on the way down and comes back on the way up. */
export default function Nav() {
  const [active, setActive] = useState("");
  const list = useRef<HTMLUListElement>(null), bar = useRef<HTMLElement>(null);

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

  useEffect(() => {
    let turn = scrollY, down = false; // where the page last changed direction
    const move = () => {
      const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight));
      if (down ? y > turn : y < turn) turn = y;
      else if (Math.abs(y - turn) > 8) { down = !down; turn = y; }
      bar.current?.toggleAttribute("data-slim", y > 24);
      bar.current?.toggleAttribute("data-away", down && y > 160);
    };
    move();
    addEventListener("scroll", move, { passive: true });
    return () => removeEventListener("scroll", move);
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
    <nav className="nav" ref={bar} aria-label="Sections">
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
