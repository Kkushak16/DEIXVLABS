import { useEffect, useRef } from 'react';
import { gsap, MOTION_OK, registerMotion, addIdle } from '../../lib/motion';

/** Giant two-line statement; the lines slide in opposite directions as you scroll. */
export function Statement() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    registerMotion();
    const mm = gsap.matchMedia();
    addIdle(mm, MOTION_OK, () => {
      const st = { trigger: root, start: 'top bottom', end: 'bottom top', scrub: 0.5 };
      gsap.fromTo(root.querySelector('.statement-line-a'), { xPercent: 12 }, { xPercent: -18, ease: 'none', scrollTrigger: st });
      gsap.fromTo(root.querySelector('.statement-line-b'), { xPercent: -22 }, { xPercent: 8, ease: 'none', scrollTrigger: st });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} className="statement" aria-label="Build the labs of tomorrow">
      <p className="statement-line statement-line-a" aria-hidden="true">Build the labs</p>
      <p className="statement-line statement-line-b" aria-hidden="true">of <em>tomorrow</em></p>
      <p className="sr-only">Build the labs of tomorrow.</p>
    </section>
  );
}
