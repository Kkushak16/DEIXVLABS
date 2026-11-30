import event from '../../content/event.json';
import { site, hasRegistrationLink } from '../../config/site.config';

/** Closing call to action before the footer. */
export function FinalCall() {
  return (
    <section className="final-call" aria-labelledby="final-call-title">
      <p className="xp-eyebrow" data-reveal>07 Feb · Dayalbagh Educational Institute, Agra</p>
      <h2 id="final-call-title" className="final-call-title" data-split>See you at DEI.</h2>
      <p className="final-call-copy" data-reveal>Bring your team, your boldest idea and a working prototype. The final round is offline, on campus, in front of the judges.</p>
      <div className="final-call-actions" data-reveal>
        {hasRegistrationLink && (
          <a className="xp-btn xp-btn-solid" href={site.registrationUrl} target="_blank" rel="noopener noreferrer">
            Register now <span aria-hidden="true">↗</span><span className="sr-only"> (opens in new tab)</span>
          </a>
        )}
        <a className="xp-btn xp-btn-solid" href={event.whatsapp} target="_blank" rel="noopener noreferrer">
          Join the community <span aria-hidden="true">↗</span><span className="sr-only"> (opens in new tab)</span>
        </a>
        <a className="xp-btn" href="mailto:deivlabshackathon@gmail.com">Email the organisers</a>
      </div>
    </section>
  );
}
