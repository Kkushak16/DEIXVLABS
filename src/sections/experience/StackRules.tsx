import { useEffect, useRef } from 'react';
import event from '../../content/event.json';
import { gsap, MOTION_OK, registerMotion, addIdle } from '../../lib/motion';

/**
 * Rules as full-screen stacking panels: each panel sticks to the top, holds
 * long enough to read (the margin below it is scroll "dwell" time), then the
 * next one slides over it while the one underneath shrinks and dims.
 */
export function StackRules() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    registerMotion();
    const mm = gsap.matchMedia();
    addIdle(mm, MOTION_OK, () => {
      const panels = gsap.utils.toArray<HTMLElement>('.stack-panel', root);
      panels.forEach((panel, i) => {
        const next = panels[i + 1];
        if (next) {
          gsap.to(panel.querySelector('.stack-panel-inner'), {
            scale: 0.88,
            filter: 'brightness(0.35)',
            borderRadius: 36,
            ease: 'none',
            scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true },
          });
        }
        gsap.from(panel.querySelector('.stack-word'), {
          yPercent: 40,
          ease: 'none',
          scrollTrigger: { trigger: panel, start: 'top bottom', end: 'top top', scrub: true },
        });
        // The details card lands just as the panel settles, then holds.
        gsap.from(panel.querySelector('.stack-meta'), {
          y: 70,
          autoAlpha: 0,
          ease: 'power2.out',
          scrollTrigger: { trigger: panel, start: 'top 70%', end: 'top 10%', scrub: true },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} id="rules" className="stack-rules" aria-labelledby="rules-title">
      <div className="stack-intro">
        <p className="xp-eyebrow" data-reveal>Event framework</p>
        <h2 id="rules-title" className="xp-title" data-split>Rules &amp; Regulations</h2>
      </div>
      {event.rules.map((rule, i) => (
        <article className={`stack-panel stack-tone-${i % 4}`} key={rule.title}>
          <div className="stack-panel-inner">
            <span className="stack-word" aria-hidden="true">{rule.word}</span>
            <div className="stack-meta">
              <span className="stack-num">0{i + 1}<small>/0{event.rules.length}</small></span>
              <h3>{rule.title}</h3>
              <p>{rule.text}</p>
              {rule.cta && (
                <a className="xp-btn" href={rule.cta.href} target="_blank" rel="noopener noreferrer">
                  {rule.cta.label} <span aria-hidden="true">↗</span>
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
              )}
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
