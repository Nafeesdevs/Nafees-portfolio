import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

const VALUE_COPY = {
  label: 'From idea to launch',
  intro: 'I help founders and growing businesses create',
  keywords: ['Clear Product Direction', 'Intuitive Digital Experiences', 'Fast and Accessible Websites', 'Scalable Web Applications', 'Practical AI Integrations', 'Reliable Production Systems'],
  outro: 'Every project is shaped around real users, clear business goals and long-term maintainability.',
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
    kws.forEach((kw, i) => {
      const sep = i === kws.length - 1 ? '.' : i === kws.length - 2 ? ' &' : ',';
      const parts = kw.split(' ');
      parts.forEach((p, j) => t.push({ w: j === parts.length - 1 ? p + (sep === ' &' ? '' : sep) : p, k: true }));
      if (sep === ' &') t.push({ w: '&', k: false });
    });
    outro.split(' ').filter(Boolean).forEach((w) => t.push({ w, k: false, o: true }));
    return t;
  }, [intro, outro, kws.join('|')]);

  useGSAP(
    () => {
      const words = gsap.utils.toArray('.kw', root.current);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set(words, { opacity: 1 });
      } else {
        gsap.to(words, {
          opacity: 1,
          stagger: { each: 0.085, from: 'start' },
          ease: 'none',
          scrollTrigger: {
            trigger: text.current,
            start: 'top 82%',
            end: 'bottom 42%',
            scrub: 1.2,
            invalidateOnRefresh: false,
          },
        });
      }
      gsap.fromTo('.kw-label', { opacity: 0, y: 24, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, force3D: true, duration: 1.15, ease: 'power4.out', scrollTrigger: { trigger: root.current, start: 'top 78%', once: true } });
      gsap.fromTo('.marquee-x', { xPercent: 3 }, { xPercent: 0, duration: 1.4, ease: 'power4.out', scrollTrigger: { trigger: '.marquee-x', start: 'top 94%', once: true } });
    },
    { scope: root, dependencies: [tokens.length] }
  );

  return (
    <section id="keywords" ref={root} data-nav="dark" className="relative z-10 -mt-px rounded-t-[28px] border-t border-white/10 bg-ink py-20 sm:rounded-t-[44px] sm:py-24 lg:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 rounded-t-[inherit] bg-[radial-gradient(60%_100%_at_50%_0%,rgba(255,255,255,.06),transparent)]" />
      <div className="container-x px-8 sm:px-16 md:px-24 lg:px-36 xl:px-48 2xl:px-56">
        <div className="mx-auto max-w-[1200px]">
          <p className="kw-label type-lead mb-6 font-bold tracking-wide text-lime-3">{label}</p>
          <p ref={text} className="kw-text text-[clamp(2.15rem,4.5vw,4.25rem)] text-pretty font-semibold leading-[1.18] tracking-[-0.035em]">
            {tokens.map((t, i) => (
              <span key={i} className={`kw inline opacity-30 [will-change:opacity] ${t.k ? 'font-bold text-paper' : t.o ? 'text-sand' : 'text-paper/95'}`}>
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
