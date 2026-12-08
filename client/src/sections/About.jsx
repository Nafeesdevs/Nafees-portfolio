import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { asset } from '../lib/api';
import { Icons, SplitWords, useReveal, Arrow, Magnetic } from '../components/ui';

export default function About({ profile }) {
  const root = useRef();
  useReveal(root, [profile.aboutBio]);

  useGSAP(
    () => {
      gsap.fromTo('.ab-frame', { clipPath: 'inset(100% 0% 0% 0% round 28px)', y: 50 }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', y: 0, force3D: true, duration: 1.55, ease: 'power4.inOut', scrollTrigger: { trigger: '.ab-frame', start: 'top 84%', once: true } });
      gsap.fromTo('.ab-img', { yPercent: -10, scale: 1.22 }, { yPercent: 10, scale: 1.08, force3D: true, ease: 'none', scrollTrigger: { trigger: '.ab-frame', start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
      gsap.fromTo('.ab-bio .kw', { opacity: 0.13, y: 7 }, { opacity: 1, y: 0, force3D: true, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.ab-bio', start: 'top 82%', end: 'bottom 52%', scrub: 0.75 } });
    },
    { scope: root, dependencies: [profile.photo, profile.aboutBio] }
  );

  const socials = [
    profile.linkedin && { k: 'linkedin', label: 'LinkedIn', href: profile.linkedin },
    profile.github && { k: 'github', label: 'GitHub', href: profile.github },
    profile.email && { k: 'mail', label: 'Email', href: `mailto:${profile.email}` },
    profile.instagram && { k: 'instagram', label: 'Instagram', href: profile.instagram },
  ].filter(Boolean);

  return (
    <section id="about" ref={root} data-nav="light" className="relative z-[60] -mt-[44px] rounded-[28px] bg-paper py-[16vh] text-ink sm:rounded-[44px]">
      <div className="container-x">
        <div className="label mb-14 flex gap-5 lg:mb-20" data-reveal><span>06 /</span><span className="text-ink/60">{profile.aboutEyebrow || 'About me'}</span></div>
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
          {/* Photo */}
          <div className="relative lg:sticky lg:top-28 lg:self-start">
            <div className="ab-frame relative aspect-[4/5] overflow-hidden rounded-[28px] bg-ink-3" data-cursor={profile.name?.split(' ')[0] || 'Hello'}>
              {profile.photo && <img src={asset(profile.photo)} alt={profile.name} className="ab-img h-full w-full object-cover" />}
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/60 to-transparent p-6 text-paper">
                <div>
                  <div className="type-subhead font-medium tracking-tighter2">{profile.name}</div>
                  <div className="type-small text-paper/85">{profile.location}</div>
                </div>
                {profile.available && (
                  <span className="glass type-meta flex items-center gap-2 rounded-full px-3 py-1.5">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime" /> Available
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Copy */}
          <div>
            <h2 className="h-display type-display" data-split="wave">
              <SplitWords text={profile.aboutTitle} /> <span className="serif-i"><SplitWords text={profile.aboutTitleAccent || 'me.'} /></span>
            </h2>
            <p className="type-body mt-6 text-ink/50" data-reveal>{profile.aboutRole}</p>

            <p className="ab-bio type-title-sm mt-12 font-medium leading-[1.25] tracking-tighter2">
              {(profile.aboutBio || '').split(' ').map((w, i) => <span key={i} className="kw">{w} </span>)}
            </p>
            <p className="type-body mt-8 max-w-2xl leading-[1.8] text-ink/50" data-reveal>{profile.aboutLong}</p>

            {!!profile.stats?.length && (
              <div className="mt-14 grid grid-cols-3 gap-6 border-y border-ink/10 py-8">
                {profile.stats.map((s, i) => (
                  <div key={i} data-reveal data-delay={i * 0.08}>
                    <div className="h-display type-title-md">{s.value}</div>
                    <div className="type-small mt-1 text-ink/50">{s.label}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-14">
              <div className="label mb-6 text-ink/50" data-reveal>{profile.aboutListLabel || 'What I do'}</div>
              <ul>
                {(profile.whatIDo || []).map((w, i) => (
                  <li key={i} className="type-subhead group flex items-center justify-between border-b border-ink/10 py-5" data-reveal data-delay={i * 0.05}>
                    <span className="flex items-center gap-5 transition-transform duration-500 group-hover:translate-x-2">
                      <span className="type-meta font-mono text-ink/30">{String(i + 1).padStart(2, '0')}</span>
                      {w}
                    </span>
                    <span className="text-ink/30 transition-all duration-500 group-hover:rotate-45 group-hover:text-ink"><Arrow /></span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-12 flex flex-wrap gap-3" data-reveal>
              {socials.map((s) => (
                <Magnetic key={s.k}>
                  <a href={s.href} target={s.k === 'mail' ? undefined : '_blank'} rel="noreferrer" className="btn-secondary on-light">
                    {Icons[s.k]} {s.label}
                  </a>
                </Magnetic>
              ))}
              {profile.resumeUrl && (
                <a href={asset(profile.resumeUrl)} target="_blank" rel="noreferrer" className="btn-primary">{profile.downloadCvLabel || 'Download CV'} <Arrow /></a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
