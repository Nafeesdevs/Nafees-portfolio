import { createContext, useContext, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const LenisCtx = createContext(null);

export function SmoothScroll({ children }) {
  const [lenis, setLenis] = useState(null);
  const raf = useRef();

  useEffect(() => {
    const l = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.2,
    });
    l.on('scroll', ScrollTrigger.update);
    raf.current = (time) => l.raf(time * 1000);
    gsap.ticker.add(raf.current);
    gsap.ticker.lagSmoothing(0);
    setLenis(l);
    return () => {
      gsap.ticker.remove(raf.current);
      l.destroy();
    };
  }, []);

  return <LenisCtx.Provider value={lenis}>{children}</LenisCtx.Provider>;
}

export const useLenis = () => useContext(LenisCtx);

const sectionEase = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function scrollToId(lenis, id, { onStart, onComplete } = {}) {
  const el = id === 'home' ? 0 : document.getElementById(id);
  const targetY = typeof el === 'number' ? el : el ? el.getBoundingClientRect().top + window.scrollY : 0;
  const distance = Math.abs(targetY - window.scrollY);
  const duration = Math.min(2.8, Math.max(1.45, 1.3 + distance / 2800));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (lenis) {
    if (reducedMotion) {
      onStart?.();
      lenis.scrollTo(el ?? 0, { immediate: true, force: true });
      requestAnimationFrame(() => onComplete?.());
      return;
    }
    lenis.scrollTo(el ?? 0, {
      offset: 0,
      duration,
      easing: sectionEase,
      lock: true,
      force: true,
      onStart,
      onComplete,
    });
    return;
  }

  onStart?.();
  if (el && typeof el !== 'number') el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  else window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  window.setTimeout(() => onComplete?.(), reducedMotion ? 0 : duration * 1000);
}
