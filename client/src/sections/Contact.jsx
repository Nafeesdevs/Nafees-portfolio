import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { api } from '../lib/api';
import { Icons, SplitChars, useReveal, Arrow, Magnetic } from '../components/ui';
import { useLenis, scrollToId } from '../lib/smooth';
import { getNav } from '../components/Navbar';

function Clock() {
  const [t, setT] = useState('');
  useEffect(() => {
    const f = () => setT(new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }));
    f();
    const id = setInterval(f, 15000);
    return () => clearInterval(id);
  }, []);
  return <span>{t} IST</span>;
}

export function Footer({ profile, services = [] }) {
  const root = useRef();
  const lenis = useLenis();
  useGSAP(
    () => {
      gsap.fromTo('.ft-big .c-in', { yPercent: 110, rotateX: -18 }, { yPercent: 0, rotateX: 0, force3D: true, stagger: 0.04, duration: 1.35, ease: 'power4.out', scrollTrigger: { trigger: '.ft-big', start: 'top 96%', once: true } });
    },
    { scope: root }
  );
  const isValidHref = (u) => typeof u === 'string' && /^(https?:\/\/|mailto:)/i.test(u.trim());
  const socials = [
    isValidHref(profile.linkedin) && ['linkedin', 'LinkedIn', profile.linkedin.trim()],
    isValidHref(profile.github) && ['github', 'GitHub', profile.github.trim()],
    isValidHref(profile.instagram) && ['instagram', 'Instagram', profile.instagram.trim()],
    profile.email && ['mail', 'Email', `mailto:${profile.email.trim()}`],
  ].filter(Boolean);
  const navItems = getNav(profile);
  if (profile.footerVisible === false) return null;

  return (
    <footer ref={root} data-nav="dark" className="relative overflow-hidden bg-ink pt-20">
      <div className="container-x">
        <div className="grid gap-12 border-t border-white/10 pt-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="type-subhead font-semibold tracking-tighter2">{profile.logoText}<sup className="type-meta text-lime">✦</sup></div>
            <div className="mt-2 text-sm font-medium text-paper/85">{profile.name}</div>
            <div className="text-xs text-lime">{profile.footerRole || profile.aboutRole || 'Full-Stack Developer'}</div>
            <p className="type-small mt-4 max-w-xs leading-relaxed text-paper/60">{profile.footerText}</p>
            <button onClick={() => scrollToId(lenis, 'contact')} className="btn-primary mt-7">{profile.footerBookCta || 'Book a free consultation'}</button>
          </div>
          <div>
            <div className="label mb-5 text-paper/35">{profile.footerNavigateLabel || 'Navigate'}</div>
            <ul className="type-small space-y-3 text-paper/85">
              {navItems.map((n) => <li key={n.id}><a href={`#${n.id}`} onClick={(e) => { e.preventDefault(); scrollToId(lenis, n.id); }} className="transition-colors hover:text-lime">{n.label}</a></li>)}
            </ul>
          </div>
          <div>
            <div className="label mb-5 text-paper/35">{profile.footerServicesLabel || 'Services'}</div>
            <ul className="type-small space-y-3 text-paper/85">
              {services.slice(0, 6).map((s) => <li key={s._id || s.title}>{s.title}</li>)}
            </ul>
          </div>
          <div>
            <div className="label mb-5 text-paper/35">{profile.footerContactLabel || 'Get in touch'}</div>
            <ul className="type-small space-y-3 text-paper/85">
              {profile.email && <li><a href={`mailto:${profile.email}`} className="hover:text-lime transition-colors">{profile.email}</a></li>}
              {profile.phone && <li><a href={`https://wa.me/${profile.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="hover:text-lime transition-colors">{profile.phone}</a></li>}
              <li className="text-paper/40">{profile.location}</li>
            </ul>
            <div className="mt-6 flex gap-2">
              {socials.map(([k, l, h]) => (
                <a key={k} href={h} target="_blank" rel="noreferrer" aria-label={l} className="btn-icon">{Icons[k]}</a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="ft-big h-display type-display-xl mt-20 select-none overflow-hidden whitespace-nowrap px-2 text-center leading-[0.78] text-paper/25">
        <SplitChars text={(profile.name || 'Nafees').split(' ').slice(-1)[0].toUpperCase()} />
      </div>

      <div className="container-x label flex flex-col gap-3 border-t border-white/10 py-6 text-paper/40 sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} {profile.name}. All rights reserved.</span>
        <span className="flex items-center gap-6">
          <Clock />
          <a href="#home" onClick={(e) => { e.preventDefault(); scrollToId(lenis, 'home'); }} className="transition-colors hover:text-lime">{profile.footerBackTopLabel || 'Back to top ↑'}</a>
        </span>
      </div>
    </footer>
  );
}

export default function Contact({ profile, services = [] }) {
  const root = useRef();
  useReveal(root, []);
  const stars = useMemo(() => Array.from({ length: 44 }, () => ({ x: Math.random() * 100, y: Math.random() * 100, s: Math.random() * 1.3 + 0.35, d: Math.random() * 5, t: 3 + Math.random() * 5 })), []);
  const streaks = useMemo(() => Array.from({ length: 4 }, (_, i) => ({ x: 18 + Math.random() * 64, d: i * 2.2 + Math.random() * 2, t: 5.5 + Math.random() * 3 })), []);
  const [form, setForm] = useState({ name: '', email: '', subject: '', phone: '', service: '', message: '', website: '' });
  const [state, setState] = useState({ status: 'idle', msg: '' });

  useGSAP(
    () => {
      gsap.fromTo('.ct-title .c-in', { yPercent: 115, rotateX: -18, rotateZ: 1.5, transformOrigin: '0% 100%' }, { yPercent: 0, rotateX: 0, rotateZ: 0, force3D: true, stagger: 0.018, duration: 1.25, ease: 'power4.out', scrollTrigger: { trigger: '.ct-title', start: 'top 88%', once: true } });
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.to('.contact-glow-primary', { opacity: 0.72, xPercent: 8, yPercent: -6, scale: 1.18, duration: 7, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.to('.contact-glow-secondary', { opacity: 0.5, xPercent: -10, yPercent: 8, scale: 1.25, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.to('.contact-orb', { x: 12, y: -24, rotation: 18, duration: 5.8, stagger: { each: 0.75, from: 'random' }, ease: 'sine.inOut', yoyo: true, repeat: -1 });

      const rig = root.current.querySelector('.contact-rig');
      const moveX = gsap.quickTo(rig, 'x', { duration: 1.8, ease: 'power3.out' });
      const moveY = gsap.quickTo(rig, 'y', { duration: 1.8, ease: 'power3.out' });
      const move = (e) => {
        const bounds = root.current.getBoundingClientRect();
        moveX(((e.clientX - bounds.left) / bounds.width - 0.5) * -26);
        moveY(((e.clientY - bounds.top) / Math.min(bounds.height, innerHeight) - 0.5) * -18);
      };
      const reset = () => { moveX(0); moveY(0); };
      root.current.addEventListener('pointermove', move);
      root.current.addEventListener('pointerleave', reset);
      return () => {
        root.current?.removeEventListener('pointermove', move);
        root.current?.removeEventListener('pointerleave', reset);
      };
    },
    { scope: root }
  );

  const submit = async (e) => {
    e.preventDefault();
    if (state.status === 'sending') return;
    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      setState({ status: 'error', msg: 'Please fill in all required fields.' });
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setState({ status: 'error', msg: 'Please enter a valid email address.' });
      return;
    }
    setState({ status: 'sending', msg: '' });
    try {
      await api('/messages', { method: 'POST', body: form });
      setState({ status: 'sent', msg: profile.contactSuccessMessage || 'Thanks! Your message is in — I’ll reply within 24 hours.' });
      setForm({ name: '', email: '', subject: '', phone: '', service: '', message: '', website: '' });
    } catch (err) {
      setState({ status: 'error', msg: err.message || 'Something went wrong. Please email me directly.' });
    }
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const input = 'type-body w-full border-b border-white/15 bg-transparent py-4 text-paper placeholder:text-paper/40 outline-none transition-colors focus:border-lime';

  return (
    <section id="contact" ref={root} data-nav="dark" className="relative z-50 -mt-[44px] overflow-hidden bg-ink pt-[16vh]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[1100px] overflow-hidden">
        <div className="contact-rig absolute inset-[-4%] transform-gpu will-change-transform">
          <div className="contact-glow-primary absolute -left-[5%] top-[9%] h-[55vw] max-h-[720px] w-[55vw] max-w-[720px] rounded-full bg-[radial-gradient(closest-side,rgba(197,255,137,.12),transparent)] opacity-35 blur-[90px]" />
          <div className="contact-glow-secondary absolute -right-[8%] top-[32%] h-[44vw] max-h-[600px] w-[44vw] max-w-[600px] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,.075),transparent)] opacity-25 blur-[110px]" />
          <span className="contact-orb absolute left-[12%] top-[38%] h-16 w-16 rounded-full border border-white/[0.08] bg-white/[0.018] shadow-[inset_0_1px_0_rgba(255,255,255,.08),0_0_40px_rgba(197,255,137,.04)] backdrop-blur-xl" />
          <span className="contact-orb absolute right-[16%] top-[22%] h-9 w-9 rounded-full border border-lime/10 bg-lime/[0.018] shadow-[0_0_32px_rgba(197,255,137,.07)] backdrop-blur-xl" />
          <span className="contact-orb absolute bottom-[16%] left-[46%] h-12 w-12 rounded-full border border-white/[0.07] bg-white/[0.015] backdrop-blur-xl" />
        </div>
        <div className="absolute inset-0">
          {stars.map((s, i) => (
            <span key={i} className="absolute rounded-full bg-white" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animation: `twinkle ${s.t}s ${s.d}s ease-in-out infinite`, opacity: 0.22 }} />
          ))}
        </div>
        {[28, 50, 72].map((x) => <div key={x} className="grid-line opacity-45" style={{ left: `${x}%` }} />)}
        {streaks.map((s, i) => (
          <span key={i} className="streak opacity-40" style={{ left: `${s.x}%`, animationDuration: `${s.t}s`, animationDelay: `${s.d}s` }} />
        ))}
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 1000" preserveAspectRatio="xMidYMid slice" fill="none">
          {[
            'M-20 220 L80 220 Q106 220 124 202 L250 76 Q268 58 294 58 L430 58',
            'M1460 220 L1360 220 Q1334 220 1316 202 L1190 76 Q1172 58 1146 58 L1010 58',
            'M-20 790 L100 790 Q126 790 144 772 L250 666',
            'M1460 790 L1340 790 Q1314 790 1296 772 L1190 666',
          ].map((d, i) => (
            <g key={i}>
              <path d={d} stroke="rgba(255,255,255,.075)" strokeWidth="1" />
              <path d={d} className="arc-path" stroke="url(#contactArcGrad)" strokeWidth="1.25" style={{ animationDelay: `${1.2 + i * 1.7}s`, opacity: 0.55, filter: 'drop-shadow(0 0 5px rgba(197,255,137,.5))' }} />
            </g>
          ))}
          <defs>
            <linearGradient id="contactArcGrad" x1="0" x2="1">
              <stop offset="0" stopColor="#c5ff89" stopOpacity="0" />
              <stop offset="1" stopColor="#fff" stopOpacity=".8" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <div className="container-x relative z-10">
        <div className="label flex gap-5" data-reveal><span className="text-lime">07 /</span><span className="text-paper/85">{profile.contactEyebrow || 'Contact'}</span></div>
        <h2 className="ct-title h-display type-display-xl mt-10 leading-[0.95]">
          <SplitChars text={profile.contactTitle || "Let's Build Something"} className="block" />
          <span className="serif-i block text-lime"><SplitChars text={profile.contactTitleItalic || 'Great Together.'} /></span>
        </h2>

        <div className="mt-20 grid gap-16 pb-10 lg:grid-cols-[1fr_1.2fr] lg:gap-24">
          <div data-reveal>
            <p className="type-lead max-w-md leading-relaxed text-paper/60">{profile.contactIntro || "Have a project in mind or an opportunity to discuss? Let's connect and turn your ideas into meaningful digital solutions."}</p>
            {profile.email && (
              <a href={`mailto:${profile.email}`} className="group type-title-sm mt-10 inline-flex items-center gap-4 font-medium tracking-tighter2">
                <span className="link-line">{profile.email}</span>
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-lime text-ink transition-transform duration-500 group-hover:rotate-45"><Arrow className="h-5 w-5" /></span>
              </a>
            )}
            <div className="type-small mt-12 space-y-4 text-paper/60">
              {profile.phone && (
                <div className="flex gap-6">
                  <span className="label w-24 text-paper/30">{profile.contactPhoneLabel || 'Phone'}</span>
                  <a href={`https://wa.me/${profile.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="hover:text-lime transition-colors">
                    {profile.phone}
                  </a>
                </div>
              )}
              {profile.location && <div className="flex gap-6"><span className="label w-24 text-paper/30">{profile.contactLocationLabel || 'Based in'}</span>{profile.location}</div>}
              <div className="flex gap-6"><span className="label w-24 text-paper/30">{profile.contactTimeLabel || 'Local time'}</span><Clock /></div>
            </div>
          </div>

          {profile.contactFormVisible !== false && (
          <form onSubmit={submit} noValidate className="contact-glass glass relative rounded-[28px] p-6 sm:p-10" data-reveal>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} className="absolute -left-[9999px] h-px w-px opacity-0" aria-hidden="true" />
            <div className="grid gap-2 sm:grid-cols-2 sm:gap-8">
              <input required name="name" autoComplete="name" placeholder={profile.contactNamePlaceholder || 'Your name'} value={form.name} onChange={set('name')} className={input} />
              <input required type="email" name="email" autoComplete="email" placeholder={profile.contactEmailPlaceholder || 'Email address'} value={form.email} onChange={set('email')} className={input} />
              <input required name="subject" placeholder={profile.contactSubjectPlaceholder || 'Subject'} value={form.subject} onChange={set('subject')} className={input} />
              <input type="tel" name="phone" inputMode="tel" autoComplete="tel" placeholder={profile.contactPhonePlaceholder || 'Phone number (optional)'} value={form.phone} onChange={set('phone')} className={input} />
            </div>
            <div className="mt-8">
              <div className="label mb-4 text-paper/40">{profile.contactInterestLabel || 'I’m interested in'}</div>
              <div className="flex flex-wrap gap-2">
                {services.slice(0, 8).map((s) => (
                  <button type="button" key={s._id || s.title} aria-pressed={form.service === s.title} onClick={() => setForm((f) => ({ ...f, service: f.service === s.title ? '' : s.title }))}
                    className="btn-chip">
                    {s.title}
                  </button>
                ))}
              </div>
            </div>
            <textarea required rows={4} placeholder={profile.contactMessagePlaceholder || 'Tell me about your project…'} value={form.message} onChange={set('message')} className={`${input} mt-6 resize-none`} />
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <Magnetic>
                <button disabled={state.status === 'sending'} className="btn-primary disabled:opacity-60">
                  {state.status === 'sending' ? (profile.contactSendingLabel || 'Sending…') : (profile.contactSubmitLabel || 'Send message')} <Arrow />
                </button>
              </Magnetic>
              {state.msg && <p className={`type-small ${state.status === 'error' ? 'text-red-300' : 'text-lime'}`}>{state.msg}</p>}
            </div>
          </form>
          )}
        </div>
      </div>
      <Footer profile={profile} services={services} />
    </section>
  );
}

