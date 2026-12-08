import { createContext, useCallback, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';

const Ctx = createContext(() => {});

/** Page transition: a dark panel with rounded edge sweeps up, route changes, panel leaves. */
export function TransitionProvider({ children }) {
  const panel = useRef();
  const navigate = useNavigate();
  const busy = useRef(false);

  const go = useCallback(
    (to, label = '') => {
      if (busy.current) return;
      busy.current = true;
      const el = panel.current;
      el.querySelector('[data-t-label]').textContent = label;
      gsap
        .timeline({ onComplete: () => (busy.current = false) })
        .set(el, { display: 'flex', yPercent: 100 })
        .to(el, { yPercent: 0, duration: 0.75, ease: 'expo.inOut' })
        .fromTo(el.querySelector('[data-t-label]'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, '-=0.3')
        .add(() => {
          navigate(to);
          window.scrollTo(0, 0);
        })
        .to(el, { yPercent: -100, duration: 0.85, ease: 'expo.inOut', delay: 0.25 })
        .set(el, { display: 'none' });
    },
    [navigate]
  );

  return (
    <Ctx.Provider value={go}>
      {children}
      <div ref={panel} className="fixed inset-0 z-[90] hidden items-center justify-center bg-ink" style={{ borderRadius: '0' }}>
        <div className="absolute inset-x-0 -top-px h-px bg-lime/40" />
        <span data-t-label className="h-display text-4xl text-paper sm:text-6xl" />
      </div>
    </Ctx.Provider>
  );
}

export const useGo = () => useContext(Ctx);
