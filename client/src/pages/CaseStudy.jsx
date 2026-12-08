import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { api, asset } from '../lib/api';
import { useData } from '../lib/data';
import { useGo } from '../lib/transition';
import { Arrow, SplitChars, SplitWords, useReveal } from '../components/ui';
import { Footer } from '../sections/Contact';

const pad = (n) => String(n).padStart(2, '0');

function ScrollShot({ src, className = '', aspect = 'aspect-[16/10]' }) {
  // A framed, tall screenshot that "scrolls" as the frame passes through the viewport
  return (
    <div className={`cs-shot group relative overflow-hidden rounded-[20px] bg-ink-3 ring-1 ring-white/10 ${aspect} ${className}`} data-cursor="Scroll">
      <img src={asset(src)} alt="" loading="lazy" className="cs-shot-img absolute left-0 top-0 w-full will-change-transform" />
    </div>
  );
}

export default function CaseStudy() {
  const { slug } = useParams();
  const data = useData();
  const go = useGo();
  const root = useRef();
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    setRes(null);
    api(`/projects/${slug}`)
      .then(setRes)
      .catch(() => {
        const list = data?.projects || [];
        const i = list.findIndex((p) => p.slug === slug);
        if (i === -1) setErr(data ? 'Project not found' : '');
        else setRes({ project: list[i], index: i, total: list.length, next: list[(i + 1) % list.length] });
      });
  }, [slug, data]);

  useReveal(root, [res?.project?._id]);

  useGSAP(
    () => {
      if (!res) return;
      const tl = gsap.timeline({ delay: 0.5 });
      tl.fromTo('.cs-title .c-in', { yPercent: 110 }, { yPercent: 0, stagger: 0.025, duration: 1.3, ease: 'expo.out' })
        .fromTo('.cs-fade', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.1, ease: 'expo.out' }, '-=1')
        .fromTo('.cs-hero', { y: 120, opacity: 0 }, { y: 0, opacity: 1, duration: 1.4, ease: 'expo.out' }, '-=1');

      // Hero image expands to full-bleed as you scroll
      gsap.fromTo('.cs-hero-frame', { width: '92%', borderRadius: 24 }, { width: '100%', borderRadius: 0, ease: 'none', scrollTrigger: { trigger: '.cs-hero', start: 'top 85%', end: 'top top', scrub: true } });
      gsap.fromTo('.cs-hero-img', { yPercent: -8, scale: 1.12 }, { yPercent: 8, scale: 1, ease: 'none', scrollTrigger: { trigger: '.cs-hero', start: 'top bottom', end: 'bottom top', scrub: true } });

      // Word-by-word reveals
      gsap.utils.toArray('.cs-scrub', root.current).forEach((el) => {
        gsap.fromTo(el.querySelectorAll('.kw'), { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 55%', scrub: 0.5 } });
      });

      // Screenshots scroll inside their frames
      gsap.utils.toArray('.cs-shot', root.current).forEach((frame) => {
        const img = frame.querySelector('.cs-shot-img');
        const run = () => gsap.fromTo(img, { y: 0 }, { y: () => -(img.offsetHeight - frame.offsetHeight), ease: 'none', scrollTrigger: { trigger: frame, start: 'top 85%', end: 'bottom 15%', scrub: 0.8, invalidateOnRefresh: true } });
        img.complete ? run() : img.addEventListener('load', () => { run(); ScrollTrigger.refresh(); }, { once: true });
      });
      gsap.utils.toArray('.cs-par', root.current).forEach((el, i) => {
        gsap.fromTo(el, { y: 80 * (i % 2 ? 1 : -0.4) }, { y: -80 * (i % 2 ? 1 : -0.4), ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
      });

      gsap.fromTo('.cs-quote-mark', { scale: 0, rotate: -40 }, { scale: 1, rotate: 0, duration: 1.2, ease: 'back.out(2)', scrollTrigger: { trigger: '.cs-quote-mark', start: 'top 85%' } });
      gsap.fromTo('.cs-next .c-in', { yPercent: 110 }, { yPercent: 0, stagger: 0.02, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.cs-next', start: 'top 85%' } });
      setTimeout(() => ScrollTrigger.refresh(), 600);
    },
    { scope: root, dependencies: [res?.project?._id] }
  );

  // floating preview image for "next project"
  const preview = useRef();
  const moveNext = (e) => {
    if (!preview.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    gsap.to(preview.current, { x: e.clientX - r.left, y: e.clientY - r.top, duration: 0.8, ease: 'power3.out' });
  };

  if (err) return <div className="flex h-screen flex-col items-center justify-center gap-6 bg-ink"><h1 className="h-display text-5xl">{err}</h1><a href="/" className="btn-primary" onClick={(e) => { e.preventDefault(); go('/', 'Home'); }}>Back home</a></div>;
  if (!res) return <div className="h-screen bg-ink" />;

  const { project: p, index, next } = res;
  const profile = data?.profile || {};
  const gallery = p.gallery || [];

  return (
    <main ref={root} key={p._id}>
      {/* ---------- Dark intro ---------- */}
      <section data-nav="dark" className="relative bg-ink pt-32 sm:pt-40">
        <div className="container-x">
          <div className="label cs-fade flex items-center justify-between text-paper/50">
            <a href="/#projects" onClick={(e) => { e.preventDefault(); go('/#projects', profile.projectsEyebrow || 'Selected work'); }} className="transition-colors hover:text-lime">← {profile.projectsViewAllLabel || 'All work'}</a>
            <span>Case study / {pad(index + 1)} · {p.year}</span>
          </div>
          <h1 className="cs-title h-display mt-10 text-[clamp(3.2rem,10.5vw,12rem)] leading-[0.9] text-paper">
            <SplitChars text={p.title} />
          </h1>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-10">
            <p className="cs-fade text-[17px] text-paper/50">{p.category}</p>
            {p.liveUrl && (
              <a href={p.liveUrl} target="_blank" rel="noreferrer" className="cs-fade link-line text-[17px] text-paper">Visit live site <Arrow /></a>
            )}
          </div>
        </div>
        <div className="cs-hero mt-12 flex justify-center pb-0">
          <div className="cs-hero-frame relative h-[56vw] max-h-[92vh] min-h-[320px] overflow-hidden" style={{ width: '92%' }}>
            <img src={asset(p.heroImage || p.coverImage)} alt={p.title} className="cs-hero-img h-full w-full object-cover" />
          </div>
        </div>
      </section>

      {/* ---------- Behind the work ---------- */}
      <section data-nav="light" className="relative z-10 -mt-10 rounded-[28px] bg-paper py-[14vh] text-ink sm:rounded-[44px]">
        <div className="container-x grid gap-14 lg:grid-cols-[0.8fr_1.4fr] lg:gap-24">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="label text-ink/50" data-reveal>{pad(1)} / The thinking</div>
            <h2 className="h-display mt-6 text-[clamp(3rem,5.4vw,5.6rem)] leading-[0.95]" data-split>
              <SplitWords text="Behind" className="block" />
              <span className="serif-i block"><SplitWords text="the work." /></span>
            </h2>
            <dl className="mt-12 divide-y divide-ink/10 border-y border-ink/10 text-[15px]">
              {[['Client', p.client], ['Year', p.year], ['Category', p.category]].filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="grid grid-cols-[110px_1fr] py-4" data-reveal><dt className="label text-ink/40">{k}</dt><dd>{v}</dd></div>
              ))}
              {!!p.whatIDid?.length && (
                <div className="grid grid-cols-[110px_1fr] py-4" data-reveal><dt className="label text-ink/40">What I did</dt><dd className="space-y-1">{p.whatIDid.map((w) => <div key={w}>{w}</div>)}</dd></div>
              )}
            </dl>
          </div>
          <div>
            <p className="cs-scrub text-[clamp(1.5rem,2.4vw,2.35rem)] font-medium leading-[1.3] tracking-tighter2">
              {(p.overview || '').split(' ').map((w, i) => <span key={i} className="kw">{w} </span>)}
            </p>
            <div className="mt-20 grid gap-12 md:grid-cols-2">
              {[['The challenge', 'Where it started.', p.started], ['The process', 'How we got there.', p.process]].filter(([, , t]) => t).map(([l, h, t]) => (
                <div key={l} data-reveal>
                  <div className="label text-ink/40">{l}</div>
                  <h3 className="mt-4 text-[26px] font-medium tracking-tighter2">{h}</h3>
                  <p className="mt-4 text-[16px] leading-[1.8] text-ink/60">{t}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- The full picture ---------- */}
      {gallery.length > 0 && (
        <section data-nav="dark" className="relative z-20 -mt-10 rounded-[28px] bg-ink py-[14vh] sm:rounded-[44px]">
          <div className="container-x">
            <div className="label text-paper/40" data-reveal>{pad(2)} / The outcome</div>
            <h2 className="h-display mt-6 text-[clamp(3rem,6vw,6.4rem)] leading-[0.95] text-paper/90" data-split>
              <SplitWords text="The full" /> <span className="serif-i text-sand"><SplitWords text="picture." /></span>
            </h2>
            <div className="mt-16 space-y-6 sm:space-y-10">
              <ScrollShot src={gallery[0]} aspect="aspect-[16/10] sm:aspect-[16/8]" />
              {gallery.length > 1 && (
                <div className="grid gap-6 sm:grid-cols-2 sm:gap-10">
                  {gallery.slice(1).map((g, i) => (
                    <div key={g + i} className="cs-par"><ScrollShot src={g} aspect="aspect-[4/5]" /></div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ---------- Made a difference ---------- */}
      {!!p.impact?.length && (
        <section data-nav="light" className="relative z-30 -mt-10 rounded-[28px] bg-paper py-[14vh] text-ink sm:rounded-[44px]">
          <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.4fr] lg:gap-24">
            <div>
              <div className="label text-ink/50" data-reveal>{pad(3)} / The results</div>
              <h2 className="h-display mt-6 text-[clamp(3rem,5.4vw,5.6rem)] leading-[0.95]" data-split>
                <SplitWords text="Made a" className="block" />
                <span className="serif-i block"><SplitWords text="difference." /></span>
              </h2>
            </div>
            <ul>
              {p.impact.map((m, i) => (
                <li key={i} className="group flex items-center justify-between border-b border-ink/10 py-6 text-[clamp(1.25rem,2vw,1.9rem)] tracking-tighter2" data-reveal data-delay={i * 0.05}>
                  <span className="flex items-center gap-6 transition-transform duration-500 group-hover:translate-x-3">
                    <span className="h-1.5 w-1.5 rounded-full bg-ink/30 transition-colors group-hover:bg-ink" />{m}
                  </span>
                  <span className="text-ink/30 transition-all duration-500 group-hover:rotate-45 group-hover:text-ink"><Arrow className="h-5 w-5" /></span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ---------- Quote ---------- */}
      {p.quote && (
        <section data-nav="dark" className="relative z-40 -mt-10 rounded-t-[28px] bg-ink py-[16vh] text-center sm:rounded-t-[44px]">
          <div className="container-x max-w-5xl">
            <div className="cs-quote-mark mx-auto font-serif text-[110px] leading-[0.5] text-lime">“</div>
            <p className="cs-scrub mt-10 text-[clamp(1.6rem,3.1vw,3rem)] font-medium leading-[1.22] tracking-tighter2">
              {p.quote.split(' ').map((w, i) => <span key={i} className="kw">{w} </span>)}
            </p>
            <div className="mt-12" data-reveal>
              <div className="text-[16px] text-paper">{p.quoteAuthor}</div>
              <div className="mt-1 text-[14px] text-lime/80">{p.quoteRole}</div>
            </div>
          </div>
        </section>
      )}

      {/* ---------- Next project ---------- */}
      {next && next.slug !== p.slug && (
        <section data-nav="dark" className="relative z-40 bg-ink pb-10 pt-[8vh]">
          <div className="container-x">
            <div className="label flex justify-between border-t border-white/10 pt-8 text-paper/40">
              <span>Keep exploring</span>
              <a href="/#projects" onClick={(e) => { e.preventDefault(); go('/#projects', profile.projectsEyebrow || 'Selected work'); }} className="transition-colors hover:text-lime">{profile.projectsViewAllLabel || 'All projects'} ↗</a>
            </div>
            <a href={`/work/${next.slug}`} onClick={(e) => { e.preventDefault(); go(`/work/${next.slug}`, next.title); }} onMouseMove={moveNext} className="cs-next group relative mt-14 block w-full text-left" data-cursor="Next">
              <div className="label text-lime">Next project / {pad(((index + 1) % (res.total || 1)) + 1)}</div>
              <div className="h-display mt-6 flex flex-wrap items-end gap-x-6 text-[clamp(2.8rem,8vw,9rem)] leading-[0.95] text-paper transition-colors duration-500 group-hover:text-paper/60">
                <SplitChars text={next.title} />
                <Arrow className="mb-[0.15em] h-[0.5em] w-[0.5em] text-lime transition-transform duration-500 group-hover:rotate-45" />
              </div>
              <div ref={preview} className="pointer-events-none absolute left-0 top-0 hidden lg:block" style={{ transform: 'translate(-50%,-50%)' }}>
                <div className="-ml-[165px] -mt-[110px] h-[220px] w-[330px] scale-50 overflow-hidden rounded-xl opacity-0 transition-[opacity,transform] duration-500 group-hover:scale-100 group-hover:opacity-100">
                  <img src={asset(next.coverImage)} alt="" className="h-full w-full object-cover" />
                </div>
              </div>
            </a>
          </div>
        </section>
      )}
      <Footer profile={profile} services={data?.services || []} />
    </main>
  );
}
