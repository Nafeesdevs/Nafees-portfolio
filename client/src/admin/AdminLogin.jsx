import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { api, auth } from '../lib/api';

function HeroBackground() {
  const root = useRef();
  const stars = useMemo(() => Array.from({ length: 70 }, () => ({ x: Math.random() * 100, y: Math.random() * 100, s: Math.random() * 1.6 + 0.4, d: Math.random() * 5, t: 2 + Math.random() * 4 })), []);
  const streaks = useMemo(() => Array.from({ length: 7 }, (_, i) => ({ x: 30 + Math.random() * 40, d: i * 1.3 + Math.random() * 2, t: 3.5 + Math.random() * 3 })), []);

  useGSAP(
    () => {
      gsap.to('.glow-c', { opacity: 0.55, scale: 1.3, duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.fromTo('.rig', { opacity: 0, scale: 1.12, yPercent: -4 }, { opacity: 1, scale: 1, yPercent: 0, force3D: true, duration: 2.6, ease: 'power3.out' });
      gsap.fromTo('.arc-wrap path', { opacity: 0 }, { opacity: 1, duration: 1.4, stagger: 0.08, ease: 'power2.out', delay: 0.55 });

      const moveX = gsap.quickTo('.rig', 'x', { duration: 1.6, ease: 'power3' });
      const moveY = gsap.quickTo('.rig', 'y', { duration: 1.6, ease: 'power3' });
      const move = (e) => {
        moveX((e.clientX / innerWidth - 0.5) * -40);
        moveY((e.clientY / innerHeight - 0.5) * -30);
      };
      window.addEventListener('pointermove', move);
      return () => window.removeEventListener('pointermove', move);
    },
    { scope: root }
  );

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="rig absolute inset-[-6%] opacity-0">
        <div className="hero-glow glow-c bottom-[-30%] left-[35%] h-[50vh] w-[40vw] bg-[radial-gradient(closest-side,rgba(197,255,137,.16),transparent)] opacity-30" />
      </div>

      <div className="absolute inset-0">
        {stars.map((s, i) => (
          <span key={i} className="absolute rounded-full bg-white" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animation: `twinkle ${s.t}s ${s.d}s ease-in-out infinite`, opacity: 0.3 }} />
        ))}
      </div>

      <div className="absolute inset-0">
        {[44, 50, 56].map((x) => (
          <div key={x} className="grid-line" style={{ left: `${x}%`, top: '48%' }} />
        ))}
        {streaks.map((s, i) => (
          <span key={i} className="streak" style={{ left: `${s.x}%`, animationDuration: `${s.t}s`, animationDelay: `${s.d}s` }} />
        ))}
      </div>

      <svg className="arc-wrap absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none">
        {[
          'M-10 170 L40 170 Q62 170 78 154 L170 62 Q186 46 210 46 L360 46',
          'M1450 170 L1400 170 Q1378 170 1362 154 L1270 62 Q1254 46 1230 46 L1080 46',
          'M-10 560 L70 560 Q92 560 108 544 L210 442',
          'M1450 560 L1370 560 Q1348 560 1332 544 L1230 442',
        ].map((d, i) => (
          <g key={i}>
            <path d={d} stroke="rgba(255,255,255,.12)" strokeWidth="1" />
            <path d={d} className="arc-path" stroke="url(#adminArcGrad)" strokeWidth="1.6" style={{ animationDelay: `${i * 1.6}s`, filter: 'drop-shadow(0 0 6px rgba(255,255,255,.8))' }} />
          </g>
        ))}
        <defs>
          <linearGradient id="adminArcGrad" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export default function AdminLogin() {
  const page = useRef();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useGSAP(
    () => {
      const card = page.current?.querySelector('.login-card');
      if (!card) return;

      const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
      intro
        .fromTo(card, { y: 48, scale: 0.94, opacity: 0, rotateX: -8 }, { y: 0, scale: 1, opacity: 1, rotateX: 0, duration: 1.15, clearProps: 'transform' })
        .fromTo('.login-reveal', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.075 }, '-=0.72');

      gsap.to('.login-button', { boxShadow: '0 12px 38px rgba(197,255,137,.34)', duration: 2.2, ease: 'sine.inOut', repeat: -1, yoyo: true });

      const tiltX = gsap.quickTo(card, 'rotationY', { duration: 0.7, ease: 'power3.out' });
      const tiltY = gsap.quickTo(card, 'rotationX', { duration: 0.7, ease: 'power3.out' });
      const move = (e) => {
        const bounds = card.getBoundingClientRect();
        const x = (e.clientX - bounds.left) / bounds.width - 0.5;
        const y = (e.clientY - bounds.top) / bounds.height - 0.5;
        tiltX(x * 5);
        tiltY(y * -5);
      };
      const reset = () => { tiltX(0); tiltY(0); };
      card.addEventListener('pointermove', move);
      card.addEventListener('pointerleave', reset);
      return () => {
        card.removeEventListener('pointermove', move);
        card.removeEventListener('pointerleave', reset);
      };
    },
    { scope: page }
  );

  useEffect(() => {
    document.title = 'Admin · Sign in';
    if (auth.get()) api('/auth/me', { admin: true }).then(() => nav('/admin-side/dashboard', { replace: true })).catch(() => auth.clear());
  }, [nav]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      const { token } = await api('/auth/login', { method: 'POST', body: { email, password } });
      auth.set(token);
      nav('/admin-side/dashboard', { replace: true });
    } catch (x) {
      setErr(x.status === 401 ? 'Invalid email or password' : 'Cannot reach the server. Is the API running?');
    }
    setBusy(false);
  };

  return (
    <div ref={page} className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-5 font-sans text-paper [perspective:1200px]">
      <HeroBackground />
      <form onSubmit={submit} className="login-card glass relative w-full max-w-sm rounded-[28px] p-8 sm:p-9 [transform-style:preserve-3d] will-change-transform">
        <div className="login-reveal mb-8">
          <div className="text-xl font-semibold tracking-tighter2">Control room<sup className="ml-1 text-xs text-lime">✦</sup></div>
          <p className="mt-1 text-sm text-paper/50">Sign in to manage your portfolio.</p>
        </div>
        <div className="login-reveal">
          <label className="adm-label">Email</label>
          <input type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} className="login-input adm-input mb-4" />
        </div>
        <div className="login-reveal">
          <label className="adm-label">Password</label>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="login-input adm-input" />
        </div>
        {err && <p className="mt-4 text-sm text-red-300">{err}</p>}
        <button disabled={busy} className="login-button login-reveal btn-lime mt-7 w-full justify-center disabled:opacity-60">{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  );
}
