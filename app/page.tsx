import Image from "next/image";
import type { CSSProperties } from "react";
import { Email, JakartaTime } from "@/components/Ending";
import Figure from "@/components/Figures";
import Nav from "@/components/Nav";
import Numbers from "@/components/Numbers";
import Toolbox from "@/components/Toolbox";
import { BUILDING, DATA, EMAIL, FEATURED, SOCIALS, TIMELINE, type Link, type Project } from "@/lib/content";

/** Slow water closes the introduction and opens the ending. The path repeats halfway, so it can drift without a seam. */
function Water() {
  return (
    <div className="water" aria-hidden="true">
      {["back", "front"].map((layer) => (
        <svg key={layer} className={layer} viewBox="0 0 2880 90" preserveAspectRatio="none">
          <path d="M0 45C240 8 480 8 720 45S1200 82 1440 45S1920 8 2160 45S2640 82 2880 45V90H0Z" />
        </svg>
      ))}
    </div>
  );
}

/** Each letter settles at its own width: the small ideas running wild. */
const WILD = [["r", 112], ["u", 90], ["n", 126], [" ", 100], ["w", 118], ["i", 84], ["l", 130], ["d", 104]] as const;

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

function Row({ project: p }: { project: Project }) {
  return (
    <article id={p.id} className="row">
      {p.figure ? <Figure name={p.figure} /> : (
        <a className="shot" href={p.picture.src} aria-label={`Full picture: ${p.picture.alt}`}>
          <Image {...p.picture} alt="" sizes="(max-width: 760px) 92vw, 400px" />
        </a>
      )}
      <div>
        <h3>{p.title}</h3>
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
      <header className="hero" id="hero">
        <div className="wrap">
          <div className="intro">
            <h1>
              <span className="sr">Hansel lets small ideas run wild</span>
              <span aria-hidden="true">
                Hansel lets<br />small ideas<br />
                <span className="wild">
                  {WILD.map(([letter, width], i) => <span key={i} style={{ "--i": i, "--wide": `${width}%` } as CSSProperties}>{letter}</span>)}
                </span>
              </span>
            </h1>
            <p>I study Informatics Engineering at Universitas Padjadjaran. I train models on images, text, sound and numbers that change over time, and I build the apps, games and tools around them.</p>
            <p className="links">
              {SOCIALS.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}
            </p>
          </div>
          <Image className="portrait" src="/portrait.webp" width={1122} height={1402} alt="Hansel in a black suit and tie, in front of a blue background" sizes="260px" loading="eager" />
        </div>
        <Water />
      </header>

      <main>
        <section className="wrap" id="featured">
          <h2>Featured experiments</h2>
          <p className="lead">One watches roads, one reads the news, one grows a forest.</p>
          {FEATURED.map((p) => <Row key={p.id} project={p} />)}
        </section>

        <section className="wrap" id="data">
          <h2>Data & intelligence</h2>
          <p className="lead">Two competitions and a course project, and what the numbers taught me.</p>
          {DATA.map((p) => <Row key={p.id} project={p} />)}
        </section>

        <section className="wrap" id="building">
          <h2>Things I’m building</h2>
          <p className="lead">Games, tools and prototypes, some still finding their feet.</p>
          <ul className="cards">
            {BUILDING.map((m) => (
              <li key={m.id} id={m.id} className="card" data-card={m.card}>
                {m.picture && <Image {...m.picture} alt={m.picture.alt} sizes="(max-width: 760px) 92vw, 520px" />}
                <div className="card-text">
                  <p className="quiet">{m.kind}</p>
                  <h3>{m.title}</h3>
                  <p><Numbers>{m.about}</Numbers></p>
                  <More title={m.title} learned={m.learned} skills={m.skills} />
                  <Links title={m.title} links={m.links} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="wrap" id="about">
          <h2>Studies and roles</h2>
          <ol className="time">
            {TIMELINE.toReversed().map((t) => (
              <li key={t.where}>
                <span className="quiet">{t.when}</span>
                <div>
                  <h3>{t.where}</h3>
                  <p><Numbers>{t.what}</Numbers></p>
                  {t.more?.map((m) => <p key={m} className="quiet">{m}</p>)}
                </div>
              </li>
            ))}
          </ol>
          <h2 id="toolbox">Technical toolbox</h2>
          <p className="lead">Pick a skill to see where it comes from.</p>
          <Toolbox />
        </section>
      </main>

      <footer id="contact">
        <Water />
        <div className="ending">
          <div className="wrap">
            <h2>Tell me a small idea</h2>
            <JakartaTime />
            <Email address={EMAIL} />
            <p className="links">
              {SOCIALS.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}
              <a href="#hero">Back to the top</a>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
