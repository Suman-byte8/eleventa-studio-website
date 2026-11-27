import { $, $$, clamp, disposer, pageTop, smooth, view } from "./util";
import { scrollToHash } from "./site";

/* reveals (.rv / .fade / .pc get .in once), Lenis anchor links, years, and the scroll gauge */
export function initChrome({ root, getLenis }) {
  const d = disposer();

  // reveals
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    { rootMargin: "0px 0px -12% 0px" }
  );
  $$(".rv,.fade,.pc", root).forEach((el) => io.observe(el));
  d.add(() => io.disconnect());

  // in-page anchor links scroll smoothly (Lenis when running), clear of the fixed navbar
  $$('a[href^="#"]', root).forEach((a) =>
    d.on(a, "click", (e) => {
      const id = a.getAttribute("href");
      if (id === "#") return;
      if (scrollToHash(id)) e.preventDefault();
    })
  );

  // years follow today's date
  const yr = String(new Date().getFullYear());
  $$("[data-year]", root).forEach((el) => { el.textContent = yr; });

  // gauge
  const gauge = $("#gauge", root), gnum = $("#gnum", root), gbar = $("#gbar", root);
  // sections with a dark ground (finale, contact) flip the gauge to cream
  const darks = $$("[data-dark]", root);
  function tick(sy) {
    const { VH } = view;
    const max = document.documentElement.scrollHeight - VH;
    const p = clamp(sy / Math.max(1, max));
    gnum.textContent = String(Math.round(p * 100)).padStart(3, "0");
    gbar.style.transform = `scaleY(${p})`;
    gauge.style.opacity = smooth(VH * 0.3, VH * 0.7, sy);
    const gy = sy + VH - 60;
    let dark = false;
    for (const el of darks) {
      const t = pageTop(el);
      if (gy > t && gy < t + el.offsetHeight) { dark = true; break; }
    }
    gauge.classList.toggle("dark", dark);
  }

  return { tick, dispose: d.run };
}
