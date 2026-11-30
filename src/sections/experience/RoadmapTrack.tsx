import { useEffect, useRef } from 'react';
import event from '../../content/event.json';
import { gsap, MOTION_OK, DESKTOP, registerMotion, addIdle } from '../../lib/motion';

/**
 * Event roadmap. Desktop: the section pins and the steps travel sideways on a
 * 3D track, each card swinging flat as it reaches the centre, while a line
 * fills. Mobile: a plain vertical timeline that reveals as you scroll.
 */
export function RoadmapTrack() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    registerMotion();
    const mm = gsap.matchMedia();
    addIdle(mm, `${MOTION_OK} and ${DESKTOP}`, () => {
      const track = root.querySelector<HTMLElement>('.road-track')!;
      const distance = () => track.scrollWidth - window.innerWidth + 120;
      const move = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: root.querySelector('.road-sticky'),
          start: 'top top',
          end: () => `+=${distance()}`,
          scrub: 0.8,
          pin: true,
          invalidateOnRefresh: true,
        },
      });
      gsap.fromTo(root.querySelector('.road-line i'), { scaleX: 0 }, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: root.querySelector('.road-sticky'), start: 'top top', end: () => `+=${distance()}`, scrub: true },
      });
      gsap.utils.toArray<HTMLElement>('.road-card', root).forEach((card) => {
        gsap.fromTo(card, { rotateY: -38, z: -160, opacity: 0.35 }, {
          rotateY: 0, z: 0, opacity: 1, ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: move, start: 'left 95%', end: 'left 45%', scrub: true },
        });
      });
    });
    addIdle(mm, `${MOTION_OK} and (max-width: 899px)`, () => {
      gsap.utils.toArray<HTMLElement>('.road-card', root).forEach((card) => {
        gsap.from(card, { x: 60, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 88%', once: true } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} className="roadmap-xp" aria-labelledby="roadmap-title">
      <div className="road-sticky">
        <div className="road-head">
          <p className="xp-eyebrow" data-reveal>Your event journey</p>
          <h2 id="roadmap-title" className="xp-title" data-split>Event Roadmap</h2>
        </div>
        <div className="road-line" aria-hidden="true"><i /></div>
        <ol className="road-track">
          {event.roadmap.map((step, i) => (
            <li className="road-card" key={step.title}>
              <span className="road-date">{step.date}</span>
              <span className="road-node" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
