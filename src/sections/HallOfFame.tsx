import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import hallOfFame from '../content/hallOfFame.json';
import { gsap, ScrollTrigger, MOTION_OK, registerMotion } from '../lib/motion';

const CONFETTI = ['#f2a541', '#e0703a', '#ece6d3', '#8fa3b8', '#ffd9a0'];

/** A short confetti burst over an element (skipped for reduced motion). */
function burstConfetti(target: HTMLElement | null) {
  if (!target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.createElement('div');
  layer.className = 'hof-confetti';
  layer.setAttribute('aria-hidden', 'true');
  target.appendChild(layer);
  const bits = Array.from({ length: 42 }, (_, i) => {
    const b = document.createElement('i');
    b.style.background = CONFETTI[i % CONFETTI.length];
    if (i % 3 === 0) b.style.borderRadius = '50%';
    layer.appendChild(b);
    return b;
  });
  gsap.fromTo(bits, { x: 0, y: 0, rotate: 0, opacity: 1 }, {
    x: () => gsap.utils.random(-260, 260),
    y: () => gsap.utils.random(-320, -60),
    rotate: () => gsap.utils.random(-540, 540),
    duration: 0.9,
    ease: 'power3.out',
    stagger: 0.004,
  });
  gsap.to(bits, { y: '+=260', opacity: 0, duration: 1.1, delay: 0.8, ease: 'power1.in', stagger: 0.004, onComplete: () => layer.remove() });
}

/** Mouse tilt + glare for a card (no effect for touch). */
function tilt(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width;
  const py = (e.clientY - r.top) / r.height;
  el.style.setProperty('--rx', `${((0.5 - py) * 10).toFixed(2)}deg`);
  el.style.setProperty('--ry', `${((px - 0.5) * 12).toFixed(2)}deg`);
  el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
  el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
}
function untilt(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  el.style.setProperty('--rx', '0deg');
  el.style.setProperty('--ry', '0deg');
}

type Year = (typeof hallOfFame.years)[number];
type Team = NonNullable<Extract<Year, { teams: unknown }>['teams']>[number];

function WinnerCard({ team }: { team: Team }) {
  // Main photo plus a thumbnail of the second one; the thumbnail swaps them.
  const [shown, setShown] = useState(0);
  const main = team.photos[shown];
  const other = team.photos[(shown + 1) % team.photos.length];

  return (
    <article className={`hof-card hof-rank-${team.rank}`} onPointerMove={tilt} onPointerLeave={untilt}>
      <span className="hof-glare" aria-hidden="true" />
      <div className="hof-photo">
        <img src={main.src} alt={main.alt} width="1200" height="800" loading="lazy" decoding="async" />
        <span className="hof-rank-badge">{team.rankLabel}</span>
        {other && (
          <button type="button" className="hof-thumb" onClick={() => setShown((s) => (s + 1) % team.photos.length)}>
            <img src={other.src} alt="" width="1200" height="800" loading="lazy" decoding="async" />
            <span className="sr-only">Show other photo of {team.team}</span>
          </button>
        )}
      </div>
      <div className="hof-body">
        <h3>{team.team}</h3>
        <p className="hof-institute">{team.institute}</p>
        <p className="hof-label">{team.rank === 1 ? 'Winning project' : 'Project'}</p>
        <p className="hof-project">{team.project}</p>
        <p className="hof-label">Team members</p>
        <ul className="hof-members">
          {team.members.map((member) => <li key={member}>{member}</li>)}
        </ul>
      </div>
    </article>
  );
}

function UpcomingPanel({ year }: { year: Year }) {
  return (
    <div className="hof-upcoming">
      <p className="hof-upcoming-badge">UPCOMING // {year.year}</p>
      <h3>{'title' in year ? year.title : ''}</h3>
      {'lines' in year && year.lines?.map((line) => <p key={line}>{line}</p>)}
      <div className="hof-empty-podium" aria-hidden="true">
        {['2nd', '1st', '3rd'].map((place) => (
          <div className={`hof-empty-slot hof-empty-${place}`} key={place}>
            <span className="hof-silhouette">?</span>
            <span className="hof-empty-label"><span className="hof-empty-a">Your team here</span><span className="hof-empty-b" aria-hidden="true">Could be you!</span></span>
            <span className="hof-empty-place">{place}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ShortlistedTeams({ year, teams }: { year: string; teams: { team: string; name: string }[] }) {
  const [open, setOpen] = useState(false);
  const listId = `hof-shortlist-${year}`;

  return (
    <div className="hof-shortlist">
      <button
        type="button"
        className={`hof-shortlist-toggle ${open ? 'is-open' : ''}`}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
      >
        Shortlisted Teams
        <span className="hof-shortlist-count">{teams.length}</span>
        <span className="hof-shortlist-chevron" aria-hidden="true">▾</span>
      </button>
      {/* Kept in the HTML while closed so search engines can still read it. */}
      <ol id={listId} className="hof-shortlist-grid" hidden={!open}>
        {teams.map((entry, index) => (
          <li key={entry.team} className="hof-shortlist-item" style={{ animationDelay: `${Math.min(index, 12) * 30}ms` }}>
            <span className="hof-shortlist-number">{String(index + 1).padStart(2, '0')}</span>
            <span className="hof-shortlist-team">{entry.team}</span>
            <span className="hof-shortlist-name">{entry.name}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function HallOfFame() {
  const years = hallOfFame.years;
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sectionRef = useRef<HTMLElement>(null);
  const seen = useRef(false);

  // Podium entrance (3rd, 2nd, then 1st) with confetti for the winners, each
  // time a year with winners is shown, plus on first scroll into view.
  useEffect(() => {
    const root = sectionRef.current;
    const panel = root?.querySelector<HTMLElement>(`#hof-panel-${years[active].year}`);
    const cards = panel ? Array.from(panel.querySelectorAll<HTMLElement>('.hof-card')) : [];
    if (!root || !cards.length || !window.matchMedia(MOTION_OK).matches) return;
    registerMotion();
    const ordered = [...cards].sort((a, b) => Number(b.className.match(/hof-rank-(\d)/)?.[1]) - Number(a.className.match(/hof-rank-(\d)/)?.[1]));
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      tl.from(ordered, { y: 120, autoAlpha: 0, rotateX: -25, duration: 0.8, stagger: 0.22, ease: 'back.out(1.4)', clearProps: 'transform,opacity,visibility' })
        .add(() => burstConfetti(panel!.querySelector('.hof-rank-1')), '-=0.25');
      if (!seen.current) {
        gsap.set(ordered, { autoAlpha: 0 });
        ScrollTrigger.create({ trigger: panel, start: 'top 75%', once: true, onEnter: () => { seen.current = true; tl.play(); } });
      } else {
        tl.play();
      }
    }, root);
    return () => ctx.revert();
  }, [active, years]);

  const spotlight = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--sx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--sy', `${e.clientY - r.top}px`);
  };

  // Arrow keys move between year tabs (WAI-ARIA tabs pattern).
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, Home: -active, End: years.length - 1 - active };
    if (!(event.key in keys)) return;
    event.preventDefault();
    const next = (active + keys[event.key] + years.length) % years.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section ref={sectionRef} id="hall-of-fame" className="hall-of-fame" aria-labelledby="hall-of-fame-title" onPointerMove={spotlight}>
      <span className="hof-spotlight" aria-hidden="true" />
      <h2 id="hall-of-fame-title" data-split>HALL OF FAME</h2>

      <div className="hof-tabs" role="tablist" aria-label="Hall of Fame year" onKeyDown={onKeyDown}>
        {years.map((year, index) => (
          <button
            key={year.year}
            ref={(el) => { tabRefs.current[index] = el; }}
            type="button"
            role="tab"
            id={`hof-tab-${year.year}`}
            aria-selected={active === index}
            aria-controls={`hof-panel-${year.year}`}
            tabIndex={active === index ? 0 : -1}
            className={`hof-tab ${active === index ? 'is-active' : ''}`}
            onClick={() => setActive(index)}
          >
            {year.year}
          </button>
        ))}
      </div>

      {years.map((year, index) => (
        <div
          key={year.year}
          role="tabpanel"
          id={`hof-panel-${year.year}`}
          aria-labelledby={`hof-tab-${year.year}`}
          className="hof-panel"
          hidden={active !== index}
        >
          {'teams' in year && year.teams ? (
            <>
              <div className="hof-podium">
                {year.teams.map((team) => <WinnerCard key={team.team} team={team} />)}
              </div>
              {'shortlisted' in year && year.shortlisted && (
                <ShortlistedTeams year={year.year} teams={year.shortlisted} />
              )}
            </>
          ) : (
            <UpcomingPanel year={year} />
          )}
        </div>
      ))}
    </section>
  );
}
