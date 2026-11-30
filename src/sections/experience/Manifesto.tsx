import { useEffect, useRef } from 'react';
import event from '../../content/event.json';
import { LabSimVisual } from './LabSimVisual';
import { gsap, SplitText, MOTION_OK, registerMotion, addIdle } from '../../lib/motion';

/**
 * Pinned manifesto: the paragraph lights up word by word as you scroll,
 * then a virtual-lab simulation grows from a small card to fill the screen.
 * Uses CSS sticky for the pin (robust with smooth scroll and prerender).
 */
export function Manifesto() {
  const wrapRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    registerMotion();
    const mm = gsap.matchMedia();
    addIdle(mm, MOTION_OK, () => {
      const text = wrap.querySelector<HTMLElement>('.manifesto-text')!;
      const split = SplitText.create(text, { type: 'words', wordsClass: 'manifesto-word', aria: 'none' });
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: wrap, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
      });
      tl.fromTo(split.words, { opacity: 0.12 }, { opacity: 1, stagger: 0.1, duration: 1 }, 0)
        .fromTo('.manifesto-media', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, '>')
        .fromTo('.manifesto-media', { clipPath: 'inset(46% 48% 46% 48% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 2 }, '<')
        .fromTo('.manifesto-media .labsim', { scale: 1.35 }, { scale: 1, duration: 2 }, '<')
        .to(text, { opacity: 0, y: -40, duration: 0.6 }, '<0.4')
        .fromTo('.manifesto-caption', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6 }, '>-0.3');
      return () => split.revert();
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={wrapRef} className="manifesto" aria-label="About the hackathon">
      <div className="manifesto-sticky">
        <div className="manifesto-media">
          <LabSimVisual />
        </div>
        <p className="manifesto-text">{event.manifesto}</p>
        <div className="manifesto-caption">
          <span>Round 1 · Online</span>
          <strong>Build the labs of tomorrow.</strong>
          <span>Round 2 · DEI, Agra</span>
        </div>
      </div>
    </section>
  );
}
