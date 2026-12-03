import Lenis from "lenis";

/* One smooth-scroll feel for every page. Wheel and trackpad glide on a time-based expo ease-out
   (each new wheel tick re-aims the glide, so it never stacks up or lurches); touch stays native,
   because phones' own momentum scrolling already feels right and syncing it adds lag. The
   caller steps it from its own requestAnimationFrame loop (lenis.raf(now)), so scroll-driven
   effects read the same frame's scroll position. Returns null when the visitor prefers reduced
   motion, or if it can't start. */
export const expoOut = (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

export function createLenis() {
  if (typeof window === "undefined" || matchMedia("(prefers-reduced-motion:reduce)").matches) return null;
  try {
    const lenis = new Lenis({
      duration: 1.2,
      easing: expoOut,
      smoothWheel: true,
      wheelMultiplier: 1,
      syncTouch: false,
    });
    window.__lenis = lenis;
    return lenis;
  } catch {
    return null;
  }
}

export function destroyLenis(lenis) {
  if (!lenis) return;
  lenis.destroy();
  if (window.__lenis === lenis) window.__lenis = null;
}
