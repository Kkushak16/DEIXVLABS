import { useEffect, useRef } from 'react';
import event from '../../content/event.json';
import { gsap, MOTION_OK, DESKTOP, registerMotion, addIdle } from '../../lib/motion';

/**
 * Rewards: the internship is the big card in front; certificates and
 * networking are smaller cards set back behind it, one on each side.
 * On desktop the back cards slide out from behind the main card as you scroll.
 */
export function RewardsStage() {
  const ref = useRef<HTMLElement>(null);
  const r = event.rewards;

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    registerMotion();
    const mm = gsap.matchMedia();
    addIdle(mm, `${MOTION_OK} and ${DESKTOP}`, () => {
      const tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: { trigger: root.querySelector('.rw-stage'), start: 'top 85%', end: 'top 30%', scrub: 0.7 },
      });
      const q = gsap.utils.selector(root);
      tl.fromTo(q('.rw-feature'), { scale: 0.86, y: 60 }, { scale: 1, y: 0 }, 0)
        .fromTo(q('.rw-left'), { xPercent: 70, scale: 0.7, autoAlpha: 0 }, { xPercent: 0, scale: 1, autoAlpha: 1 }, 0.15)
        .fromTo(q('.rw-right'), { xPercent: -70, scale: 0.7, autoAlpha: 0 }, { xPercent: 0, scale: 1, autoAlpha: 1 }, 0.15);
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} className="xp-rewards" aria-labelledby="rewards-title">
      <p className="xp-eyebrow" data-reveal>Recognition // Opportunity</p>
      <h2 id="rewards-title" className="xp-title" data-split>Rewards</h2>
      <div className="rw-stage">
        <article className="rw-card rw-feature">
          <span className="rw-glow" aria-hidden="true" />
          <p className="xp-eyebrow">{r.internship.label}</p>
          <h3>{r.internship.title}</h3>
          <p className="rw-amount">
            ₹<span data-count={r.internship.amount}>{r.internship.amount.toLocaleString('en-IN')}</span>
            <small>/month</small>
          </p>
          <p className="rw-per">{r.internship.per} at <b>{r.internship.where}</b></p>
          <p className="rw-who">{r.internship.who}</p>
        </article>
        <div className="rw-back rw-left">
          <article className="rw-card rw-side">
            <p className="xp-eyebrow">{r.certificates.label}</p>
            <h3>{r.certificates.title}</h3>
            <p className="rw-stat">{r.certificates.stat}</p>
          </article>
        </div>
        <div className="rw-back rw-right">
          <article className="rw-card rw-side">
            <p className="xp-eyebrow">{r.networking.label}</p>
            <h3>{r.networking.title}</h3>
            <div className="xp-network" aria-hidden="true"><span /><span /><span /></div>
          </article>
        </div>
      </div>
    </section>
  );
}
