import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { SplitWords, useReveal, Arrow } from '../components/ui';
import { useLenis, scrollToId } from '../lib/smooth';

export default function Services({ profile, services }) {
  const root = useRef();
  const lenis = useLenis();
  useReveal(root, [services.length]);

  useGSAP(
    () => {
      gsap.utils.toArray('.svc-row', root.current).forEach((row) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 88%' } });
        tl.fromTo(row.querySelector('.svc-line'), { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: 'expo.inOut' })
          .fromTo(row.querySelectorAll('.svc-in'), { y: 38, scale: 0.985, opacity: 0 }, { y: 0, scale: 1, opacity: 1, force3D: true, duration: 1.05, ease: 'power4.out', stagger: 0.07 }, '-=0.9');
      });
      // left column subtle parallax while list scrolls
      gsap.to('.svc-glow', { yPercent: 55, force3D: true, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
      gsap.to('.svc-copy', { yPercent: -7, force3D: true, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 1.1 } });
    },
    { scope: root, dependencies: [services.length] }
  );

  return (
    <section id="services" ref={root} data-nav="dark" className="relative z-20 -mt-[44px] overflow-clip rounded-b-[28px] bg-ink-2 pb-[14vh] pt-[18vh] sm:rounded-b-[44px]">
      <div className="svc-glow pointer-events-none absolute -left-40 top-0 h-[50vh] w-[50vw] rounded-full bg-lime/[0.04] blur-[120px]" />
      <div className="container-x grid gap-14 lg:grid-cols-[1fr_1.25fr] lg:gap-20">
        <div className="svc-copy lg:sticky lg:top-32 lg:self-start">
          <div className="section-kicker" data-reveal>
            <span className="text-lime">03 /</span>
            <span className="text-paper/85">{profile.servicesEyebrow || 'What I can build for you'}</span>
          </div>
          <h2 className="h-display type-title-lg mt-8 leading-[1] text-paper" data-split="fold">
            <SplitWords text={profile.servicesTitle} className="block" />
            <SplitWords text={profile.servicesTitleMuted} className="block text-sand" />
          </h2>
          <p className="type-body mt-8 max-w-[26rem] leading-[1.75] text-paper/60" data-reveal>{profile.servicesText}</p>
        </div>

        <div>
          {services.map((s, i) => (
            <div key={s._id || i} className="svc-row group relative">
              <div className="svc-line h-px w-full origin-left bg-white/10" />
              <div className="relative flex gap-5 py-8 transition-[padding] duration-500 sm:gap-8 sm:py-9 lg:hover:pl-4">
                <div className="pointer-events-none absolute inset-0 -z-0 origin-bottom scale-y-0 rounded-2xl bg-white/[0.025] transition-transform duration-500 group-hover:scale-y-100" />
                <span className="svc-in label relative mt-2 w-6 shrink-0 text-lime/80 transition-colors group-hover:text-lime">{String(i + 1).padStart(2, '0')}</span>
                <div className="relative flex-1">
                  <h3 className="svc-in type-subhead font-medium tracking-tighter2 text-paper">{s.title}</h3>
                  <p className="svc-in type-body mt-3 max-w-xl leading-[1.75] text-paper/60">{s.description}</p>
                </div>
                <span className="svc-in relative mt-1 hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 text-paper/40 transition-all duration-500 group-hover:rotate-45 group-hover:border-lime group-hover:bg-lime group-hover:text-ink sm:flex">
                  <Arrow />
                </span>
              </div>
            </div>
          ))}
          <div className="h-px w-full bg-white/10" />
        </div>
      </div>

      <div className="container-x mt-16 lg:mt-24" data-reveal>
        <a
          href="#contact"
          onClick={(e) => { e.preventDefault(); scrollToId(lenis, 'contact'); }}
          className="group grid w-full items-center gap-8 py-9 text-left sm:grid-cols-[1fr_auto] sm:py-11"
        >
          <span className="type-lead text-paper/85 transition-colors duration-300 group-hover:text-paper">
            {profile.servicesBottomText || 'Have something else in mind? Tell me about it.'}
          </span>
          <span className="type-lead flex items-center justify-between gap-8 border-b border-white/20 pb-3 font-medium text-paper transition-colors duration-300 group-hover:border-lime group-hover:text-lime sm:min-w-[280px]">
            {profile.servicesBottomCta || 'Let’s find the right direction'}
            <Arrow className="h-5 w-5 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:rotate-45" />
          </span>
        </a>
      </div>
    </section>
  );
}
