import { ReactNode, RefObject, useEffect, useRef } from 'react';
import { animate } from '../../lib/motion';

/** Close on outside press or Escape while `open`. */
export function useDismiss(open: boolean, close: () => void, ref: RefObject<HTMLElement>): void {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close, ref]);
}

/** Popover panel that eases in when mounted. */
export function MenuPanel({ children, className = '', label }: { children: ReactNode; className?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) {
      animate(ref.current, [{ opacity: 0, transform: 'translateY(-6px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 160 });
    }
  }, []);
  return (
    <div ref={ref} role="menu" aria-label={label} className={`absolute z-30 bg-white rounded-xl shadow-xl p-1 flex flex-col ${className}`}>
      {children}
    </div>
  );
}
