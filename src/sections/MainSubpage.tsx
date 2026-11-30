import { lazy, Suspense, useEffect, useRef, useState } from "react";
import event from "../content/event.json";
import faq from "../content/faq.json";
import { HallOfFame } from "./HallOfFame";
import { Manifesto } from "./experience/Manifesto";
import { StackRules } from "./experience/StackRules";
import { RoadmapTrack } from "./experience/RoadmapTrack";
import { ThemeFan } from "./experience/ThemeFan";
import { Statement } from "./experience/Statement";
import { FinalCall } from "./experience/FinalCall";
import { useScrollFx } from "../hooks/useScrollFx";
import { ScrollTrigger, registerMotion, scrollState, DESKTOP } from "../lib/motion";

// The 3D scene is a separate chunk, fetched only on capable desktops.
const ExperienceCanvas = lazy(() => import("../three/ExperienceCanvas"));

function canShow3D() {
  if (!window.matchMedia(DESKTOP).matches) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData || (nav.deviceMemory && nav.deviceMemory < 4)) return false;
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

export function MainSubpage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [showWhatsApp, setShowWhatsApp] = useState(false);
  const [load3D, setLoad3D] = useState(false);
  const [active3D, setActive3D] = useState(false);

  useScrollFx(rootRef);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    registerMotion();
    // Page progress for the 3D scene, and whether the scene should render at all.
    const st = ScrollTrigger.create({
      trigger: root,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => { scrollState.progress = self.progress; },
      onToggle: (self) => setActive3D(self.isActive),
    });
    const onScroll = () => setShowWhatsApp(window.scrollY >= root.offsetTop - window.innerHeight * 0.45);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Start the 3D scene straight away: its one-off start-up cost then lands
    // behind the intro preloader instead of interrupting the visitor's scroll.
    let idleId = 0;
    if (canShow3D()) idleId = window.setTimeout(() => setLoad3D(true), 50);
    return () => {
      st.kill();
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idleId);
    };
  }, []);

  return (
    <div id="about" ref={rootRef} className="main-subpage xp">
      {load3D && (
        <Suspense fallback={null}>
          <ExperienceCanvas active={active3D} />
        </Suspense>
      )}

      {showWhatsApp && (
        <a
          className="whatsapp-float"
          href={event.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Join the DEI x VLABS WhatsApp community"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.6 0 .3 5.3.3 11.8c0 2.1.6 4.2 1.7 6L.2 24l6.4-1.7a11.8 11.8 0 0 0 5.5 1.4h.1c6.5 0 11.8-5.3 11.8-11.8 0-3.2-1.2-6.1-3.5-8.4Zm-8.4 18.1h-.1c-1.7 0-3.4-.5-4.8-1.3l-.3-.2-3.8 1 1-3.7-.2-.4a9.8 9.8 0 0 1-1.5-5.2C2.4 6.4 6.7 2 12.1 2c2.6 0 5.1 1 6.9 2.9a9.8 9.8 0 0 1 2.9 7c0 5.3-4.4 9.7-9.8 9.7Zm5.3-7.3c-.3-.2-1.7-.9-2-1-.3-.1-.5-.2-.7.2-.2.3-.7 1-.8 1.2-.2.2-.3.2-.6.1-1.6-.8-2.7-1.4-3.8-3.2-.3-.5.3-.5.8-1.6.1-.2.1-.4 0-.6-.1-.2-.7-1.6-1-2.2-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1-1.1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 1.9-1.3.2-.6.2-1.2.1-1.3Z" />
          </svg>
          <span>Join community</span>
        </a>
      )}

      <Manifesto />

      <section className="xp-about" aria-labelledby="about-title">
        <h2 id="about-title" className="xp-title xp-title-center" data-split>Ready for VLABS Hackathon 2026?</h2>
        <div className="xp-about-grid">
          {event.about.map((card) => (
            <article className="xp-card" key={card.eyebrow} data-reveal>
              <p className="xp-eyebrow">{card.eyebrow}</p>
              {card.paragraphs.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
              <a className="xp-btn" href={card.cta.href} target="_blank" rel="noopener noreferrer">
                {card.cta.label} <span aria-hidden="true">↗</span><span className="sr-only"> (opens in new tab)</span>
              </a>
            </article>
          ))}
        </div>
      </section>

      <StackRules />

      <section className="xp-judging" aria-labelledby="judging-title">
        <div className="xp-judging-head">
          <p className="xp-eyebrow" data-reveal>Evaluation matrix</p>
          <h2 id="judging-title" className="xp-title" data-split>Judging Criteria</h2>
        </div>
        <ul className="xp-judging-list">
          {event.judging.map((c) => (
            <li key={c.title} data-reveal>
              <span className="xp-judging-pct"><span data-count={c.percentage}>{c.percentage}</span>%</span>
              <span className="xp-judging-name">{c.title}</span>
              <span className="xp-judging-bar" aria-hidden="true"><i style={{ width: `${c.percentage * 3}%` }} /></span>
            </li>
          ))}
        </ul>
      </section>

      <RoadmapTrack />
      <ThemeFan />
      <Statement />

      <section className="xp-rewards" aria-labelledby="rewards-title">
        <p className="xp-eyebrow" data-reveal>Recognition // Opportunity</p>
        <h2 id="rewards-title" className="xp-title" data-split>Rewards</h2>
        <div className="xp-rewards-grid">
          <article className="xp-card xp-reward-feature" data-reveal>
            <p className="xp-eyebrow">{event.rewards.internship.label}</p>
            <h3>{event.rewards.internship.title}</h3>
            <p className="xp-reward-amount">
              ₹<span data-count={event.rewards.internship.amount}>{event.rewards.internship.amount.toLocaleString("en-IN")}</span>
              <small>/month</small>
            </p>
            <p className="xp-muted">{event.rewards.internship.per} at <b>{event.rewards.internship.where}</b></p>
            <p>{event.rewards.internship.who}</p>
          </article>
          <article className="xp-card" data-reveal>
            <p className="xp-eyebrow">{event.rewards.certificates.label}</p>
            <h3>{event.rewards.certificates.title}</h3>
            <p className="xp-reward-stat">{event.rewards.certificates.stat}</p>
          </article>
          <article className="xp-card" data-reveal>
            <p className="xp-eyebrow">{event.rewards.networking.label}</p>
            <h3>{event.rewards.networking.title}</h3>
            <div className="xp-network" aria-hidden="true"><span /><span /><span /></div>
          </article>
        </div>
      </section>

      <section id="faq" className="faq-section" aria-labelledby="faq-title">
        <div className="faq-heading">
          <p className="xp-eyebrow" data-reveal>Questions // Answers</p>
          <h2 id="faq-title" className="xp-title" data-split>FAQ</h2>
        </div>
        <div className="faq-list">
          {faq.map((item) => (
            <details className="faq-item" key={item.q} data-reveal>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <HallOfFame />
      <FinalCall />
    </div>
  );
}
