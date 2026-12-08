import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

const VALUE_COPY = {
  label: 'From idea to launch',
  intro: 'I build scalable full-stack products and AI-powered automation',
  keywords: ['Clear Product Direction', 'Intuitive Digital Experiences', 'Fast and Accessible Websites', 'Scalable Web Applications', 'Practical AI Integrations', 'Reliable Production Systems'],
  outro: 'that simplify workflows and help businesses grow.',
};

/**
 * Big statement whose words light up one by one as you scroll (scrubbed).
 * Keywords come from the admin panel; intro/outro sentences are editable too.
 */
export default function Keywords({ profile }) {
  const root = useRef();
  const text = useRef();
  const label = profile.keywordsLabel ?? VALUE_COPY.label;
  const intro = profile.keywordsIntro ?? VALUE_COPY.intro;
  const kws = Array.isArray(profile.keywords) ? profile.keywords : VALUE_COPY.keywords;
  const outro = profile.keywordsOutro ?? VALUE_COPY.outro;

  const tokens = useMemo(() => {
    const t = [];
    intro.split(' ').filter(Boolean).forEach((w) => t.push({ w, k: false }));
    outro.split(' ').filter(Boolean).forEach((w) => t.push({ w, k: false, o: true }));
    return t;
  }, [intro, outro]);

  useGSAP(
    () => {
      const words = gsap.utils.toArray('.kw', root.current);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set(words, { opacity: 1 });
      } else {
        gsap.fromTo(
          words,
          { opacity: 0.3 },
          {
            opacity: 1,
            stagger: { each: 0.085, from: 'start' },
            ease: 'none',
            scrollTrigger: {
              trigger: text.current,
              start: 'top 82%',
              end: 'bottom 42%',
              scrub: 0.6,
              invalidateOnRefresh: false,
            },
          }
        );
      }
      gsap.fromTo('.kw-label', { opacity: 0, y: 24, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, force3D: true, duration: 1.15, ease: 'power4.out', scrollTrigger: { trigger: root.current, start: 'top 78%', once: true } });
      gsap.fromTo('.marquee-x', { xPercent: 3 }, { xPercent: 0, duration: 1.4, ease: 'power4.out', scrollTrigger: { trigger: '.marquee-x', start: 'top 94%', once: true } });
    },
    { scope: root, dependencies: [intro, outro], revertOnUpdate: true }
  );

  return (
    <section id="keywords" ref={root} data-nav="dark" className="relative z-10 -mt-px overflow-hidden rounded-t-[28px] border-t border-white/10 bg-ink py-20 sm:rounded-t-[44px] sm:py-24 lg:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 rounded-t-[inherit] bg-[radial-gradient(60%_100%_at_50%_0%,rgba(255,255,255,.06),transparent)]" />
      <div className="container-x px-8 sm:px-16 md:px-24 lg:px-36 xl:px-48 2xl:px-56">
        <div className="mx-auto max-w-[1200px]">
          <p className="kw-label type-lead mb-6 font-bold tracking-wide text-lime-3">{label}</p>
          <p ref={text} className="kw-text break-words text-[clamp(2.1rem,4.5vw,4.25rem)] uppercase text-pretty font-semibold leading-[1.15] tracking-[-0.035em]">
            {tokens.map((t, i) => (
              <span key={i} className={`kw inline opacity-30 [will-change:opacity] ${t.o ? 'text-sand font-semibold' : 'text-paper'}`}>
                {t.w}{' '}
              </span>
            ))}
          </p>
        </div>
      </div>

      {/* Infinite keyword ticker */}
      {kws.length > 0 && (
        <div className="mask-x mt-16 overflow-hidden border-y border-white/[0.07] py-5 sm:mt-20">
          <div className="marquee-x flex w-max gap-10" style={{ '--dur': `${kws.length * 3.2}s` }}>
            {[...kws, ...kws].map((k, i) => (
              <span key={i} className="type-title-sm flex items-center gap-10 whitespace-nowrap font-medium tracking-tighter2 text-paper/25">
                {k}
                <span className="type-meta text-lime">✦</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
