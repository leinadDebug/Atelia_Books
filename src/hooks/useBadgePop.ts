import { RefObject, useEffect, useRef } from 'react';
import { animate } from '../lib/motion';

/** Bounce a status badge whenever its status changes. */
export function useBadgePop(ref: RefObject<HTMLElement>, status: string): void {
  const prev = useRef(status);
  useEffect(() => {
    if (prev.current !== status && ref.current) {
      animate(ref.current, [
        { transform: 'scale(.6)', opacity: 0 },
        { transform: 'scale(1.15)', opacity: 1 },
        { transform: 'scale(1)' },
      ], { duration: 380 });
    }
    prev.current = status;
  }, [status, ref]);
}
