import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { asset } from '../lib/api';
import { SectionLabel, SplitWords, useReveal } from '../components/ui';

function TechCard({ t }) {
  return (
    <div
      className="group relative mx-auto flex aspect-square w-[clamp(88px,8vw,118px)] shrink-0 transform-gpu cursor-default items-center justify-center overflow-hidden rounded-[28px] border border-black/[0.08] bg-white/75 shadow-[inset_0_1px_0_rgba(255,255,255,.7),0_18px_45px_-30px_rgba(0,0,0,.3)] transition-[transform,border-color] duration-300 ease-out [backface-visibility:hidden] hover:-translate-y-1 hover:scale-[1.04] hover:border-black/15"
      style={{ backgroundImage: `radial-gradient(circle at 50% 38%, ${t.color || '#888'}2b, transparent 70%)` }}
      aria-label={t.name}
      title={t.name}
      tabIndex={0}
    >
      <div className="pointer-events-none absolute inset-[10%] rounded-xl border border-white/50 opacity-60" />
      {t.logo && <img src={asset(t.logo)} alt="" decoding="async" className="relative h-[44%] w-[44%] object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextSibling.style.display = 'block'; }} />}
      <span className="type-title-md relative font-semibold text-ink/70" style={{ display: t.logo ? 'none' : 'block' }}>{t.name?.[0]}</span>
    </div>
  );
}

function Column({ items, reverse, dur }) {
  // Repeat so each half is tall enough for a seamless loop, then duplicate.
  let base = [...items];
  while (items.length && base.length < 6) base = [...base, ...items];
  const list = [...base, ...base];
  return (
    <div className="marquee-wrap relative h-full overflow-hidden">
      <div className={`marquee-y flex flex-col gap-6 will-change-transform [backface-visibility:hidden] ${reverse ? 'reverse' : ''}`} style={{ '--dur': `${dur}s` }}>
        {list.map((t, i) => (
          <TechCard key={i} t={t} />
        ))}
      </div>
    </div>
  );
}

export default function TechStack({ profile, techs }) {
  const root = useRef();
  const displayTechs = techs;
  useReveal(root, [displayTechs.length]);
  const colA = displayTechs.filter((_, i) => i % 2 === 0);
  const colB = displayTechs.filter((_, i) => i % 2 === 1);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.fromTo(
        '.tech-visual',
        { y: 72, scale: 0.965, autoAlpha: 0 },
        { y: 0, scale: 1, autoAlpha: 1, force3D: true, duration: 1.45, ease: 'power4.out', scrollTrigger: { trigger: '.tech-visual', start: 'top 88%', once: true } }
      );
      gsap.to('.tech-copy', {
        yPercent: -7,
        force3D: true,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 1.15 },
      });
    },
    { scope: root, dependencies: [displayTechs.length] }
  );

  return (
    <section id="stack" ref={root} data-nav="light" className="relative z-30 -mt-[44px] overflow-hidden rounded-[28px] bg-paper text-ink ring-1 ring-inset ring-black/[0.06] sm:rounded-[44px]">
      <div className="container-x grid gap-12 py-20 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:py-0">
        <div className="tech-copy flex flex-col justify-center lg:py-[16vh]">
          <SectionLabel num="02" text={profile.techEyebrow || 'Tech stack I use'} dark={false} />
          <h2 className="h-display type-title-lg mt-8" data-split="scale">
            <SplitWords text={profile.techTitle} />
          </h2>
          <p className="type-body mt-7 max-w-md leading-relaxed text-ink/50" data-reveal>{profile.techText}</p>
          <div className="mt-10 flex items-center gap-6" data-reveal>
            <div className="h-display type-title-md">{String(displayTechs.length).padStart(2, '0')}</div>
            <div className="label whitespace-pre-line leading-relaxed text-ink/50">{profile.techCountLabel || 'Tools & technologies\nin daily rotation'}</div>
          </div>
          <div className="mt-10 flex flex-wrap gap-2" data-reveal>
            {[...new Set(displayTechs.map((t) => t.category).filter(Boolean))].map((c) => (
              <span key={c} className="type-small rounded-full border border-ink/10 px-3.5 py-1.5 text-ink/50">{c}</span>
            ))}
          </div>
        </div>

        {/* Two columns: left travels top → bottom, right travels bottom → top */}
        <div className="tech-visual relative h-[560px] overflow-hidden rounded-[28px] border border-black/[0.06] bg-black/[0.018] sm:h-[680px] lg:h-[100vh] lg:max-h-[980px]">
          <div
            className="pointer-events-none absolute inset-0 opacity-50"
            style={{ backgroundImage: 'linear-gradient(rgba(9,9,9,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(9,9,9,.045) 1px, transparent 1px)', backgroundSize: '34px 34px' }}
          />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(197,255,137,.13),transparent_38%)]" />
          <div className="relative mx-auto grid h-full w-full max-w-[420px] grid-cols-[max-content_max-content] justify-between px-2 sm:px-3 lg:px-4">
            <Column items={colA} reverse dur={Math.max(28, colA.length * 7.5)} />
            <Column items={colB} dur={Math.max(28, colB.length * 7.5)} />
          </div>
        </div>
      </div>
    </section>
  );
}
