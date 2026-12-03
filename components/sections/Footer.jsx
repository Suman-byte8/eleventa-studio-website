"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ContactForm from "./ContactForm";
import { BOOK_HREF, EMAIL, EXT, NAV, PHONE_DISPLAY, PHONE_TEL, PRIVACY_HREF, SOCIAL, homeHref, whatsappLink } from "./lib/site";

const BOOK = "Book a Call";

/* Direct-contact cards drift toward the pointer, then spring back. */
function useMagnet(ref) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches || matchMedia("(pointer:coarse)").matches) return;
    const els = [...ref.current.querySelectorAll(".magnet")];
    const offs = els.map((el) => {
      const move = (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - (r.left + r.width / 2)) * 0.12}px, ${(e.clientY - (r.top + r.height / 2)) * 0.18}px)`;
      };
      const leave = () => { el.style.transform = ""; };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
    });
    return () => offs.forEach((f) => f());
  }, [ref]);
}

/* The contact section that closes the page: the big "Book a Call", the booking form with
   direct contact cards, nav links and contact details (CLAUDE.md §8). */
export default function Footer() {
  const cardsRef = useRef(null);
  useMagnet(cardsRef);
  const wa = whatsappLink();
  const onHome = usePathname() === "/";

  return (
    <footer className="foot" id="contact" data-dark>
      <div className="fpanel">
        <div className="ask mono"><i />Ready to elevate what you create?</div>

        {/* scrolls down to the form; each letter carries its own copy (::after) so hover rolls it up */}
        <a href={BOOK_HREF} className="lets" id="lets" data-reveal aria-label="Book a Call: jump to the form">
          {[...BOOK].map((c, i) =>
            c === " " ? (
              <span key={i} className="ch sp" />
            ) : (
              <span key={i} className="ch" aria-hidden="true" style={{ "--i": i }}>
                <span data-c={c} style={{ transitionDelay: `${i * 18}ms` }}>{c}</span>
              </span>
            )
          )}
        </a>

        <div className="book" id="book">
          <div className="book-intro">
            <h2>Tell us what you&apos;re building.</h2>
            <p>A few details and we&apos;ll set up a call. Prefer to skip the form? Reach us directly.</p>
          </div>
          <div className="book-grid" data-reveal>
            <div className="book-form">
              <ContactForm />
            </div>
            <div className="book-cards" ref={cardsRef}>
              <a className="ccard magnet c-wa" href={wa} {...EXT}>
                <span className="mono">WhatsApp</span>
                <b>Chat with us</b>
                <span className="cc-sub">{PHONE_DISPLAY}</span>
                <span className="cc-go" aria-hidden="true">↗</span>
              </a>
              <a className="ccard magnet c-call" href={PHONE_TEL}>
                <span className="mono">Call</span>
                <b>{PHONE_DISPLAY}</b>
                <span className="cc-sub">Call or WhatsApp</span>
                <span className="cc-go" aria-hidden="true">↗</span>
              </a>
              <a className="ccard magnet c-mail" href={`mailto:${EMAIL}`}>
                <span className="mono">Email</span>
                <b className="cc-mail">{EMAIL}</b>
                <span className="cc-sub">Write to us anytime</span>
                <span className="cc-go" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>

        <div className="fgrid">
          <div>
            <h4>Studio</h4>
            <p>Eleventa Studio<br />Serving businesses<br />all over India</p>
          </div>
          <div>
            <h4>Explore</h4>
            {/* this contact section is on every page; the others live on the home page */}
            {NAV.map((n) =>
              onHome || n.href === "#contact" ? (
                <a key={n.href} href={n.href}>{n.label}</a>
              ) : (
                <Link key={n.href} href={homeHref(n.href, onHome)}>{n.label}</Link>
              )
            )}
            <Link href={PRIVACY_HREF}>Privacy Policy</Link>
          </div>
          <div>
            <h4>Say hi</h4>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <a href={PHONE_TEL}>{PHONE_DISPLAY}</a>
          </div>
          <div>
            <h4>Follow</h4>
            {SOCIAL.map((s) => (
              <a key={s.label} href={s.href} {...EXT}>{s.label}</a>
            ))}
          </div>
        </div>

        <div className="fbase mono">
          <span>© <span data-year>2026</span> Eleventa Studio</span>
          <Link href={PRIVACY_HREF}>Privacy Policy</Link>
          <span>Let Us Elevate What You Create</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
