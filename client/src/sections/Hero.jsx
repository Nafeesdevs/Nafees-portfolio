import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SplitWords, Magnetic } from '../components/ui';
import { asset } from '../lib/api';
import { useLenis, scrollToId } from '../lib/smooth';

function RoleRotator({ roles }) {
  const ref = useRef();
  const filteredRoles = roles.filter(Boolean);
  const list = filteredRoles.length ? filteredRoles : ['Developer'];
  const widest = list.reduce((longest, role) => role.length > longest.length ? role : longest, list[0]);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      el.textContent = list[0];
      if (list.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const tl = gsap.timeline({ repeat: -1 });
      list.forEach((_, i) => {
        const next = list[(i + 1) % list.length];
        tl.to(el, { yPercent: -70, opacity: 0, filter: 'blur(4px)', duration: 0.42, ease: 'power2.in', delay: 1.8 })
          .set(el, { yPercent: 70, textContent: next })
          .to(el, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.55, ease: 'power3.out', force3D: true });
      });
    },
    { dependencies: [list.join('|')] }
  );
  return (
    <span className="relative inline-grid h-[1.3em] overflow-hidden align-bottom leading-[1.3em]">
      <span aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-nowrap">{widest}</span>
      <span ref={ref} className="col-start-1 row-start-1 block whitespace-nowrap font-bold text-paper [backface-visibility:hidden] [will-change:transform,opacity,filter]">{list[0]}</span>
    </span>
  );
}

export default function Hero({ profile, ready }) {
  const root = useRef();
  const lenis = useLenis();
  const roles = profile.roles?.length ? profile.roles : ['Full-Stack Developer', 'Problem Solver'];

  // Static random sets so they don't change on re-render
  const stars = useMemo(() => Array.from({ length: 70 }, () => ({ x: Math.random() * 100, y: Math.random() * 100, s: Math.random() * 1.6 + 0.4, d: Math.random() * 5, t: 2 + Math.random() * 4 })), []);
  const streaks = useMemo(() => Array.from({ length: 7 }, (_, i) => ({ x: 30 + Math.random() * 40, d: i * 1.3 + Math.random() * 2, t: 3.5 + Math.random() * 3 })), []);

  const [l1, l2] = useMemo(() => {
    const w = (profile.heroHeadline || '').split(' ');
    const mid = Math.ceil(w.length / 2);
    return [w.slice(0, mid).join(' '), w.slice(mid).join(' ')];
  }, [profile.heroHeadline]);

  useGSAP(
    () => {
      // Ambient light drift (always running, like the reference)
      gsap.to('.glow-c', { opacity: 0.55, scale: 1.3, duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1 });

      // Mouse parallax on the light rig
      const qa = gsap.quickTo('.rig', 'x', { duration: 1.6, ease: 'power3' });
      const qb = gsap.quickTo('.rig', 'y', { duration: 1.6, ease: 'power3' });
      const move = (e) => { qa((e.clientX / innerWidth - 0.5) * -40); qb((e.clientY / innerHeight - 0.5) * -30); };
      window.addEventListener('pointermove', move);

      // Smooth depth exit while the next section layers over the hero.
      gsap.to('.hero-content', { yPercent: -16, opacity: 0, scale: 0.955, force3D: true, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.85 } });
      gsap.to('.rig', { opacity: 0.35, scale: 1.08, force3D: true, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 1.2 } });
      // The hero is sticky behind the page; hide it once fully covered to save GPU work
      ScrollTrigger.create({
        start: 0,
        end: () => innerHeight * 1.3,
        onLeave: () => gsap.set(root.current, { visibility: 'hidden' }),
        onEnterBack: () => gsap.set(root.current, { visibility: 'visible' }),
      });
      return () => window.removeEventListener('pointermove', move);
    },
    { scope: root }
  );

  // Intro once the preloader has finished
  useGSAP(
    () => {
      if (!ready) return;
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.fromTo('.rig', { opacity: 0, scale: 1.12, yPercent: -4 }, { opacity: 1, scale: 1, yPercent: 0, force3D: true, duration: 2.6, ease: 'power3.out' }, 0)
        .fromTo('.hero-line-a .w-in', { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, force3D: true, duration: 0.95, stagger: 0.035, ease: 'power4.out' }, 0.32)
        .fromTo('.hero-line-b .w-in', { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, force3D: true, duration: 0.95, stagger: 0.035, ease: 'power4.out' }, 0.52)
        .fromTo('.hero-fade', { y: 38, opacity: 0, scale: 0.985 }, { y: 0, opacity: 1, scale: 1, force3D: true, duration: 1.05, stagger: 0.14, ease: 'power4.out' }, 0.92)
        .fromTo('.arc-wrap path', { opacity: 0 }, { opacity: 1, duration: 1.4, stagger: 0.08, ease: 'power2.out' }, 0.55);
    },
    { scope: root, dependencies: [ready] }
  );

  return (
    <section id="home" ref={root} data-nav="dark" className="sticky top-0 h-[100svh] min-h-[640px] overflow-hidden bg-black">
      {/* ---------- Light rig ---------- */}
      <div className="rig absolute inset-[-6%] opacity-0">
        <div className="hero-glow glow-c bottom-[-30%] left-[35%] h-[50vh] w-[40vw] bg-[radial-gradient(closest-side,rgba(197,255,137,.16),transparent)] opacity-30" />
      </div>

      {/* stars */}
      <div className="pointer-events-none absolute inset-0">
        {stars.map((s, i) => (
          <span key={i} className="absolute rounded-full bg-white" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animation: `twinkle ${s.t}s ${s.d}s ease-in-out infinite`, opacity: 0.3 }} />
        ))}
      </div>

      {/* vertical guides + falling light streaks */}
      <div className="pointer-events-none absolute inset-0">
        {[44, 50, 56].map((x) => (
          <div key={x} className="grid-line" style={{ left: `${x}%`, top: '48%' }} />
        ))}
        {streaks.map((s, i) => (
          <span key={i} className="streak" style={{ left: `${s.x}%`, animationDuration: `${s.t}s`, animationDelay: `${s.d}s` }} />
        ))}
      </div>

      {/* corner arcs with travelling light */}
      <svg className="arc-wrap pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none">
        {[
          'M-10 170 L40 170 Q62 170 78 154 L170 62 Q186 46 210 46 L360 46',
          'M1450 170 L1400 170 Q1378 170 1362 154 L1270 62 Q1254 46 1230 46 L1080 46',
          'M-10 560 L70 560 Q92 560 108 544 L210 442',
          'M1450 560 L1370 560 Q1348 560 1332 544 L1230 442',
        ].map((d, i) => (
          <g key={i}>
            <path d={d} stroke="rgba(255,255,255,.12)" strokeWidth="1" />
            <path d={d} className="arc-path" stroke="url(#arcGrad)" strokeWidth="1.6" style={{ animationDelay: `${i * 1.6}s`, filter: 'drop-shadow(0 0 6px rgba(255,255,255,.8))' }} />
          </g>
        ))}
        <defs>
          <linearGradient id="arcGrad" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
        </defs>
      </svg>

      {/* ---------- Content ---------- */}
      <div className="hero-content relative z-10 flex h-full flex-col items-center justify-center px-5 text-center">
        <h1 className="hero-h h-display type-display max-w-[16ch] text-white sm:max-w-none">
          <SplitWords text={l1} className="hero-line-a block" wordClass="opacity-0" />
          <SplitWords text={l2} className="hero-line-b block" wordClass="opacity-0" />
        </h1>

        <p className="hero-fade type-lead mt-6 max-w-2xl leading-[1.3em] text-paper/60 opacity-0">
          {profile.heroGreeting || "Hi, I'm"} <span className="text-paper">{profile.name}</span> — {profile.heroSubline || 'a Full-Stack Developer building modern web applications, backend systems and practical AI integrations.'}
        </p>

        <div className="hero-fade mt-9 flex flex-wrap items-center justify-center gap-3 opacity-0">
          {profile.heroPrimaryCtaEnabled !== false && (
            <Magnetic>
              {(profile.heroPrimaryCtaUrl || '#contact').startsWith('#') ? (
                <button onClick={() => scrollToId(lenis, (profile.heroPrimaryCtaUrl || '#contact').slice(1))} className="inline-flex items-center justify-center rounded-2xl bg-white px-6 py-3.5 text-sm font-semibold text-ink transition hover:bg-paper active:scale-[0.98]">
                  {profile.heroPrimaryCta || "Let's Talk"}
                </button>
              ) : (
                <a href={profile.heroPrimaryCtaUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center rounded-2xl bg-white px-6 py-3.5 text-sm font-semibold text-ink transition hover:bg-paper active:scale-[0.98]">
                  {profile.heroPrimaryCta || "Let's Talk"}
                </a>
              )}
            </Magnetic>
          )}
          {profile.heroSecondaryCtaEnabled !== false && (
            <Magnetic>
              {(profile.heroSecondaryCtaUrl || '#projects').startsWith('#') ? (
                <button onClick={() => scrollToId(lenis, (profile.heroSecondaryCtaUrl || '#projects').slice(1))} className="btn-secondary">
                  {profile.heroSecondaryCta || 'Explore My Work'}
                </button>
              ) : (
                <a href={profile.heroSecondaryCtaUrl} target="_blank" rel="noreferrer" className="btn-secondary">
                  {profile.heroSecondaryCta || 'Explore My Work'}
                </a>
              )}
            </Magnetic>
          )}
        </div>

        {profile.heroResumeCtaEnabled !== false && (
          <div className="hero-fade absolute bottom-[11vh] opacity-0">
            <Magnetic>
              {profile.resumeUrl ? (
                <a
                  href={asset(profile.resumeUrl)}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-2xl bg-white px-6 py-3.5 text-sm font-semibold text-ink transition-all duration-300 hover:bg-paper active:scale-[0.98]"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ink/40 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-ink" />
                  </span>
                  <span>{profile.heroResumeCta || 'Download Resume'}</span>
                  <svg className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                </a>
              ) : (
                <button
                  onClick={() => scrollToId(lenis, 'about')}
                  title="Upload resume PDF in Admin"
                  className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-2xl bg-white px-6 py-3.5 text-sm font-semibold text-ink transition-all duration-300 hover:bg-paper active:scale-[0.98]"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ink/40 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-ink" />
                  </span>
                  <span>{profile.heroResumeCta || 'Download Resume'}</span>
                  <svg className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                </button>
              )}
            </Magnetic>
          </div>
        )}
      </div>

      {profile.available && (
        <div className="hero-fade label absolute bottom-[7.5vh] left-6 z-10 hidden items-center gap-2 text-paper/50 opacity-0 lg:flex lg:left-14">
          <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-lime" /></span>
          {profile.availabilityLabel || 'Available for work'}
        </div>
      )}
      <div className="hero-fade label absolute bottom-[7.5vh] right-6 z-10 hidden text-paper/50 opacity-0 lg:block lg:right-14">{profile.scrollLabel || 'Scroll ↓'}</div>
    </section>
  );
}
