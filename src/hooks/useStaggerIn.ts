import { RefObject, useEffect } from 'react';
import { animate } from '../lib/motion';

/** Staggered entrance for a list item on mount and whenever `key` changes. */
export function useStaggerIn(ref: RefObject<HTMLElement>, index: number, key: number): void {
  useEffect(() => {
    if (ref.current) {
      animate(ref.current, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], {
        duration: 340, delay: index * 45, fill: 'backwards',
      });
    }
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
}
