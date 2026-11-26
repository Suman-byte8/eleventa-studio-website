import { $, $$, clamp, disposer, eo, lerp, pageTop, smooth, view } from "./util";

// TODO: replace with the Eleventa Studio showreel. Until then it reuses the hero video.
export const REEL_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260819_212700_3bb9329b-5c50-4257-a09b-ca85cf3654a3.mp4";

/* the pinned reel: a thumbnail card grows to the full window while "Show" / "reel" ride its edges */
export function initReel({ root, getLenis }) {
  const d = disposer();
  const sec = $("#reel", root), card = $("#rcard", root), vid = $("#rvid", root), wk = $("#wk", root), ww = $("#ww", root), playb = $("#playb", root), meta = $("#rmeta", root);
  const marks = $$(".tmark", sec);
  vid.muted = true;

  let playing = false;
  const io = new IntersectionObserver((es) => {
    const v = es[0].isIntersecting;
    if (v && !playing) { vid.play().catch(() => {}); playing = true; }
    else if (!v && playing) { vid.pause(); playing = false; }
  });
  io.observe(sec);
  d.add(() => io.disconnect());

  const L = [$("[data-w=l]", wk), $("[data-w=l]", ww)], R = [$("[data-w=r]", wk), $("[data-w=r]", ww)];

  // gutter token, read on resize instead of every frame
  let g = 72;
  const readG = () => { g = parseFloat(getComputedStyle(root).getPropertyValue("--g")) || 72; };
  readG();
  d.on(window, "resize", readG);

  // play button follows the cursor inside the card
  let bx = 0, by = 0, tx = 0, ty = 0, over = false;
  d.on(card, "pointermove", (e) => {
    tx = e.clientX; ty = e.clientY;
    if (!over) { bx = tx; by = ty; }
    over = true;
    playb.classList.add("on");
  });
  d.on(card, "pointerleave", () => { over = false; });

  const player = $("#player", root), pv = $("#pvid", root);
  function openPlayer() {
    pv.src = REEL_URL;
    player.classList.add("on");
    pv.currentTime = 0;
    pv.muted = false;
    pv.play().catch(() => {});
    getLenis()?.stop();
  }
  function closePlayer() {
    if (!player.classList.contains("on")) return;
    player.classList.remove("on");
    pv.pause();
    getLenis()?.start();
  }
  d.on(card, "click", openPlayer);
  d.on($("#px", root), "click", closePlayer);
  d.on(window, "keydown", (e) => { if (e.key === "Escape") closePlayer(); });

  function tick(sy) {
    const { VW, VH } = view;
    const top = pageTop(sec), h = sec.offsetHeight - VH;
    const p = clamp((sy - top + VH * 0.35) / (h + VH * 0.35));
    const phone = VW < 760;
    const e = eo(smooth(0, 0.62, p));
    const w0 = phone ? VW * 0.42 : Math.min(VW * 0.24, 360), h0 = w0 * (phone ? 1.25 : 0.62);
    const w1 = VW - g * 2, h1 = phone ? VH * 0.72 : VH - 120 - 72;
    const cw = lerp(w0, w1, e), ch = lerp(h0, h1, e);
    const cy = lerp(0, phone ? 0 : 12, e);
    const radius = lerp(phone ? 18 : 26, phone ? 14 : 20, e);
    card.style.width = cw + "px";
    card.style.height = ch + "px";
    card.style.transform = `translate(-50%,calc(-50% + ${cy}px))`;
    card.style.borderRadius = radius + "px";
    // words flank the small card, then ride its edges into opposite corners
    const fs = L[0].offsetHeight || 150;
    const lw = L[0].offsetWidth, rw = R[0].offsetWidth;
    const x0c = (VW - cw) / 2, pad = phone ? 18 : 40;
    const gap = phone ? 0 : 26;
    const lxA = phone ? VW / 2 - lw / 2 : x0c - gap - lw, lyA = phone ? -ch / 2 - fs * 0.5 : 0;
    const rxA = phone ? VW / 2 - rw / 2 : x0c + cw + gap, ryA = phone ? ch / 2 + fs * 0.5 : 0;
    const lxB = x0c + pad, lyB = -ch / 2 + fs * 0.5 + pad * 0.4;
    const rxB = x0c + cw - pad - rw, ryB = ch / 2 - fs * 0.5 - pad * 0.5;
    const k = eo(smooth(0.08, 0.62, p));
    const sc = phone ? 1 : lerp(0.78, 1, k);
    for (const el of L) {
      el.style.transformOrigin = "100% 50%";
      el.style.transform = `translate(${lerp(lxA, lxB, k)}px, calc(-52% + ${cy + lerp(lyA, lyB, k)}px)) scale(${sc})`;
    }
    for (const el of R) {
      el.style.transformOrigin = "0 50%";
      el.style.transform = `translate(${lerp(rxA, rxB, k)}px, calc(-52% + ${cy + lerp(ryA, ryB, k)}px)) scale(${sc})`;
    }
    // white copy only inside the card
    const x0 = (VW - cw) / 2, y0 = (VH - ch) / 2 + cy;
    ww.style.clipPath = `inset(${y0}px ${VW - x0 - cw}px ${VH - y0 - ch}px ${x0}px round ${radius}px)`;
    marks.forEach((m, i) => {
      const mx = i % 2 ? x0 + cw + 10 : x0 - 21, my = i < 2 ? y0 - 21 : y0 + ch + 10;
      m.style.transform = `translate(${mx}px,${my}px)`;
      m.style.opacity = smooth(0.5, 0.7, p);
    });
    meta.style.opacity = smooth(0.55, 0.75, p);
    const hx = over ? tx : VW / 2, hy = over ? ty : VH / 2 + cy;
    bx = lerp(bx || hx, hx, 0.16);
    by = lerp(by || hy, hy, 0.16);
    playb.style.left = bx + "px";
    playb.style.top = by + "px";
    playb.classList.toggle("on", e > 0.5 || over);
  }

  d.add(() => { vid.pause(); pv.pause(); });
  return { tick, dispose: d.run };
}
