import { useRef } from 'react';
import { useData } from '../lib/data';
import { asset } from '../lib/api';
import { useGo } from '../lib/transition';
import { Arrow, SplitChars, useReveal } from '../components/ui';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Footer } from '../sections/Contact';

export default function Work() {
  const data = useData();
  const go = useGo();
  const root = useRef();
  useReveal(root, [data?.projects?.length]);
  useGSAP(() => {
    gsap.fromTo('.wk-title .c-in', { yPercent: 110 }, { yPercent: 0, stagger: 0.03, duration: 1.3, ease: 'expo.out', delay: 0.5 });
  }, { scope: root, dependencies: [!!data] });

  if (!data) return <div className="h-screen bg-paper" />;
  const { projects, profile, services } = data;

  return (
    <main ref={root}>
      <section data-nav="light" className="relative z-10 rounded-b-[28px] bg-paper pb-[12vh] pt-36 text-ink sm:rounded-b-[44px]">
        <div className="container-x">
          <div className="label flex justify-between text-ink/50">
            <a href="/" onClick={(e) => { e.preventDefault(); go('/', profile.navHomeLabel || 'Home'); }} className="transition-colors hover:text-ink">← {profile.navHomeLabel || 'Home'}</a>
            <span>{String(projects.length).padStart(2, '0')} projects</span>
          </div>
          <h1 className="wk-title h-display mt-10 text-[clamp(3.4rem,11vw,12rem)] leading-[0.9]">
            <SplitChars text={profile.projectsTitle || 'Selected'} wordClass="-mr-[.08em] pr-[.08em]" /> <span className="inline-block align-[.1em] font-mono text-[.66em] font-medium uppercase tracking-[-0.07em] text-moss"><SplitChars text={profile.projectsTitleMuted || 'work.'} /></span>
          </h1>
          <div className="mt-20 grid gap-x-8 gap-y-16 md:grid-cols-2">
            {projects.map((p, i) => (
              <a key={p._id || i} href={`/work/${p.slug}`} onClick={(e) => { e.preventDefault(); go(`/work/${p.slug}`, p.title); }} className={`group text-left ${i % 2 ? 'md:mt-28' : ''}`} data-reveal data-cursor="View">
                <div className="overflow-hidden rounded-2xl bg-ink-3">
                  <img src={asset(p.coverImage)} alt={p.title} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-105" />
                </div>
                <div className="mt-5 flex items-start justify-between gap-6">
                  <div>
                    <div className="label text-ink/40">{String(i + 1).padStart(2, '0')} · {p.year}</div>
                    <h2 className="mt-2 text-[clamp(1.6rem,2.6vw,2.4rem)] font-medium tracking-tighter2">{p.title}</h2>
                    <p className="mt-1 text-ink/50">{p.category}</p>
                  </div>
                  <span className="mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink/15 transition-all duration-500 group-hover:rotate-45 group-hover:bg-ink group-hover:text-paper"><Arrow /></span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
      <Footer profile={profile} services={services} />
    </main>
  );
}
