/* Site-wide constants for the single-page site. Contact details are exactly as in CLAUDE.md §8
   (no street address on purpose). */
export const EMAIL = "eleventastudio24@gmail.com";
export const PHONE_DISPLAY = "+91 79080 99465";
export const PHONE_TEL = "tel:+917908099465";
export const whatsappLink = (text = "Hi Eleventa Studio, I'd like to book a call.") =>
  `https://wa.me/917908099465?text=${encodeURIComponent(text)}`;
export const mailtoLink = (subject = "", body = "") =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
export const SOCIAL = [
  { label: "Instagram", href: "https://www.instagram.com/eleventa.studio/" },
  { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61595685159685" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/eleventa-studio-949037447/" },
];
export const EXT = { target: "_blank", rel: "noopener noreferrer" };

/* Navbar / footer entries: sections of the one page, in scroll order. */
export const NAV = [
  { label: "Home", href: "#top" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Contact", href: "#contact" },
];

/* Every "Book a Call" scrolls to the contact form (booking method is still TODO, CLAUDE.md §7). */
export const BOOK_HREF = "#book";

export const PRIVACY_HREF = "/privacy";

/* A home-page section link that also works from other pages (e.g. /privacy):
   on "/" it stays "#section"; elsewhere it leads back to "/#section" ("#top" → "/"). */
export const homeHref = (hash, onHome) => (onHome ? hash : hash === "#top" ? "/" : `/${hash}`);

const NAV_OFFSET = 72; // keep section tops clear of the fixed navbar

/* Smooth-scroll to "#id" (or "#top") with Lenis when it's running, natively otherwise.
   Returns false when there's no such section, so callers can fall back to the default. */
export function scrollToHash(hash) {
  const target = hash === "#top" ? 0 : document.querySelector(hash);
  if (target === null) return false;
  const lenis = typeof window !== "undefined" ? window.__lenis : null;
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.6, offset: target === 0 ? 0 : -NAV_OFFSET });
  } else {
    const y = target === 0 ? 0 : target.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
    const smooth = !matchMedia("(prefers-reduced-motion:reduce)").matches;
    window.scrollTo({ top: y, behavior: smooth ? "smooth" : "auto" });
  }
  return true;
}
