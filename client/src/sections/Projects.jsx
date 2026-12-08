import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { asset } from '../lib/api';
import { useGo } from '../lib/transition';
import { useLenis } from '../lib/smooth';
import { Arrow, SplitWords, useReveal } from '../components/ui';

const pad = (n) => String(n).padStart(2, '0');

function Details({ p, i, total, onOpen }) {
  return (
    <div className="flex h-full flex-col justify-center">
      <div className="pd-in label mb-8 flex justify-between text-ink/50">
        <span>{pad(i + 1)} / {pad(total)}</span>
        <span>{p.year}</span>
      </div>
      <h3 className="pd-in h-display type-title-md leading-[0.98] text-ink">{p.title}</h3>
      <p className="pd-in type-body mt-5 text-ink/50">{p.category}</p>
      <p className="pd-in type-lead mt-7 line-clamp-3 max-w-[34rem] leading-[1.65] text-ink/50">{p.shortDesc}</p>
      <div className="pd-in type-meta mt-7 flex flex-wrap gap-x-4 gap-y-2 font-mono text-ink/50">
        {(p.tags || []).map((t, k) => (
          <span key={k} className="flex gap-4">{k > 0 && <span className="opacity-40">/</span>}{t}</span>
        ))}
      </div>
      <div className="pd-in mt-10">
        <a href={`/work/${p.slug}`} onClick={(e) => { e.preventDefault(); onOpen(); }} className="link-line text-ink">
          View case study <Arrow className="h-5 w-5" />
        </a>
      </div>
    </div>
  );
}

export default function Projects({ profile, projects }) {
  const root = useRef();
  const pin = useRef();
  const st = useRef();
  const go = useGo();
  const lenis = useLenis();
  const [active, setActive] = useState(0);
  const N = projects.length;
  const center = Math.floor((N - 1) / 2);
  useReveal(root, [N]);

  const open = (p) => go(`/work/${p.slug}`, p.title);

  useGSAP(
    () => {
      if (!N) return;
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        const vw = () => innerWidth / 100;
        const vh = () => innerHeight / 100;
        const slot = () => ({ x: 3.8 * vw(), y: 17 * vh(), w: 52.3 * vw(), h: 72 * vh() });
        const cards = gsap.utils.toArray('.pj-card', pin.current);
        const panels = gsap.utils.toArray('.pj-panel', pin.current);

        // Intro: curved row of small cards (like the inside of a cylinder)
        const intro = (i) => {
          const s = slot();
          const k = i - center;
          const scale = (18.5 * vw()) / s.w;
          const cx = 50 * vw() + k * 21 * vw();
          const cy = 60 * vh() + Math.abs(k) * 3.2 * vh();
          return { x: cx - s.w / 2, y: cy - s.h / 2, scale, rotateY: -k * 16, opacity: Math.abs(k) > 2 ? 0 : 1 };
        };
        // Strip: card i positioned for step j
        const strip = (i, j) => {
          const s = slot();
          return { x: s.x + (i - j) * (100 * vw() - s.x), y: s.y, scale: 1, rotateY: 0, opacity: 1 };
        };

        cards.forEach((c, i) => gsap.set(c, { width: slot().w, height: slot().h, transformOrigin: '50% 50%', ...intro(i) }));
        gsap.set(panels, { autoAlpha: 0 });

        const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
        // Phase 1 — intro row flattens into the strip, card 0 lands in the image slot
        tl.to('.pj-intro', { yPercent: -48, opacity: 0, scale: 0.97, force3D: true, duration: 0.65, ease: 'power3.in' }, 0);
        cards.forEach((c, i) => {
          tl.to(c, { x: () => strip(i, 0).x, y: () => strip(i, 0).y, scale: 1, rotateY: 0, opacity: 1, duration: 1 }, 0);
          tl.fromTo(c.querySelector('img'), { scale: 1.25 }, { scale: 1, duration: 1 }, 0);
        });
        tl.to(panels[0], { autoAlpha: 1, duration: 0.01 }, 0.6).fromTo(panels[0].querySelectorAll('.pd-in'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.35, ease: 'power3.out' }, 0.62);

        // Steps — slide the strip one project at a time, swap details
        for (let j = 1; j < N; j++) {
          cards.forEach((c, i) => {
            tl.to(c, { x: () => strip(i, j).x, duration: 1 }, j);
            if (i === j) tl.fromTo(c.querySelector('img'), { scale: 1.3 }, { scale: 1, duration: 1 }, j);
          });
          tl.to(panels[j - 1].querySelectorAll('.pd-in'), { y: -30, opacity: 0, stagger: 0.03, duration: 0.3, ease: 'power2.in' }, j)
            .set(panels[j - 1], { autoAlpha: 0 }, j + 0.4)
            .set(panels[j], { autoAlpha: 1 }, j + 0.5)
            .fromTo(panels[j].querySelectorAll('.pd-in'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.4, ease: 'power3.out' }, j + 0.55);
        }
        tl.to({}, { duration: 0.25 }); // small hold on the last project

        st.current = ScrollTrigger.create({
          trigger: pin.current,
          start: 'top top',
          end: () => `+=${(N + 0.25) * innerHeight * 0.9}`,
          pin: true,
          scrub: 1.15,
          animation: tl,
          invalidateOnRefresh: true,
          snap: { snapTo: (v) => { const t = v * (N + 0.25); return Math.min(N + 0.25, Math.round(t)) / (N + 0.25); }, duration: { min: 0.35, max: 0.85 }, delay: 0.12, ease: 'power3.inOut' },
          onUpdate: (self) => {
            const t = self.progress * (N + 0.25);
            setActive(Math.max(0, Math.min(N - 1, Math.round(t - 1))));
            gsap.set('.pj-progress', { scaleX: self.progress });
          },
        });
        return () => st.current?.kill();
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [N] }
  );

  const jump = (i) => {
    const s = st.current;
    if (!s) return;
    const y = s.start + ((s.end - s.start) * (i + 1)) / (N + 0.25);
    lenis ? lenis.scrollTo(y, { duration: 1.4 }) : window.scrollTo({ top: y, behavior: 'smooth' });
  };

  const TopBar = (
    <div className="label flex items-center justify-between text-ink/80">
      <div className="flex gap-6"><span>{profile.logoText?.toUpperCase()}®</span><span className="opacity-40">/</span><span>{profile.projectsEyebrow || 'Selected work'}</span></div>
      <a href="/work" onClick={(e) => { e.preventDefault(); go('/work', 'All work'); }} className="btn-text on-light normal-case tracking-normal font-sans">{profile.projectsViewAllLabel || 'View all projects'} <Arrow /></a>
    </div>
  );

  return (
    <section id="projects" ref={root} data-nav="light" className="relative z-50 -mt-[44px] rounded-[28px] bg-paper text-ink sm:rounded-[44px]">
      {/* ---------------- Desktop: pinned cinematic carousel ---------------- */}
      <div ref={pin} className="relative hidden h-screen overflow-hidden rounded-[44px] lg:block" style={{ perspective: '1800px' }}>
        <div className="absolute inset-x-0 top-[11vh] z-30 px-[5.3vw]">{TopBar}</div>

        <div className="pj-intro absolute inset-x-0 top-[22vh] z-10 text-center">
          <p className="type-body text-ink/50">{profile.projectsIntro || 'A collection of digital experiences'}</p>
          <h2 className="h-display type-display mt-4">
            {profile.projectsTitle} <span className="text-moss">{profile.projectsTitleMuted}</span>
          </h2>
        </div>

        {/* Cards (one element per project through every phase) */}
        <div className="absolute inset-0 z-20" style={{ transformStyle: 'preserve-3d' }}>
          {projects.map((p, i) => (
            <div
              key={p._id || i}
              className="pj-card absolute left-0 top-0 cursor-pointer overflow-hidden rounded-xl bg-ink-3 shadow-[0_30px_80px_-30px_rgba(0,0,0,.45)] will-change-transform"
              data-cursor="View"
              onClick={() => (i === active ? open(p) : jump(i))}
            >
              <img src={asset(p.coverImage)} alt={p.title} className="h-full w-full object-cover" />
            </div>
          ))}
        </div>

        {/* Detail panels */}
        <div className="absolute bottom-[14vh] right-[5.3vw] top-[17vh] z-20 w-[31vw]">
          {projects.map((p, i) => (
            <div key={p._id || i} className="pj-panel invisible absolute inset-0">
              <Details p={p} i={i} total={N} onOpen={() => open(p)} />
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="absolute inset-x-[5.3vw] bottom-[3.2vh] z-30">
          <div className="relative mb-3 h-px w-full bg-ink/10"><div className="pj-progress absolute inset-0 origin-left scale-x-0 bg-ink/60" /></div>
          <div className="label flex items-center justify-between text-ink/55">
            <span className="flex items-center gap-3">{pad(active + 1)} &nbsp; {profile.projectsScrollLabel || 'Scroll to explore'} <span className="animate-bounce">↓</span></span>
            <div className="flex items-center gap-3">
              {projects.map((_, i) => (
                <button key={i} aria-label={`Show project ${i + 1}`} aria-current={i === active ? 'true' : undefined} onClick={() => jump(i)} className={`btn-icon on-light rounded-full font-mono type-meta ${i === active ? '!border-ink !bg-ink !text-paper' : ''}`}>
                  {pad(i + 1)}
                </button>
              ))}
            </div>
            <span>{pad(N)} projects / one developer</span>
          </div>
        </div>
      </div>

      {/* ---------------- Mobile / tablet: stacked cards ---------------- */}
      <div className="container-x py-24 lg:hidden">
        {TopBar}
        <div className="mt-14 text-center">
          <p className="type-small text-ink/50" data-reveal>{profile.projectsIntro || 'A collection of digital experiences'}</p>
          <h2 className="h-display type-title-lg mt-3" data-split="cascade">
            <SplitWords text={profile.projectsTitle} /> <SplitWords text={profile.projectsTitleMuted} wordClass="text-moss" />
          </h2>
        </div>
        <div className="mt-14 space-y-16">
          {projects.map((p, i) => (
            <article key={p._id || i} data-reveal>
              <a href={`/work/${p.slug}`} onClick={(e) => { e.preventDefault(); open(p); }} className="block w-full overflow-hidden rounded-2xl">
                <img src={asset(p.coverImage)} alt={p.title} className="aspect-[3/2] w-full object-cover" loading="lazy" />
              </a>
              <div className="mt-6">
                <Details p={p} i={i} total={N} onOpen={() => open(p)} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
