import { useEffect, useRef } from 'react';

/**
 * An illustrated "virtual lab" running a simulation: a swinging pendulum with
 * its trace on an oscilloscope, a slowly turning molecule and live readouts.
 * Pure SVG + CSS (no image download); animations only run while on screen.
 */
export function LabSimVisual() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([entry]) => el.classList.toggle('is-playing', entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Sine trace for the oscilloscope, drawn twice so it can loop seamlessly.
  const wave = Array.from({ length: 121 }, (_, i) => {
    const x = i * 10;
    const y = 90 + Math.sin((i / 120) * Math.PI * 4) * 58 * Math.exp(-i / 260);
    return `${i ? 'L' : 'M'}${x} ${y.toFixed(1)}`;
  }).join(' ');

  const atoms: [number, number, number][] = [[0, 0, 26], [-78, -44, 17], [80, -40, 17], [-60, 72, 15], [70, 66, 15], [0, -110, 12]];

  return (
    <svg ref={ref} className="labsim" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of a virtual lab simulation: a pendulum, its waveform on an oscilloscope and a molecule model">
      <defs>
        <radialGradient id="ls-bg" cx="50%" cy="40%" r="75%">
          <stop offset="0" stopColor="#2a2219" />
          <stop offset=".6" stopColor="#15120d" />
          <stop offset="1" stopColor="#0b0a08" />
        </radialGradient>
        <pattern id="ls-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="#ece6d3" strokeOpacity=".06" />
        </pattern>
        <radialGradient id="ls-bob" cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#fff4dc" />
          <stop offset=".45" stopColor="#f2a541" />
          <stop offset="1" stopColor="#b8521f" />
        </radialGradient>
        <radialGradient id="ls-glow"><stop offset="0" stopColor="#f2a541" stopOpacity=".45" /><stop offset="1" stopColor="#f2a541" stopOpacity="0" /></radialGradient>
        <clipPath id="ls-scope"><rect x="0" y="0" width="420" height="180" rx="14" /></clipPath>
      </defs>

      <rect width="1600" height="900" fill="url(#ls-bg)" />
      <rect width="1600" height="900" fill="url(#ls-grid)" />

      {/* HUD */}
      <g className="labsim-hud" fontFamily="JetBrains Mono, monospace" fontSize="15" letterSpacing="3" fill="#b9b19c">
        <text x="70" y="80">VLAB // SIM-01 · SIMPLE PENDULUM</text>
        <text x="1530" y="80" textAnchor="end" fill="#f2a541"><tspan className="labsim-live">●</tspan> LIVE</text>
        <path d="M70 100H560" stroke="#ece6d3" strokeOpacity=".15" />
        <path d="M1040 100H1530" stroke="#ece6d3" strokeOpacity=".15" />
      </g>

      {/* Pendulum */}
      <g>
        <path d="M800 150 m-180 10 h360" stroke="#ece6d3" strokeOpacity=".25" strokeWidth="3" />
        <path d="M593 547 A 440 440 0 0 0 1007 547" fill="none" stroke="#f2a541" strokeOpacity=".3" strokeWidth="2" strokeDasharray="6 10" />
        <g className="labsim-pendulum">
          <line x1="800" y1="160" x2="800" y2="600" stroke="#ece6d3" strokeOpacity=".7" strokeWidth="3" />
          <circle cx="800" cy="600" r="110" fill="url(#ls-glow)" />
          <circle cx="800" cy="600" r="38" fill="url(#ls-bob)" />
        </g>
        <circle cx="800" cy="160" r="9" fill="#ece6d3" />
      </g>

      {/* Molecule */}
      <g transform="translate(270 470)">
        <g className="labsim-molecule">
          {atoms.slice(1).map(([x, y], i) => <line key={i} x1="0" y1="0" x2={x} y2={y} stroke="#8fa3b8" strokeOpacity=".6" strokeWidth="4" />)}
          {atoms.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i ? '#8fa3b8' : '#ece6d3'} fillOpacity={i ? 0.85 : 1} />)}
        </g>
        <text y="190" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="14" letterSpacing="3" fill="#7d7562">MOLECULAR VIEWER</text>
      </g>

      {/* Oscilloscope */}
      <g transform="translate(1110 380)">
        <rect width="420" height="180" rx="14" fill="#0d0c0a" stroke="#f2a541" strokeOpacity=".35" />
        <g clipPath="url(#ls-scope)">
          <path d="M0 90H420M140 0V180M280 0V180" stroke="#ece6d3" strokeOpacity=".08" />
          <g className="labsim-wave">
            <path d={wave} fill="none" stroke="#f2a541" strokeWidth="3" />
            <path d={wave} transform="translate(1200 0)" fill="none" stroke="#f2a541" strokeWidth="3" />
          </g>
        </g>
        <text y="214" fontFamily="JetBrains Mono, monospace" fontSize="14" letterSpacing="3" fill="#7d7562">θ(t) · DAMPED OSCILLATION</text>
      </g>

      {/* Readouts */}
      <g fontFamily="JetBrains Mono, monospace" letterSpacing="2">
        {[['LENGTH', '1.20 m'], ['GRAVITY', '9.81 m/s²'], ['PERIOD', '2.20 s'], ['DAMPING', '0.04']].map(([k, v], i) => (
          <g key={k} transform={`translate(${70 + i * 128} 150)`}>
            <text fontSize="12" fill="#7d7562">{k}</text>
            <text y="28" fontSize="19" fill="#ece6d3">{v}</text>
          </g>
        ))}
        <g transform="translate(1530 150)" textAnchor="end">
          <text fontSize="12" fill="#7d7562">EXPERIMENT</text>
          <text y="28" fontSize="19" fill="#f2a541">03 / 12</text>
        </g>
      </g>
    </svg>
  );
}
