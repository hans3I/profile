import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Projects from '@/components/Projects';
import Experience from '@/components/Experience';
import CTA from '@/components/CTA';
import { fetchGitHubRepos } from '@/lib/github';

export default async function Home() {
  const repos = await fetchGitHubRepos('hans3I');

  return (
    <>
      <Navbar />
      <main className="mt-16">
        <Hero />
        <About />
        <Projects repos={repos} />
        <Experience />
        <CTA />
      </main>
    </>
  );
}
