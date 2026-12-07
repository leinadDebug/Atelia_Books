import { useEffect } from 'react';

/** Hides the header on scroll-down and reveals it on scroll-up via an `hdr-hidden` class on <html>. */
export function useHideOnScroll(isBusy: () => boolean): void {
  useEffect(() => {
    const root = document.documentElement;
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const d = y - last;
      if (!isBusy() && Math.abs(d) > 6) root.classList.toggle('hdr-hidden', d > 0 && y > 120);
      if (y < 40) root.classList.remove('hdr-hidden');
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isBusy]);
}
