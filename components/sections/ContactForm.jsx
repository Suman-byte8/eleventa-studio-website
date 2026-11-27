"use client";

import { useState } from "react";
import { SERVICES } from "./Services";
import { mailtoLink, whatsappLink } from "./lib/site";

const NOT_SURE = "Not sure yet";

/* No backend yet (booking method is TODO in CLAUDE.md §7), so the form composes the enquiry and
   hands it to WhatsApp or the visitor's email app, ready to send. Service chips use the exact
   service names from CLAUDE.md §2. */
export default function ContactForm() {
  const [picked, setPicked] = useState([]);
  const [status, setStatus] = useState({ kind: "", text: "" });
  const toggle = (name) => setPicked((p) => (p.includes(name) ? p.filter((x) => x !== name) : [...p, name]));

  const onSubmit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const fd = new FormData(form);
    const val = (k) => String(fd.get(k) || "").trim();
    const name = val("name"), email = val("email"), phone = val("phone"), message = val("message");
    if (!email && !phone) {
      setStatus({ kind: "err", text: "Add an email or a phone number so we can get back to you." });
      form.querySelector("#cf-email").focus();
      return;
    }
    const lines = ["Hi Eleventa Studio, I'd like to book a call.", "", `Name: ${name}`];
    if (email) lines.push(`Email: ${email}`);
    if (phone) lines.push(`Phone: ${phone}`);
    if (picked.length) lines.push(`Interested in: ${picked.join(", ")}`);
    if (message) lines.push("", message);
    const text = lines.join("\n");

    if (e.nativeEvent.submitter?.value === "email") {
      window.location.href = mailtoLink(`Book a call: ${name}`, text);
      setStatus({ kind: "ok", text: "Your email app should open with everything filled in. Just hit send." });
    } else {
      window.open(whatsappLink(text), "_blank", "noopener,noreferrer");
      setStatus({ kind: "ok", text: "WhatsApp opened in a new tab with your message ready. Just hit send." });
    }
  };

  return (
    <form className="cform" onSubmit={onSubmit} aria-label="Book a call">
      <div className="cf-row">
        <label className="field">
          <span className="mono">Your name *</span>
          <input name="name" required autoComplete="name" placeholder="Full name" />
        </label>
        <label className="field">
          <span className="mono">Email</span>
          <input id="cf-email" name="email" type="email" autoComplete="email" placeholder="you@business.com" />
        </label>
      </div>
      <div className="cf-row">
        <label className="field">
          <span className="mono">Phone / WhatsApp</span>
          <input name="phone" type="tel" autoComplete="tel" placeholder="+91" />
        </label>
        <p className="field cf-hint">Email or phone, whichever you prefer.</p>
      </div>

      <fieldset className="chips">
        <legend className="mono">What can we help with?</legend>
        {[...SERVICES.map((s) => s.name), NOT_SURE].map((n) => (
          <button key={n} type="button" className="chip" aria-pressed={picked.includes(n)} onClick={() => toggle(n)}>
            <i aria-hidden="true" />{n}
          </button>
        ))}
      </fieldset>

      <label className="field">
        <span className="mono">Tell us about your business</span>
        <textarea name="message" rows={4} placeholder="What you do, what you need, any timelines." />
      </label>

      <div className="cf-actions">
        <button type="submit" value="whatsapp" className="pill primary"><i />Send on WhatsApp</button>
        <button type="submit" value="email" className="pill"><i />Send by email</button>
      </div>
      <p className={`cf-status ${status.kind}`} role="status" aria-live="polite">{status.text}</p>
    </form>
  );
}
