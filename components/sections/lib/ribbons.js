import { $, C, clamp, disposer, lerp, pageTop, smooth, view } from "./util";

/* Satin bands drawn in page space on a fixed orthographic canvas. Each route is computed from
   the live layout of its section (headline, paragraph, button), so the band always travels
   through the empty space around the copy and never across it, at any screen width. Width is
   constant and the twists are slow, eased half-turns: no wobble. */

// a box relative to the section (offsets ignore the scroll/reveal transforms)
function box(el, sec) {
  let x = 0, y = 0;
  for (let n = el; n && n !== sec; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
  const w = el.offsetWidth, h = el.offsetHeight;
  return { l: x, t: y, r: x + w, b: y + h, w, h };
}
const union = (bs) => bs.reduce((a, b) => ({ l: Math.min(a.l, b.l), t: Math.min(a.t, b.t), r: Math.max(a.r, b.r), b: Math.max(a.b, b.b) }));
const lines = (sec) => union([...sec.querySelectorAll(".big .ln > span")].map((s) => box(s, sec)));
const single = (sec) => getComputedStyle(sec.querySelector(".cols")).gridTemplateColumns.split(" ").length < 2;

const ROUTES = {
  // "One studio, every brief.": down the strip right of the paragraph, under the button, onto the card
  about(sec, W, hw, card) {
    const H = lines(sec);
    // the copy itself (the .txt cell stretches to its grid row, so measure what is inside it)
    const txt = union([...sec.querySelectorAll(".txt > *")].map((e) => box(e, sec)));
    txt.w = txt.r - txt.l;
    const sp = box(sec.querySelector(".stmt-spacer"), sec);
    if (single(sec)) {
      // one column: a single J from the right edge into the top of the card (no hooks), one twist
      // on the straight run
      const T = { x: W * 0.5, y: sp.t + 56 };
      return {
        T,
        twists: [0.38],
        pts: [[W + 80, H.b - 6], [W * 0.82, sp.t - 8], [W * 0.62, sp.t + 6], [T.x + 6, sp.t + 34], [T.x, T.y]],
      };
    }
    const xs = Math.min(W - hw - 6, txt.r + Math.max(hw + 22, (W - txt.r) * 0.5));
    const T = { x: sp.l + card.w / 2 + 24, y: txt.b + 72 };
    return {
      T,
      pts: [
        [W + 140, H.t - 140],
        [xs + 40, H.t + (H.b - H.t) * 0.3],
        [xs, txt.t + 10],
        [xs - 24, txt.b + 30],
        [txt.l + txt.w * 0.5, txt.b + hw + 52],
        [T.x + card.w * 0.55, T.y - 6],
        [T.x, T.y],
      ],
    };
  },
  // "Made with intent…": one bow through the open space right of the headline, above the copy
  approach(sec, W, hw) {
    const H = lines(sec);
    const c = box(sec.querySelector(".cols"), sec);
    const copyTop = c.t + 60; // .txt has a 60px top pad
    if (single(sec)) {
      const g = Math.max(40, c.t - H.b);
      return { pts: [[W + 80, H.b - 14], [W * 0.6, H.b + g * 0.42], [W * 0.18, H.b + g * 0.62], [-80, H.b + g * 0.5]] };
    }
    const x0 = H.r + hw + 48, band = W - x0, hh = H.b - H.t;
    return {
      pts: [
        [W + 160, H.t - 160],
        [x0 + band * 0.66, H.t + hh * 0.12],
        [x0 + band * 0.12, H.t + hh * 0.56],
        [x0 + band * 0.42, H.b + (copyTop - H.b) * 0.4],
        [W + 160, H.b + (copyTop - H.b) * 0.2 - hh * 0.25],
      ],
    };
  },
};

const PATHS = {
  a: { el: "#about", route: "about", w: 70, twists: [0.16, 0.7], cols: [C.coral, C.burgundy], rider: true },
  b: { el: "#approach", route: "approach", w: 52, twists: [0.74], cols: [C.burgundy, C.coral] },
};
// smootherstep: the half-turns ease in and out
const ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };

export function initRibbons({ THREE, RoomEnvironment, root }) {
  const d = disposer();
  const canvas = document.createElement("canvas");
  canvas.id = "ribbon";
  canvas.setAttribute("aria-hidden", "true");
  root.prepend(canvas);
  d.add(() => canvas.remove());

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  d.add(() => renderer.dispose());
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, view.VW, 0, -view.VH, -3000, 3000);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  const env = envRT.texture;
  pmrem.dispose();
  d.add(() => envRT.dispose());
  const l1 = new THREE.DirectionalLight(0xffffff, 2.2);
  l1.position.set(-0.3, 0.7, 1);
  scene.add(l1);
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));

  const UP = new THREE.Vector3(0, 0, 1);
  const riderEl = $("#rider", root);
  function build(def, sec) {
    const W = view.VW, phone = W < 760;
    const hw = (def.w * (phone ? 0.5 : clamp(W / 1440, 0.8, 1.15))) / 2;
    const card = { w: riderEl?.offsetWidth || 300, h: riderEl?.offsetHeight || 200 };
    const { pts: raw, twists = def.twists } = ROUTES[def.route](sec, W, hw, card);
    const pts = raw.map(([x, y]) => new THREE.Vector3(x, -y, 0));
    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.5);
    const SEG = 480;
    const pos = new Float32Array((SEG + 1) * 2 * 3), nor = new Float32Array((SEG + 1) * 2 * 3), idx = [];
    const T = new THREE.Vector3(), Bn = new THREE.Vector3(), Z = new THREE.Vector3(), Wd = new THREE.Vector3(), N = new THREE.Vector3(), P = new THREE.Vector3();
    const samples = [];
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG;
      curve.getPointAt(u, P);
      curve.getTangentAt(u, T);
      Bn.crossVectors(T, UP).normalize();
      Z.crossVectors(Bn, T).normalize();
      // slow half-turns centred on each twist point; a slight constant cant so the satin catches light
      const th = 0.3 + Math.PI * twists.reduce((a, c) => a + ease(c - 0.13, c + 0.13, u), 0);
      Wd.copy(Bn).multiplyScalar(Math.cos(th)).addScaledVector(Z, Math.sin(th));
      N.crossVectors(T, Wd).normalize();
      // taper the very tip so the end reads as a folded paper end
      const taper = 1 - smooth(0.985, 1, u) * 0.35;
      pos.set([P.x + Wd.x * hw * taper, P.y + Wd.y * hw * taper, P.z + Wd.z * hw * taper, P.x - Wd.x * hw * taper, P.y - Wd.y * hw * taper, P.z - Wd.z * hw * taper], i * 6);
      nor.set([N.x, N.y, N.z, N.x, N.y, N.z], i * 6);
      samples.push({ x: P.x, y: P.y, tx: T.x, ty: T.y });
      if (i < SEG) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    g.setIndex(idx);
    // the card appears over the last stretch, as the band reaches it
    return { g, samples, SEG, uShow: 0.8 };
  }

  const list = [];
  for (const key of ["a", "b"]) {
    const def = PATHS[key];
    const front = new THREE.MeshStandardMaterial({ color: def.cols[0], roughness: 0.42, metalness: 0, side: THREE.FrontSide, envMap: env, envMapIntensity: 0.55 });
    const back = new THREE.MeshStandardMaterial({ color: def.cols[1], roughness: 0.5, metalness: 0, side: THREE.BackSide, envMap: env, envMapIntensity: 0.55 });
    d.add(() => { front.dispose(); back.dispose(); });
    const group = new THREE.Group();
    scene.add(group);
    const r = { def, front, back, group, sec: $(def.el, root), p: 0 };
    r.rebuild = () => {
      group.clear();
      if (r.geo) r.geo.g.dispose();
      r.geo = build(def, r.sec);
      group.add(new THREE.Mesh(r.geo.g, front), new THREE.Mesh(r.geo.g, back));
    };
    r.rebuild();
    d.add(() => r.geo && r.geo.g.dispose());
    list.push(r);
  }

  const rider = $("#rider", root);
  function resize() {
    renderer.setSize(view.VW, view.VH, false);
    cam.left = 0; cam.right = view.VW; cam.top = 0; cam.bottom = -view.VH;
    cam.updateProjectionMatrix();
    for (const r of list) r.rebuild();
  }
  resize();
  d.on(window, "resize", resize);
  // the routes follow the copy, so re-measure once the real typefaces are in
  let alive = true;
  d.add(() => { alive = false; });
  document.fonts?.ready?.then(() => alive && resize());

  let wasVisible = true;
  function tick(sy) {
    const { VW, VH } = view;
    let any = false;
    for (const r of list) {
      const top = pageTop(r.sec);
      const phone = VW < 760;
      const start = top - VH * (phone ? 0.8 : 0.85), len = VH * (phone ? 0.8 : 0.95);
      const p = clamp((sy - start) / len);
      r.p = lerp(r.p, p, 0.2);
      if (Math.abs(r.p - p) < 0.0005) r.p = p;
      const onscreen = sy + VH > top - VH * 0.2 && sy < top + r.sec.offsetHeight;
      r.group.visible = onscreen && r.p > 0.002;
      r.group.position.y = -(top - sy);
      const cnt = Math.floor(r.geo.SEG * r.p) * 6;
      r.geo.g.setDrawRange(0, cnt);
      if (r.group.visible) any = true;
      if (r.def.rider && rider) {
        const i = Math.max(0, Math.min(r.geo.SEG, Math.floor(r.geo.SEG * r.p)));
        const s = r.geo.samples[i];
        const x = s.x, y = -s.y + (top - sy); // screen px
        const ang = Math.atan2(-s.ty, s.tx);
        const cw = rider.offsetWidth;
        const show = smooth(r.geo.uShow, r.geo.uShow + 0.07, r.p) * (onscreen ? 1 : 0);
        const rot = (ang - Math.PI / 2) * 0.18 * (1 - smooth(0.8, 1, r.p));
        rider.style.opacity = show;
        rider.style.transform = `translate3d(${x - cw / 2}px,${y - 6}px,0) rotate(${rot}rad) scale(${0.6 + 0.4 * show})`;
        rider.style.transformOrigin = "50% 0";
      }
    }
    if (any || wasVisible) renderer.render(scene, cam);
    wasVisible = any;
  }

  return { tick, dispose: d.run };
}
