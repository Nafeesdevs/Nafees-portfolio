import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

/** Counter + name reveal, then the panel lifts away with a curved edge. */
export default function Preloader({ name = 'Mohamed Nafees', onDone }) {
  const root = useRef();
  useGSAP(
    () => {
      const count = { v: 0 };
      const num = root.current.querySelector('[data-num]');
      gsap.set('.pl-char', { yPercent: 120, autoAlpha: 0, force3D: true });
      const tl = gsap.timeline({ onComplete: onDone });
      tl.to('.pl-char', { yPercent: 0, autoAlpha: 1, force3D: true, duration: 1, ease: 'expo.out', stagger: 0.035 })
        .to(count, { v: 100, duration: 1.6, ease: 'power2.inOut', onUpdate: () => (num.textContent = String(Math.round(count.v)).padStart(3, '0')) }, 0)
        .to('[data-bar]', { scaleX: 1, duration: 1.6, ease: 'power2.inOut' }, 0)
        .to('.pl-char', { yPercent: -120, force3D: true, duration: 0.7, ease: 'expo.in', stagger: 0.015 }, '+=0.1')
        .to('[data-meta]', { opacity: 0, duration: 0.3 }, '<')
        .to(root.current, { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '-=0.25')
        .to('[data-curve]', { attr: { d: 'M0 0 L100 0 L100 0 Q50 0 0 0 Z' }, duration: 1.1, ease: 'expo.inOut' }, '<');
    },
    { scope: root }
  );

  return (
    <div ref={root} className="fixed inset-0 z-[95] h-[100dvh] bg-ink text-paper">
      <svg className="absolute left-0 top-full h-[14vh] w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path data-curve d="M0 0 L100 0 L100 0 Q50 100 0 0 Z" fill="#090909" />
      </svg>
      <div className="flex h-full flex-col items-center justify-center px-4 sm:px-8">
        <div className="h-display max-w-full overflow-hidden whitespace-nowrap px-[0.08em] pb-[0.1em] text-center text-[clamp(1.85rem,8.5vw,6.5rem)] leading-none">
          {[...name].map((c, i) => (
            <span key={i} className="pl-char inline-block opacity-0 [backface-visibility:hidden] [will-change:transform,opacity]">{c === ' ' ? '\u00A0' : c}</span>
          ))}
        </div>
      </div>
      <div data-meta className="container-x absolute inset-x-0 bottom-0 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <div className="mb-4 h-px w-full bg-white/10">
          <div data-bar className="h-px origin-left scale-x-0 bg-lime" />
        </div>
        <div className="label flex justify-between text-paper/50">
          <span>Portfolio © {new Date().getFullYear()}</span>
          <span data-num className="text-paper">000</span>
        </div>
      </div>
    </div>
  );
}
