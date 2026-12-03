"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flower2 } from "lucide-react";
import { SHOW_WORK } from "@/components/sections/lib/work";
import { BOOK_HREF, NAV, homeHref, scrollToHash } from "@/components/sections/lib/site";

// single page: every entry scrolls to its section (Work only once there is client work to show)
const LINKS = SHOW_WORK ? [...NAV.slice(0, 3), { label: "Work", href: "#work" }, ...NAV.slice(3)] : NAV;

/* tone="light": the page under the bar is light at the top (the home hero), so the bar starts
   with ink text and switches to the usual white-on-ink once scrolled or when the menu is open. */
export default function Navbar({ tone = "dark" }) {
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#top");
  const onHome = usePathname() === "/";

  // Entrance: 100ms after the page is revealed (after the loader's wipe, if it's still up)
  useEffect(() => {
    let t = 0;
    const enter = () => { t = setTimeout(() => setMounted(true), 100); };
    if (document.querySelector("body > .ld:not(.is-released)")) {
      window.addEventListener("es:loaded", enter, { once: true });
    } else enter();
    return () => {
      window.removeEventListener("es:loaded", enter);
      clearTimeout(t);
    };
  }, []);

  // Background after scrolling past 40px
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll while the overlay is open; Escape closes it
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.__lenis?.stop(); // smooth scroll (sections below the hero) must pause too
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.__lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // highlight the section under the middle of the screen (the last one whose top has passed it)
  useEffect(() => {
    if (!onHome) return; // other pages: no section highlight (see aria-current below)
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      let current = LINKS[0].href;
      for (const l of LINKS) {
        const el = l.href === "#top" ? document.querySelector("section") : document.querySelector(l.href);
        if (el && el.getBoundingClientRect().top <= mid) current = l.href;
      }
      setActive(current);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, [onHome]);

  const inkText = tone === "light" && !scrolled && !open;
  const fg = inkText ? "text-ink" : "text-white";

  const toggle = () => setOpen((v) => !v);

  // close the menu (which also resumes smooth scroll) and glide to the section when it's on
  // this page; otherwise the link itself goes back to that section of the home page
  const go = (e, href) => {
    setOpen(false);
    window.__lenis?.start();
    if (!onHome && href === "#top") return;
    if (scrollToHash(href)) e.preventDefault();
  };

  const enter = `transition-[opacity,transform] duration-700 ease-entrance ${
    mounted ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
  }`;

  const stagger = (i) => ({ transitionDelay: open ? `${150 + i * 80}ms` : "0ms" });
  const linkEnter = `transition-[opacity,transform] duration-[600ms] ease-overlay ${
    open ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
  }`;

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-50 transition-colors duration-500 ${
          scrolled ? "bg-ink/80 backdrop-blur-md" : "bg-transparent"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-10 flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link
            href={homeHref("#top", onHome)}
            onClick={(e) => go(e, "#top")}
            aria-label={onHome ? "Eleventa Studio, back to top" : "Eleventa Studio home"}
            className={`${fg} transition-colors duration-500 text-xl md:text-2xl font-semibold tracking-tight z-50 ${enter} delay-0`}
          >
            eleventastudio
          </Link>

          {/* Center — desktop pill */}
          <div className={`hidden md:flex ${enter} ${mounted ? "delay-200" : "delay-0"}`}>
            <button
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-controls="site-menu"
              className={`flex px-5 py-2 rounded-full border text-sm transition-colors items-center gap-2 min-h-[44px] ${
                inkText ? "border-ink/20 text-ink hover:bg-ink/5" : "border-white/20 text-white/90 hover:bg-white/10"
              }`}
            >
              {open ? "Close" : "Navigate"}
            </button>
          </div>

          {/* Right — desktop: persistent Book a Call + flower */}
          <div className={`hidden md:flex items-center gap-5 ${enter} ${mounted ? "delay-[400ms]" : "delay-0"}`}>
            <Link
              href={homeHref(BOOK_HREF, onHome)}
              onClick={(e) => go(e, BOOK_HREF)}
              className="px-5 py-2 rounded-full bg-burgundy text-cream text-sm font-medium hover:bg-coral hover:text-ink transition-colors"
            >
              Book a Call
            </Link>
            <Flower2 className={`w-7 h-7 transition-colors duration-500 ${inkText ? "text-ink" : "text-white/90"}`} aria-hidden="true" />
          </div>

          {/* Right — mobile hamburger */}
          <div className={`md:hidden ${enter} ${mounted ? "delay-200" : "delay-0"}`}>
            <button
              type="button"
              onClick={toggle}
              aria-label="Toggle menu"
              aria-expanded={open}
              aria-controls="site-menu"
              className="w-11 h-11 -mr-1.5 flex flex-col items-center justify-center gap-1.5"
            >
              <span
                className={`block w-6 h-[2px] ${inkText ? "bg-ink" : "bg-white"} transition-[transform,background-color] duration-500 ease-overlay ${
                  open ? "rotate-45 translate-y-[4px]" : ""
                }`}
              />
              <span
                className={`block w-6 h-[2px] ${inkText ? "bg-ink" : "bg-white"} transition-[transform,background-color] duration-500 ease-overlay ${
                  open ? "-rotate-45 -translate-y-[4px]" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </nav>

      {/* Full-screen overlay menu */}
      <div
        id="site-menu"
        data-lenis-prevent
        className={`fixed inset-0 z-40 bg-ink flex flex-col items-center justify-center transition-[opacity,visibility] duration-700 ease-overlay ${
          open ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
      >
        <ul className="flex flex-col items-center gap-8 text-center">
          {LINKS.map(({ label, href }, i) => (
            <li key={label} className={linkEnter} style={stagger(i)}>
              <Link
                href={homeHref(href, onHome)}
                onClick={(e) => go(e, href)}
                aria-current={onHome && active === href ? "location" : undefined}
                className="text-white aria-[current=location]:text-coral font-instrument text-4xl md:text-6xl hover:opacity-60 transition-opacity"
              >
                {label}
              </Link>
            </li>
          ))}
          <li className={`mt-2 ${linkEnter}`} style={stagger(LINKS.length)}>
            <Link
              href={homeHref(BOOK_HREF, onHome)}
              onClick={(e) => go(e, BOOK_HREF)}
              className="inline-block px-8 py-3.5 rounded-full bg-burgundy text-cream text-sm md:text-base font-medium hover:bg-coral hover:text-ink transition-colors"
            >
              Book a Call
            </Link>
          </li>
        </ul>
      </div>
    </>
  );
}
