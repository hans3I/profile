import Image from "next/image";
import type { CSSProperties } from "react";
import Crew from "@/components/Crew";
import Doodle from "@/components/Doodle";
import { Email, JakartaTime } from "@/components/Ending";
import Figure from "@/components/Figures";
import MoreWorks from "@/components/MoreWorks";
import Nav from "@/components/Nav";
import Numbers from "@/components/Numbers";
import Plane from "@/components/Plane";
import Portrait from "@/components/Portrait";
import Role from "@/components/Role";
import Scene from "@/components/Scene";
import Scrawl from "@/components/Scrawl";
import Toolbox from "@/components/Toolbox";
import { ABOUT, BUILDING, DATA, EMAIL, FEATURED, INTRO, SOCIALS, TIMELINE, type Link, type Project } from "@/lib/content";
import type { DoodleName } from "@/lib/doodles";
import { noise } from "@/lib/stick";

/* One sine wave, twice across, so the water can drift without a seam. lib/crew.js stands on the same curve.
   The pencil line along it is a thin shape that swells and thins, with a second, looser line beside it. */
const STEPS = Array.from({ length: 193 }, (_, i) => i);
const crest = (i: number) => 45 - 32 * Math.sin((i * 15 * 2 * Math.PI) / 1440);
const loose = (i: number, seed: number, amount: number) => noise((i % 96) + seed) * amount;
const path = (y: (i: number) => number, steps = STEPS) => steps.map((i) => `${i * 15} ${y(i).toFixed(2)}`).join("L");
const WATER = `M${path(crest)}V90H0Z`;
const line = (seed: number, drift: number, weight: number) =>
  `M${path((i) => crest(i) + loose(i, seed, drift))}L${path((i) => crest(i) + loose(i, seed, drift) + weight * (1.1 + loose(i, seed + 300, 1.7)), STEPS.toReversed())}Z`;
const LINES = [line(40, 1.2, 2.6), line(700, 5, 1.1)];

function Water() {
  return (
    <div className="water" aria-hidden="true">
      {["back", "front"].map((layer) => (
        <svg key={layer} className={layer} viewBox="0 0 2880 90" preserveAspectRatio="none">
          <path d={WATER} />
          {LINES.map((d) => <path key={d} className="edge" d={d} />)}
        </svg>
      ))}
    </div>
  );
}

/** A puddle of watercolour that dried behind the page. */
function Blot({ n, className }: { n: number; className: string }) {
  return <span className={`blot ${className}`} aria-hidden="true" style={{ backgroundImage: `url(/art/blot-${n}.webp)` }} />;
}

/** A star drawn in one stroke, like the ones in the sketch this page came from. */
function Star() {
  return (
    <svg className="star" viewBox="0 0 40 40" aria-hidden="true">
      <path pathLength="1" d="M9 36L20.5 3.5L31 35.5L3.5 15.5L37 14.5L9 36" />
    </svg>
  );
}

/** Each project's icon and crayon, and the stick figure that acts it out. */
const DRAWN: Record<string, { icon: DoodleName; color: string; scene?: string }> = {
  traffic: { icon: "car", color: "red", scene: "traffic" },
  headline: { icon: "news", color: "purple", scene: "reader" },
  forest: { icon: "tree-pine", color: "green", scene: "gardener" },
  ev: { icon: "bolt", color: "yellow", scene: "charger" },
  birds: { icon: "bird", color: "blue", scene: "listener" },
  delivery: { icon: "map", color: "orange", scene: "courier" },
  fishing: { icon: "fish", color: "blue" },
  pangan: { icon: "corn", color: "yellow" },
  nutrition: { icon: "cupcake", color: "red" },
  comments: { icon: "chat", color: "green" },
  pixelfish: { icon: "gamepad", color: "purple" },
  nfwm: { icon: "layout-grid", color: "blue", scene: "tidier" },
  detektif: { icon: "search", color: "orange" },
};

/** WILD painted by hand, with a painter still at work. */
function Wild() {
  return (
    <span className="wild">
      <span className="paint">{["w", "i", "l", "d"].map((letter, i) => <span key={letter} className={`letter ${letter}`} style={{ "--i": i } as CSSProperties} />)}</span>
      <Scene name="painter" className="painter" />
    </span>
  );
}

/** A heading gone over with a crayon. */
function Mark({ color = "yellow", children }: { color?: string; children: string }) {
  return <span className="mark" style={{ "--swash": `url(/art/swash-${color}.webp)` } as CSSProperties}><Scrawl seed={children.length}>{children}</Scrawl></span>;
}

/** What a project taught me stays folded until someone asks for it. */
function More({ title, insight, learned, skills }: { title: string; insight?: string; learned?: string; skills: string[] }) {
  return (
    <details>
      <summary>{learned ? "What I learned" : insight ? "What I found" : "Skills used"}<span className="sr"> {learned ? "from" : "in"} {title}</span></summary>
      <div className="more">
        {insight && <p><Numbers>{insight}</Numbers></p>}
        {learned && <p><Numbers>{learned}</Numbers></p>}
        <p className="quiet">{(learned || insight) && "Skills used: "}{skills.join(", ")}</p>
      </div>
    </details>
  );
}

/** Links to the code or a demo, and how finished the project is. */
function Links({ title, links, status }: { title: string; links?: Link[]; status?: string }) {
  if (!links && !status) return null;
  return (
    <p className="links">
      {links?.map(({ label, href }) => (
        <a key={href} href={href} aria-label={`${label}: ${title}`}>{label}</a>
      ))}
      {status && <span className="status">{status}</span>}
    </p>
  );
}

/** The four main projects. Each has a layout of its own in globals.css, and its main finding in plain sight. */
function Feature({ project: p }: { project: Project }) {
  const { icon, color, scene } = DRAWN[p.id];
  const actor = scene && <Scene name={scene} className={`on-top ${scene}`} />;
  const media = p.figure ? <div className="media">{p.id === "headline" && actor}<Figure name={p.figure} /></div> : (
    <a className="shot" href={p.picture.src} aria-label={`Full picture: ${p.picture.alt}`}>
      <Image {...p.picture} alt="" sizes={p.id === "traffic" ? "(max-width: 760px) 620px, 1060px" : "(max-width: 760px) 92vw, 500px"} />
    </a>
  );
  // A project with a quote opens its findings with it, so the chart's message goes below the fold.
  const found = p.quote ? p.learned : p.insight ?? p.learned;
  return (
    <article id={p.id} className={`project ${p.id}`}>
      {p.id !== "headline" && actor}
      {p.id !== "nfwm" && media}
      <div className="work-text">
        <div>
          <h3><Doodle name={icon} color={color} />{p.title}</h3>
          <p className="quiet">{p.note}</p>
          <p><Numbers>{p.about}</Numbers></p>
        </div>
        <div>
          {p.quote ? <p className="quote">{p.quote}</p> : <p className="finding"><strong>{p.insight ? "What I found" : "What I learned"}</strong></p>}
          <p className="found"><Numbers>{found}</Numbers></p>
          <More title={p.title} insight={p.quote ? p.insight : undefined} learned={!p.quote && p.insight ? p.learned : undefined} skills={p.skills} />
          <Links title={p.title} links={p.links} status={p.status} />
        </div>
      </div>
      {p.id === "nfwm" && media}
    </article>
  );
}

function Work({ project: p }: { project: Project }) {
  const { icon, color, scene } = DRAWN[p.id];
  return (
    <article id={p.id} className="row">
      <div className="media">
      {scene && <Scene name={scene} className={`on-top ${scene}`} />}
      {p.figure ? <Figure name={p.figure} /> : (
        <a className="shot" href={p.picture.src} aria-label={`Full picture: ${p.picture.alt}`}>
          <Image {...p.picture} alt="" sizes="(max-width: 760px) 92vw, 500px" />
        </a>
      )}
      </div>
      <div className="work-text">
        <h3><Doodle name={icon} color={color} />{p.title}</h3>
        <p className="quiet">{p.note}</p>
        <p><Numbers>{p.about}</Numbers></p>
        <More title={p.title} insight={p.insight} learned={p.learned} skills={p.skills} />
        <Links title={p.title} links={p.links} status={p.status} />
      </div>
    </article>
  );
}

export default function Home() {
  return (
    <>
      <Nav />
      <svg className="defs" aria-hidden="true">
        {["red", "orange", "blue"].map((color) => (
          <pattern key={color} id={`hatch-${color}`} width="230" height="230" patternUnits="userSpaceOnUse">
            <rect width="230" height="230" fill={`var(--${color})`} opacity="0.45" />
            <image href={`/art/fill-${color}.webp`} width="230" height="230" />
          </pattern>
        ))}
        <pattern id="paper" width="320" height="320" patternUnits="userSpaceOnUse">
          <rect width="320" height="320" fill="var(--paper)" /><image href="/art/paper.webp" width="320" height="320" />
        </pattern>
        {[3, 8, 14].map((seed, i) => (
          <filter key={seed} id={`boil-${i}`} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed={seed} />
            <feDisplacementMap in="SourceGraphic" scale="3.4" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        ))}
      </svg>
      <main>
        <div className="stage">
          <header className="hero" id="hero">
            <Plane />
            <div className="wrap">
              {["one", "two", "three"].map((name, i) => <Image key={name} className={`cloud ${name}`} src={`/art/cloud-${i + 1}.webp`} width={350} height={210} alt="" sizes="190px" />)}
              <Image className="sun" src="/art/sun.webp" width={360} height={360} alt="" sizes="170px" />
              <div className="intro">
              <h1>
                <span className="sr">Hansel lets small ideas run wild</span>
                <span aria-hidden="true"><Scrawl seed={4}>Hansel lets</Scrawl><br /><Scrawl seed={9}>small ideas</Scrawl><br /><span className="last"><Scrawl seed={2}>run</Scrawl><Wild /></span></span>
              </h1>
              <p className="what">{INTRO}</p>
              <p className="ways"><a className="go" href="#projects">See projects</a><a href="/Hansel_Stevan_Boike_CV.pdf">CV<span className="sr"> (PDF)</span></a></p>
              </div>
              <Portrait />
            </div>
            <Water />
          </header>

          <div className="works">
          <section className="wrap" id="projects">
            <Blot n={2} className="c" /><Blot n={3} className="d" /><Blot n={4} className="e" /><span className="margin right two" aria-hidden="true" />
            <h2><Star /><Mark>Projects</Mark></h2>
            <p className="lead">One watches roads, one reads the news, one grows a forest and one tidies windows.</p>
            <div className="features">
              {FEATURED.map((p) => <Feature key={p.id} project={p} />)}
            </div>
            <MoreWorks>
              <div id="data">
                <h2><Mark color="green">Data & intelligence</Mark></h2>
                <p className="lead">Two competitions and a course project, and what the numbers taught me.</p>
                {DATA.map((p) => <Work key={p.id} project={p} />)}
              </div>
              <div id="building">
                <h2><Mark color="orange">Things I’m building</Mark></h2>
                <p className="lead">Games, tools and prototypes, some still finding their feet.</p>
                <div className="pond">
                <Scene name="fisher" className="fisher" />
                <ul className="cards">
                  {BUILDING.map((m) => (
                    <li key={m.id} id={m.id} className="card">
                      {m.picture && <Image {...m.picture} alt={m.picture.alt} sizes="(max-width: 760px) 92vw, 520px" />}
                      <div className="card-text">
                        <p className="quiet">{m.kind}</p>
                        <h3><Doodle name={DRAWN[m.id].icon} color={DRAWN[m.id].color} />{m.title}</h3>
                        <p><Numbers>{m.about}</Numbers></p>
                        <More title={m.title} learned={m.learned} skills={m.skills} />
                        <Links title={m.title} links={m.links} status={m.status} />
                      </div>
                    </li>
                  ))}
                </ul>
                </div>
              </div>
            </MoreWorks>
          </section>
          </div>

          <div className="band">
            <Water />
          <section className="wrap about" id="about">
            <Blot n={1} className="a" /><Blot n={5} className="b" /><span className="margin left" aria-hidden="true" />
            <div className="me">
              <h2><Mark>About me</Mark></h2>
              {ABOUT.map((p) => <p key={p}><Numbers>{p}</Numbers></p>)}
              <p className="links">
                {SOCIALS.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}
              </p>
            </div>
            <div>
              <h2><Mark color="blue">Studies and roles</Mark></h2>
              <ol className="time">
                {TIMELINE.map((t) => (
                  <li key={t.where}>
                    <p className="quiet">{t.when}</p>
                    <h3>{t.where}</h3>
                    <p><Numbers>{t.what}</Numbers></p>
                    {t.more?.map((m) => <p key={m} className="quiet">{m}</p>)}
                    {t.role && <Role name={t.where} when={t.when} role={t.role} />}
                  </li>
                ))}
              </ol>
            </div>
          </section>
          </div>
          <Crew />
        </div>

        <div className="after">
          <Water />
          <section className="wrap" id="toolbox">
            <Blot n={5} className="f" /><Blot n={1} className="g" /><span className="margin left three" aria-hidden="true" />
            <h2><Star /><Mark color="purple">Technical toolbox</Mark></h2>
            <p className="lead">Pick a skill to see where it comes from.</p>
            <Toolbox />
          </section>
        </div>
      </main>

      <footer id="contact">
        <Water />
        <div className="ending">
          <div className="wrap">
            <div>
            <h2><Scrawl seed={6}>Tell me a small idea</Scrawl></h2>
            <JakartaTime />
            <Email address={EMAIL} />
            <p className="links">
              {SOCIALS.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}
              <a href="#hero">Back to the top</a>
            </p>
            </div>
            <div className="night">
              <Scene name="sender" />
              <Scene name="desk" />
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
