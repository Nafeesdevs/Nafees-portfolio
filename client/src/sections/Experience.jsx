import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { SplitWords, useReveal } from '../components/ui';

export default function Experience({ profile, experience }) {
  const root = useRef();
  useReveal(root, [experience.length]);

  useGSAP(
    () => {
      gsap.fromTo('.xp-fill', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.xp-list', start: 'top 72%', end: 'bottom 58%', scrub: 0.8 } });
      gsap.utils.toArray('.xp-row', root.current).forEach((row) => {
        gsap.fromTo(row.querySelectorAll('.xp-in'), { y: 46, scale: 0.98, opacity: 0 }, { y: 0, scale: 1, opacity: 1, force3D: true, duration: 1.15, stagger: 0.08, ease: 'power4.out', scrollTrigger: { trigger: row, start: 'top 84%', once: true } });
        ScrollTrigger_toggle(row);
      });
    },
    { scope: root, dependencies: [experience.length] }
  );

  return (
    <section id="experience" ref={root} data-nav="dark" className="relative z-40 -mt-[44px] rounded-b-[28px] bg-ink pb-[16vh] pt-[18vh] sm:rounded-b-[44px]">
      <div className="container-x">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.25fr]">
          <div>
            <div className="label flex gap-5" data-reveal><span className="text-lime">05 /</span><span className="text-paper/85">{profile.experienceEyebrow || 'Experience'}</span></div>
          </div>
          <h2 className="h-display type-display" data-split="depth">
            <SplitWords text={profile.experienceTitle || 'Where I’ve'} /> <span className="serif-i text-sand"><SplitWords text={profile.experienceTitleAccent || 'been.'} /></span>
          </h2>
        </div>

        <div className="xp-list relative mt-20 lg:mt-28">
          <div className="absolute bottom-0 left-[7px] top-0 w-px bg-white/10 lg:left-[calc(44.4%-1px)]">
            <div className="xp-fill h-full w-full origin-top bg-lime" />
          </div>
          {experience.map((e, i) => (
            <div key={e._id || i} className="xp-row group relative grid gap-4 pb-16 pl-10 lg:grid-cols-[1fr_1.25fr] lg:gap-20 lg:pl-0">
              <span className="xp-dot absolute left-0 top-2 h-[15px] w-[15px] rounded-full border border-white/20 bg-ink transition-colors duration-500 lg:left-[calc(44.4%-8px)]" />
              <div className="xp-in lg:pr-16 lg:text-right">
                <div className="label text-paper/45">{e.period}</div>
                <div className="type-small mt-3 text-paper/60">{e.company}{e.location ? ` · ${e.location}` : ''}</div>
                {e.current && <span className="type-meta mt-4 inline-flex rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-lime">{profile.experienceCurrentLabel || 'Current'}</span>}
              </div>
              <div className="lg:pl-6">
                <h3 className="xp-in type-title-sm font-medium leading-[1.05] tracking-tighter2 text-paper transition-colors duration-500 group-hover:text-lime">{e.role}</h3>
                <p className="xp-in type-body mt-4 max-w-xl leading-[1.75] text-paper/60">{e.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Light up a row's dot when it reaches the middle of the screen
function ScrollTrigger_toggle(row) {
  gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 60%', toggleActions: 'play none none reverse' } }).to(row.querySelector('.xp-dot'), {
    backgroundColor: '#c5ff89',
    borderColor: '#c5ff89',
    boxShadow: '0 0 0 6px rgba(197,255,137,.12)',
    duration: 0.4,
  });
}
