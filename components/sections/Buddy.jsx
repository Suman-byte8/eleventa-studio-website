"use client";

import { useEffect, useRef, useState } from "react";

/* The studio's little mascot: a cream character whose two "ears" read as an 11 (eleventa).
   Its pupils follow the pointer, glance at whichever form field you're typing in, wander when
   you're idle, and it blinks now and then. Tapping it cycles what it says. Pure SVG + one rAF
   loop that only runs while the footer is on screen. */

const LINES = [
  "Hi! Got a project in mind?",
  "We're one call away.",
  "Branding, content, PR and tech. All here.",
  "The form's right up there.",
  "Let us elevate what you create.",
];

const EYES = [
  { cx: 74, cy: 104 },
  { cx: 126, cy: 104 },
];
const MAX = 9.5; // how far a pupil may travel inside its eye (svg units)

export default function Buddy() {
  const wrapRef = useRef(null);
  const [line, setLine] = useState(0);

  useEffect(() => {
    const wrap = wrapRef.current;
    const svg = wrap.querySelector("svg");
    const foot = wrap.closest("footer") || document.body;
    const eyes = [...svg.querySelectorAll("[data-eye]")].map((el) => ({
      ball: el.querySelector("[data-ball]"),
      pupil: el.querySelector("[data-pupil]"),
      x: 0,
      y: 0,
    }));
    const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;

    let px = null, py = null; // pointer (viewport px)
    let lastMove = 0;
    let focusEl = null; // a form field being typed in
    let wander = null, wanderAt = 0;
    let visible = false, raf = 0;

    const onMove = (e) => {
      px = e.clientX;
      py = e.clientY;
      lastMove = performance.now();
    };
    const onFocusIn = (e) => {
      if (e.target.matches?.("input, textarea")) focusEl = e.target;
    };
    const onFocusOut = () => { focusEl = null; };
    // excited while the pointer is on any link or button in the footer
    const onOver = (e) => wrap.classList.toggle("is-happy", !!e.target.closest?.("a, button:not(.buddy-hit)"));
    const onLeave = () => wrap.classList.remove("is-happy");

    const frame = (t) => {
      raf = visible ? requestAnimationFrame(frame) : 0;
      const body = svg.getBoundingClientRect();
      const unit = body.width / 200; // px per svg unit

      // where to look: the field being typed in, else the pointer, else a wandering point
      let tx, ty;
      if (focusEl) {
        const r = focusEl.getBoundingClientRect();
        tx = r.left + Math.min(r.width * 0.5, 160);
        ty = r.top + r.height / 2;
      } else if (px !== null && t - lastMove < 3500) {
        tx = px;
        ty = py;
      } else {
        if (!wander || t > wanderAt) {
          const a = Math.random() * Math.PI * 2;
          wander = { dx: Math.cos(a) * 400, dy: Math.sin(a) * 260 - 60 };
          wanderAt = t + 1400 + Math.random() * 1800;
        }
        tx = body.left + body.width / 2 + wander.dx;
        ty = body.top + body.height / 2 + wander.dy;
      }

      let near = false;
      for (const eye of eyes) {
        const r = eye.ball.getBoundingClientRect();
        const ex = r.left + r.width / 2, ey = r.top + r.height / 2;
        const dx = tx - ex, dy = ty - ey;
        const d = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, d / (unit * 90)); // close targets: a smaller glance
        const gx = (dx / d) * MAX * reach, gy = (dy / d) * MAX * reach;
        const k = reduced ? 1 : 0.18;
        eye.x += (gx - eye.x) * k;
        eye.y += (gy - eye.y) * k;
        eye.pupil.setAttribute("transform", `translate(${eye.x.toFixed(2)} ${eye.y.toFixed(2)})`);
        if (px !== null && Math.hypot(px - ex, py - ey) < body.width * 0.7) near = true;
      }
      wrap.classList.toggle("is-near", near);
    };

    // say hello (a short wave) the first time it's properly on screen
    let helloT = 0;
    const hello = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || reduced) return;
        hello.disconnect();
        wrap.classList.add("is-hello");
        helloT = setTimeout(() => wrap.classList.remove("is-hello"), 2700);
      },
      { threshold: 0.9 }
    );
    hello.observe(wrap);

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(frame);
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(wrap);

    // blink every few seconds (sometimes twice)
    let blinkT = 0;
    const blink = () => {
      wrap.classList.add("is-blink");
      setTimeout(() => wrap.classList.remove("is-blink"), 130);
      const twice = Math.random() < 0.25;
      blinkT = setTimeout(blink, twice ? 260 : 2400 + Math.random() * 3600);
    };
    if (!reduced) blinkT = setTimeout(blink, 1800);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    foot.addEventListener("focusin", onFocusIn);
    foot.addEventListener("focusout", onFocusOut);
    foot.addEventListener("pointerover", onOver);
    foot.addEventListener("pointerleave", onLeave);

    return () => {
      io.disconnect();
      hello.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(blinkT);
      clearTimeout(helloT);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      foot.removeEventListener("focusin", onFocusIn);
      foot.removeEventListener("focusout", onFocusOut);
      foot.removeEventListener("pointerover", onOver);
      foot.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // next line + a little hop (class removed and re-added so the animation restarts)
  const poke = () => {
    setLine((l) => (l + 1) % LINES.length);
    const svg = wrapRef.current.querySelector("svg");
    svg.classList.remove("is-hop");
    void svg.getBoundingClientRect();
    svg.classList.add("is-hop");
  };

  return (
    <div className="buddy" ref={wrapRef}>
      <p className="buddy-say" aria-live="polite">
        <span key={line}>{LINES[line]}</span>
      </p>
      <button type="button" className="buddy-hit" onClick={poke} aria-label="Say hi to the Eleventa Studio mascot">
        <svg
          onAnimationEnd={(e) => e.animationName === "buddy-hop" && e.currentTarget.classList.remove("is-hop")}
          viewBox="0 0 200 220" aria-hidden="true" focusable="false">
          <g className="b-body">
            {/* the two ears: an "11" */}
            <g className="b-ears">
              <rect className="b-ear" x="66" y="6" width="22" height="54" rx="11" />
              <rect className="b-ear b-ear-r" x="112" y="6" width="22" height="54" rx="11" />
              <rect x="72" y="14" width="10" height="20" rx="5" className="b-ear-in" />
              <rect x="118" y="14" width="10" height="20" rx="5" className="b-ear-in" />
            </g>
            {/* arms (the right one waves) */}
            <rect className="b-arm b-arm-l" x="10" y="112" width="22" height="50" rx="11" />
            <g className="b-wave">
              <rect className="b-arm" x="168" y="112" width="22" height="50" rx="11" />
            </g>
            {/* feet */}
            <ellipse className="b-foot" cx="72" cy="202" rx="22" ry="12" />
            <ellipse className="b-foot" cx="128" cy="202" rx="22" ry="12" />
            {/* body */}
            <rect className="b-skin" x="24" y="40" width="152" height="164" rx="70" />
            {/* eyes */}
            {EYES.map((e, i) => (
              <g key={i} data-eye className="b-eye" style={{ transformOrigin: `${e.cx}px ${e.cy}px` }}>
                <circle data-ball className="b-ball" cx={e.cx} cy={e.cy} r="22" />
                <g data-pupil>
                  <circle className="b-pupil" cx={e.cx} cy={e.cy} r="10.5" />
                  <circle className="b-glint" cx={e.cx - 3.5} cy={e.cy - 4} r="3.4" />
                </g>
              </g>
            ))}
            {/* brows lift when the pointer is close */}
            <path className="b-brow" d="M58 72 q16 -9 32 0" />
            <path className="b-brow" d="M110 72 q16 -9 32 0" />
            {/* cheeks */}
            <ellipse className="b-cheek" cx="50" cy="140" rx="13" ry="7.5" />
            <ellipse className="b-cheek" cx="150" cy="140" rx="13" ry="7.5" />
            {/* mouths: calm smile, "oh" (pointer near), big grin (on a link) */}
            <path className="b-mouth m-calm" d="M86 144 q14 12 28 0" />
            <ellipse className="b-mouth-fill m-oh" cx="100" cy="149" rx="8" ry="9.5" />
            <path className="b-mouth-fill m-grin" d="M80 140 h40 q-2 24 -20 24 q-18 0 -20 -24 z" />
          </g>
        </svg>
      </button>
    </div>
  );
}
