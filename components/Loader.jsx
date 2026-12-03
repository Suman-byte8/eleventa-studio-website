"use client";

import { useEffect, useRef, useState } from "react";
import { canGL } from "@/components/sections/lib/util";

/* Full-screen loader (direction from lusion.co: a big rolling counter, a progress line, then a
   slanted wipe). It covers the page from the first paint (server-rendered) while the site loads
   behind it, and the counter follows real milestones: typefaces, the page's assets and the hero's
   3D scene. Until it releases the page, the rest of the site holds its entrance animations
   (see .ld in globals.css), so the hero plays as it's revealed. */

const STEPS = [
  { key: "fonts", label: "Typefaces", w: 0.25 },
  { key: "page", label: "Images & scripts", w: 0.35 },
  { key: "scene", label: "3D scene", w: 0.4 },
];
// each column holds 0–9 twice, so a wrap (9 → 0) rolls forward into the second set, then snaps back
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export default function Loader() {
  const rootRef = useRef(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const done = { fonts: false, page: false, scene: false };
    const mark = (k) => {
      if (done[k]) return;
      done[k] = true;
      root.querySelector(`[data-step="${k}"]`)?.classList.add("ok");
    };

    if (document.fonts?.ready) document.fonts.ready.then(() => mark("fonts"));
    else mark("fonts");
    const onLoad = () => mark("page");
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    const gl = canGL();
    const sceneReady = () => {
      const s = document.querySelector(".hero-stage");
      return !s || !gl || s.classList.contains("is-live");
    };

    const cols = [...root.querySelectorAll(".ld-col")];
    const pos = [0, 0, 0];
    const place = (c, idx, animate) => {
      if (!animate) c.style.transition = "none";
      c.style.transform = `translateY(${-idx * 5}%)`;
      if (!animate) { void c.offsetHeight; c.style.transition = ""; }
    };
    const onRolled = (e) => {
      const i = cols.indexOf(e.currentTarget);
      if (e.propertyName === "transform" && pos[i] >= 10) { pos[i] -= 10; place(cols[i], pos[i], false); }
    };
    cols.forEach((c) => c.addEventListener("transitionend", onRolled));
    const setCount = (v) => {
      v = Math.min(1, Math.max(0, v));
      const s = String(Math.round(v * 100)).padStart(3, "0");
      cols.forEach((c, i) => {
        const d = Number(s[i]), cur = pos[i] % 10;
        if (d === cur) return;
        let base = pos[i] - cur; // 0 or 10: which copy of 0–9 the column is showing
        if (d < cur && base === 10) { place(c, cur, false); base = 0; } // snap back first, to make room
        pos[i] = base + (d > cur ? d : d + 10); // always roll forward
        place(c, pos[i], true);
      });
      root.style.setProperty("--p", v.toFixed(4));
      root.setAttribute("aria-valuenow", String(Math.round(v * 100)));
      root.classList.toggle("is-full", v >= 0.995);
    };

    const t0 = performance.now();
    const MIN = reduced ? 300 : 1600; // long enough for the count to read
    const MAX = 9000; // never hold the site hostage
    let shown = 0, raf = 0, lenisHeld = false, last = t0;
    const timers = [];

    const release = () => {
      root.classList.add("is-released"); // the page's own animations start now
      if (lenisHeld) window.__lenis?.start();
      window.dispatchEvent(new Event("es:loaded"));
    };
    // hold on 100 for a beat, then: digits slide away and the line collapses, then the wipe
    const exit = () => {
      const after = (ms, fn) => timers.push(setTimeout(fn, reduced ? 0 : ms));
      after(420, () => {
        root.classList.add("is-done");
        after(620, () => {
          root.classList.add("is-out");
          after(260, release);
          timers.push(setTimeout(() => setGone(true), reduced ? 450 : 1400));
        });
      });
    };

    const frame = (now) => {
      // smooth scroll is created by the page after this mounts: hold it once it exists
      if (!lenisHeld && window.__lenis) { window.__lenis.stop(); lenisHeld = true; }
      if (!done.scene && sceneReady()) mark("scene");
      // (rAF timestamps can start a hair before t0: clamp both)
      const el = Math.max(0, now - t0);
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = Math.max(last, now);
      if (el > MAX) STEPS.forEach((s) => mark(s.key));

      const reached = STEPS.reduce((a, s) => a + (done[s.key] ? s.w : 0), 0);
      const all = reached > 0.999;
      // creep toward the next milestone so the count never sits dead, but never claim 100 early
      const goal = all ? 1 : Math.min(0.96, reached + 0.14 * (1 - Math.exp(-el / 1400)));
      const g = Math.min(goal, el / MIN);
      shown += (g - shown) * (reduced ? 1 : 1 - Math.exp(-dt * 4.5)); // time-based: same feel at any frame rate
      if (Math.abs(g - shown) < 0.002) shown = g;
      setCount(shown);

      if (all && shown >= 0.999) { setCount(1); exit(); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      window.removeEventListener("load", onLoad);
      if (lenisHeld) window.__lenis?.start();
      cols.forEach((c) => c.removeEventListener("transitionend", onRolled));
    };
  }, []);

  if (gone) return null;

  return (
    <div className="ld" ref={rootRef} role="progressbar" aria-label="Loading Eleventa Studio" aria-valuemin={0} aria-valuemax={100}>
      <div className="ld-trail" />
      <div className="ld-panel">
        <div className="ld-top">
          <span className="ld-brand">eleventastudio</span>
          <span className="ld-mono">Let Us Elevate What You Create</span>
        </div>

        <div className="ld-mid" aria-hidden="true">
          <i className="ld-fill" />
          <i className="ld-head" />
        </div>

        <div className="ld-bottom">
          <div className="ld-count" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <span className="ld-win" key={i} style={{ "--i": i }}>
                <span className="ld-col">
                  {/* 0–9 twice, so digits repeat: key by position (the list never changes) */}
                  {DIGITS.map((d, k) => <span key={k}>{d}</span>)}
                </span>
              </span>
            ))}
            <span className="ld-pct">%</span>
          </div>
          <ul className="ld-steps">
            {STEPS.map((s) => (
              <li key={s.key} data-step={s.key}>
                <i aria-hidden="true" />
                {s.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
