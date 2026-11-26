export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const eo = (t) => 1 - Math.pow(1 - t, 3);

/* 3D palette: the Eleventa Studio colours (CLAUDE.md). Cream and white are shaded a touch
   so they don't blow out under the lights; everything else is the exact brand value. */
export const C = { burgundy: 0x80011f, cream: 0xeae6d8, white: 0xf2f2f2, ink: 0x111111, coral: 0xff8484 };

/* shared viewport size, refreshed on resize by the boot */
export const view = { VW: 0, VH: 0 };
export function readView() {
  view.VW = innerWidth;
  view.VH = innerHeight;
}

export const isPhone = () =>
  matchMedia("(max-width:760px)").matches || (matchMedia("(pointer:coarse)").matches && innerWidth < 900);
export const reducedMotion = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

export function canGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/* Lehmer generator: the same sequence on every load */
export function lehmer(seed) {
  return () => ((seed = (seed * 16807) % 2147483647), (seed - 1) / 2147483646);
}

/* page-space top of an element (sections sit inside a positioned <main>) */
export function pageTop(el) {
  let y = 0;
  for (let n = el; n; n = n.offsetParent) y += n.offsetTop;
  return y;
}

export function numWord(n) {
  const ones = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  if (n < 20) return ones[n];
  const t = Math.floor(n / 10), o = n % 10;
  return tens[t] + (o ? "-" + ones[o].toLowerCase() : "");
}

/* collects listeners / observers / callbacks so every system can be torn down
   (React Strict Mode mounts effects twice in development) */
export function disposer() {
  const fns = [];
  return {
    on(target, type, fn, opts) {
      target.addEventListener(type, fn, opts);
      fns.push(() => target.removeEventListener(type, fn, opts));
    },
    add(fn) {
      fns.push(fn);
    },
    run() {
      while (fns.length) {
        try {
          fns.pop()();
        } catch {}
      }
    },
  };
}
