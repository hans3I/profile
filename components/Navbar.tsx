'use client';
import React, { useState, useEffect } from 'react';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <nav className={`fixed z-50 transition-all duration-500 transform
      left-1/2 -translate-x-1/2 w-auto rounded-full bg-surface-container-lowest/50 backdrop-blur-md border border-outline-variant
      ${isScrolled ? 'top-4' : 'top-6'}`}>
      <div className={`flex items-center justify-between gap-xl transition-all duration-500
        ${isScrolled ? 'h-12 px-sm' : 'h-16 px-xl'}`}>
        <div className="flex items-center">
          <span className="text-headline-sm font-headline-sm font-bold text-primary">HSB</span>
        </div>
        <div className="hidden md:flex items-center gap-xl">
          <a className="nav-link text-on-surface-variant hover:text-primary transition-colors font-body-base text-body-base" href="#home">Home</a>
          <a className="nav-link text-on-surface-variant hover:text-primary transition-colors font-body-base text-body-base" href="#about">About</a>
          <a className="nav-link text-on-surface-variant hover:text-primary transition-colors font-body-base text-body-base" href="#projects">Projects</a>
          <a className="nav-link text-on-surface-variant hover:text-primary transition-colors font-body-base text-body-base" href="#experience">Experience</a>
        </div>
        <a href="mailto:hanselstevb6@gmail.com" className={`bg-primary text-on-primary rounded-xl font-bold hover:brightness-110 hover:scale-105 active:scale-95 transition-all duration-500 whitespace-nowrap
          ${isScrolled ? 'px-sm py-1 text-sm' : 'px-md py-sm'}`}>
          Contact Me
        </a>
      </div>
    </nav>
  );
};

export default Navbar;
