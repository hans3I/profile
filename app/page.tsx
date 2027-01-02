import Image from "next/image";
import type { CSSProperties } from "react";
import Crew from "@/components/Crew";
import Doodle from "@/components/Doodle";
import { Email, JakartaTime, ToTop } from "@/components/Ending";
import Figure, { Scores, Swaps } from "@/components/Figures";
import Glide from "@/components/Glide";
import Lively from "@/components/Lively";
import MoreWorks from "@/components/MoreWorks";
import Nav from "@/components/Nav";
import Numbers from "@/components/Numbers";
import Plane from "@/components/Plane";
import Portrait from "@/components/Portrait";
import Role from "@/components/Role";
import Scene from "@/components/Scene";
import Scrawl from "@/components/Scrawl";
import Toolbox from "@/components/Toolbox";
import { ABOUT, BUILDING, DATA, EMAIL, FEATURED, INTRO, SECTIONS, SOCIALS, TIMELINE, type Link, type Picture, type Project } from "@/lib/content";
import type { DoodleName } from "@/lib/doodles";
import { DRAWN } from "@/lib/drawn";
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

/** A star drawn in one stroke, like the ones in the sketch this page came from. */
function Star() {
  return (
    <svg className="star" viewBox="0 0 40 40" aria-hidden="true">
      <path pathLength="1" d="M9 36L20.5 3.5L31 35.5L3.5 15.5L37 14.5L9 36" />
    </svg>
  );
}

/** WILD painted by hand, with a painter still at work. */
function Wild() {
  return (
    <span className="wild">
      <span className="paint">{["w", "i", "l", "d"].map((letter, i) => <span key={letter} className={`letter ${letter}`} style={{ "--i": i } as CSSProperties} />)}</span>
      <Scene name="painter" className="painter" />
    </span>
  );
}

/** Stars in the footer: how far across in percent, how far down, and their size in pixels. */
const STARS = [[33, 2, 17], [37.5, 96, 13], [35, 250, 15], [46, 228, 21], [57, 176, 14], [61, 288, 18], [60, 16, 16], [52, 372, 15], [70, 396, 20], [90, 380, 14]];
const SOCIAL_ICONS: Record<string, { icon: DoodleName; color: string }> = {
  CV: { icon: "cv", color: "yellow" },
  GitHub: { icon: "github", color: "purple" },
  Instagram: { icon: "instagram", color: "red" },
};
const LINKEDIN = SOCIALS.find(({ label }) => label === "LinkedIn")!.href;
/** What is being built at the moment, going by each project's own status. */
const MAKING = [...FEATURED, ...BUILDING].filter((p) => p.status.startsWith("In development"));

/** A heading gone over with a crayon. */
function Mark({ color = "yellow", children }: { color?: string; children: string }) {
  return <span className="mark" style={{ "--swash": `url(/art/swash-${color}.webp)` } as CSSProperties}><Scrawl seed={children.length}>{children}</Scrawl></span>;
}

/** The start of a section: its name, large and in the middle, in front of that section's own light. */
function Title({ light, children, lead }: { light: string; children: string; lead: string }) {
  return (
    <div className={`title ${light}`}>
      <h2><Scrawl seed={children.length} by={0.8}>{children}</Scrawl></h2>
      <p className="lead">{lead}</p>
    </div>
  );
}

/** How finished a project is, on a crayon mark of its own colour. */
function Stage({ children }: { children: string }) {
  const [, stage, rest] = children.match(/^([^,:]+)[,:]? ?(.*)$/) ?? ["", children, ""];
  const color = stage.startsWith("In development") ? "orange" : stage.startsWith("Finished") ? "green" : "blue";
  return <p className="state"><span className="kind" style={{ "--swash": `url(/art/swash-${color}.webp)` } as CSSProperties}>{stage}</span>{rest && ` ${rest[0].toUpperCase()}${rest.slice(1)}`}</p>;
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

/** Links to the code or a demo. */
function Links({ title, links }: { title: string; links?: Link[] }) {
  if (!links) return null;
  return <p className="links">{links.map(({ label, href }) => <a key={href} href={href} aria-label={`${label}: ${title}`}>{label}</a>)}</p>;
}

const accent = (id: string) => ({ "--accent": `var(--${DRAWN[id].color})` }) as CSSProperties;

function Shot({ picture, sizes }: { picture: Picture; sizes: string }) {
  return <a className="shot" href={picture.src} aria-label={`Full picture: ${picture.alt}`}><Image {...picture} alt="" sizes={sizes} /></a>;
}

/** The three main projects. Each has a layout of its own: a wide screen, a newspaper page and a storyboard. */
function Feature({ project: p }: { project: Project }) {
  const { icon, color, scene } = DRAWN[p.id];
  const actor = scene && <Scene name={scene} className={`on-top ${scene}`} />;
  const head = (
    <div>
      <h3><Doodle name={icon} color={color} />{p.title}</h3>
      <p className="quiet">{p.note}</p>
      <Stage>{p.status}</Stage>
      <p className="says"><Numbers>{p.about}</Numbers></p>
    </div>
  );
  if (p.quote) return (
    <article id={p.id} className={`project ${p.id}`} style={accent(p.id)}>
      {actor}
      <p className="quote">{p.quote}</p>
      <div className="columns">
        {head}
        <div>
          <p className="finding"><strong>What I found</strong></p>
          <p className="found"><Numbers>{p.insight ?? ""}</Numbers></p>
          <p className="found"><Numbers>{p.learned}</Numbers></p>
          <More title={p.title} skills={p.skills} />
          <Links title={p.title} links={p.links} />
        </div>
      </div>
      <div className="charts"><Swaps />{p.figure && <Figure name={p.figure} />}</div>
    </article>
  );
  const pictures = p.figure ? <Figure name={p.figure} /> : p.strip ? (
    <div className="strip">{[p.picture, ...p.strip].map((picture) => <Shot key={picture.src} picture={picture} sizes="(max-width: 760px) 92vw, 600px" />)}<p className="quiet">Our storyboard: scan the trees, cut down the sick ones, plant new ones and put out fires.</p></div>
  ) : <Shot picture={p.picture} sizes="(max-width: 760px) 620px, 1060px" />;
  return (
    <article id={p.id} className={`project ${p.id}`} style={accent(p.id)}>
      {actor}
      {pictures}
      <div className="work-text">
        {head}
        <div>
          <p className="finding"><strong>{p.insight ? "What I found" : "What I learned"}</strong></p>
          <p className="found"><Numbers>{p.insight ?? p.learned}</Numbers></p>
          <More title={p.title} learned={p.insight ? p.learned : undefined} skills={p.skills} />
          <Links title={p.title} links={p.links} />
        </div>
      </div>
    </article>
  );
}

/** A data project as a small report: the score, the main chart, and how the result held up. */
function Report({ project: p }: { project: Project }) {
  const { icon, color, scene } = DRAWN[p.id];
  return (
    <article id={p.id} className="row" style={accent(p.id)}>
      {scene && <Scene name={scene} className={`on-top ${scene}`} />}
      <header>
        <div>
          <h3><Doodle name={icon} color={color} />{p.title}</h3>
          <p className="quiet">{p.note}</p>
          <Stage>{p.status}</Stage>
        </div>
        {p.score && <p className="result"><strong>{p.score.value}</strong> <span>{p.score.label}</span></p>}
      </header>
      <div className="media">{p.figure ? <Figure name={p.figure} /> : <Shot picture={p.picture} sizes="(max-width: 760px) 92vw, 520px" />}</div>
      {p.tests && <Scores {...p.tests} />}
      <div className="work-text">
        <p><Numbers>{p.about}</Numbers></p>
        <div>
          <p className="finding"><strong>What I found</strong></p>
          <p className="found"><Numbers>{p.insight ?? ""}</Numbers></p>
          <More title={p.title} learned={p.learned} skills={p.skills} />
          <Links title={p.title} links={p.links} />
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  return (
    <>
      <Nav />
      <Lively />
      <Glide />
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
        {["noon", "sunset", "dusk"].map((light) => (
          <pattern key={light} id={`sheet-${light}`} width="720" height="720" patternUnits="userSpaceOnUse">
            <rect width="720" height="720" fill={`var(--${light})`} /><image href={`/art/sheet-${light}.webp`} width="720" height="720" />
          </pattern>
        ))}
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
            <Title light="noon" lead="One watches roads, one reads the news and one grows a forest.">Projects</Title>
            <div className="features">
              {FEATURED.map((p) => <Feature key={p.id} project={p} />)}
            </div>
            <MoreWorks count={DATA.length + BUILDING.length}>
              <div id="data">
                <h2><Mark color="green">Data & intelligence</Mark></h2>
                <p className="lead">Two competitions and a course project, and what the numbers taught me.</p>
                {DATA.map((p) => <Report key={p.id} project={p} />)}
              </div>
              <div id="building">
                <h2><Mark color="orange">Things I’m building</Mark></h2>
                <p className="lead">Games, tools and prototypes, some still finding their feet.</p>
                <div className="pond">
                <Scene name="fisher" className="fisher" />
                <ul className="cards">
                  {BUILDING.map((m) => (
                    <li key={m.id} id={m.id} className={m.figure ? "card wide" : "card"} style={accent(m.id)}>
                      {m.figure && <div className="media"><Scene name={DRAWN[m.id].scene!} className="on-top" /><Figure name={m.figure} /></div>}
                      {m.picture && <Image {...m.picture} alt={m.picture.alt} sizes="(max-width: 760px) 92vw, 520px" />}
                      <div className="card-text">
                        <p className="quiet">{m.kind}</p>
                        <h3><Doodle name={DRAWN[m.id].icon} color={DRAWN[m.id].color} />{m.title}</h3>
                        <Stage>{m.status}</Stage>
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

          <div className="band">
            <Water />
          <section className="wrap" id="about">
            <Title light="sunset" lead="What I study, what I have led, and where I have worked.">About me</Title>
            <div className="about">
            <div className="me">
              {ABOUT.map((p) => <p key={p}><Numbers>{p}</Numbers></p>)}
              <p className="links">
                {SOCIALS.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}
              </p>
            </div>
            <div>
              <div className="time">
                {TIMELINE.map((part) => (
                  <section key={part.title} aria-label={part.title} style={{ "--dot": `url(/art/patch-${part.color}.webp)` } as CSSProperties}>
                    <h3><Mark color={part.color}>{part.title}</Mark></h3>
                    <ol>
                      {part.entries.map((t) => (
                        <li key={t.where}>
                          <p className="quiet">{t.when}</p>
                          <h4>{t.where}</h4>
                          <p><Numbers>{t.what}</Numbers></p>
                          {t.more?.map((m) => <p key={m} className="quiet">{m}</p>)}
                          {t.role && <Role name={t.where} when={t.when} role={t.role} />}
                        </li>
                      ))}
                    </ol>
                  </section>
                ))}
              </div>
            </div>
            </div>
          </section>
          </div>
          <Crew />
        </div>

        <div className="after">
          <Water />
          <section className="wrap" id="toolbox">
            <Title light="dusk" lead="Every skill shows the projects and results behind it.">Technical toolbox</Title>
            <Toolbox />
          </section>
        </div>
      </main>

      <footer id="contact">
        <Water />
        <div className="ending">
          <div className="wrap">
            <Title light="night" lead="A project, a competition team or a question: I would like to hear it.">Tell me a small idea</Title>
            <div className="reach">
              <a className="write" href={LINKEDIN}><Doodle name="linkedin" color="blue" />Message me on LinkedIn</a>
              <Email address={EMAIL} />
            </div>
          </div>
          <div className="wrap foot">
            <div className="stars" aria-hidden="true">{STARS.map(([x, y, size], i) => <span key={i} style={{ left: `${x}%`, "--y": `${y}px`, fontSize: size, "--i": i } as CSSProperties}><Star /></span>)}</div>
            <div className="hello">
              <p className="plate"><Scrawl seed={12} by={0.7}>Hansel Stevan Boike</Scrawl></p>
              <p>{INTRO}</p>
              <ul className="socials">
                {SOCIALS.filter(({ href }) => href !== LINKEDIN).map(({ label, href }) => (
                  <li key={href}><a href={href}><Doodle name={SOCIAL_ICONS[label].icon} color={SOCIAL_ICONS[label].color} />{label}</a></li>
                ))}
              </ul>
            </div>
            <nav className="ways-around" aria-labelledby="ways-around">
              <h3 id="ways-around"><Mark color="orange">On this page</Mark></h3>
              <ul>
                {SECTIONS.filter(({ id }) => id !== "contact").map(({ id, label }, i) => (
                  <li key={id}><a href={`#${id}`} style={{ "--swash": `url(/art/swash-${["red", "green", "purple"][i]}.webp)` } as CSSProperties}>{label}</a></li>
                ))}
              </ul>
            </nav>
            <div className="now">
              <Scene name="moon" className="moon" />
              <h3><Mark color="green">Right now</Mark></h3>
              <dl className="note">
                <div><dt>Where</dt><dd><JakartaTime /></dd></div>
                <div><dt>Studying</dt><dd>Informatics at Universitas Padjadjaran</dd></div>
                <div><dt>Building</dt><dd>{MAKING.map(({ id, title }, i) => <span key={id}>{i > 0 && " and "}<a href={`#${id}`}>{title}</a></span>)}</dd></div>
              </dl>
            </div>
            <div className="ground">
              <Scene name="sender" />
              <Scene name="desk" />
              <ToTop />
            </div>
            <p className="sign">© {new Date().getFullYear()} Hansel Stevan Boike</p>
          </div>
        </div>
      </footer>
    </>
  );
}
