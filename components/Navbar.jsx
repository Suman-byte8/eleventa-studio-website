"use client";

import { useEffect, useState } from "react";
import { Flower2 } from "lucide-react";

const LINKS = ["Home", "Story", "Collection", "Inquire"];

export default function Navbar() {
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Entrance: mount after 100ms
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(t);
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

  const toggle = () => setOpen((v) => !v);

  const enter = `transition-[opacity,transform] duration-700 ease-entrance ${
    mounted ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
  }`;

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-50 transition-colors duration-500 ${
          scrolled ? "bg-black/80 backdrop-blur-md" : "bg-transparent"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-10 flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <a
            href="#"
            className={`text-white text-xl md:text-2xl font-semibold tracking-tight z-50 ${enter} delay-0`}
          >
            Aurevon
          </a>

          {/* Center — desktop pill */}
          <div className={`hidden md:flex ${enter} ${mounted ? "delay-200" : "delay-0"}`}>
            <button
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-controls="site-menu"
              className="flex px-5 py-2 rounded-full border border-white/20 text-white/90 text-sm hover:bg-white/10 transition-colors items-center gap-2"
            >
              {open ? "Close" : "Navigate"}
            </button>
          </div>

          {/* Right — desktop flower */}
          <div className={`hidden md:flex ${enter} ${mounted ? "delay-[400ms]" : "delay-0"}`}>
            <Flower2 className="w-7 h-7 text-white/90" aria-hidden="true" />
          </div>

          {/* Right — mobile hamburger */}
          <div className={`md:hidden ${enter} ${mounted ? "delay-200" : "delay-0"}`}>
            <button
              type="button"
              onClick={toggle}
              aria-label="Toggle menu"
              aria-expanded={open}
              aria-controls="site-menu"
              className="w-8 h-8 flex flex-col items-center justify-center gap-1.5"
            >
              <span
                className={`block w-6 h-[2px] bg-white transition-transform duration-500 ease-overlay ${
                  open ? "rotate-45 translate-y-[4px]" : ""
                }`}
              />
              <span
                className={`block w-6 h-[2px] bg-white transition-transform duration-500 ease-overlay ${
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
        className={`fixed inset-0 z-40 bg-black flex flex-col items-center justify-center transition-[opacity,visibility] duration-700 ease-overlay ${
          open ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
      >
        <ul className="flex flex-col items-center gap-8 text-center">
          {LINKS.map((label, i) => (
            <li
              key={label}
              className={`transition-[opacity,transform] duration-[600ms] ease-overlay ${
                open ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
              }`}
              style={{ transitionDelay: open ? `${150 + i * 80}ms` : "0ms" }}
            >
              <a
                href="#"
                onClick={() => setOpen(false)}
                className="text-white font-instrument text-4xl md:text-6xl hover:opacity-60 transition-opacity"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
