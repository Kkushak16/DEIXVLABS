import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger, registerMotion, scrollState, setLenis } from '../lib/motion';

/**
 * Lenis smooth scrolling driven by GSAP's ticker, so ScrollTrigger pins and
 * scrubs stay perfectly in sync with the smoothed scroll position.
 * Skipped (native scrolling) for visitors who prefer reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    registerMotion();
    // Native scrolling for reduced motion and for touch-first devices (Lenis
    // doesn't smooth finger scrolling, so it would only add overhead there).
    if (window.matchMedia('(prefers-reduced-motion: reduce), (hover: none) and (pointer: coarse)').matches) return;

    const lenis = new Lenis({ autoRaf: false, anchors: { offset: 0 }, lerp: 0.1 });
    setLenis(lenis);
    lenis.on('scroll', (l: Lenis) => {
      scrollState.velocity = l.velocity;
      ScrollTrigger.update();
    });
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
