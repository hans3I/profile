import Image from "next/image";
import Nav from "@/components/Nav";
import Numbers from "@/components/Numbers";
import Toolbox from "@/components/Toolbox";
import { BUILDING, DATA, EMAIL, FEATURED, SOCIALS, TIMELINE, type Link, type Project } from "@/lib/content";

/** The same slow wave closes the introduction and opens the ending. */
function Wave() {
  return (
    <svg className="wave" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 52C180 12 380 4 620 32s470 50 820 2v57H0Z" />
    </svg>
  );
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

function Row({ project: p }: { project: Project }) {
  return (
    <article id={p.id} className="row">
      <a className="shot" href={p.picture.src} aria-label={`Full picture: ${p.picture.alt}`}>
        <Image {...p.picture} alt="" sizes="(max-width: 760px) 92vw, 400px" />
      </a>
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
            <h1>Hansel lets small ideas run wild</h1>
            <p>I study Informatics Engineering at Universitas Padjadjaran. I train models on images, text, sound and numbers that change over time, and I build the apps, games and tools around them.</p>
            <p className="links">
              {SOCIALS.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}
            </p>
          </div>
          <Image className="portrait" src="/portrait.webp" width={1122} height={1402} alt="Hansel in a black suit and tie, in front of a blue background" sizes="260px" loading="eager" />
        </div>
        <Wave />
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
        <Wave />
        <div className="ending">
          <div className="wrap">
            <h2>Tell me a small idea</h2>
            <a className="email" href={`mailto:${EMAIL}`}>{EMAIL}</a>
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
