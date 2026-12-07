import { useEffect } from 'react';
import { reduceMotion } from '../lib/motion';

const SELECTOR = '.btn,.act,.pill,.tab,.sheetopt,.navlink';

/** Material-style ripple on any pressable element, via one delegated listener. */
export function useRipple(): void {
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (reduceMotion()) return;
      const el = (e.target as Element | null)?.closest<HTMLElement>(SELECTOR);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const s = Math.max(r.width, r.height) * 2;
      const d = document.createElement('span');
      d.className = 'ripple';
      d.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
      el.appendChild(d);
      const a = d.animate(
        [{ transform: 'scale(0)', opacity: 0.18 }, { transform: 'scale(1)', opacity: 0 }],
        { duration: 520, easing: 'ease-out' },
      );
      a.onfinish = () => d.remove();
    };
    document.addEventListener('pointerdown', onDown, { passive: true });
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);
}
