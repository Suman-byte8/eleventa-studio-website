"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import Footer from "@/components/sections/Footer";
import { scrollToHash } from "@/components/sections/lib/site";
import { GLANCE, SECTIONS, UPDATED } from "./policy";

const pad = (n) => String(n).padStart(2, "0");

/* The privacy page, in the site's language: dark hero with floating toy shapes, "at a glance"
   cards, a sticky contents list that tracks the section you're reading, smooth scrolling,
   reveal-on-scroll, and the shared contact footer. */
export default function PrivacyPage() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const offs = [];

    // smooth scroll (same feel as the home page)
    let lenis = null;
    if (!reduced) {
      lenis = new Lenis({ lerp: 0.1 });
      window.__lenis = lenis;
      offs.push(() => { lenis.destroy(); if (window.__lenis === lenis) window.__lenis = null; });
    }

    // reveal on scroll
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -10% 0px" }
    );
    root.querySelectorAll(".rv, .fade").forEach((el) => io.observe(el));
    offs.push(() => io.disconnect());

    // in-page links glide (contents list, footer form, back to top)
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute("href") === "#") return;
      if (scrollToHash(a.getAttribute("href"))) e.preventDefault();
    };
    root.addEventListener("click", onClick);
    offs.push(() => root.removeEventListener("click", onClick));

    // years follow today's date
    root.querySelectorAll("[data-year]").forEach((el) => { el.textContent = String(new Date().getFullYear()); });

    // contents: highlight the section being read + reading progress
    const secs = [...root.querySelectorAll(".pv-sec")];
    const links = [...root.querySelectorAll(".pv-toc a")];
    const bar = root.querySelector(".pv-progress i");
    const article = root.querySelector(".pv-article");
    let raf;
    const loop = (t) => {
      if (lenis) lenis.raf(t);
      const line = window.innerHeight * 0.35;
      let cur = 0;
      secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) cur = i; });
      links.forEach((l, i) => l.classList.toggle("on", i === cur));
      const r = article.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (line - r.top) / Math.max(1, r.height - line)));
      bar.style.transform = `scaleX(${p})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    offs.push(() => cancelAnimationFrame(raf));

    return () => offs.forEach((f) => f());
  }, []);

  return (
    <div className="es pv" ref={rootRef}>
      <main>
        <section className="pv-hero" id="top" data-dark>
          <div className="pv-toys" aria-hidden="true"><i /><i /><i /><i /><i /></div>
          <p className="mono pv-kicker fade"><i />Legal · Last updated {UPDATED}</p>
          <h1 className="rv">
            <span className="ln"><span>Privacy</span></span>
            <span className="ln"><span><em>Policy.</em></span></span>
          </h1>
          <p className="pv-lead fade">
            What we collect when you visit our website, why we collect it, and the choices you have. In plain words.
          </p>
          <div className="pv-meta mono">
            <span><b />Applies to this website</span>
            <span><b />Under India&apos;s DPDP Act, 2023</span>
            <a href="#contact-us"><b />Questions? Ask us</a>
          </div>
        </section>

        <section className="pv-glance" aria-label="At a glance">
          <h2 className="mono">At a glance</h2>
          <div className="pv-cards">
            {GLANCE.map((g) => (
              <div key={g.title} className={`pv-card ${g.tone} fade`}>
                <span className="pv-dot" aria-hidden="true" />
                <h3>{g.title}</h3>
                <p>{g.text}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="pv-body">
          <aside className="pv-toc" aria-label="Contents">
            <p className="mono">Contents</p>
            <div className="pv-progress" aria-hidden="true"><i /></div>
            <ol>
              {SECTIONS.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}><span className="mono">{pad(i + 1)}</span>{s.title}</a>
                </li>
              ))}
            </ol>
          </aside>

          <article className="pv-article">
            {SECTIONS.map((s, i) => (
              <section key={s.id} id={s.id} className="pv-sec">
                {/* the fade lives inside, so the section's own position (the scroll target) never shifts */}
                <div className="fade">
                  <h2><span className="mono">{pad(i + 1)}</span>{s.title}</h2>
                  {s.body}
                </div>
              </section>
            ))}
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}
