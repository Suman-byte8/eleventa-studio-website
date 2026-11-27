"use client";

import { useEffect, useRef, useState } from "react";
import { BOOK_HREF, scrollToHash } from "@/components/sections/lib/site";

const VIDEO_SRC =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260819_212700_3bb9329b-5c50-4257-a09b-ca85cf3654a3.mp4";

export default function Hero() {
  const [mounted, setMounted] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 300);

    // React doesn't always emit the `muted` attribute in server HTML,
    // which can block autoplay — enforce it and kick off playback.
    const v = videoRef.current;
    if (v) {
      v.muted = true;
      v.play().catch(() => {});
    }

    return () => clearTimeout(t);
  }, []);

  const enter = `transition-[opacity,transform] duration-900 ease-entrance ${
    mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
  }`;

  return (
    <section id="top" className="relative w-full h-screen overflow-hidden flex items-end justify-center">
      {/* Background video */}
      <div
        className={`absolute inset-0 transition-[opacity,transform] duration-[1400ms] ease-entrance ${
          mounted ? "scale-100 opacity-100" : "scale-105 opacity-0"
        }`}
      >
        <video
          ref={videoRef}
          src={VIDEO_SRC}
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover"
        />
      </div>

      {/* Foreground */}
      <div className="relative z-10 text-center px-6 pb-16 md:pb-24 max-w-4xl mx-auto">
        <h1
          className={`font-instrument text-white text-[2.5rem] leading-[0.95] sm:text-5xl md:text-6xl lg:text-7xl mb-5 md:mb-6 ${enter} ${
            mounted ? "delay-[400ms]" : "delay-0"
          }`}
        >
          Let Us Elevate<br className="hidden sm:block" /> What You Create
        </h1>

        <p
          className={`text-white/70 text-base md:text-lg mb-8 md:mb-10 max-w-md mx-auto ${enter} ${
            mounted ? "delay-[600ms]" : "delay-0"
          }`}
        >
          Branding, content, PR and tech under one roof, for businesses all over India.
        </p>

        <div className={`${enter} ${mounted ? "delay-[800ms]" : "delay-0"}`}>
          {/* scrolls to the contact form at the end of the page */}
          <a
            href={BOOK_HREF}
            onClick={(e) => { if (scrollToHash(BOOK_HREF)) e.preventDefault(); }}
            className="inline-block px-8 py-3.5 bg-burgundy text-cream text-sm md:text-base font-medium rounded-full hover:bg-coral hover:text-ink transition-colors"
          >
            Book a Call
          </a>
        </div>
      </div>
    </section>
  );
}
