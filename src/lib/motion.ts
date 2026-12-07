export const EASE = 'cubic-bezier(.32,.72,0,1)';

export const reduceMotion = (): boolean =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Short haptic tick on devices that support it. */
export const buzz = (ms: number): void => {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* ignore */
  }
};

/** Web Animations helper that respects prefers-reduced-motion. */
export function animate(
  el: Element,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions = {},
): { finished: Promise<unknown> } {
  if (reduceMotion()) return { finished: Promise.resolve() };
  return el.animate(keyframes, { duration: 320, easing: EASE, ...options });
}

export const formatMoney = (n: number): string =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
