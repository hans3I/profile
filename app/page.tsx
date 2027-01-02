import Image from "next/image";
import type { CSSProperties } from "react";
import Crew from "@/components/Crew";
import Doodle from "@/components/Doodle";
import { Email, JakartaTime } from "@/components/Ending";
import Figure from "@/components/Figures";
import MoreWorks from "@/components/MoreWorks";
import Nav from "@/components/Nav";
import Numbers from "@/components/Numbers";
import Scene from "@/components/Scene";
import Scrawl from "@/components/Scrawl";
import Toolbox from "@/components/Toolbox";
import { ABOUT, BUILDING, DATA, EMAIL, FEATURED, SOCIALS, TIMELINE, type Link, type Project } from "@/lib/content";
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
  nfwm: { icon: "layout-grid", color: "blue" },
  detektif: { icon: "search", color: "orange" },
};

/** The colourful balloon that floats behind the title, with its pilot. */
function Balloon() {
  return (
    <div className="balloon" aria-hidden="true">
      <Image src="/art/balloon.webp" width={620} height={680} alt="" sizes="290px" loading="eager" />
      <Scene name="pilot" />
    </div>
  );
}

/** WILD drawn by hand in crayon, with a jagged trail behind it and a painter still at work. */
function Wild() {
  return (
    <span className="wild">
      <svg className="trail" viewBox="0 0 64 60">
        <path pathLength="1" strokeWidth="4" d="M62 10L41 17L48 22L17 25" />
        <path pathLength="1" strokeWidth="7" d="M60 30L33 33L43 41L4 44" />
        <path pathLength="1" strokeWidth="5" d="M63 49L45 49L51 55L27 58" />
      </svg>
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
function More({ title, insight, learned, skills }: { title: string; insight?: string; learned: string; skills: string[] }) {
  return (
    <details>
      <summary>What I learned<span className="sr"> from {title}</span></summary>
      <div className="more">
        {insight && <p><Numbers>{insight}</Numbers></p>}
        <p><Numbers>{learned}</Numbers></p>
        <p className="quiet">Skills used: {skills.join(", ")}</p>
      </div>
    </details>
  );
}

function Links({ title, links }: { title: string; links?: Link[] }) {
  if (!links) return null;
  return (
    <p className="links">
      {links.map(({ label, href }) => (
        <a key={href} href={href} aria-label={`${label}: ${title}`}>{label}</a>
      ))}
    </p>
  );
}

function Work({ project: p, className }: { project: Project; className: string }) {
  const { icon, color, scene } = DRAWN[p.id];
  return (
    <article id={p.id} className={className}>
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
        <Links title={p.title} links={p.links} />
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
            <div className="wrap">
              <Balloon />
              {["one", "two", "three"].map((name, i) => <Image key={name} className={`cloud ${name}`} src={`/art/cloud-${i + 1}.webp`} width={350} height={210} alt="" sizes="190px" />)}
              <Image className="sun" src="/art/sun.webp" width={360} height={360} alt="" sizes="170px" />
              <h1>
                <span className="sr">Hansel lets small ideas run wild</span>
                <span aria-hidden="true"><Scrawl seed={4}>Hansel lets</Scrawl><br /><Scrawl seed={9}>small ideas</Scrawl><br /><span className="last"><Scrawl seed={2}>run</Scrawl><Wild /></span></span>
              </h1>
              <div className="photo">
                <Scene name="peek" className="peek" />
                <Image className="portrait" src="/portrait.webp" width={1122} height={1402} alt="Hansel in a black suit and tie, in front of a blue background" sizes="300px" loading="eager" />
              </div>
            </div>
            <Water />
          </header>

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
                  </li>
                ))}
              </ol>
            </div>
          </section>
          <Crew />
        </div>

        <div className="band">
          <Water />
          <section className="wrap" id="projects">
            <Blot n={2} className="c" /><Blot n={3} className="d" /><Blot n={4} className="e" /><span className="margin right two" aria-hidden="true" />
            <h2><Star /><Mark>Projects</Mark></h2>
            <p className="lead">One watches roads, one reads the news, one grows a forest.</p>
            <div className="trio">
              {FEATURED.map((p) => <Work key={p.id} project={p} className="project" />)}
            </div>
            <MoreWorks>
              <div id="data">
                <h2><Mark color="green">Data & intelligence</Mark></h2>
                <p className="lead">Two competitions and a course project, and what the numbers taught me.</p>
                {DATA.map((p) => <Work key={p.id} project={p} className="row" />)}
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
                        <Links title={m.title} links={m.links} />
                      </div>
                    </li>
                  ))}
                </ul>
                </div>
              </div>
            </MoreWorks>
          </section>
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
