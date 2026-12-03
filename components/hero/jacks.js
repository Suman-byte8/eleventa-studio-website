import { C, clamp, lehmer, lerp } from "@/components/sections/lib/util";

/* The hero stage: a cluster of glossy "jacks" (three hollow tubes crossed at the centre) in the
   brand colours, filling a dark rounded window. A small compound-sphere solver keeps them
   together: a spring back to the cluster, contact impulses with friction and spin, a kinematic
   cursor sphere that shoves them, and a radial burst on click (burgundy pieces flash coral).
   On load they fly in from deep in the scene; scrolling orbits the camera and dollies in.
   Renders only while the stage is near the viewport. Everything is disposed on unmount. */

const SIZE = { L: 2.3, R: 0.44, r: 0.16, b: 0.08 };
// colliders in the jack's own frame: [x, y, z, radius] — the hub plus the six arm ends
const COLS = [[0, 0, 0, 0.6], [0.78, 0, 0, 0.44], [-0.78, 0, 0, 0.44], [0, 0.78, 0, 0.44], [0, -0.78, 0, 0.44], [0, 0, 0.78, 0.44], [0, 0, -0.78, 0.44]];
const BR = 1.62, MASS = 1.4;
const MIX = ["burgundy", "velvet", "burgundy", "ink", "ink", "cream", "cream", "creamMatte", "coral"];

function tubeGeometry(THREE) {
  // closed profile (counter-clockwise → outward normals), with rounded rims
  const { L, R, r, b } = SIZE, h = L / 2, pts = [];
  const arc = (cx, cy, rad, a0, a1, n = 5) => {
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      pts.push(new THREE.Vector2(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad));
    }
  };
  pts.push(new THREE.Vector2(r + b, -h));
  arc(R - b, -h + b, b, -Math.PI / 2, 0); // outer bottom rim
  arc(R - b, h - b, b, 0, Math.PI / 2); // outer top rim
  arc(r + b, h - b, b, Math.PI / 2, Math.PI); // inner top rim
  arc(r + b, -h + b, b, Math.PI, Math.PI * 1.5); // inner bottom rim
  return new THREE.LatheGeometry(pts, 44);
}

function jackGeometry(THREE, mergeGeometries) {
  const y = tubeGeometry(THREE);
  const x = y.clone().rotateZ(Math.PI / 2);
  const z = y.clone().rotateX(Math.PI / 2);
  const g = mergeGeometries([x, y, z]);
  [x, y, z].forEach((p) => p.dispose());
  return g;
}

function materials(THREE, env) {
  const P = (o) => new THREE.MeshPhysicalMaterial({ envMap: env, side: THREE.DoubleSide, ...o });
  return {
    burgundy: P({ color: C.burgundy, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.95 }),
    velvet: P({ color: C.burgundy, roughness: 0.78, sheen: 1, sheenColor: new THREE.Color(C.coral), sheenRoughness: 0.45, envMapIntensity: 0.6 }),
    ink: P({ color: C.ink, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.35 }),
    cream: P({ color: C.cream, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.12, envMapIntensity: 0.8 }),
    creamMatte: P({ color: new THREE.Color(C.cream).multiplyScalar(0.78), roughness: 0.85, envMapIntensity: 0.55 }),
    coral: P({ color: C.coral, roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color(0xffffff), envMapIntensity: 0.6 }),
  };
}

export function initJacks({ THREE, RoomEnvironment, mergeGeometries, stage, phone, reduced }) {
  const offs = [];
  const canvas = document.createElement("canvas");
  canvas.className = "hero-canvas";
  canvas.setAttribute("aria-hidden", "true");
  stage.prepend(canvas);
  offs.push(() => canvas.remove());

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  offs.push(() => renderer.dispose());
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = !phone;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.ink);
  scene.fog = new THREE.Fog(C.ink, 10, 24);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  pmrem.dispose();
  offs.push(() => envRT.dispose());
  const mats = materials(THREE, envRT.texture);
  offs.push(() => Object.values(mats).forEach((m) => m.dispose()));
  const geo = jackGeometry(THREE, mergeGeometries);
  offs.push(() => geo.dispose());

  const cam = new THREE.PerspectiveCamera(32, 2, 0.1, 80);
  const CAM_Z = 11.5;
  cam.position.set(0, 0, CAM_Z);

  const key = new THREE.DirectionalLight(0xfffcef, 2.2);
  key.position.set(-6, 9, 10);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -14, right: 14, top: 10, bottom: -10, near: 1, far: 40 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  key.shadow.radius = 5;
  scene.add(key);
  const rim = new THREE.DirectionalLight(C.coral, 0.9);
  rim.position.set(8, -3, -6);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xfffcef, C.ink, 0.25));

  // bodies — the same cluster on every load
  const N = phone ? 15 : 24;
  const rnd = lehmer(23);
  const bodies = [];
  for (let i = 0; i < N; i++) {
    const mesh = new THREE.Mesh(geo, mats[MIX[Math.floor(rnd() * MIX.length)]]);
    mesh.castShadow = mesh.receiveShadow = !phone;
    const b = {
      mesh,
      p: new THREE.Vector3((rnd() - 0.5) * 11, (rnd() - 0.5) * 6, (rnd() - 0.5) * 3.2),
      v: new THREE.Vector3(),
      q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6)),
      w: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.8),
      wc: COLS.map(() => new THREE.Vector3()),
    };
    if (!reduced) {
      // entrance: start deep in the scene and a little wide, then the spring pulls them in
      b.p.x *= 1.6; b.p.y *= 1.6; b.p.z -= 22 + rnd() * 14;
      b.w.multiplyScalar(4);
    }
    scene.add(mesh);
    bodies.push(b);
  }
  const im = 1 / MASS;

  // the cursor: a kinematic sphere on the plane z = 1 in front of the cluster
  const cur = { p: new THREE.Vector3(0, 0, 60), prev: new THREE.Vector3(0, 0, 60), v: new THREE.Vector3(), r: 1.15, on: false, down: false, dn: { x: 0, y: 0, t: 0 } };
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1);
  const tmp = new THREE.Vector3();
  const park = () => { cur.on = false; cur.p.set(0, 0, 60); cur.prev.copy(cur.p); };
  const setCursor = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    if (ray.ray.intersectPlane(plane, tmp)) cur.p.copy(tmp);
  };
  const on = (t, ev, fn) => { t.addEventListener(ev, fn); offs.push(() => t.removeEventListener(ev, fn)); };
  on(stage, "pointermove", (e) => { setCursor(e); if (!cur.on) { cur.prev.copy(cur.p); cur.on = true; } });
  on(stage, "pointerleave", park);
  on(stage, "pointerdown", (e) => {
    setCursor(e);
    cur.down = true;
    cur.dn = { x: e.clientX, y: e.clientY, t: performance.now() };
    if (!cur.on) { cur.prev.copy(cur.p); cur.on = e.pointerType === "mouse"; }
  });
  on(stage, "pointerup", (e) => {
    cur.down = false;
    if (Math.hypot(e.clientX - cur.dn.x, e.clientY - cur.dn.y) < 8 && performance.now() - cur.dn.t < 400) burst(cur.p.clone());
    if (e.pointerType !== "mouse") park();
  });

  let flash = 0;
  function burst(at) {
    at.z = 0;
    for (const b of bodies) {
      tmp.subVectors(b.p, at);
      const f = 14 * Math.exp(-(tmp.length() + 0.001) / 3.4) * im;
      b.v.addScaledVector(tmp.normalize(), f);
      b.v.z += (Math.random() - 0.2) * f * 0.5;
      b.w.x += (Math.random() - 0.5) * 7; b.w.y += (Math.random() - 0.5) * 7; b.w.z += (Math.random() - 0.5) * 7;
    }
    flash = 1;
  }

  const A = new THREE.Vector3(), B = new THREE.Vector3(), n = new THREE.Vector3(), ra = new THREE.Vector3(), rb = new THREE.Vector3(),
    va = new THREE.Vector3(), vb = new THREE.Vector3(), rel = new THREE.Vector3(), J = new THREE.Vector3(), t3 = new THREE.Vector3(), dq = new THREE.Quaternion();
  let aspect = 2, simT = 0;
  function step(dt) {
    simT += dt;
    const kx = 0.8 / Math.max(1, aspect * 0.9), ky = 1.4, kz = 3;
    // during the fly-in the spring is critically damped (no overshoot toward the camera),
    // then it relaxes into the usual lively, slightly bouncy cluster
    const intro = reduced ? 0 : 5.2 * Math.max(0, 1 - simT / 2.6);
    for (const b of bodies) {
      b.v.x -= b.p.x * kx * dt * 2.2; b.v.y -= b.p.y * ky * dt * 2.2; b.v.z -= b.p.z * kz * dt * 2.2;
      b.v.x += -b.p.y * 0.05 * dt; b.v.y += b.p.x * 0.04 * dt; // slow churn
      b.v.multiplyScalar(Math.exp(-(1.7 + intro) * dt)); b.w.multiplyScalar(Math.exp(-1.1 * dt));
      if (!reduced && b.w.lengthSq() < 0.02) b.w.multiplyScalar(1.02); // never fully still
      b.p.addScaledVector(b.v, dt);
      dq.set(b.w.x * dt * 0.5, b.w.y * dt * 0.5, b.w.z * dt * 0.5, 0).multiply(b.q);
      b.q.x += dq.x; b.q.y += dq.y; b.q.z += dq.z; b.q.w += dq.w; b.q.normalize();
      for (let k = 0; k < COLS.length; k++) { const c = COLS[k]; b.wc[k].set(c[0], c[1], c[2]).applyQuaternion(b.q).add(b.p); }
    }
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i];
      for (let j = i + 1; j < bodies.length; j++) {
        const b = bodies[j];
        const dx = b.p.x - a.p.x, dy = b.p.y - a.p.y, dz = b.p.z - a.p.z, rr = BR * 2;
        if (dx * dx + dy * dy + dz * dz > rr * rr) continue;
        for (let ka = 0; ka < COLS.length; ka++) for (let kb = 0; kb < COLS.length; kb++) {
          A.copy(a.wc[ka]); B.copy(b.wc[kb]);
          const R = COLS[ka][3] + COLS[kb][3];
          n.subVectors(B, A);
          const d = n.length();
          if (d >= R || d < 1e-5) continue;
          n.multiplyScalar(1 / d);
          const corr = ((R - d) * 0.5) / (im * 2);
          a.p.addScaledVector(n, -corr * im); b.p.addScaledVector(n, corr * im);
          for (const w of a.wc) w.addScaledVector(n, -corr * im);
          for (const w of b.wc) w.addScaledVector(n, corr * im);
          t3.copy(A).addScaledVector(n, COLS[ka][3]);
          ra.subVectors(t3, a.p); rb.subVectors(t3, b.p);
          va.crossVectors(a.w, ra).add(a.v); vb.crossVectors(b.w, rb).add(b.v);
          rel.subVectors(vb, va);
          const vn = rel.dot(n);
          if (vn < 0) {
            const jn = (-(1 + 0.2) * vn) / (im * 2);
            J.copy(n).multiplyScalar(jn);
            rel.addScaledVector(n, -vn);
            const vt = rel.length();
            if (vt > 1e-4) J.addScaledVector(rel, -Math.min(0.35 * jn, vt / (im * 2)) / vt);
            a.v.addScaledVector(J, -im); b.v.addScaledVector(J, im);
            t3.crossVectors(ra, J); a.w.addScaledVector(t3, -im * 1.2);
            t3.crossVectors(rb, J); b.w.addScaledVector(t3, im * 1.2);
          }
        }
      }
    }
    if (cur.on) {
      for (const b of bodies) {
        for (let k = 0; k < COLS.length; k++) {
          n.subVectors(b.wc[k], cur.p);
          const d = n.length(), R = cur.r * (cur.down ? 1.3 : 1) + COLS[k][3];
          if (d >= R || d < 1e-5) continue;
          n.multiplyScalar(1 / d);
          b.p.addScaledVector(n, (R - d) * 0.35);
          const push = Math.max(0, cur.v.dot(n)) * 0.3 + 1.0;
          b.v.addScaledVector(n, push * 0.5);
          b.v.addScaledVector(cur.v, 0.02);
          ra.subVectors(b.wc[k], b.p); t3.crossVectors(ra, n); b.w.addScaledVector(t3, push * 0.4);
          break;
        }
      }
    }
  }

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    aspect = w / h;
    cam.aspect = aspect;
    cam.fov = aspect < 1 ? 48 : 32;
    cam.updateProjectionMatrix();
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  offs.push(() => ro.disconnect());

  let visible = true;
  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { rootMargin: "120px" });
  io.observe(stage);
  offs.push(() => io.disconnect());

  // scroll progress through the hero (0 → 1): the camera orbits and dollies in
  let scrollP = 0;
  const brand = mats.burgundy.color, bc = new THREE.Color(C.burgundy), fc = new THREE.Color(C.coral);
  let last = performance.now(), raf, held = true;
  const loading = () => held && (held = !!document.querySelector("body > .ld:not(.is-released)"));
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    if (!visible) { last = now; return; }
    // while the loader still covers the page, keep rendering (shaders warm up) but hold the
    // physics, so the fly-in starts as the hero is revealed
    if (loading()) { last = now; renderer.render(scene, cam); return; }
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    cur.v.subVectors(cur.p, cur.prev).multiplyScalar(1 / Math.max(dt, 0.001));
    cur.v.clampLength(0, 40);
    cur.prev.copy(cur.p);
    for (let i = 0; i < 3; i++) step(dt / 3);
    for (const b of bodies) { b.mesh.position.copy(b.p); b.mesh.quaternion.copy(b.q); }
    if (flash > 0) { flash = Math.max(0, flash - dt * 1.4); brand.copy(bc).lerp(fc, Math.sin(flash * Math.PI)); }
    // camera: a lean toward the cursor + the scroll orbit
    const lean = cur.on ? clamp(cur.p.x / 7, -1, 1) * 0.5 : 0, rise = cur.on ? clamp(cur.p.y / 4, -1, 1) * 0.35 : 0;
    const orbit = reduced ? 0 : scrollP * 0.55, dolly = reduced ? 0 : scrollP * 2.4;
    const tx = Math.sin(orbit) * (CAM_Z - dolly) + lean, tz = Math.cos(orbit) * (CAM_Z - dolly);
    cam.position.x = lerp(cam.position.x, tx, 0.06);
    cam.position.y = lerp(cam.position.y, rise - scrollP * 0.8, 0.06);
    cam.position.z = lerp(cam.position.z, tz, 0.06);
    cam.lookAt(0, 0, 0);
    renderer.render(scene, cam);
  };
  raf = requestAnimationFrame(loop);
  offs.push(() => cancelAnimationFrame(raf));

  return {
    setScroll(p) { scrollP = p; },
    dispose() { while (offs.length) { try { offs.pop()(); } catch {} } },
  };
}
