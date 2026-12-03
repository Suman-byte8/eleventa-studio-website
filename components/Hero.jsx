"use client";

import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { BOOK_HREF, scrollToHash } from "@/components/sections/lib/site";
import "./hero.css";

const VIDEO_SRC =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260819_212700_3bb9329b-5c50-4257-a09b-ca85cf3654a3.mp4";

/* The headline split into clipped lines and words: each word rises out of the line
   below with a slight tilt, one after another (same recipe as the reference). */
const LINES = [["Let", "Us", "Elevate"], ["What", "You", "Create"]].map((line, li) =>
  line.map((word, wi) => ({ word, i: li * 3 + wi }))
);

const SERVICES = ["Social media", "Graphic design", "PR", "Websites", "Web apps"];

const CROSSES = [0, 1, 2];

export default function Hero() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    // React doesn't always emit the `muted` attribute in server HTML,
    // which can block autoplay — enforce it and kick off playback.
    const v = videoRef.current;
    if (v) {
      v.muted = true;
      v.play().catch(() => {});
    }
  }, []);

  // Scroll-out parallax: one number on the section, CSS does the rest — the film eases in
  // while the copy lifts away, so the first scroll already has depth. Reduced motion stays still.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const el = sectionRef.current;
    let raf = 0;
    const paint = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight || 1)));
      el.style.setProperty("--hero-p", p.toFixed(3));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(paint); };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="top" ref={sectionRef} className="hero">
      <div className="hero-media" aria-hidden="true">
        <video ref={videoRef} src={VIDEO_SRC} autoPlay muted loop playsInline />
      </div>
      <div className="hero-scrim" aria-hidden="true" />

      <div className="hero-copy">
        <p className="hero-kicker">
          <i aria-hidden="true" />
          Creative &amp; digital studio — India
        </p>

        <h1 className="hero-title">
          {LINES.map((line, li) => (
            <span className="hero-line" key={li}>
              {line.map(({ word, i }) => (
                <span className="hero-word" key={word} style={{ "--d": `${140 + i * 50}ms` }}>
                  {word}
                </span>
              ))}
            </span>
          ))}
        </h1>

        <p className="hero-lede">
          Branding, content, PR and tech under one roof, for businesses all over India.
        </p>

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

      <aside className="hero-side">
        <p className="hero-kicker">Services</p>
        <ul>
          {SERVICES.map((s, i) => (
            <li key={s} style={{ "--d": `${900 + i * 70}ms` }}>
              <i aria-hidden="true" />
              {s}
            </li>
          ))}
        </ul>
      </aside>

      <div className="hero-foot">
        <span className="hero-crosses" aria-hidden="true">
          {CROSSES.map((c) => (
            <span className="hero-cross" key={c} style={{ "--d": `${860 + c * 80}ms` }} />
          ))}
        </span>
        <span className="hero-scroll">Scroll to explore</span>
        <span className="hero-crosses" aria-hidden="true">
          {CROSSES.map((c) => (
            <span className="hero-cross" key={c} style={{ "--d": `${1100 + c * 80}ms` }} />
          ))}
        </span>
      </div>
    </section>
  );
}
