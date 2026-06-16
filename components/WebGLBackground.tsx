'use client';

import { useEffect } from 'react';

const AnimatedBackground = () => {
  useEffect(() => {
    const observerOptions = {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px',
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach((el) => {
      observer.observe(el);
    });

    return () => {
      revealElements.forEach((el) => {
        observer.unobserve(el);
      });
    };
  }, []);

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
      
      <div
        className="absolute inset-0 animate-bg-layer-1 bg-layer-1"
      />
      <div
        className="absolute inset-0 animate-bg-layer-2 bg-layer-2"
      />
    </div>
  );
};

export default AnimatedBackground;
