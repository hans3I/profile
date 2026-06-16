'use client';
import React, { useState, useEffect, useRef } from 'react';

const CTA = () => {
  const [isFullScreen, setIsFullScreen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (sectionRef.current) {
        const rect = sectionRef.current.getBoundingClientRect();
        const viewportHeight = window.innerHeight;

        // Trigger fullscreen when section is mostly visible
        // i.e. its bottom edge is above the viewport bottom
        if (rect.bottom < viewportHeight * 0.8) {
          setIsFullScreen(true);
        } else {
          setIsFullScreen(false);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section 
      ref={sectionRef}
      className={`bg-primary text-on-primary text-center relative transition-all duration-700 ease-out 
        ${isFullScreen 
          ? 'fixed inset-0 z-[100] flex items-center justify-center' 
          : 'py-xl px-sm md:px-xl'}`}
    >
      <div className={`max-w-2xl mx-auto space-y-md transition-all duration-700 ease-out
        ${isFullScreen ? 'scale-125' : ''}`}>
        <h2 className="font-display-lg text-display-lg">Let's build something great together.</h2>
        <p className="font-body-lg text-body-lg opacity-90">I'm always open to discussing new projects, creative ideas or opportunities to be part of your visions.</p>
        <div className="pt-sm">
          <a className="inline-block bg-white text-primary px-lg py-sm rounded-xl font-bold hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-300" href="mailto:hanselstevb6@gmail.com">
            Get In Touch
          </a>
        </div>
      </div>
    </section>
  );
};

export default CTA;
