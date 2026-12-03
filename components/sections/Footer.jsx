"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, Copy, Mail, MessageCircle, Phone } from "lucide-react";
import Buddy from "./Buddy";
import ContactForm from "./ContactForm";
import { SERVICES } from "./Services";
import { EMAIL, EXT, NAV, PHONE_DISPLAY, PHONE_TEL, PRIVACY_HREF, SOCIAL, homeHref, whatsappLink } from "./lib/site";

/* What happens after the form (no timings or promises the studio hasn't made). */
const STEPS = [
  { t: "Tell us the basics", d: "Your business, what you need, and the best way to reach you." },
  { t: "We get in touch", d: "On WhatsApp, a call or email, whichever suits you." },
  { t: "We map the work", d: "On the call we shape a plan for your brand, content, PR or tech." },
];

/* "Copy" for the number and the address: handy on desktop, where tel:/mailto: often go nowhere. */
function CopyButton({ value, label }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1800);
    return () => clearTimeout(t);
  }, [done]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
    } catch {
      /* clipboard blocked: the value is on screen and selectable anyway */
    }
  };
  return (
    <button type="button" className="bk-act" onClick={copy} aria-label={done ? `${label} copied` : `Copy ${label}`}>
      {done ? <Check size={15} strokeWidth={2} aria-hidden="true" /> : <Copy size={15} strokeWidth={1.75} aria-hidden="true" />}
      <span aria-hidden="true">{done ? "Copied" : "Copy"}</span>
    </button>
  );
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

/* The contact section that closes the page: the "Book a Call" desk (heading, the form, what
   happens next, direct contact), then the footer proper: links, the mascot, the wordmark and
   the base line (contact details exactly as in CLAUDE.md §8). */
export default function Footer() {
  const rootRef = useRef(null);
  const clockRef = useRef(null);
  useFooterLife(rootRef, clockRef);
  const wa = whatsappLink();
  const onHome = usePathname() === "/";

  return (
    <footer className="foot" id="contact" data-dark ref={rootRef}>
      <div className="fpanel">
        {/* every "Book a Call" on the site lands here */}
        <section className="book" id="book" aria-labelledby="book-title">
          <div className="bk-head" data-reveal>
            <p className="ask mono"><i />Ready to elevate what you create?</p>
            <h2 className="bk-title" id="book-title">
              <span className="bk-ln"><span>Book a</span></span>
              <span className="bk-ln"><span>Call<em>.</em></span></span>
            </h2>
            <p className="bk-lede">Tell us what you&apos;re building. A few details and we&apos;ll set up a call.</p>
          </div>

          <div className="bk-form" data-reveal>
            <ContactForm />
          </div>

          <div className="bk-more" data-reveal>
            <ol className="bk-steps">
              {STEPS.map((s, i) => (
                <li key={s.t}>
                  <span className="mono">0{i + 1}</span>
                  <div>
                    <b>{s.t}</b>
                    <p>{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="bk-direct">
              <p className="mono bk-label">Prefer to skip the form?</p>
              <div className="bk-row">
                <span className="bk-ic" aria-hidden="true"><Phone size={18} strokeWidth={1.75} /></span>
                <div className="bk-txt">
                  <span className="mono">Call or WhatsApp</span>
                  <a className="bk-val" href={PHONE_TEL}>{PHONE_DISPLAY}</a>
                </div>
                <div className="bk-acts">
                  <a className="bk-act solid" href={wa} {...EXT}>
                    <MessageCircle size={15} strokeWidth={1.75} aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                  <CopyButton value={PHONE_DISPLAY} label="phone number" />
                </div>
              </div>
              <div className="bk-row">
                <span className="bk-ic" aria-hidden="true"><Mail size={18} strokeWidth={1.75} /></span>
                <div className="bk-txt">
                  <span className="mono">Email</span>
                  <a className="bk-val bk-mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
                </div>
                <div className="bk-acts">
                  <CopyButton value={EMAIL} label="email address" />
                </div>
              </div>
            </div>
          </div>
        </section>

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
