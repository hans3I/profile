import Image from "next/image";
import Flow from "@/components/Flow";
import { EMAIL, MORE, PROJECTS, SKILLS_WIDE, SOCIALS, TIMELINE, type Link } from "@/lib/content";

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

export default function Home() {
  return (
    <>
      <header className="hero" id="hero">
        <div className="stage" id="stage">
          <h1 className="sr">Hansel lets small ideas run wild</h1>
          <svg id="art" aria-hidden="true" />
          <p className="intro" id="intro">Machine learning and software projects by Hansel Stevan Boike</p>
        </div>
      </header>

      <main className="work" id="work">
        <h2>Here are a few that got loose</h2>
        {PROJECTS.map((p) => (
          <article key={p.title} className="project" data-color={p.color} data-image={p.picture.src} data-ratio={p.picture.height / p.picture.width} data-alt={p.picture.alt}>
            <h3 className="sr">{p.title}</h3>
            <div className="panel" />
            <div className="caption">
              <p>{p.about}</p>
              <p>{p.note}</p>
              <Links title={p.title} links={p.links} />
            </div>
          </article>
        ))}
        <section className="more" id="more">
          <h2>And some still finding their feet</h2>
          <ul>
            {MORE.map((m) => (
              <li key={m.title}>
                {m.picture && <Image {...m.picture} alt={m.picture.alt} sizes="(max-width: 760px) 92vw, 45vw" />}
                <h3>{m.title}</h3>
                <p>{m.about}</p>
                <Links title={m.title} links={m.links} />
              </li>
            ))}
          </ul>
        </section>
      </main>

      <section className="about" id="about">
        <div className="about-intro">
          <h2>Who let them loose</h2>
          <p>I study Informatics Engineering at Universitas Padjadjaran. I train models on images, text, sound and numbers that change over time, and I build the apps, games and tools around them.</p>
        </div>
        <div className="skills" id="skills">
          <h3 className="sr">Skills</h3>
          <p className="sr">{SKILLS_WIDE.join(", ")}</p>
        </div>
        <div className="time" id="time">
          <h3 className="sr">Studies and roles</h3>
          <ol>
            {TIMELINE.map((t) => (
              <li key={t.where}>{t.when}<strong>{t.where}</strong>{t.what}</li>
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
