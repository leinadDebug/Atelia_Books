import { RefObject, useEffect, useRef } from 'react';
import { animate } from '../lib/motion';

/** Fade/slide a panel in whenever `key` changes (skips the first render). Attach the returned ref to the panel. */
export function usePanelSwap<T extends HTMLElement>(key: string): RefObject<T> {
  const ref = useRef<T>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (ref.current) {
      animate(ref.current, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 280 });
    }
  }, [key]);
  return ref;
}
