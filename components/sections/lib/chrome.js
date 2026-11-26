import { $, $$, clamp, disposer, pageTop, smooth, view } from "./util";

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

  // anchor links scroll with Lenis
  $$('a[href^="#"]', root).forEach((a) =>
    d.on(a, "click", (e) => {
      const id = a.getAttribute("href");
      if (id === "#") return;
      const t = id === "#top" ? 0 : document.querySelector(id);
      if (t === null) return;
      e.preventDefault();
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(t, { duration: 1.6 });
      else if (t === 0) scrollTo(0, 0);
      else t.scrollIntoView();
    })
  );

  // years follow today's date
  const yr = String(new Date().getFullYear());
  $$("[data-year]", root).forEach((el) => { el.textContent = yr; });

  // gauge
  const gauge = $("#gauge", root), gnum = $("#gnum", root), gbar = $("#gbar", root);
  const fin = $("#fin", root), ft = $("#contact", root);
  function tick(sy) {
    const { VH } = view;
    const max = document.documentElement.scrollHeight - VH;
    const p = clamp(sy / Math.max(1, max));
    gnum.textContent = String(Math.round(p * 100)).padStart(3, "0");
    gbar.style.transform = `scaleY(${p})`;
    gauge.style.opacity = smooth(VH * 0.3, VH * 0.7, sy);
    const ftop = pageTop(fin) - sy, fbot = ftop + fin.offsetHeight;
    const gy = VH - 60;
    const fpanelTop = pageTop(ft) - sy;
    gauge.classList.toggle("dark", ftop < gy && fbot > gy && !(fpanelTop < gy));
  }

  return { tick, dispose: d.run };
}
