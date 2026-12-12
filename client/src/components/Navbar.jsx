import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { useLenis, scrollToId } from '../lib/smooth';
import { useGo } from '../lib/transition';
import { Icons, Magnetic } from './ui';

export const getNav = (profile = {}) => [
  { id: 'home', label: profile.navHomeLabel || 'Home' },
  { id: 'services', label: profile.navServicesLabel || 'Services' },
  { id: 'projects', label: profile.navProjectsLabel || 'Projects' },
  { id: 'experience', label: profile.navExperienceLabel || 'Experience' },
  { id: 'about', label: profile.navAboutLabel || 'About' },
  { id: 'contact', label: profile.navContactLabel || 'Contact' },
];
export const NAV = getNav();

export default function Navbar({ profile = {}, logo = 'nafees', show = true }) {
  const lenis = useLenis();
  const go = useGo();
  const { pathname } = useLocation();
  const [light, setLight] = useState(false);
  const [active, setActive] = useState('home');
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const menu = useRef();
  const bar = useRef();
  const navigating = useRef(false);
  const navItems = getNav(profile);

  // Detect section under the navbar (light / dark) and the section in view.
  useEffect(() => {
    let last = window.scrollY, raf = 0;
    const check = () => {
      raf = 0;
      const y = window.scrollY;
      setHidden(navigating.current ? false : y > last && y > 300 && !open);
      last = y;
      const under = document.elementsFromPoint(window.innerWidth / 2, 36).find((el) => el.closest('[data-nav]'))?.closest('[data-nav]');
      setLight(under?.dataset.nav === 'light');
      const mid = document.elementFromPoint(window.innerWidth / 2, window.innerHeight * 0.45)?.closest('section[id]');
      if (mid) setActive(mid.id === 'keywords' || mid.id === 'stack' ? 'home' : mid.id);
    };
    const on = () => !raf && (raf = requestAnimationFrame(check));
    window.addEventListener('scroll', on, { passive: true });
    check();
    return () => window.removeEventListener('scroll', on);
  }, [pathname, open]);

  useEffect(() => {
    if (!bar.current) return;
    gsap.to(bar.current, { yPercent: show ? (hidden ? -140 : 0) : -140, duration: 0.7, ease: 'expo.out' });
  }, [hidden, show]);

  useEffect(() => {
    if (!menu.current) return;
    if (open) {
      lenis?.stop();
      gsap.timeline()
        .set(menu.current, { display: 'flex' })
        .fromTo(menu.current, { clipPath: 'inset(0 0 100% 0 round 0 0 40px 40px)' }, { clipPath: 'inset(0 0 0% 0 round 0 0 0px 0px)', duration: 0.8, ease: 'expo.inOut' })
        .fromTo(menu.current.querySelectorAll('.m-link'), { yPercent: 110 }, { yPercent: 0, stagger: 0.06, duration: 0.9, ease: 'expo.out' }, '-=0.35');
    } else {
      lenis?.start();
      gsap.to(menu.current, { clipPath: 'inset(0 0 100% 0 round 0 0 40px 40px)', duration: 0.6, ease: 'expo.inOut', onComplete: () => gsap.set(menu.current, { display: 'none' }) });
    }
  }, [open, lenis]);

  const nav = (id) => {
    setOpen(false);
    lenis?.start();
    if (pathname === '/') {
      setActive(id);
      navigating.current = true;
      setHidden(false);
      requestAnimationFrame(() => {
        scrollToId(lenis, id, {
          onComplete: () => {
            navigating.current = false;
            setHidden(false);
          },
        });
      });
    }
    else go(`/#${id}`, id === 'home' ? 'Home' : id[0].toUpperCase() + id.slice(1));
  };

  const pill = light ? 'border-black/[0.07] bg-paper-2/75 text-ink' : 'border-white/10 bg-white/[0.04] text-paper';

  return (
    <>
      <header ref={bar} className="fixed inset-x-0 top-0 z-[70] pt-4 sm:pt-5">
        <div className="container-x flex items-center justify-between gap-4">
          <a href="/#home" onClick={(e) => { e.preventDefault(); nav('home'); }} className={`px-1 py-2 transition-colors ${light && !open ? 'text-ink' : 'text-paper'}`}>
            <span className="text-2xl font-semibold tracking-tighter2 sm:text-3xl">{logo}</span>
          </a>

          <nav className={`hidden items-center gap-1 rounded-2xl border p-1.5 backdrop-blur-xl transition-colors duration-500 md:flex ${pill}`}>
            {navItems.map((l) => (
              <a
                key={l.id}
                href={`/#${l.id}`}
                onClick={(e) => { e.preventDefault(); nav(l.id); }}
                className={`btn-text relative ${
                  active === l.id && pathname === '/' ? (light ? 'bg-ink/[0.06] opacity-100' : 'bg-white/[0.08] opacity-100') : 'opacity-60 hover:opacity-100'
                }`}
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Magnetic className="hidden sm:inline-block">
              <a
                href="/#contact"
                onClick={(e) => { e.preventDefault(); nav('contact'); }}
                className={`btn-secondary ${pill}`}
              >
                {profile.navCtaLabel || 'Let’s Talk'}
              </a>
            </Magnetic>
            <button
              aria-label="Menu"
              onClick={() => setOpen((o) => !o)}
              className={`mr-1 flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-2xl border backdrop-blur-xl transition-all duration-300 active:scale-95 md:hidden ${
                open
                  ? 'border-white/30 bg-white text-ink'
                  : `${pill} hover:border-white/25 hover:bg-white/10`
              }`}
            >
              <span className={`h-[1.5px] w-4 rounded-full bg-current transition-transform duration-300 ${open ? 'translate-y-[3.75px] rotate-45' : ''}`} />
              <span className={`h-[1.5px] w-4 rounded-full bg-current transition-transform duration-300 ${open ? '-translate-y-[3.75px] -rotate-45' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <div ref={menu} className="fixed inset-0 z-[65] hidden flex-col justify-between overflow-y-auto bg-ink px-6 pb-8 pt-24 md:hidden">
        <div className="flex flex-col gap-2">
          {navItems.map((l) => (
            <a key={l.id} href={`/#${l.id}`} onClick={(e) => { e.preventDefault(); nav(l.id); }} className="overflow-hidden text-left">
              <span className="m-link h-display block text-4xl font-semibold leading-[1.15] text-paper">{l.label}</span>
            </a>
          ))}
        </div>

        <div className="mt-8 space-y-5">
          {profile.location && (
            <div>
              <div className="label text-paper/40">{profile.contactLocationLabel || 'Location'}</div>
              <div className="type-small mt-1 text-paper/85">{profile.location}</div>
            </div>
          )}

          {(profile.email || profile.phone) && (
            <div>
              <div className="label text-paper/40">{profile.footerContactLabel || 'Contacts'}</div>
              <div className="type-small mt-1 flex flex-col gap-1 text-paper/85">
                {profile.email && <a href={`mailto:${profile.email}`} className="hover:text-lime">{profile.email}</a>}
                {profile.phone && <a href={`https://wa.me/${profile.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="hover:text-lime">{profile.phone}</a>}
              </div>
            </div>
          )}

          <div className="flex gap-2.5 pt-1">
            {[
              profile.linkedin && ['linkedin', 'LinkedIn', profile.linkedin],
              profile.github && ['github', 'GitHub', profile.github],
              profile.instagram && ['instagram', 'Instagram', profile.instagram],
              profile.email && ['mail', 'Email', `mailto:${profile.email}`],
            ].filter(Boolean).map(([k, l, h]) => (
              <a key={k} href={h} target="_blank" rel="noreferrer" aria-label={l} className="btn-icon">
                {Icons[k]}
              </a>
            ))}
          </div>

          <a
            href="/#contact"
            onClick={(e) => { e.preventDefault(); nav('contact'); }}
            className="group relative mt-2 flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-white px-6 py-4 text-sm font-semibold text-ink transition-all duration-300 hover:bg-paper active:scale-[0.98]"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/60 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            <span className="relative">{profile.mobileCtaLabel || 'Start a project'}</span>
            <svg className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17L17 7" />
              <path d="M7 7h10v10" />
            </svg>
          </a>
        </div>
      </div>
    </>
  );
}
