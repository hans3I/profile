"use client";

import { useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import Numbers from "@/components/Numbers";
import { TOOLBOX } from "@/lib/content";

const ALL = TOOLBOX.flatMap((group) => group.skills);

/** Every skill opens the projects, competitions and experience behind it. */
export default function Toolbox() {
  const [open, setOpen] = useState(ALL[0].name);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  const skill = ALL.find((s) => s.name === open) ?? ALL[0];

  // A short pause lets the pointer cross other skills on its way to the panel.
  const hover = (name: string) => {
    clearTimeout(wait.current);
    wait.current = setTimeout(() => setOpen(name), 110);
  };
  // On phones the story moves between groups, so keep the chosen word where it was.
  const choose = (name: string, button: HTMLElement) => {
    clearTimeout(wait.current);
    const before = button.getBoundingClientRect().top;
    flushSync(() => setOpen(name));
    const moved = button.getBoundingClientRect().top - before;
    if (Math.abs(moved) > 1) scrollBy({ top: moved, behavior: "instant" });
  };

  return (
    <div className="tools">
      <div className="tool-groups">
        {TOOLBOX.map((group, n) => (
          <div key={group.title} className="tool-group" style={{ "--group": n } as CSSProperties}>
            <h3>{group.title}</h3>
            <ul>
              {group.skills.map(({ name }, i) => (
                <li key={name} style={{ "--i": i } as CSSProperties}>
                  <button
                    type="button"
                    aria-pressed={name === open}
                    aria-controls="tool-history"
                    onPointerEnter={(e) => e.pointerType === "mouse" && hover(name)}
                    onPointerLeave={() => clearTimeout(wait.current)}
                    onFocus={(e) => choose(name, e.currentTarget)}
                    onClick={(e) => choose(name, e.currentTarget)}
                  >
                    {name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div
        className="history"
        id="tool-history"
        aria-live="polite"
        style={{ "--group": TOOLBOX.findIndex((g) => g.skills.includes(skill)) } as CSSProperties}
      >
        <div key={skill.name} className="history-page">
          <p className="history-title">Where I used {skill.name}</p>
          <ul>
            {skill.used.map((u) => (
              <li key={u.where}>
                <strong>{u.href ? <a href={u.href}>{u.where}</a> : u.where}</strong>
                <span className="kind">{u.kind}</span>
                <span><Numbers>{u.how}</Numbers></span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
