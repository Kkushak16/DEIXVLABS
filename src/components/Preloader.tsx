import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/motion';

const SESSION_KEY = 'dxv-preloaded';

/**
 * First-visit intro: a counter runs to 100, then the curtain lifts.
 * An inline script in index.html adds `no-preload` to <html> before first
 * paint for repeat visits (same session) and reduced motion, so those
 * visitors never see it.
 */
export function Preloader() {
  const [done, setDone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || document.documentElement.classList.contains('no-preload')) {
      setDone(true);
      return;
    }
    const html = document.documentElement;
    html.style.overflow = 'hidden';
    const counter = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        try { sessionStorage.setItem(SESSION_KEY, '1'); } catch { /* private mode */ }
        html.style.overflow = '';
        setDone(true);
      },
    });
    tl.from(root.querySelectorAll('.preloader-word span'), { yPercent: 110, duration: 0.7, stagger: 0.05, ease: 'power3.out' })
      .to(counter, {
        v: 100,
        duration: 1.1,
        ease: 'power2.inOut',
        onUpdate: () => { if (countRef.current) countRef.current.textContent = String(Math.round(counter.v)).padStart(3, '0'); },
      }, 0.1)
      .to(root.querySelector('.preloader-bar i'), { scaleX: 1, duration: 1.1, ease: 'power2.inOut' }, 0.1)
      .to(root.querySelectorAll('.preloader-word span'), { yPercent: -110, duration: 0.5, stagger: 0.03, ease: 'power3.in' }, '+=0.1')
      .to(root, { yPercent: -100, duration: 0.8, ease: 'expo.inOut' }, '-=0.25');
    return () => { tl.kill(); html.style.overflow = ''; };
  }, []);

  if (done) return null;
  return (
    <div ref={rootRef} className="preloader" aria-hidden="true">
      <div className="preloader-word">
        {'DEI×VLABS'.split('').map((c, i) => <span key={i}>{c}</span>)}
      </div>
      <div className="preloader-foot">
        <span>Hackathon &apos;26</span>
        <span ref={countRef} className="preloader-count">000</span>
      </div>
      <div className="preloader-bar"><i /></div>
    </div>
  );
}
