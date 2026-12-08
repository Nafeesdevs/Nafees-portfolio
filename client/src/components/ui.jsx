import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

/** Splits text into masked words; each word gets class `.w-in` for animation. */
export function SplitWords({ text = '', className = '', wordClass = '' }) {
  return (
    <span className={className} aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-top">
          <span className={`w-in inline-block will-change-transform ${wordClass}`}>{w}&nbsp;</span>
        </span>
      ))}
    </span>
  );
}

/** Splits text into masked characters (`.c-in`). */
export function SplitChars({ text = '', className = '', wordClass = '' }) {
  return (
    <span className={className} aria-label={text}>
      {text.split(' ').map((word, wi, arr) => (
        <span key={wi} aria-hidden className={`inline-block overflow-hidden whitespace-nowrap pb-[0.1em] -mb-[0.1em] align-top ${wordClass}`}>
          {[...word].map((c, ci) => (
            <span key={ci} className="c-in inline-block will-change-transform">{c}</span>
          ))}
          {wi < arr.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </span>
  );
}

/** Fades/slides children with `[data-reveal]` into view as they enter the viewport. */
export function useReveal(scope, deps = []) {
  useGSAP(
    () => {
      const els = gsap.utils.toArray('[data-reveal]', scope.current);
      const splits = gsap.utils.toArray('[data-split]', scope.current);
      const lines = gsap.utils.toArray('[data-line]', scope.current);

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set([...els, ...splits.flatMap((el) => [...el.querySelectorAll('.w-in, .c-in')]), ...lines], { clearProps: 'all', autoAlpha: 1 });
        return undefined;
      }

      gsap.set(els, { y: 34, autoAlpha: 0, scale: 0.985, transformOrigin: '50% 100%', willChange: 'transform,opacity' });
      const batches = ScrollTrigger.batch(els, {
        start: 'top 90%',
        once: true,
        interval: 0.08,
        batchMax: 5,
        onEnter: (batch) => gsap.to(batch, {
          y: 0,
          autoAlpha: 1,
          scale: 1,
          duration: 1.15,
          stagger: 0.09,
          ease: 'power4.out',
          force3D: true,
          overwrite: 'auto',
          onComplete: () => gsap.set(batch, { clearProps: 'transform,willChange' }),
        }),
      });

      splits.forEach((el) => {
        const pieces = el.querySelectorAll('.w-in, .c-in');
        const variant = el.dataset.split || 'rise';
        const variants = {
          rise: {
            from: { yPercent: 115, rotateX: -16, rotateZ: 2, scale: 1, transformOrigin: '0% 100%' },
            duration: 1.25,
            stagger: 0.055,
            ease: 'power4.out',
          },
          scale: {
            from: { yPercent: 72, rotateX: -22, scale: 0.72, transformOrigin: '50% 100%' },
            duration: 1.35,
            stagger: 0.075,
            ease: 'expo.out',
          },
          fold: {
            from: { yPercent: 122, rotateX: -82, scaleY: 0.72, transformOrigin: '50% 100%' },
            duration: 1.3,
            stagger: 0.075,
            ease: 'expo.out',
          },
          cascade: {
            from: { yPercent: 128, rotateY: -24, rotateX: -12, scale: 0.62, transformOrigin: '50% 100%' },
            duration: 1.3,
            stagger: 0.095,
            ease: 'expo.out',
          },
          depth: {
            from: { yPercent: 58, z: -260, rotateX: 28, scale: 0.82, transformOrigin: '50% 100%' },
            duration: 1.45,
            stagger: 0.085,
            ease: 'power3.out',
          },
          wave: {
            from: {
              yPercent: (i) => (i % 2 ? 115 : -115),
              rotateZ: (i) => (i % 2 ? 4 : -4),
              scale: 0.9,
              transformOrigin: '50% 100%',
            },
            duration: 1.25,
            stagger: 0.045,
            ease: 'expo.out',
          },
        };
        const motion = variants[variant] || variants.rise;
        gsap.set(el, { perspective: 900 });
        gsap.fromTo(
          pieces,
          { ...motion.from, autoAlpha: 0 },
          {
            xPercent: 0,
            yPercent: 0,
            z: 0,
            rotateX: 0,
            rotateY: 0,
            rotateZ: 0,
            skewX: 0,
            scaleY: 1,
            scale: 1,
            autoAlpha: 1,
            duration: motion.duration,
            ease: motion.ease,
            stagger: motion.stagger,
            force3D: true,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            onComplete: () => gsap.set(pieces, { clearProps: 'transform,opacity,visibility' }),
          }
        );
      });
      lines.forEach((el) => {
        gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.35, ease: 'power4.inOut', scrollTrigger: { trigger: el, start: 'top 94%', once: true } });
      });

      return () => batches.forEach((trigger) => trigger.kill());
    },
    { scope, dependencies: deps }
  );
}

export function SectionLabel({ num, text, dark = true, className = '' }) {
  return (
    <div className={`section-kicker ${className}`} data-reveal>
      {num && <span className={dark ? 'text-lime' : 'text-ink'}>{num} /</span>}
      <span className={dark ? 'text-paper/85' : 'text-ink/70'}>{text}</span>
    </div>
  );
}

export const Arrow = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
    <path d="M7 17 17 7M8 7h9v9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Button that gently follows the cursor. */
export function Magnetic({ children, strength = 0.35, className = '' }) {
  const ref = useRef();
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    gsap.to(ref.current, { x: (e.clientX - r.left - r.width / 2) * strength, y: (e.clientY - r.top - r.height / 2) * strength, duration: 0.6, ease: 'power3.out' });
  };
  const leave = () => gsap.to(ref.current, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' });
  return (
    <span ref={ref} onMouseMove={move} onMouseLeave={leave} className={`inline-block ${className}`}>
      {children}
    </span>
  );
}

export const Icons = {
  linkedin: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C20.6 8.65 21 11.3 21 14.7V21h-4v-5.6c0-1.34-.03-3.06-1.87-3.06-1.87 0-2.15 1.46-2.15 2.96V21H9z" /></svg>
  ),
  github: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.7 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" /></svg>
  ),
  mail: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-[18px] w-[18px]"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m4 7 8 6 8-6" /></svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-[18px] w-[18px]"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>
  ),
};
