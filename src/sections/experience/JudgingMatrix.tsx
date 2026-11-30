import { useEffect, useRef } from 'react';
import event from '../../content/event.json';
import { gsap, MOTION_OK, registerMotion, addIdle } from '../../lib/motion';

/**
 * Judging criteria as a zigzag down the page: criterion 1 on the left, 2 lower
 * on the right, 3 lower on the left, 4 lower on the right. As each one scrolls
 * in, its card slides in from its side and its number and bar fill together.
 */
export function JudgingMatrix() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    registerMotion();
    const mm = gsap.matchMedia();
    addIdle(mm, MOTION_OK, () => {
      gsap.fromTo(root.querySelector('.jm-spine i'), { scaleY: 0 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: root.querySelector('.jm-wrap'), start: 'top 70%', end: 'bottom 60%', scrub: true },
      });
      gsap.utils.toArray<HTMLElement>('.jm-item', root).forEach((item, i) => {
        const pct = Number(item.dataset.pct);
        const num = item.querySelector<HTMLElement>('.jm-num')!;
        const counter = { v: 0 };
        const fromLeft = i % 2 === 0;
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: item, start: 'top 88%', end: 'top 38%', scrub: 0.6 },
        });
        tl.fromTo(item, { autoAlpha: 0, x: fromLeft ? -120 : 120, rotateY: fromLeft ? 14 : -14 }, { autoAlpha: 1, x: 0, rotateY: 0, duration: 0.45, ease: 'power2.out' }, 0)
          .fromTo(item.querySelector('.jm-fill'), { scaleX: 0 }, { scaleX: 1, duration: 0.55 }, 0.3)
          .fromTo(counter, { v: 0 }, { v: pct, duration: 0.55, onUpdate: () => { num.textContent = String(Math.round(counter.v)); } }, 0.3)
          .fromTo(item.querySelector('.jm-knob'), { left: '0%' }, { left: `${pct}%`, duration: 0.55 }, 0.3)
          .fromTo(item.querySelector('.jm-dot'), { scale: 0 }, { scale: 1, duration: 0.2, ease: 'back.out(3)' }, 0.25);
        return () => { num.textContent = String(pct); };
      });
    });
    return () => mm.revert();
  }, []);

  const total = event.judging.reduce((sum, c) => sum + c.percentage, 0);

  return (
    <section ref={ref} className="xp-judging" aria-labelledby="judging-title">
      <div className="xp-judging-head">
        <p className="xp-eyebrow" data-reveal>Evaluation matrix</p>
        <h2 id="judging-title" className="xp-title" data-split>Judging Criteria</h2>
      </div>
      <div className="jm-wrap">
      <span className="jm-spine" aria-hidden="true"><i /></span>
      <ol className="jm-list">
        {event.judging.map((c, i) => (
          <li className={`jm-item ${i % 2 ? 'jm-right' : 'jm-left'}`} key={c.title} data-pct={c.percentage} style={{ gridRow: i + 1 }}>
            <span className="jm-dot" aria-hidden="true" />
            <span className="jm-index" aria-hidden="true">0{i + 1}</span>
            <p className="jm-pct"><span className="jm-num">{c.percentage}</span>%</p>
            <h3 className="jm-name">{c.title}</h3>
            <div className="jm-bar" role="img" aria-label={`${c.percentage} out of ${total} points`}>
              <span className="jm-fill" style={{ width: `${c.percentage}%` }} />
              <span className="jm-knob" style={{ left: `${c.percentage}%` }} />
              <span className="jm-ticks" />
            </div>
            <p className="jm-scale" aria-hidden="true"><span>0</span><span>{c.percentage} of {total}</span><span>{total}</span></p>
          </li>
        ))}
      </ol>
      </div>
    </section>
  );
}
