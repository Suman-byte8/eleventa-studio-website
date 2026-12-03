"use client";

import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { BOOK_HREF, scrollToHash } from "@/components/sections/lib/site";
import { canGL, isPhone } from "@/components/sections/lib/util";
import "./hero.css";

/* Home hero — direction taken from lusion.co (the idea, not the brand): a cream page, a big inset
   ink window filled with glossy 3D "jacks" you can push around, and the statement set beneath it.
   The headline rises word by word out of clipped lines; scrolling orbits the 3D camera and
   lifts the copy away. Entrances are CSS (they finish without JS); the 3D is progressive. */

const LINES = [["Let", "Us", "Elevate"], ["What", "You", "Create"]].map((line, li) =>
  line.map((word, wi) => ({ word, i: li * 3 + wi }))
);
const SERVICES = ["Social media", "Graphic design", "PR", "Websites", "Web apps"];
const CROSSES = [0, 1, 2];

export default function Hero() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current, stage = stageRef.current;
    const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
    let jacks = null, cancelled = false;

    // scroll progress through the hero: CSS reads --hero-p, the 3D camera reads setScroll
    let raf = 0;
    const paint = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight || 1)));
      if (!reduced) section.style.setProperty("--hero-p", p.toFixed(3));
      jacks?.setScroll(p);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(paint); };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    // the 3D stage, loaded after first paint; without WebGL the window keeps its CSS fallback
    (async () => {
      if (!canGL()) return;
      try {
        const [THREE, { RoomEnvironment }, { mergeGeometries }, { initJacks }] = await Promise.all([
          import("three"),
          import("three/addons/environments/RoomEnvironment.js"),
          import("three/addons/utils/BufferGeometryUtils.js"),
          import("./hero/jacks"),
        ]);
        if (cancelled) return;
        jacks = initJacks({ THREE, RoomEnvironment, mergeGeometries, stage, phone: isPhone(), reduced });
        jacks.setScroll(Math.min(1, window.scrollY / (window.innerHeight || 1)));
        stage.classList.add("is-live");
      } catch (e) {
        console.warn("hero 3D unavailable", e);
      }
    })();

    return () => {
      cancelled = true;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      jacks?.dispose();
      stage.classList.remove("is-live");
    };
  }, []);

  return (
    <section id="top" ref={sectionRef} className="hero">
      <div className="hero-stage" ref={stageRef}>
        {/* the WebGL canvas is prepended here; this layer is the no-WebGL fallback */}
        <div className="hero-fallback" aria-hidden="true"><i /><i /><i /><i /></div>
        <p className="hero-caption" aria-hidden="true">Fig. 00 — the studio, in pieces</p>
        <ul className="hero-hints" aria-hidden="true">
          <li><i />Move to push</li>
          <li>Click to scatter</li>
        </ul>
      </div>

      <div className="hero-row">
        <div className="hero-copy">
          <p className="hero-kicker">
            <i aria-hidden="true" />
            Creative &amp; digital studio — India
          </p>
          <h1 className="hero-title">
            {LINES.map((line, li) => (
              <span className="hero-line" key={li}>
                {line.map(({ word, i }) => (
                  <span className="hero-word" key={word} style={{ "--d": `${420 + i * 60}ms` }}>
                    {word}
                  </span>
                ))}
              </span>
            ))}
          </h1>
        </div>

        <div className="hero-side">
          <p className="hero-lede">
            Branding, content, PR and tech under one roof, for businesses all over India.
          </p>
          <ul className="hero-services" aria-label="Services">
            {SERVICES.map((s, i) => (
              <li key={s} style={{ "--d": `${900 + i * 60}ms` }}>{s}</li>
            ))}
          </ul>
          {/* scrolls to the contact form at the end of the page */}
          <a
            href={BOOK_HREF}
            onClick={(e) => { if (scrollToHash(BOOK_HREF)) e.preventDefault(); }}
            className="hero-cta"
          >
            Book a Call
            <span className="hero-cta-arrow" aria-hidden="true">
              <ArrowRight size={16} strokeWidth={1.75} />
            </span>
          </a>
        </div>
      </div>

      <div className="hero-foot" aria-hidden="true">
        <span className="hero-crosses">
          {CROSSES.map((c) => <span className="hero-cross" key={c} style={{ "--d": `${1000 + c * 80}ms` }} />)}
        </span>
        <span className="hero-scroll">Scroll to explore</span>
        <span className="hero-crosses">
          {CROSSES.map((c) => <span className="hero-cross" key={c} style={{ "--d": `${1240 + c * 80}ms` }} />)}
        </span>
      </div>
    </section>
  );
}
