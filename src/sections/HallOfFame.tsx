import { useRef, useState, type KeyboardEvent } from 'react';
import hallOfFame from '../content/hallOfFame.json';

type Year = (typeof hallOfFame.years)[number];
type Team = NonNullable<Extract<Year, { teams: unknown }>['teams']>[number];

function WinnerCard({ team }: { team: Team }) {
  // Main photo plus a thumbnail of the second one; the thumbnail swaps them.
  const [shown, setShown] = useState(0);
  const main = team.photos[shown];
  const other = team.photos[(shown + 1) % team.photos.length];

  return (
    <article className={`hof-card hof-rank-${team.rank}`}>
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
            <span className="hof-empty-label">Your team here</span>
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
    <section id="hall-of-fame" className="hall-of-fame" aria-labelledby="hall-of-fame-title">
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
