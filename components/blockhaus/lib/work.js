import { $, $$, disposer, lerp } from "./util";

export const WORK_BASE = "https://www.vividsites.app/media/flagship/blockhaus/work/";
export const WORK = [
  ["Mosswick", "Brand world · WebGL · Physics", "2026", "p1"],
  ["Shoal Atlas", "Data story · Real-time 3D · Sound", "2026", "p2"],
  ["Kilnfest ’26", "Festival identity · Motion · Web", "2025", "p3"],
  ["Owlhour FM", "App launch · Interactive 3D", "2025", "p4"],
  ["Pip & Stride", "Product launch · Exploded 3D", "2025", "p5"],
  ["Foldfare", "Fintech · Illustration · Web", "2024", "p6"],
  ["Coin-Op Nocturne", "Game launch · Interactive", "2024", "p7"],
  ["Saltlight", "Fragrance · CGI film", "2024", "p8"],
];

/* Grid / Index toggle and the cursor-following peek. Kept imperative on purpose:
   the reveal observer adds classes to these nodes, so React must not re-render them. */
export function initWork({ root }) {
  const d = disposer();
  const sec = $("#work", root), grid = $("#grid", root), index = $("#index", root);
  const tog = $("#tog", root), kn = $("#kn", root);

  const place = () => {
    const on = $("button.on", tog);
    kn.style.width = on.offsetWidth + "px";
    kn.style.transform = `translateX(${on.offsetLeft - 4}px)`;
  };
  $$("button", tog).forEach((b) =>
    d.on(b, "click", () => {
      $$("button", tog).forEach((x) => x.classList.toggle("on", x === b));
      place();
      sec.classList.toggle("list", b.dataset.v === "list");
      $$(".pc", grid).forEach((p) => p.classList.add("in"));
    })
  );
  place();
  document.fonts?.ready.then(place);
  d.on(window, "resize", place);

  // index peek
  const peek = $("#peek", root), pimg = $("img", peek);
  let px = 0, py = 0, tx = 0, ty = 0, on = false;
  $$(".irow", index).forEach((r) => {
    d.on(r, "pointerenter", () => {
      pimg.src = `${WORK_BASE}${WORK[r.dataset.i][3]}-s.jpg`;
      peek.classList.add("on");
      on = true;
    });
    d.on(r, "pointerleave", () => {
      peek.classList.remove("on");
      on = false;
    });
  });
  d.on(window, "pointermove", (e) => { tx = e.clientX + 24; ty = e.clientY - 110; });

  function tick() {
    px = lerp(px, tx, 0.16);
    py = lerp(py, ty, 0.16);
    if (on || peek.classList.contains("on")) peek.style.transform = `translate(${px}px,${py}px)`;
  }

  return { tick, dispose: d.run };
}
