"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Buddy from "./Buddy";
import ContactForm from "./ContactForm";
import { SERVICES } from "./Services";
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

/* A label that rolls up to a coral copy of itself on hover (see .fl in sections.css). */
const Roll = ({ children }) => (
  <span className="fl"><span data-t={children}>{children}</span></span>
);

/* A footer link whose label rolls up on hover. Home-page sections are plain anchors on "/"
   (the page's own smooth scroll picks them up) and lead back to "/#section" elsewhere;
   Contact is this footer, so it's always local. */
function FLink({ href, onHome, children }) {
  const inner = <Roll>{children}</Roll>;
  return onHome || href === "#contact" ? (
    <a className="flink" href={href}>{inner}</a>
  ) : (
    <Link className="flink" href={homeHref(href, onHome)}>{inner}</Link>
  );
}

/* Reveals inside the footer (it's shared by every page, so it can't rely on the page's own
   observer) and the studio's local time. */
function useFooterLife(ref, clockRef) {
  useEffect(() => {
    const root = ref.current;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -10% 0px" }
    );
    root.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

    const fmt = new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
    const tick = () => { if (clockRef.current) clockRef.current.textContent = fmt.format(new Date()); };
    tick();
    const t = setInterval(tick, 15000);
    return () => { io.disconnect(); clearInterval(t); };
  }, [ref, clockRef]);
}

/* The contact section that closes the page: the big "Book a Call", the booking form with
   direct contact cards, then the footer proper: links, the mascot, the wordmark and the base
   line (contact details exactly as in CLAUDE.md §8). */
export default function Footer() {
  const rootRef = useRef(null);
  const cardsRef = useRef(null);
  const clockRef = useRef(null);
  useMagnet(cardsRef);
  useFooterLife(rootRef, clockRef);
  const wa = whatsappLink();
  const onHome = usePathname() === "/";

  return (
    <footer className="foot" id="contact" data-dark ref={rootRef}>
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

        <div className="fend">
          <div className="fend-lead" data-reveal>
            <p className="fend-say">
              One studio for branding, content, PR and tech.
            </p>
            <p className="fend-meta mono">
              <i aria-hidden="true" />
              India <span aria-hidden="true">·</span> <span ref={clockRef}>--:--</span> IST
            </p>
            <a className="fend-wa" href={wa} {...EXT}>
              <span>WhatsApp us</span>
              <span className="fend-wa-go" aria-hidden="true">↗</span>
            </a>
          </div>

          <nav className="fcols" aria-label="Footer" data-reveal>
            <div>
              <h4>Explore</h4>
              {/* this contact section is on every page; the others live on the home page */}
              {NAV.map((n) => <FLink key={n.href} href={n.href} onHome={onHome}>{n.label}</FLink>)}
            </div>
            <div>
              <h4>Services</h4>
              {SERVICES.map((s) => <FLink key={s.name} href="#services" onHome={onHome}>{s.name}</FLink>)}
            </div>
            <div>
              <h4>Say hi</h4>
              <a className="flink" href={`mailto:${EMAIL}`}><Roll>Email</Roll></a>
              <a className="flink" href={PHONE_TEL}><Roll>{PHONE_DISPLAY}</Roll></a>
              <a className="flink" href={wa} {...EXT}><Roll>WhatsApp</Roll></a>
            </div>
            <div>
              <h4>Follow</h4>
              {SOCIAL.map((s) => (
                <a key={s.label} className="flink" href={s.href} {...EXT}>
                  <Roll>{s.label}</Roll>
                  <em aria-hidden="true">↗</em>
                </a>
              ))}
            </div>
          </nav>
        </div>

        {/* the wordmark, with the mascot standing on the line above it */}
        <div className="fmark">
          <Buddy />
          <p className="fword" data-reveal aria-hidden="true">
            {[..."eleventastudio"].map((c, i) => (
              <span key={i} style={{ "--i": i }}><span>{c}</span></span>
            ))}
          </p>
        </div>

        <div className="fbase mono">
          <span>© <span data-year>2026</span> Eleventa Studio</span>
          <Link href={PRIVACY_HREF}>Privacy Policy</Link>
          <span className="fbase-tag">Let Us Elevate What You Create</span>
          <a href="#top" className="fbase-top">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
