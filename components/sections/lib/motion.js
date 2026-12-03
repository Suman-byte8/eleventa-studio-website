import { $, $$, clamp, disposer, lerp, reducedMotion, view } from "./util";

/* Extra scroll choreography for the sections below the hero. Headings marked [data-drift]
   slide sideways as they cross the viewport, pictures marked [data-zoom] breathe, cards with
   [data-move] lag the page, [data-reveal] elements rise in on their own, and the marquee band
   is driven by the scroll itself. Everything here is a transform (never layout) written from
   the one rAF loop in HomeSections, and nothing moves when motion is reduced. */
export function initMotion({ root }) {
  const d = disposer();

  // staggered entrances: the element gets .in, CSS staggers whatever is inside it
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      }),
    { rootMargin: "0px 0px -10% 0px" }
  );
  $$("[data-reveal]", root).forEach((el) => io.observe(el));
  d.add(() => io.disconnect());

  // the band is two identical runs; one run's width is the point where it loops
  const band = $("#band-track", root), run = $("[data-band-run]", root);
  let bandW = 0;
  function readBand() {
    if (run) bandW = run.offsetWidth;
  }
  readBand();
  document.fonts?.ready?.then(readBand);

  if (reducedMotion()) return { tick() {}, dispose: d.run };

  d.on(window, "resize", readBand);

  const list = (name) => $$(`[data-${name}]`, root).map((el) => ({ el, amp: parseFloat(el.dataset[name]) || 0 }));
  const drift = list("drift"), move = list("move"), zoom = list("zoom");

  // far below the viewport -1, centred 0, above it 1
  const through = (el) => {
    const r = el.getBoundingClientRect();
    return clamp((view.VH / 2 - (r.top + r.height / 2)) / (view.VH / 2 + r.height / 2), -1, 1);
  };

  let bx = 0;
  function tick(sy) {
    const k = view.VW < 760 ? 0.45 : 1; // less travel on a narrow screen
    for (const { el, amp } of drift) el.style.setProperty("--dx", (-through(el) * amp * k).toFixed(2));
    for (const { el, amp } of move) el.style.setProperty("--py", (through(el) * amp * k).toFixed(2));
    for (const { el, amp } of zoom) el.style.scale = String(1 + amp * (1 - (through(el) + 1) / 2));

    if (!bandW) readBand();
    if (bandW) {
      bx = lerp(bx, -sy * 0.4, 0.1); // the strip rushes with the page, then eases back
      const wrap = (((bx % bandW) + bandW) % bandW) - bandW; // -bandW .. 0, seamless loop
      band.style.transform = `translate3d(${wrap.toFixed(2)}px,0,0)`;
    }
  }

  return { tick, dispose: d.run };
}
