import { RefObject, useEffect, useRef } from 'react';
import { EASE, buzz } from '../lib/motion';

interface Options {
  targetRef: RefObject<HTMLElement>;
  indicatorRef: RefObject<HTMLDivElement>;
  enabled: () => boolean;
  onRefresh: () => void;
}

/** Pull the list down from the top to refresh; the list follows the finger with resistance. */
export function usePullToRefresh(options: Options): void {
  const opt = useRef(options);
  opt.current = options;

  useEffect(() => {
    let pt: { x: number; y: number; pull: number; active: boolean } | null = null;

    const reset = () => {
      const t = opt.current.targetRef.current;
      const i = opt.current.indicatorRef.current;
      if (!t || !i) return;
      t.style.transition = `transform .4s ${EASE}`;
      t.style.transform = '';
      i.style.transition = '';
      i.style.opacity = '0';
      i.style.transform = 'translateY(-44px)';
      i.classList.remove('spin');
      window.setTimeout(() => {
        t.style.transition = '';
        i.style.cssText = '';
      }, 420);
    };

    const onStart = (e: TouchEvent) => {
      if (!opt.current.enabled() || window.scrollY > 0) {
        pt = null;
        return;
      }
      const t = e.touches[0];
      if (t.clientX <= 22) {
        pt = null;
        return;
      }
      pt = { x: t.clientX, y: t.clientY, pull: 0, active: false };
    };
    const onMove = (e: TouchEvent) => {
      if (!pt) return;
      const t = e.touches[0];
      const dy = t.clientY - pt.y;
      const dx = t.clientX - pt.x;
      if (!pt.active) {
        if (dy > 8 && dy > Math.abs(dx) && window.scrollY <= 0) pt.active = true;
        else if (Math.abs(dx) > 10 || dy < -8) {
          pt = null;
          return;
        } else return;
      }
      const target = opt.current.targetRef.current;
      const ind = opt.current.indicatorRef.current;
      if (!target || !ind) return;
      pt.pull = Math.min(110, dy * 0.45);
      target.style.transition = 'none';
      target.style.transform = `translateY(${pt.pull}px)`;
      ind.style.transition = 'none';
      ind.style.opacity = String(Math.min(1, pt.pull / 50));
      ind.style.transform = `translateY(${pt.pull - 44}px) rotate(${pt.pull * 4}deg)`;
    };
    const onEnd = () => {
      if (!pt || !pt.active) {
        pt = null;
        return;
      }
      const p = pt.pull;
      pt = null;
      const target = opt.current.targetRef.current;
      const ind = opt.current.indicatorRef.current;
      if (!target || !ind) return;
      if (p >= 64) {
        buzz(10);
        target.style.transition = `transform .35s ${EASE}`;
        target.style.transform = 'translateY(56px)';
        ind.style.transition = `transform .35s ${EASE}`;
        ind.style.transform = 'translateY(12px)';
        ind.classList.add('spin');
        window.setTimeout(() => {
          reset();
          opt.current.onRefresh();
        }, 1000);
      } else {
        reset();
      }
    };

    document.addEventListener('touchstart', onStart, { passive: true });
    document.addEventListener('touchmove', onMove, { passive: true });
    document.addEventListener('touchend', onEnd, { passive: true });
    return () => {
      document.removeEventListener('touchstart', onStart);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onEnd);
    };
  }, []);
}
