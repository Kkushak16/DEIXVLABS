// Shared motion setup: GSAP plugins and the Lenis smooth-scroll instance.
// Client-only: everything here runs inside effects, never during prerender.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import type Lenis from 'lenis';

let registered = false;
export function registerMotion() {
  if (registered || typeof window === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  registered = true;
}

let lenisInstance: Lenis | null = null;
export const setLenis = (l: Lenis | null) => { lenisInstance = l; };

/** Smooth-scroll to an element or y position (falls back to native). */
export function scrollToTarget(target: string | HTMLElement | number) {
  if (lenisInstance) {
    lenisInstance.scrollTo(target, { duration: 1.4 });
    return;
  }
  if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'smooth' });
  else (typeof target === 'string' ? document.querySelector(target) : target)?.scrollIntoView({ behavior: 'smooth' });
}

export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
export const DESKTOP = '(min-width: 900px)';

/** Scroll progress through the main page (0..1), read by the 3D scene each frame. */
export const scrollState = { progress: 0, velocity: 0 };

/**
 * Run small setup tasks during browser idle time, a few at a time, so dozens
 * of scroll effects never add up to one long main-thread block at start-up.
 * Returns a cancel function.
 */
export function runWhenIdle(tasks: Array<() => void>): () => void {
  let i = 0;
  let handle = 0;
  const hasIdle = typeof window.requestIdleCallback === 'function';
  const step = (deadline?: IdleDeadline) => {
    const started = performance.now();
    while (i < tasks.length) {
      tasks[i++]();
      const budgetLeft = deadline ? deadline.timeRemaining() > 4 : performance.now() - started < 8;
      if (!budgetLeft) break;
    }
    if (i < tasks.length) schedule();
  };
  const schedule = () => {
    handle = hasIdle ? window.requestIdleCallback(step, { timeout: 600 }) : window.setTimeout(() => step(), 16);
  };
  schedule();
  return () => (hasIdle ? window.cancelIdleCallback(handle) : window.clearTimeout(handle));
}

let refreshTimer = 0;
/** One debounced ScrollTrigger.refresh() after deferred pins/sections are created. */
function scheduleRefresh() {
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 400);
}

/**
 * Like gsap.matchMedia().add(), but the setup runs in browser idle time so a
 * section's scroll effects never block the first render. Cleanup is automatic.
 */
export function addIdle(mm: gsap.MatchMedia, query: string, setup: () => void | (() => void)) {
  mm.add(query, (ctx: gsap.Context) => {
    let cleanup: (() => void) | undefined;
    const cancel = runWhenIdle([() => {
      ctx.add(() => {
        const result = setup();
        if (typeof result === 'function') cleanup = result;
      });
      scheduleRefresh();
    }]);
    return () => { cancel(); cleanup?.(); };
  });
}

export { gsap, ScrollTrigger, SplitText };
