import React from 'react';

const Hero = () => {
  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden px-sm md:px-xl py-xl reveal" id="home">
      <div className="relative z-10 max-w-container-max w-full grid grid-cols-1 md:grid-cols-12 gap-lg items-center">
        <div className="md:col-span-7 flex flex-col items-start gap-md">
          <span className="bg-secondary-container text-on-secondary-container px-md py-1 rounded-full font-label-caps text-label-caps uppercase tracking-wider animate-pulse">Available for Freelance</span>
          <h1 className="font-display-lg text-display-lg text-primary">
            Hello, I'm <span className="text-on-surface">Hansel Stevan Boike!</span>
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
            A passionate Informatics Engineering student at <span className="text-primary font-semibold">Padjadjaran University</span>. I build high-performance web applications and explore data-driven solutions.
          </p>
          <div className="flex flex-wrap gap-sm">
            <a className="bg-primary text-on-primary px-lg py-sm rounded-xl font-bold flex items-center gap-xs hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-300" href="#projects">
              View My Work
              <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform duration-300">arrow_forward</span>
            </a>
            <a className="bg-tertiary-container text-white px-lg py-sm rounded-xl font-bold flex items-center gap-xs hover:scale-105 active:scale-95 transition-all duration-300" href="https://docs.google.com/document/d/1_JK6cjBYzgrV8qgvPiJmqDWQX2y222aI/edit?usp=sharing&ouid=114667658522469774895&rtpof=true&sd=true" target="_blank" rel="noopener noreferrer">
              <span className="material-symbols-outlined">download</span>
              Download CV
            </a>
            <a className="bg-surface-container-high text-primary px-lg py-sm rounded-xl font-bold hover:bg-surface-container-highest hover:scale-105 active:scale-95 transition-all duration-300" href="#about">
              About Me
            </a>
          </div>
        </div>
        <div className="md:col-span-5 flex justify-center">
          <div className="relative w-80 h-80 md:w-96 md:h-96 group">
            <div className="absolute inset-0 bg-primary rounded-full blur-2xl opacity-20 animate-pulse"></div>
            <img alt="Hansel Stevan Boike" className="relative z-10 w-full h-full object-cover rounded-full border-4 border-white shadow-xl group-hover:scale-105 transition-transform duration-500" src="/profile.jpg"/>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
