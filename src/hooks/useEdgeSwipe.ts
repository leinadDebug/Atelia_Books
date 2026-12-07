import { useEffect, useRef } from 'react';

interface Handlers {
  enabled: () => boolean;
  onDrag: (dx: number) => void;
  onEnd: (dx: number, velocity: number) => void;
  onCancel: () => void;
}

/** Left-edge (≤22px) rightward swipe — opens the drawer on the list, goes back on the detail. */
export function useEdgeSwipe(handlers: Handlers): void {
  const ref = useRef(handlers);
  ref.current = handlers;

  useEffect(() => {
    let es: { x: number; y: number; t0: number; mode: null | 'x' | 'no'; dx: number } | null = null;

    const onStart = (e: TouchEvent) => {
      if (!ref.current.enabled()) {
        es = null;
        return;
      }
      const t = e.touches[0];
      es = t.clientX <= 22 ? { x: t.clientX, y: t.clientY, t0: performance.now(), mode: null, dx: 0 } : null;
    };
    const onMove = (e: TouchEvent) => {
      if (!es) return;
      const t = e.touches[0];
      const dx = t.clientX - es.x;
      const dy = t.clientY - es.y;
      if (!es.mode && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
        es.mode = dx > 0 && Math.abs(dx) > Math.abs(dy) ? 'x' : 'no';
      }
      if (es.mode === 'x') {
        es.dx = dx;
        ref.current.onDrag(dx);
        if (e.cancelable) e.preventDefault();
      }
    };
    const onEnd = () => {
      if (!es || es.mode !== 'x') {
        es = null;
        return;
      }
      const v = es.dx / Math.max(1, performance.now() - es.t0);
      ref.current.onEnd(es.dx, v);
      es = null;
    };
    const onCancel = () => {
      if (es && es.mode === 'x') ref.current.onCancel();
      es = null;
    };

    document.addEventListener('touchstart', onStart, { passive: true });
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd, { passive: true });
    document.addEventListener('touchcancel', onCancel, { passive: true });
    return () => {
      document.removeEventListener('touchstart', onStart);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onEnd);
      document.removeEventListener('touchcancel', onCancel);
    };
  }, []);
}
