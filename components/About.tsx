'use client';
import React from 'react';

const webDevItems = [
  "React.js", "Next.js", "Tailwind CSS", "TypeScript", "Node.js",
  "Express.js", "MongoDB", "SQL", "REST APIs",
];

const languageItems = [
  "Python", "C++", "JavaScript", "Go", "Java", "C#",
  "Rust", "C", "Bash", "Powershell", "Fish", "Lua", "Roff",
];

const toolsItems = [
  "Github", "Git", "MySQL", "MongoDB", "Supabase", "Figma", "Docker",
];

const About = () => {
  return (
    <section className="py-xl px-sm md:px-xl reveal" id="about">
      <div className="max-w-container-max mx-auto glass-card border border-outline-variant p-lg rounded-xl group hover:shadow-md hover:scale-[1.02] hover:border-primary active:scale-[0.98] transition-all duration-300">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-xl items-start">
          <div className="space-y-md">
            <h2 className="font-headline-md text-headline-md text-primary flex items-center gap-sm">
              <span className="material-symbols-outlined text-3xl">person</span>
              About Me
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
              I am primarily a self-taught learner with over five years of experience exploring Human-Computer Interaction (HCI) and operating system customization, more than two years studying algorithms and data structures, and one year developing full-stack web applications. Throughout this journey, I have consistently cultivated a problem-solving mindset and a strong technical foundation through independent learning and hands-on experimentation.
            </p>
            <div className="flex flex-wrap gap-sm">
              <a href="https://github.com/hans3I" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-xs bg-primary text-on-primary px-sm py-1 rounded-full font-bold text-sm hover:brightness-110 hover:scale-105 active:scale-95 transition-all duration-300">
                <span className="material-symbols-outlined text-sm">code</span>
                GitHub
              </a>
              <a href="mailto:hanselstevb6@gmail.com" className="inline-flex items-center gap-xs bg-primary text-on-primary px-sm py-1 rounded-full font-bold text-sm hover:brightness-110 hover:scale-105 active:scale-95 transition-all duration-300">
                <span className="material-symbols-outlined text-sm">mail</span>
                Email
              </a>
              <a href="https://www.instagram.com/hanselstevb/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-xs bg-primary text-on-primary px-sm py-1 rounded-full font-bold text-sm hover:brightness-110 hover:scale-105 active:scale-95 transition-all duration-300">
                <span className="material-symbols-outlined text-sm">photo_camera</span>
                Instagram
              </a>
            </div>
          </div>
          <div className="space-y-lg">
            <h3 className="font-headline-sm text-headline-sm text-on-surface">Tools &amp; Technologies</h3>
            <div className="grid grid-cols-1 gap-md">
              <div className="p-md rounded-xl bg-white/60 backdrop-blur-sm border border-outline-variant shadow-sm group/card hover:scale-[1.03] hover:shadow-[0_20px_50px_rgba(0,0,0,0.10)] hover:border-primary active:scale-95 transition-all duration-300">
                <span className="font-label-caps text-label-caps text-primary uppercase block mb-sm group-hover/card:scale-105 origin-left transition-transform duration-300">Web Development</span>
                <div className="overflow-hidden">
                  <div className="flex flex-nowrap gap-xs w-max animate-marquee">
                    {[...webDevItems, ...webDevItems].map((item, i) => (
                      <span key={i} className="px-sm py-1 bg-primary-fixed text-on-primary-fixed rounded-full text-sm font-medium whitespace-nowrap group-hover/card:scale-105 transition-transform duration-300">{item}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="p-md rounded-xl bg-white/60 backdrop-blur-sm border border-outline-variant shadow-sm group/card hover:scale-[1.03] hover:shadow-[0_20px_50px_rgba(0,0,0,0.10)] hover:border-primary active:scale-95 transition-all duration-300">
                <span className="font-label-caps text-label-caps text-primary uppercase block mb-sm group-hover/card:scale-105 origin-left transition-transform duration-300">Languages</span>
                <div className="overflow-hidden">
                  <div className="flex flex-nowrap gap-xs w-max animate-marquee-reverse">
                    {[...languageItems, ...languageItems].map((item, i) => (
                      <span key={i} className="px-sm py-1 bg-primary-fixed text-on-primary-fixed rounded-full text-sm font-medium whitespace-nowrap group-hover/card:scale-105 transition-transform duration-300">{item}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="p-md rounded-xl bg-white/60 backdrop-blur-sm border border-outline-variant shadow-sm group/card hover:scale-[1.03] hover:shadow-[0_20px_50px_rgba(0,0,0,0.10)] hover:border-primary active:scale-95 transition-all duration-300">
                <span className="font-label-caps text-label-caps text-primary uppercase block mb-sm group-hover/card:scale-105 origin-left transition-transform duration-300">Tools &amp; Databases</span>
                <div className="overflow-hidden">
                  <div className="flex flex-nowrap gap-xs w-max animate-marquee">
                    {[...toolsItems, ...toolsItems].map((item, i) => (
                      <span key={i} className="px-sm py-1 bg-primary-fixed text-on-primary-fixed rounded-full text-sm font-medium whitespace-nowrap group-hover/card:scale-105 transition-transform duration-300">{item}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;

