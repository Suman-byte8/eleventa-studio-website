/* Contact details: exactly as in CLAUDE.md §8. No street address is shown on purpose. */
const BOOK = "Book a Call";
const WHATSAPP = `https://wa.me/917908099465?text=${encodeURIComponent("Hi Eleventa Studio, I'd like to book a call.")}`;
const SOCIAL = [
  { label: "Instagram", href: "https://www.instagram.com/eleventa.studio/" },
  { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61595685159685" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/eleventa-studio-949037447/" },
];
const ext = { target: "_blank", rel: "noopener noreferrer" };

export default function Footer() {
  return (
    <footer className="foot" id="contact">
      <div className="fpanel">
        <div className="ask mono"><i />Ready to elevate what you create?</div>

        {/* Booking method is still TODO (CLAUDE.md §7): the big CTA opens WhatsApp for now.
            Each letter carries its own copy (::after) so hover rolls it up by half. */}
        <a href={WHATSAPP} {...ext} className="lets" id="lets" aria-label="Book a Call on WhatsApp">
          {[...BOOK].map((c, i) =>
            c === " " ? (
              <span key={i} className="ch sp" />
            ) : (
              <span key={i} className="ch" aria-hidden="true">
                <span data-c={c} style={{ transitionDelay: `${i * 18}ms` }}>{c}</span>
              </span>
            )
          )}
        </a>

        <div className="fgrid">
          <div>
            <h4>Studio</h4>
            <p>Eleventa Studio<br />Serving businesses<br />all over India</p>
          </div>
          <div>
            <h4>Say hi</h4>
            <a href="mailto:eleventastudio24@gmail.com">eleventastudio24@gmail.com</a>
            <a href="tel:+917908099465">+91 79080 99465</a>
          </div>
          <div>
            <h4>Follow</h4>
            {SOCIAL.map((s) => (
              <a key={s.label} href={s.href} {...ext}>{s.label}</a>
            ))}
          </div>
          <div>
            <h4>Prefer WhatsApp?</h4>
            <a className="wa" href={WHATSAPP} {...ext}>
              Chat with us on WhatsApp<span aria-hidden="true">→</span>
            </a>
            <p className="note">Call or WhatsApp +91 79080 99465</p>
          </div>
        </div>

        <div className="fbase mono">
          <span>© <span data-year>2026</span> Eleventa Studio</span>
          <span>Let Us Elevate What You Create</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
