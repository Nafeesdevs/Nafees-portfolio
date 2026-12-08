import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { useLenis, scrollToId } from '../lib/smooth';
import { useGo } from '../lib/transition';
import { Magnetic } from './ui';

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
    if (pathname === '/') {
      setActive(id);
      navigating.current = true;
      setHidden(false);
      scrollToId(lenis, id, {
        onComplete: () => {
          navigating.current = false;
          setHidden(false);
        },
      });
    }
    else go(`/#${id}`, id === 'home' ? 'Home' : id[0].toUpperCase() + id.slice(1));
  };

  const pill = light ? 'border-black/[0.07] bg-paper-2/75 text-ink' : 'border-white/10 bg-white/[0.04] text-paper';

  return (
    <>
      <header ref={bar} className="fixed inset-x-0 top-0 z-[70] pt-4 sm:pt-5">
        <div className="container-x flex items-center justify-between gap-4">
          <a href="/#home" onClick={(e) => { e.preventDefault(); nav('home'); }} className={`btn-secondary ${pill}`}>
            <span className="type-subhead font-semibold tracking-tighter2">
              {logo}
              <sup className="type-meta ml-0.5 text-lime-3">✦</sup>
            </span>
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
              className={`btn-icon flex-col gap-1.5 md:hidden ${open ? 'border-white/10 bg-white/5 text-paper' : pill}`}
            >
              <span className={`h-px w-5 bg-current transition-transform duration-500 ${open ? 'translate-y-[3.5px] rotate-45' : ''}`} />
              <span className={`h-px w-5 bg-current transition-transform duration-500 ${open ? '-translate-y-[3.5px] -rotate-45' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <div ref={menu} className="fixed inset-0 z-[65] hidden flex-col justify-between bg-ink px-6 pb-10 pt-28 md:hidden">
        <div className="flex flex-col gap-1">
          {navItems.map((l, i) => (
            <a key={l.id} href={`/#${l.id}`} onClick={(e) => { e.preventDefault(); nav(l.id); }} className="flex items-baseline gap-4 overflow-hidden text-left">
              <span className="m-link label text-lime">0{i + 1}</span>
              <span className="m-link h-display type-display-xl text-paper">{l.label}</span>
            </a>
          ))}
        </div>
        <a href="/#contact" onClick={(e) => { e.preventDefault(); nav('contact'); }} className="btn-primary w-full justify-center">
          {profile.mobileCtaLabel || 'Start a project'}
        </a>
      </div>
    </>
  );
}
