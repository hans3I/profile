import Image from "next/image";
import Flow from "@/components/Flow";
import Nav from "@/components/Nav";
import Numbers from "@/components/Numbers";
import Toolbox from "@/components/Toolbox";
import { BUILDING, DATA, EMAIL, FEATURED, SOCIALS, TIMELINE, type Link, type Project } from "@/lib/content";

function Links({ title, links }: { title: string; links?: Link[] }) {
  if (!links) return null;
  return (
    <div className="links">
      {links.map(({ label, href }) => (
        <a key={href} href={href} aria-label={`${label}: ${title}`}>{label}</a>
      ))}
    </div>
  );
}

function Gains({ learned, skills }: { learned: string; skills: string[] }) {
  return (
    <dl className="gains">
      <dt>What I learned</dt>
      <dd><Numbers>{learned}</Numbers></dd>
      <dt>Skills used</dt>
      <dd>{skills.join(", ")}</dd>
    </dl>
  );
}

function Wave({ project: p }: { project: Project }) {
  return (
    <article id={p.id} className="project" data-color={p.color} data-image={p.picture.src} data-ratio={p.picture.height / p.picture.width} data-alt={p.picture.alt}>
      <h3 className="sr">{p.title}</h3>
      <div className="panel" />
      <div className="caption reveal">
        <p><Numbers>{p.about}</Numbers></p>
        <p className="note"><Numbers>{p.note}</Numbers></p>
        {p.insight && <p className="insight"><Numbers>{p.insight}</Numbers></p>}
        <Gains learned={p.learned} skills={p.skills} />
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
        <div className="stage" id="stage">
          <h1 className="sr">Hansel lets small ideas run wild</h1>
          <svg id="art" aria-hidden="true" />
          <div className="intro" id="intro">
            <Image src="/portrait.webp" width={1122} height={1402} alt="" sizes="100px" loading="eager" />
            <p>Machine learning and software projects by Hansel Stevan Boike</p>
          </div>
        </div>
      </header>

      <main className="work" id="work">
        <section id="featured">
          <div className="category reveal">
            <h2>Featured experiments</h2>
            <p>Three ideas that got loose: one watches roads, one reads the news, one grows a forest.</p>
          </div>
          {FEATURED.map((p) => <Wave key={p.id} project={p} />)}
        </section>

        <section className="data" id="data">
          <div className="category reveal">
            <h2>Data & intelligence</h2>
            <p>Two competitions and a course project, and what the numbers taught me.</p>
          </div>
          {DATA.map((p) => <Wave key={p.id} project={p} />)}
        </section>

        <section className="more" id="building">
          <div className="category reveal">
            <h2>Things I’m building</h2>
            <p>Games, tools and prototypes, some still finding their feet.</p>
          </div>
          <ul>
            {BUILDING.map((m) => (
              <li key={m.id} id={m.id} className="card reveal" data-card={m.card}>
                {m.picture && (
                  <div className="frame">
                    <Image {...m.picture} alt={m.picture.alt} sizes="(max-width: 760px) 92vw, 45vw" />
                  </div>
                )}
                <div className="card-text">
                  <p className="kind">{m.kind}</p>
                  <h3>{m.title}</h3>
                  <p><Numbers>{m.about}</Numbers></p>
                  <Gains learned={m.learned} skills={m.skills} />
                  <Links title={m.title} links={m.links} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <section className="about" id="about">
        <div className="about-intro reveal">
          <h2>Who let them loose</h2>
          <Image className="portrait" src="/portrait.webp" width={1122} height={1402} alt="Hansel in a black suit and tie, in front of a blue background" sizes="(max-width: 760px) 70vw, 30vw" />
          <p>I study Informatics Engineering at Universitas Padjadjaran. I train models on images, text, sound and numbers that change over time, and I build the apps, games and tools around them.</p>
        </div>
        <div className="toolbox" id="toolbox">
          <div className="category reveal">
            <h2>Technical toolbox</h2>
            <p>Pick a skill to see where it comes from.</p>
          </div>
          <Toolbox />
        </div>
        <div className="time" id="time">
          <h3 className="sr">Studies and roles</h3>
          <ol>
            {TIMELINE.map((t) => (
              <li key={t.where}>
                {t.when}<strong>{t.where}</strong><span><Numbers>{t.what}</Numbers></span>
                {t.more?.map((m) => <p key={m}>{m}</p>)}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="contact" id="contact">
        <h2 className="sr">Tell me a small idea</h2>
        <div className="closing" id="closing">
          <a className="ribbon" id="ribbon" href={`mailto:${EMAIL}`}><span>{EMAIL}</span></a>
        </div>
        <div className="ends">
          <a className="top" href="#hero">Back to the top</a>
          {SOCIALS.map(({ label, href }) => (
            <a key={href} className="top" href={href}>{label}</a>
          ))}
        </div>
      </footer>

      <Flow />
    </>
  );
}
