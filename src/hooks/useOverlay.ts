import { RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { buzz } from '../lib/motion';

export interface Overlay {
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Follow the finger: px offset along the overlay's axis (x: -size..0, y: 0..size). */
  dragTo: (px: number) => void;
  size: () => number;
  panelRef: RefObject<HTMLDivElement>;
  scrimRef: RefObject<HTMLDivElement>;
}

/** Shared state + imperative drag helpers for the side drawer (x) and bottom sheet (y). */
export function useOverlay(axis: 'x' | 'y'): Overlay {
  const [open, setOpenState] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);

  const size = useCallback(() => {
    const p = panelRef.current;
    return (axis === 'x' ? p?.offsetWidth : p?.offsetHeight) || 300;
  }, [axis]);

  const setOpen = useCallback((o: boolean) => {
    const p = panelRef.current;
    const s = scrimRef.current;
    p?.classList.remove('dragging');
    s?.classList.remove('dragging');
    if (p) p.style.transform = '';
    if (s) s.style.opacity = '';
    flushSync(() => setOpenState(o));
    document.body.style.overflow = o ? 'hidden' : '';
    if (o) buzz(6);
  }, []);

  const dragTo = useCallback(
    (px: number) => {
      const p = panelRef.current;
      const s = scrimRef.current;
      if (!p) return;
      const sz = size();
      const v = axis === 'x' ? Math.max(-sz, Math.min(0, px)) : px;
      p.classList.add('dragging');
      s?.classList.add('dragging');
      p.style.transform = `translate${axis === 'x' ? 'X' : 'Y'}(${v}px)`;
      if (s) s.style.opacity = String(Math.max(0, Math.min(1, 1 - Math.abs(v) / sz)));
    },
    [axis, size],
  );

  return { open, setOpen, dragTo, size, panelRef, scrimRef };
}

/** Drag an open panel toward its closed edge to dismiss it (left for the drawer, down for the sheet). */
export function usePanelDrag(ov: Overlay, axis: 'x' | 'y'): void {
  const { panelRef, open, dragTo, setOpen, size } = ov;

  useEffect(() => {
    const el = panelRef.current;
    if (!el || !open) return;

    let start: number | null = null;
    let crossStart = 0;
    let t0 = 0;
    let lock: 'main' | 'cross' | null = null;
    let cur = 0;
    let closingV = 0;

    const onDown = (e: PointerEvent) => {
      start = axis === 'x' ? e.clientX : e.clientY;
      crossStart = axis === 'x' ? e.clientY : e.clientX;
      t0 = performance.now();
      lock = null;
      cur = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (start == null) return;
      const d = (axis === 'x' ? e.clientX : e.clientY) - start;
      const c = (axis === 'x' ? e.clientY : e.clientX) - crossStart;
      if (!lock && (Math.abs(d) > 8 || Math.abs(c) > 8)) {
        lock = Math.abs(d) > Math.abs(c) * (axis === 'x' ? 1.2 : 1) ? 'main' : 'cross';
        if (lock === 'main') el.setPointerCapture(e.pointerId);
      }
      if (lock === 'main') {
        cur = axis === 'x' ? Math.min(0, d) : d > 0 ? d : d * 0.2; // rubber-band the wrong way
        closingV = (axis === 'x' ? -d : d) / Math.max(1, performance.now() - t0);
        dragTo(cur);
      }
    };
    const onEnd = () => {
      if (start == null) return;
      if (lock === 'main') {
        const shouldClose = Math.abs(cur) > size() * 0.3 || closingV > 0.5;
        setOpen(!shouldClose);
      }
      start = null;
      lock = null;
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onEnd);
    el.addEventListener('pointercancel', onEnd);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onEnd);
      el.removeEventListener('pointercancel', onEnd);
    };
  }, [axis, open, panelRef, dragTo, setOpen, size]);
}
