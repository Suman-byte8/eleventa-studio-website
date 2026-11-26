import { $, $$, C, clamp, disposer, eo, lehmer, lerp, pageTop, smooth, view } from "./util";
import { makeMats } from "./toykit";

/* the pinned finale: 58 toys fall and stack into a gabled house, a storm orbits, a halo blooms, a burgundy flood fills the screen */
export function initFinale({ THREE, GEO, RoomEnvironment, EffectComposer, RenderPass, OutputPass, UnrealBloomPass, root, phone }) {
  const d = disposer();
  const sec = $("#fin", root), stick = $(".stick", sec);
  const canvas = document.createElement("canvas");
  canvas.id = "finCanvas";
  stick.prepend(canvas);
  d.add(() => canvas.remove());

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  d.add(() => renderer.dispose());
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.ink);
  scene.fog = new THREE.Fog(C.ink, 22, 48);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  const env = envRT.texture;
  pmrem.dispose();
  d.add(() => envRT.dispose());
  const mats = makeMats(THREE, env);
  for (const k in mats) mats[k].envMapIntensity *= 0.55;
  d.add(() => Object.values(mats).forEach((m) => m.dispose()));
  const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 120);

  const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.85 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const spot = new THREE.SpotLight(0xfffcef, 560, 60, 0.55, 0.6, 2);
  spot.position.set(-8, 18, 10);
  spot.target.position.set(0, 1.5, 0);
  spot.castShadow = true;
  spot.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048);
  spot.shadow.bias = -0.0003;
  spot.shadow.normalBias = 0.03;
  scene.add(spot, spot.target);
  const rimL = new THREE.PointLight(C.coral, 170, 30, 2);
  rimL.position.set(6, 4, -7);
  scene.add(rimL);
  const fillL = new THREE.PointLight(C.burgundy, 220, 30, 2);
  fillL.position.set(-9, 3, -4);
  scene.add(fillL);
  scene.add(new THREE.HemisphereLight(0xfffcef, 0x111111, 0.25));

  // targets: a little toy house of blocks
  const U = 1.2, T = [];
  const put = (shape, mat, x, y, z, rx = 0, ry = 0, rz = 0) => T.push({ shape, mat, p: new THREE.Vector3(x * U, y * U + 0.58, z * U), r: new THREE.Euler(rx, ry, rz) });
  const wallMat = (x, y, z) => ((x + y + z) % 3 === 0 ? "white" : (x * 7 + y * 3 + z) % 5 === 0 ? "ink" : "cream");
  for (let y = 0; y < 3; y++) {
    for (let x = -2; x <= 2; x++)
      for (const z of [-1, 1]) {
        if (z === 1 && x === 0 && y < 2) continue; // door
        if (z === 1 && Math.abs(x) === 1 && y === 1) { put("ring", "burgundy", x, y, z + 0.02); continue; } // round windows
        put("cube", wallMat(x + 2, y, z + 1), x, y, z);
      }
    for (const x of [-2, 2]) put("cube", wallMat(x + 2, y, 0), x, y, 0);
  }
  // gable roof: two tilted rows of bricks per slope, a capsule ridge, a chimney
  const putW = (shape, mat, x, y, z, rx = 0, ry = 0, rz = 0) => T.push({ shape, mat, p: new THREE.Vector3(x, y, z), r: new THREE.Euler(rx, ry, rz) });
  for (const sd of [-1, 1]) {
    const Ez = sd * 1.95, Ey = 3 * U + 0.1, Rz = sd * 0.12, Ry = 3 * U + 1.75;
    const nz = sd * (Ry - Ey), ny = Math.abs(Ez - Rz), nl = Math.hypot(nz, ny);
    const ang = sd * Math.atan2(Math.abs(nz), ny);
    for (const [f, row] of [[0.24, 0], [0.74, 1]]) {
      const cz = lerp(Ez, Rz, f) + (nz / nl) * 0.5, cy = lerp(Ey, Ry, f) + (ny / nl) * 0.5;
      const m1 = (row + (sd > 0 ? 1 : 0)) % 2 ? "ink" : "burgundy", m2 = m1 === "burgundy" ? "ink" : "burgundy";
      putW("brick", m1, -1.5 * U + (row ? 0.3 : 0), cy, cz, ang);
      putW("cube", m2, row ? 0.3 : 0, cy, cz, ang);
      putW("brick", m1, 1.5 * U + (row ? 0.3 : 0), cy, cz, ang);
    }
  }
  putW("capsule", "cream", -1.3, 3 * U + 2.12, 0, 0, 0, Math.PI / 2);
  putW("capsule", "cream", 1.3, 3 * U + 2.12, 0, 0, 0, Math.PI / 2);
  putW("capsule", "coral", 1.75, 3 * U + 2.15, -1.05); // chimney
  putW("ring", "burgundy", 0, 3 * U + 3.05, 0, 0, Math.PI / 2, 0); // weathervane ring
  // the garden
  const garden = [["pebble", "coral", -4.2, -0.05, 2.2], ["pebble", "cream", -3.4, -0.05, 3.1], ["ring", "coral", 3.8, -0.25, 2.4, Math.PI / 2], ["pebble", "white", 4.4, -0.05, 0.2], ["capsule", "burgundy", -3.8, -0.1, -1.8, 0, 0, Math.PI / 2], ["ring", "cream", 3.2, -0.25, -2.6, Math.PI / 2], ["pebble", "burgundy", 2.4, -0.05, 3.6], ["cube", "coral", -2.7, 0, 3.4, 0, 0.5, 0]];
  for (const g of garden) put(g[0], g[1], g[2], g[3], g[4], g[5] || 0, g[6] || 0, g[7] || 0);
  const NB = T.length;

  const rnd = lehmer(11);
  const order = T.map((t, i) => ({ i, k: t.p.y + rnd() * 1.2 })).sort((a, b) => a.k - b.k);
  const pieces = T.map((t) => {
    const m = new THREE.Mesh(GEO[t.shape], mats[t.mat]);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    const qT = new THREE.Quaternion().setFromEuler(t.r);
    const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 7, rnd() * 7, rnd() * 7));
    const p0 = new THREE.Vector3((rnd() - 0.5) * 26, 16 + rnd() * 14, (rnd() - 0.5) * 18);
    return { m, t, qT, q0, p0 };
  });
  order.forEach((o, n) => { pieces[o.i].delay = n / NB; });

  // the storm: hundreds of small toys orbiting the house
  const NS = phone ? 150 : 420;
  const pal = [C.burgundy, C.burgundy, C.cream, C.cream, C.ink, C.white, C.coral].map((c) => new THREE.Color(c));
  const smat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.1, envMap: env, envMapIntensity: 0.5 });
  d.add(() => smat.dispose());
  const storm = [GEO.cube, GEO.ring, GEO.capsule].map((g) => {
    const im = new THREE.InstancedMesh(g, smat, Math.ceil(NS / 3));
    im.castShadow = false;
    scene.add(im);
    return im;
  });
  d.add(() => storm.forEach((im) => im.dispose()));
  const sp = [];
  for (let i = 0; i < NS; i++) {
    const r = 6.5 + Math.pow(rnd(), 0.9) * 9.5;
    sp.push({ m: i % 3, k: Math.floor(i / 3), r, a: rnd() * Math.PI * 2, y: 3 + (rnd() - 0.5) * (2 + r * 0.5), w: 0.9 / Math.sqrt(r), s: 0.18 + rnd() * 0.3, rx: rnd() * 6, ry: rnd() * 6, rs: (rnd() - 0.5) * 3, d: rnd() });
    storm[i % 3].setColorAt(Math.floor(i / 3), pal[Math.floor(rnd() * pal.length)]);
  }
  storm.forEach((im) => { im.instanceColor.needsUpdate = true; });
  const dm = new THREE.Object3D();

  // the halo: two neon rings (coral outside, cream inside) that open behind the house
  const halo = new THREE.Group();
  halo.position.set(0, 3.2, 0);
  scene.add(halo);
  const h1 = new THREE.Mesh(new THREE.TorusGeometry(8.2, 0.075, 16, 200), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.coral).multiplyScalar(2.2), toneMapped: false }));
  const h2 = new THREE.Mesh(new THREE.TorusGeometry(7.4, 0.035, 12, 200), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.cream).multiplyScalar(1.6), toneMapped: false }));
  halo.add(h1, h2);
  d.add(() => [floor, h1, h2].forEach((m) => { m.geometry.dispose(); m.material.dispose(); }));
  const flood = $("#flood", root);

  let comp = null;
  if (!phone) {
    comp = new EffectComposer(renderer);
    comp.addPass(new RenderPass(scene, cam));
    comp.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.28, 0.5, 0.9));
    comp.addPass(new OutputPass());
    d.add(() => comp.dispose());
  }
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    if (comp) comp.setSize(w, h);
    cam.aspect = w / h;
    cam.fov = w / h < 1 ? 52 : 34;
    cam.updateProjectionMatrix();
  }
  resize();
  d.on(window, "resize", resize);

  // kinetic words: measure each word's offset from the block's centre
  const kin = $("#kin", root);
  const kws = $$(".kw", kin);
  let kwPos = [];
  function measure() {
    const kr = kin.getBoundingClientRect();
    const cx = kr.left + kr.width / 2, cy = kr.top + kr.height / 2;
    kwPos = kws.map((w) => {
      w.style.transform = "";
      const r = w.getBoundingClientRect();
      return { dx: r.left + r.width / 2 - cx, dy: r.top + r.height / 2 - cy };
    });
  }
  measure();
  d.on(window, "resize", measure);
  document.fonts?.ready.then(measure);

  const fcount = $("#fcount", root), fend = $("#fend", root);
  const tq = new THREE.Quaternion();
  let visible = false;
  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { rootMargin: "100px" });
  io.observe(sec);
  d.add(() => io.disconnect());
  let lastPlaced = -1;

  function tick(sy, now) {
    if (!visible) return;
    const top = pageTop(sec), h = sec.offsetHeight - view.VH;
    const p = clamp((sy - top) / h);
    // words: spread outward & scale, then go
    const q = smooth(0, 0.3, p);
    kws.forEach((w, i) => {
      const k = kwPos[i] || { dx: 0, dy: 0 };
      const spr = 1 + q * 3.2;
      w.style.transform = `translate(${k.dx * (spr - 1) * 1.15}px,${k.dy * (spr - 1) * 0.9}px) scale(${1 + q * 1.9})`;
      w.style.opacity = String(1 - smooth(0.22, 0.34, p));
    });
    // assembly
    const a = smooth(0.06, 0.58, p);
    let placed = 0;
    for (const pc of pieces) {
      const t = clamp((a - pc.delay * 0.78) / 0.22);
      const yE = t < 1 ? t * t : 1; // gravity-ish fall
      const bounce = t > 0.78 ? Math.sin(((t - 0.78) / 0.22) * Math.PI) * 0.35 * (1 - t) * 4 : 0;
      pc.m.position.set(lerp(pc.p0.x, pc.t.p.x, eo(t)), lerp(pc.p0.y, pc.t.p.y, yE) + bounce, lerp(pc.p0.z, pc.t.p.z, eo(t)));
      tq.copy(pc.q0).slerp(pc.qT, eo(Math.min(1, t * 1.15)));
      pc.m.quaternion.copy(tq);
      pc.m.visible = t > 0;
      if (t >= 1) placed++;
    }
    if (placed !== lastPlaced) {
      fcount.textContent = `${String(placed).padStart(2, "0")} / ${NB} pieces placed`;
      lastPlaced = placed;
    }
    fend.style.opacity = smooth(0.6, 0.66, p) * (1 - smooth(0.73, 0.77, p));
    fend.style.transform = `translateY(${(1 - smooth(0.62, 0.72, p)) * 30}px)`;
    // storm
    const sIn = lerp(0.22, 1, smooth(0.05, 0.42, p)), spin = p * 5.5 + now * 0.00008, rush = smooth(0.72, 0.86, p);
    for (const s of sp) {
      const sc = s.s * smooth(s.d * 0.5, s.d * 0.5 + 0.5, sIn) * (1 + rush * 0.6);
      const ang = s.a + spin * s.w * 2.2 + rush * s.w * 6;
      const rr = s.r * (1 - rush * 0.35);
      dm.position.set(Math.cos(ang) * rr, s.y + Math.sin(ang * 2 + s.d * 6) * 0.4, Math.sin(ang) * rr);
      dm.rotation.set(s.rx + now * 0.0004 * s.rs, s.ry + spin * s.rs, 0);
      dm.scale.setScalar(Math.max(0.0001, sc));
      dm.updateMatrix();
      storm[s.m].setMatrixAt(s.k, dm.matrix);
    }
    storm.forEach((im) => { im.instanceMatrix.needsUpdate = true; });
    // halo opens with the storm, faces the camera
    const hs = lerp(0.42, 1, eo(smooth(0.1, 0.62, p))) * (1 + rush * 0.25);
    halo.scale.setScalar(hs);
    h1.material.color.setRGB(2.2, 0.62, 0.62).multiplyScalar(lerp(0.35, 1, smooth(0.1, 0.4, p)));
    h2.material.color.setRGB(1.6, 1.55, 1.4).multiplyScalar(lerp(0.25, 1, smooth(0.15, 0.5, p)));
    halo.quaternion.copy(cam.quaternion);
    h2.rotation.z = now * 0.0002;
    // flood: the halo opens into the footer's burgundy
    const fl = smooth(0.765, 0.83, p);
    flood.style.clipPath = `circle(${fl * 120}% at 50% 46%)`;
    // camera orbit
    const ang = lerp(-0.95, 0.62, eo(p)) + Math.sin(now * 0.0002) * 0.03;
    const rad = lerp(21, 17, p) * (cam.aspect < 1 ? 1.5 : 1);
    const hgt = lerp(11, 5.2, smooth(0, 1, p));
    cam.position.set(Math.sin(ang) * rad * (1 - rush * 0.25), hgt, Math.cos(ang) * rad * (1 - rush * 0.25));
    cam.lookAt(0, lerp(3.4, 2.4, p) - (cam.aspect < 1 ? 1.6 : 0), 0);
    if (comp) comp.render();
    else renderer.render(scene, cam);
  }

  // compile up front so the first scroll into the stage doesn't hitch
  try { renderer.compile(scene, cam); } catch {}

  return { tick, dispose: d.run };
}
