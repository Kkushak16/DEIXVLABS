import { useEffect, useRef } from 'react';

// A Pokéball cursor (CSS cursor images in public/cursors) with a hand-drawn
// Gastly that floats after it. Built without Spline: no 3D runtime, no
// watermark, and we decide where Gastly goes.
//
// When the pointer is over text, Gastly moves to the nearest blank side of
// that text block so it never covers what the visitor is reading.

const SIZE = 96; // Gastly box in px (aura included)
const HALF = SIZE / 2;
const GAP = 18; // space kept between Gastly and the text it avoids
const EDGE = 8; // keep Gastly this far inside the viewport
const TRAIL = { x: -78, y: -64 }; // resting offset from the pointer
const TEXT_SELECTOR =
  'h1, h2, h3, h4, h5, h6, p, li, a, button, summary, label, blockquote, figcaption, dt, dd, td, th';

type Rect = { left: number; top: number; right: number; bottom: number };

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

/** Area of overlap between Gastly's box at (x, y) and a rect. */
function overlap(x: number, y: number, r: Rect) {
  const w = Math.min(x + HALF, r.right) - Math.max(x - HALF, r.left);
  const h = Math.min(y + HALF, r.bottom) - Math.max(y - HALF, r.top);
  return w > 0 && h > 0 ? w * h : 0;
}

/** The text block under the pointer, if any. */
function textBlockAt(x: number, y: number): Rect | null {
  const el = document.elementFromPoint(x, y)?.closest(TEXT_SELECTOR);
  if (!el || !el.textContent?.trim()) return null;
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
}

/** True if Gastly's body at (x, y) would sit on top of any text. */
function coversText(x: number, y: number) {
  const r = HALF * 0.55; // the visible body, not the faint aura
  return [[0, 0], [-r, -r], [r, -r], [-r, r], [r, r]].some(([dx, dy]) => textBlockAt(x + dx, y + dy));
}

/** Where Gastly should float for a given pointer position. */
function targetFor(px: number, py: number) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const fit = (x: number, y: number) => ({
    x: clamp(x, HALF + EDGE, vw - HALF - EDGE),
    y: clamp(y, HALF + EDGE, vh - HALF - EDGE),
  });

  const block = textBlockAt(px, py);
  if (!block) {
    // Pointer on a blank area: trail up-left, or the first nearby spot
    // around the pointer that has no text under it.
    const spots = [
      [TRAIL.x, TRAIL.y], [-TRAIL.x, TRAIL.y], [TRAIL.x, -TRAIL.y], [-TRAIL.x, -TRAIL.y],
      [0, -110], [0, 110], [-130, 0], [130, 0],
    ].map(([ox, oy]) => fit(px + ox, py + oy));
    return spots.find((s) => !coversText(s.x, s.y)) ?? spots[0];
  }

  // Pointer on text: try each blank side of that text block. Prefer spots
  // that cover no text at all, then the one closest to the pointer.
  const candidates = [
    fit(block.left - GAP - HALF, py),
    fit(block.right + GAP + HALF, py),
    fit(px, block.top - GAP - HALF),
    fit(px, block.bottom + GAP + HALF),
  ];
  let best = candidates[0];
  let bestScore = Infinity;
  for (const c of candidates) {
    const score =
      overlap(c.x, c.y, block) * 1000 + (coversText(c.x, c.y) ? 5000 : 0) + Math.hypot(c.x - px, c.y - py);
    if (score < bestScore) {
      bestScore = score;
      best = c;
    }
  }
  return best;
}

export function GastlyCursor() {
  const ghostRef = useRef<HTMLDivElement>(null);
  const pupilsRef = useRef<SVGGElement>(null);
  const ballRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const root = document.documentElement;
    root.classList.add('gastly-cursor-active'); // Pokéball cursor

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const ghost = ghostRef.current;
    if (!ghost || reducedMotion.matches) {
      return () => root.classList.remove('gastly-cursor-active');
    }

    const pointer = { x: -1, y: -1 };
    const pos = { x: -1, y: -1 };
    let target = { x: 0, y: 0 };
    let dirty = false;
    let frame = 0;
    let last = 0;
    // Capture animation state: while set, Gastly is pulled into the ball here.
    let captureAt: { x: number; y: number } | null = null;
    let capturing = false;
    const timers: number[] = [];

    const tick = (now: number) => {
      const dt = last ? Math.min(now - last, 64) : 16;
      last = now;
      if (dirty) {
        target = targetFor(pointer.x, pointer.y);
        dirty = false;
      }
      if (pos.x < 0) {
        pos.x = target.x;
        pos.y = target.y;
      }
      // Frame-rate independent easing towards the goal (faster when captured).
      const goal = captureAt ?? target;
      const k = 1 - Math.pow(1 - (captureAt ? 0.3 : 0.14), dt / 16.7);
      pos.x += (goal.x - pos.x) * k;
      pos.y += (goal.y - pos.y) * k;
      ghost.style.transform = `translate3d(${pos.x - HALF}px, ${pos.y - HALF}px, 0)`;

      // Eyes follow the Pokéball.
      const dx = pointer.x - pos.x;
      const dy = pointer.y - pos.y;
      const d = Math.hypot(dx, dy) || 1;
      pupilsRef.current?.setAttribute('transform', `translate(${(dx / d) * 3} ${(dy / d) * 3})`);

      if (Math.abs(goal.x - pos.x) > 0.3 || Math.abs(goal.y - pos.y) > 0.3 || dirty) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
        last = 0;
      }
    };
    const wake = () => {
      dirty = true;
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      ghost.classList.add('is-visible');
      wake();
    };
    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget) ghost.classList.remove('is-visible');
    };
    // Click: the Pokéball opens where you clicked, captures Gastly, wobbles,
    // then releases it. Purely visual; the click itself goes through as normal.
    const ball = ballRef.current;
    const later = (ms: number, fn: () => void) => { timers.push(window.setTimeout(fn, ms)); };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || capturing || !ball) return;
      capturing = true;
      const at = { x: e.clientX, y: e.clientY };
      ball.style.transform = `translate3d(${at.x - 22}px, ${at.y - 22}px, 0)`;
      ball.className = 'capture-ball is-shown is-open';
      captureAt = at;
      wake();
      later(300, () => ghost.classList.add('is-captured'));
      later(750, () => { ball.className = 'capture-ball is-shown is-wobbling'; });
      later(2000, () => { ball.className = 'capture-ball is-shown is-caught'; });
      later(2700, () => {
        ball.className = 'capture-ball is-shown is-open is-releasing';
        pos.x = at.x;
        pos.y = at.y;
        captureAt = null;
        ghost.classList.remove('is-captured');
        wake();
      });
      later(3300, () => {
        ball.className = 'capture-ball';
        capturing = false;
      });
    };

    // Scrolling changes what is under a still pointer.
    const onScroll = () => { if (pointer.x >= 0) wake(); };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseout', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseout', onLeave);
      root.classList.remove('gastly-cursor-active');
    };
  }, []);

  return (
    <>
    <div ref={ballRef} className="capture-ball" aria-hidden="true">
      <svg viewBox="0 0 44 44" width="44" height="44">
        <g className="capture-ball-bottom">
          <path d="M3 22a19 19 0 0 0 38 0z" fill="#f4f4f4" stroke="#111" strokeWidth="2.4" />
        </g>
        <g className="capture-ball-top">
          <path d="M3 22a19 19 0 0 1 38 0z" fill="#e3350d" stroke="#111" strokeWidth="2.4" />
          <rect x="3" y="20.4" width="38" height="3.2" fill="#111" />
        </g>
        <circle className="capture-ball-button" cx="22" cy="22" r="5.6" fill="#f4f4f4" stroke="#111" strokeWidth="2.4" />
      </svg>
      <span className="capture-flash" />
      <span className="capture-stars"><i>✦</i><i>✦</i><i>✦</i></span>
    </div>
    <div ref={ghostRef} className="gastly" aria-hidden="true">
      <div className="gastly-state">
      <div className="gastly-float">
        <span className="gastly-aura" />
        <svg className="gastly-body" viewBox="0 0 100 100" width="62" height="62">
          <defs>
            <radialGradient id="gastly-skin" cx="0.38" cy="0.32" r="0.75">
              <stop offset="0" stopColor="#4a3a5c" />
              <stop offset="0.55" stopColor="#1c1526" />
              <stop offset="1" stopColor="#07050b" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="40" fill="url(#gastly-skin)" stroke="#2a1f38" strokeWidth="1.5" />
          {/* angry eyes */}
          <path d="M20 38 L45 49 Q42 62 31 61 Q19 57 20 38 Z" fill="#f5f3f7" />
          <path d="M80 38 L55 49 Q58 62 69 61 Q81 57 80 38 Z" fill="#f5f3f7" />
          <g ref={pupilsRef}>
            <ellipse cx="34" cy="53" rx="2.6" ry="3.6" fill="#120d18" />
            <ellipse cx="66" cy="53" rx="2.6" ry="3.6" fill="#120d18" />
          </g>
          {/* grin with fangs */}
          <path d="M30 68 Q50 86 70 68 Q50 78 30 68 Z" fill="#6b2337" />
          <path d="M36 70.5 L39 77 L41.5 72.5 Z M64 70.5 L61 77 L58.5 72.5 Z" fill="#f5f3f7" />
        </svg>
      </div>
      </div>
    </div>
    </>
  );
}
