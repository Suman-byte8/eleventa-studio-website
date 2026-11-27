import { $, $$, disposer, lerp } from "./util";

/* Hidden until Eleventa Studio has real client work to show. Flip to `true` to bring back
   the Work section and the navbar's "Work" link (then replace the placeholders below). */
export const SHOW_WORK = false;

/* PLACEHOLDERS — no real projects yet (CLAUDE.md: never invent clients or case studies).
   Replace each entry with a real project: name, client, service, year and imagery.
   `mark` is the service's short category label (Social, Design, PR, Web, Web App). */
export const WORK = [
  { name: "Project Name", client: "Client TBD", service: "Social Media Management", mark: "Social", tone: "t-burgundy" },
  { name: "Project Name", client: "Client TBD", service: "Graphic Design", mark: "Design", tone: "t-ink" },
  { name: "Project Name", client: "Client TBD", service: "Website Design & Development", mark: "Web", tone: "t-coral" },
  { name: "Project Name", client: "Client TBD", service: "PR", mark: "PR", tone: "t-white" },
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

  // index peek: shows the hovered project's placeholder tile
  const peek = $("#peek", root), tile = $(".ph", peek), mark = $(".mk", peek);
  let px = 0, py = 0, tx = 0, ty = 0, on = false;
  $$(".irow", index).forEach((r) => {
    d.on(r, "pointerenter", () => {
      const w = WORK[r.dataset.i];
      tile.className = `ph ${w.tone}`;
      mark.textContent = w.mark;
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
