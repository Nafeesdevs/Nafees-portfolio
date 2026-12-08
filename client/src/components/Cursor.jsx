import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/** Small dot cursor; grows into a labelled bubble over elements with data-cursor="Label". */
export default function Cursor() {
  const dot = useRef();
  const [label, setLabel] = useState('');
  const [enabled] = useState(() => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches);

  useEffect(() => {
    if (!enabled) return;
    const xTo = gsap.quickTo(dot.current, 'x', { duration: 0.45, ease: 'power3' });
    const yTo = gsap.quickTo(dot.current, 'y', { duration: 0.45, ease: 'power3' });
    const move = (e) => { xTo(e.clientX); yTo(e.clientY); };
    const over = (e) => {
      const t = e.target.closest?.('[data-cursor]');
      setLabel(t ? t.dataset.cursor : '');
      const link = e.target.closest?.('a,button,[role=button]');
      dot.current.dataset.hover = link && !t ? '1' : '0';
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerover', over);
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerover', over); };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={dot} className="cursor-dot group" style={{ mixBlendMode: label ? 'normal' : 'difference' }}>
      <div
        className={`-translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full transition-[width,height,background] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${
          label ? 'h-24 w-24 bg-lime text-ink' : 'h-2.5 w-2.5 bg-white group-data-[hover=1]:h-10 group-data-[hover=1]:w-10'
        }`}
      >
        <span className={`label type-meta font-medium transition-opacity duration-300 ${label ? 'opacity-100' : 'opacity-0'}`}>{label}</span>
      </div>
    </div>
  );
}
