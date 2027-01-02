"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import Doodle from "@/components/Doodle";
import Numbers from "@/components/Numbers";
import Scene, { poke } from "@/components/Scene";
import { PROJECTS, TOOLBOX, type Use } from "@/lib/content";
import { DRAWN } from "@/lib/drawn";

const ICONS = [["chip", "purple"], ["code", "green"], ["browser", "orange"]] as const;
const ALL = TOOLBOX.flatMap((group) => group.skills);

const isContest = (u: Use) => u.kind.startsWith("Competition");
/** Says how much stands behind a skill, such as "3 projects, 2 of them for competitions". */
function weight(used: Use[]) {
  const contests = used.filter(isContest).length, all = `${used.length} project${used.length > 1 ? "s" : ""}`;
  if (!contests) return all;
  return contests === used.length ? `${all}, ${used.length > 1 ? "all " : ""}for competitions` : `${all}, ${contests} of them for ${contests > 1 ? "competitions" : "a competition"}`;
}

/** One place a skill was used: what it did there, the result, and where to see it. */
function Evidence({ use: u, index }: { use: Use; index: number }) {
  const id = u.href?.startsWith("#") ? u.href.slice(1) : "", project = PROJECTS[id], drawn = DRAWN[id];
  const code = project?.links?.find((l) => l.label === "Code");
  return (
    <li style={{ "--i": index } as CSSProperties} className={drawn ? "drawn" : undefined}>
      {drawn && <Doodle name={drawn.icon} color={drawn.color} />}
      <strong>{u.href ? <a href={u.href}>{u.where}</a> : u.where}</strong>
      <span className="quiet">{u.kind}</span>
      <span><Numbers>{u.how}</Numbers></span>
      {(project?.proof || code) && <span className="proof">
        {project?.proof && <b><Numbers>{project.proof}</Numbers></b>}
        {code && <a href={code.href} aria-label={`Code: ${u.where}`}>Code</a>}
      </span>}
    </li>
  );
}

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

  // Resting the mouse on a skill is enough. The short wait lets the pointer cross other skills on its way to the card.
  // On narrow screens the card sits between the groups and would push the buttons away, so there it takes a click.
  const waiting = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(waiting.current), []);
  const point = (name: string, e: PointerEvent<HTMLElement>) => {
    clearTimeout(waiting.current);
    if (e.pointerType !== "mouse" || name === open || !matchMedia("(min-width: 761px)").matches) return;
    waiting.current = setTimeout(() => { setOpen(name); poke("juggler"); }, 110);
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
                    onClick={(e) => { clearTimeout(waiting.current); choose(name, e.currentTarget); }}
                    onPointerEnter={(e) => point(name, e)}
                    onPointerLeave={() => clearTimeout(waiting.current)}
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
        <p className="quiet">{weight(skill.used)}</p>
        <ul key={skill.name}>
          {skill.used.map((u, i) => (
            <Evidence key={u.where} use={u} index={i} />
          ))}
        </ul>
      </div>
    </div>
  );
}
