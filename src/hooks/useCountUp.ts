import { useEffect, useState } from 'react';
import { reduceMotion } from '../lib/motion';

/** Eases a number from 0 to `target`. Change `runKey` to replay. */
export function useCountUp(target: number, runKey = 0, duration = 850): number {
  const [value, setValue] = useState(() => (reduceMotion() ? target : 0));

  useEffect(() => {
    if (reduceMotion()) {
      setValue(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      setValue(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, runKey, duration]);

  return value;
}
