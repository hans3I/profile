"use client";

import { useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import Doodle from "@/components/Doodle";
import Numbers from "@/components/Numbers";
import Scene, { poke } from "@/components/Scene";
import { TOOLBOX } from "@/lib/content";

const ICONS = [["chip", "purple"], ["code", "green"], ["browser", "orange"]] as const;
const ALL = TOOLBOX.flatMap((group) => group.skills);

/** Every skill opens the projects, competitions and experience behind it. */
export default function Toolbox() {
  const [open, setOpen] = useState(ALL[0].name);
  const skill = ALL.find((s) => s.name === open) ?? ALL[0];

  // On phones the story moves between groups, so keep the chosen word where it was.
  const choose = (name: string, button: HTMLElement) => {
    const before = button.getBoundingClientRect().top;
    flushSync(() => setOpen(name));
    poke("juggler");
    const moved = button.getBoundingClientRect().top - before;
    if (Math.abs(moved) > 1) scrollBy({ top: moved, behavior: "instant" });
  };

  return (
    <div className="tools">
      <div className="tool-groups">
        {TOOLBOX.map((group, n) => (
          <div key={group.title} className="tool-group" style={{ "--group": n } as CSSProperties}>
            <h3><Doodle name={ICONS[n][0]} color={ICONS[n][1]} />{group.title}</h3>
            <ul>
              {group.skills.map(({ name }) => (
                <li key={name}>
                  <button
                    type="button"
                    aria-pressed={name === open}
                    aria-controls="tool-history"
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
        <Scene name="juggler" className="juggler" />
        <p className="history-title">Where I used {skill.name}</p>
        <ul key={skill.name}>
          {skill.used.map((u, i) => (
            <li key={u.where} style={{ "--i": i } as CSSProperties}>
              <strong>{u.href ? <a href={u.href}>{u.where}</a> : u.where}</strong>
              <span className="quiet">{u.kind}</span>
              <span><Numbers>{u.how}</Numbers></span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
