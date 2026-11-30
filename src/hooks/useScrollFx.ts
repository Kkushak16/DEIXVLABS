import { useEffect, type RefObject } from 'react';
import { gsap, SplitText, MOTION_OK, registerMotion, runWhenIdle } from '../lib/motion';

/**
 * Generic scroll effects for everything inside `scope`, driven by data attributes:
 *   data-split          heading words rise out of a mask when scrolled into view
 *   data-reveal         element fades and rises into place
 *   data-count="15000"  number counts up from 0 (formatted en-IN)
 *   data-parallax="0.2" element drifts vertically while scrolling (fraction of its height)
 * Only runs when the visitor has not asked for reduced motion; otherwise the
 * content simply stays in its final, readable state.
 */
export function useScrollFx(scope: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    registerMotion();
    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, (context) => {
      const splits: SplitText[] = [];
      const tasks: Array<() => void> = [];
      // Each element is set up in its own idle-time task (recorded in the
      // matchMedia context so everything still reverts cleanly).
      const queue = (fn: () => void) => tasks.push(() => context.add(fn));

      root.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => queue(() => {
        const split = SplitText.create(el, { type: 'words', mask: 'words', wordsClass: 'split-word', aria: 'none' });
        splits.push(split);
        gsap.from(split.words, {
          yPercent: 110,
          rotate: 4,
          duration: 0.9,
          stagger: 0.06,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      }));

      root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => queue(() => {
        gsap.from(el, {
          y: 50,
          autoAlpha: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        });
      }));

      root.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => queue(() => {
        const end = Number(el.dataset.count);
        const prefix = el.dataset.prefix ?? '';
        const suffix = el.dataset.suffix ?? '';
        const state = { v: 0 };
        gsap.to(state, {
          v: end,
          duration: 1.6,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          onUpdate: () => { el.textContent = `${prefix}${Math.round(state.v).toLocaleString('en-IN')}${suffix}`; },
        });
      }));

      root.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => queue(() => {
        const amount = Number(el.dataset.parallax) || 0.15;
        gsap.fromTo(el, { yPercent: amount * 100 }, {
          yPercent: -amount * 100,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      }));

      const cancel = runWhenIdle(tasks);
      return () => { cancel(); splits.forEach((sp) => sp.revert()); };
    });

    return () => mm.revert();
  }, [scope]);
}
