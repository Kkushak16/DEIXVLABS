import { useEffect, useRef, type PointerEvent } from 'react';
import event from '../../content/event.json';
import { gsap, MOTION_OK, DESKTOP, registerMotion, addIdle } from '../../lib/motion';

/**
 * Themes as a 3D card fan. Desktop: the cards start stacked in a deck and
 * fan out in 3D as you scroll; hovering tilts a card towards the pointer.
 * Mobile: the cards stack vertically and swing in as they appear.
 */
export function ThemeFan() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    registerMotion();
    const mm = gsap.matchMedia();
    addIdle(mm, `${MOTION_OK} and ${DESKTOP}`, () => {
      const cards = gsap.utils.toArray<HTMLElement>('.fan-card', root);
      const mid = (cards.length - 1) / 2;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.querySelector('.fan-stage'), start: 'top 75%', end: 'center 45%', scrub: 0.8 },
      });
      cards.forEach((card, i) => {
        const o = i - mid;
        tl.fromTo(card,
          { xPercent: -50 - o * 8, rotateY: 0, rotateZ: o * 4, z: -i * 40, y: 80 },
          { xPercent: -50 + o * 108, rotateY: o * -22, rotateZ: o * 5, z: -Math.abs(o) * 120, y: Math.abs(o) * 40, ease: 'power2.out' },
          0);
      });
    });
    addIdle(mm, `${MOTION_OK} and (max-width: 899px)`, () => {
      gsap.utils.toArray<HTMLElement>('.fan-card', root).forEach((card, i) => {
        gsap.from(card, { rotateX: -35, y: 80, autoAlpha: 0, duration: 1, delay: i * 0.05, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 90%', once: true } });
      });
    });
    return () => mm.revert();
  }, []);

  // Desktop hover tilt.
  const tilt = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--tilt-x', `${(-py * 10).toFixed(2)}deg`);
    el.style.setProperty('--tilt-y', `${(px * 12).toFixed(2)}deg`);
  };
  const untilt = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty('--tilt-x', '0deg');
    e.currentTarget.style.setProperty('--tilt-y', '0deg');
  };

  return (
    <section ref={ref} id="modules" className="fan-section" aria-labelledby="themes-title">
      <div className="fan-head">
        <h2 id="themes-title" className="xp-title" data-split>Themes</h2>
        <p data-reveal>{event.themesIntro}</p>
      </div>
      <div className="fan-stage">
        {event.themes.map((theme, i) => (
          <article className={`fan-card fan-tone-${i}`} key={theme.title} onPointerMove={tilt} onPointerLeave={untilt}>
            <div className="fan-card-inner">
              <div className="fan-card-top"><span>{theme.label}</span><span aria-hidden="true">✦</span></div>
              <div className="fan-visual" aria-hidden="true"><span className="fan-orb" /><span className="fan-grid" /></div>
              <p className="fan-meta">{theme.meta}</p>
              <h3>{theme.title}</h3>
              <p>{theme.text}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
