import { useCallback, useEffect, useRef, useState } from 'react';
import event from '../../content/event.json';
import { site, hasRegistrationLink } from '../../config/site.config';

type Mood = 'point' | 'click' | 'wave' | 'jump' | 'dance' | 'watch' | 'stretch' | 'cheer';

const LINES: Record<Mood, string> = {
  point: 'Psst! Join the community →',
  click: 'Like this. *click* See? Easy.',
  wave: 'Hi! Your future teammates are in there.',
  jump: 'Hackathon season, woohoo!',
  dance: 'Me after the MVP finally works.',
  watch: "Tick tock… don't miss the updates.",
  stretch: "Been pointing at this button all day…",
  cheer: 'Yes! That one! Click it!',
};
const IDLE: Mood[] = ['click', 'wave', 'jump', 'dance', 'watch', 'stretch'];

/** A little stickman that points at the Join button and fools around. */
function Stickman({ mood, onPoke }: { mood: Mood; onPoke: () => void }) {
  return (
    <div className={`sm sm-${mood}`}>
      <p className="sm-bubble" aria-hidden="true" key={mood}>{LINES[mood]}</p>
      <button type="button" className="sm-hit" onClick={onPoke} aria-label="Poke the stickman">
        <svg viewBox="0 0 120 180" aria-hidden="true">
          <ellipse className="sm-shadow" cx="60" cy="166" rx="26" ry="5" />
          <g className="sm-fig">
            <g className="sm-leg sm-leg-l"><line x1="60" y1="104" x2="60" y2="158" /></g>
            <g className="sm-leg sm-leg-r"><line x1="60" y1="104" x2="60" y2="158" /></g>
            <line className="sm-spine" x1="60" y1="44" x2="60" y2="106" />
            <g className="sm-arm sm-arm-l"><line x1="60" y1="58" x2="60" y2="98" /></g>
            <g className="sm-arm sm-arm-r"><line x1="60" y1="58" x2="60" y2="98" /></g>
            <g className="sm-head">
              <circle cx="60" cy="28" r="16" />
              <g className="sm-eyes"><circle cx="58" cy="25" r="2.2" /><circle cx="67" cy="25" r="2.2" /></g>
              <path className="sm-mouth" d="M57 34q5 4 10 0" />
            </g>
          </g>
        </svg>
      </button>
    </div>
  );
}

/** Closing call to action before the footer. */
export function FinalCall() {
  const [mood, setMood] = useState<Mood>('point');
  const stageRef = useRef<HTMLDivElement>(null);
  const joinRef = useRef<HTMLAnchorElement>(null);
  const hovering = useRef(false);
  const step = useRef(0);

  const next = useCallback(() => {
    step.current += 1;
    // Every other beat it goes back to its real job: pointing at the button.
    if (step.current % 2 === 0) { setMood('point'); return; }
    setMood((m) => {
      const pool = IDLE.filter((x) => x !== m);
      return pool[Math.floor(Math.random() * pool.length)];
    });
  }, []);

  // Fool around only while the section is on screen (and motion is allowed).
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer = 0;
    const io = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.isIntersecting) timer = window.setInterval(() => { if (!hovering.current) next(); }, 3400);
    });
    io.observe(stage);
    return () => { io.disconnect(); window.clearInterval(timer); };
  }, [next]);

  // The "click" act visibly presses the real button.
  useEffect(() => {
    if (mood !== 'click') return;
    const btn = joinRef.current;
    const down = window.setTimeout(() => btn?.classList.add('is-poked'), 650);
    const up = window.setTimeout(() => btn?.classList.remove('is-poked'), 1050);
    return () => { window.clearTimeout(down); window.clearTimeout(up); btn?.classList.remove('is-poked'); };
  }, [mood]);

  const cheer = (on: boolean) => {
    hovering.current = on;
    setMood(on ? 'cheer' : 'point');
  };

  return (
    <section className="final-call" aria-labelledby="final-call-title">
      <p className="xp-eyebrow" data-reveal>07 Feb · Dayalbagh Educational Institute, Agra</p>
      <h2 id="final-call-title" className="final-call-title" data-split>See you at DEI.</h2>
      <p className="final-call-copy" data-reveal>Bring your team, your boldest idea and a working prototype. The final round is offline, on campus, in front of the judges.</p>
      <div className="fc-join-row" ref={stageRef}>
        <Stickman mood={mood} onPoke={next} />
        <a
          ref={joinRef}
          className="xp-btn xp-btn-solid fc-join"
          href={event.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          onPointerEnter={() => cheer(true)}
          onPointerLeave={() => cheer(false)}
          onFocus={() => cheer(true)}
          onBlur={() => cheer(false)}
        >
          Join the community <span aria-hidden="true">↗</span><span className="sr-only"> (opens in new tab)</span>
        </a>
      </div>
      <div className="final-call-actions" data-reveal>
        {hasRegistrationLink && (
          <a className="xp-btn xp-btn-solid" href={site.registrationUrl} target="_blank" rel="noopener noreferrer">
            Register now <span aria-hidden="true">↗</span><span className="sr-only"> (opens in new tab)</span>
          </a>
        )}
        <a className="xp-btn" href="mailto:deivlabshackathon@gmail.com">Email the organisers</a>
      </div>
    </section>
  );
}
