/* "ELEVENTA" as glass letters lit by the cursor (direction from lusion.co/about, "Awards").
   The word is drawn once into a 2D canvas and turned into a signed distance field (how far each
   pixel is from the nearest letter edge, negative inside). A fragment shader then treats the
   strokes as bevelled glass: walls that face the light catch it in thin bands of cream, coral and
   burgundy (the brand palette standing in for a prism's rainbow), light passing through glints
   on the far wall, and a soft glow spills past the edges. WebGL2 only; without it the plain CSS
   word stays. Renders only while on screen. */

const INF = 1e20;

/* 1D squared distance transform (Felzenszwalb & Huttenlocher), as used by mapbox/tiny-sdf */
function edt1d(grid, offset, stride, length, f, v, z) {
  v[0] = 0;
  z[0] = -INF;
  z[1] = INF;
  f[0] = grid[offset];
  for (let q = 1, k = 0, s = 0; q < length; q++) {
    f[q] = grid[offset + q * stride];
    const q2 = q * q;
    do {
      const r = v[k];
      s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2;
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = INF;
  }
  for (let q = 0, k = 0; q < length; q++) {
    while (z[k + 1] < q) k++;
    const r = v[k];
    const qr = q - r;
    grid[offset + q * stride] = f[r] + qr * qr;
  }
}
function edt(grid, w, h, f, v, z) {
  for (let x = 0; x < w; x++) edt1d(grid, x, w, h, f, v, z);
  for (let y = 0; y < h; y++) edt1d(grid, y * w, 1, w, f, v, z);
}

/* alpha mask → signed distance in css px (positive outside the letters), clamped */
function buildSdf(alpha, w, h, scale, clampPx) {
  const n = w * h;
  const outer = new Float32Array(n), inner = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = alpha[i * 4 + 3] / 255;
    if (a >= 1) { outer[i] = 0; inner[i] = INF; }
    else if (a <= 0) { outer[i] = INF; inner[i] = 0; }
    else {
      const d = 0.5 - a; // sub-pixel edge from the anti-aliased coverage
      outer[i] = d > 0 ? d * d : 0;
      inner[i] = d < 0 ? d * d : 0;
    }
  }
  const m = Math.max(w, h);
  const f = new Float64Array(m), v = new Uint16Array(m), z = new Float64Array(m + 1);
  edt(outer, w, h, f, v, z);
  edt(inner, w, h, f, v, z);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const d = (Math.sqrt(outer[i]) - Math.sqrt(inner[i])) / scale;
    out[i] = Math.max(-clampPx, Math.min(clampPx, d));
  }
  return out;
}

const VERT = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uSdf;
uniform vec2 uRes;      // stage size, css px
uniform vec2 uMouse;    // light position, css px (y down)
uniform float uOn;      // 0 → 1 light strength
uniform float uTime;
uniform float uR;       // spotlight radius
uniform float uB;       // bevel depth
uniform vec3 uInk, uCream, uCoral, uBurg;

float S(vec2 p) { return texture(uSdf, p / uRes).r; }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uRes;
  float d = S(p);
  vec2 g = vec2(S(p + vec2(1.5, 0.0)) - S(p - vec2(1.5, 0.0)), S(p + vec2(0.0, 1.5)) - S(p - vec2(0.0, 1.5)));
  vec2 n = g / max(length(g), 1e-4);            // away from the letter
  vec2 toL = uMouse - p;
  float dist = length(toL);
  vec2 L = toL / max(dist, 1e-3);
  float spot = exp(-dist * dist / (2.0 * uR * uR));
  float halo = exp(-dist * dist / (2.0 * uR * uR * 9.0));

  float inside = smoothstep(0.6, -0.6, d);
  float outside = 1.0 - inside;
  float depth = max(-d, 0.0);
  float edge = exp(-abs(d) * 1.4);
  // light fades out before the canvas edges, so the glow never shows a rectangle
  float fade = smoothstep(0.0, uRes.y * 0.3, min(p.y, uRes.y - p.y)) * smoothstep(0.0, 80.0, min(p.x, uRes.x - p.x));
  float on = uOn * fade;

  vec3 col = uInk;
  // the letters at rest: a hair lighter than the page, with a hairline that slowly warms
  col += uCream * (0.022 * inside + 0.045 * edge);
  col += uCoral * 0.02 * edge * (0.5 + 0.5 * sin(uTime * 0.5 + p.x * 0.004));

  // glass walls: the ones facing the light catch it; light passing through glints on the far wall
  float facing = max(dot(n, L), 0.0);
  float away = max(-dot(n, L), 0.0);
  float lit = pow(facing, 4.0) + 0.55 * pow(away, 8.0);
  // dispersion: thin bands at slightly different depths into the bevel
  float w = uB * 0.3;
  float b0 = exp(-pow((depth - uB * 0.1) / w, 2.0));
  float b1 = exp(-pow((depth - uB * 0.55) / w, 2.0));
  float b2 = exp(-pow((depth - uB * 1.0) / w, 2.0));
  vec3 rim = uCream * b0 * 1.7 + uCoral * b1 * 1.4 + mix(uBurg, uCoral, 0.35) * b2 * 1.5;
  float shimmer = 0.85 + 0.15 * sin(uTime * 1.7 + (p.x + p.y) * 0.025);
  col += rim * inside * lit * spot * on * shimmer;

  // a warm wash inside the strokes near the light
  col += uBurg * 0.22 * inside * spot * on * exp(-depth / (uB * 3.0));
  // the glow reaching out past the lit edges, and a wide burgundy pool around the light
  col += uCoral * 0.55 * outside * exp(-d / (uB * 2.2)) * (0.2 + 0.8 * facing) * spot * on;
  col += uBurg * 0.1 * halo * on;

  col += (hash(p + fract(uTime)) - 0.5) / 255.0; // dither: no banding in the soft gradients
  outColor = vec4(col, 1.0);
}`;

const hex = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];

export function initGlowWord({ section, stage, text, reduced, coarse }) {
  const canvas = document.createElement("canvas");
  canvas.className = "glow-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;

  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const U = {};
  for (const k of ["uSdf", "uRes", "uMouse", "uOn", "uTime", "uR", "uB", "uInk", "uCream", "uCoral", "uBurg"]) U[k] = gl.getUniformLocation(prog, k);
  gl.uniform3fv(U.uInk, hex(0x111111));
  gl.uniform3fv(U.uCream, hex(0xfffcef));
  gl.uniform3fv(U.uCoral, hex(0xff8484));
  gl.uniform3fv(U.uBurg, hex(0x80011f));
  gl.uniform1i(U.uSdf, 0);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

  stage.prepend(canvas);

  // ---- layout: fit the word to the stage width, size the stage to it, rebuild the field ----
  let W = 1, H = 1, R = 80, B = 8, ready = false;
  const family = getComputedStyle(text).fontFamily;
  const word = text.textContent.trim();
  function layout() {
    W = stage.clientWidth;
    const pad = Math.max(12, W * 0.012);
    const m = document.createElement("canvas").getContext("2d");
    m.font = `400 100px ${family}`;
    const mt = m.measureText(word);
    const size = ((W - pad * 2) / mt.width) * 100;
    const cap = (mt.actualBoundingBoxAscent / 100) * size;
    const glowPad = Math.max(36, cap * 0.32);
    H = Math.round(cap + glowPad * 2);
    stage.style.height = `${H}px`;
    R = Math.max(44, Math.min(110, cap * 0.38));
    B = Math.max(4, size * 0.034);

    // the distance field at 2× (smooth diagonals), capped so the transform stays quick
    let s = 2;
    if (W * H * s * s > 2.6e6) s = Math.sqrt(2.6e6 / (W * H));
    const tw = Math.max(1, Math.round(W * s)), th = Math.max(1, Math.round(H * s));
    const c = document.createElement("canvas");
    c.width = tw;
    c.height = th;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.scale(s, s);
    x.font = `400 ${size}px ${family}`;
    x.textAlign = "center";
    x.textBaseline = "alphabetic";
    x.fillStyle = "#fff";
    x.fillText(word, W / 2, (H + cap) / 2);
    const sdf = buildSdf(x.getImageData(0, 0, tw, th).data, tw, th, s, 96);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, tw, th, 0, gl.RED, gl.FLOAT, sdf);

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    ready = true;
  }

  // ---- the light: follows the pointer, sweeps once on arrival, wanders on touch screens ----
  const light = { x: -400, y: 0, tx: -400, ty: 0, on: 0, ton: 0 };
  let hovering = false, touchUntil = 0, introAt = -1, visible = false, raf = 0, t0 = performance.now();

  const toStage = (e) => {
    const r = stage.getBoundingClientRect();
    light.tx = e.clientX - r.left;
    light.ty = e.clientY - r.top;
  };
  const onMove = (e) => {
    if (e.pointerType === "touch" && performance.now() > touchUntil) return;
    toStage(e);
    if (e.pointerType !== "touch") { hovering = true; light.ton = 1; }
  };
  // touch: a tap puts the light there for a moment (dragging scrolls the page)
  const onDown = (e) => { if (e.pointerType === "touch") { touchUntil = performance.now() + 2600; toStage(e); } };
  const onLeave = (e) => { if (e.pointerType !== "touch") { hovering = false; light.ton = 0; } };
  section.addEventListener("pointermove", onMove, { passive: true });
  section.addEventListener("pointerdown", onDown, { passive: true });
  section.addEventListener("pointerleave", onLeave);

  function frame(now) {
    raf = visible ? requestAnimationFrame(frame) : 0;
    if (!ready) return;
    const t = (now - t0) / 1000;

    const touching = now < touchUntil;
    if (!hovering && !touching) {
      if (introAt >= 0 && now - introAt < 2600) {
        // first arrival: one sweep across the word to show it's alive
        const k = (now - introAt) / 2600;
        light.tx = -0.1 * W + k * 1.2 * W;
        light.ty = H * (0.42 + 0.12 * Math.sin(k * Math.PI));
        light.ton = Math.sin(k * Math.PI) * 0.95;
      } else if (coarse && !reduced) {
        // touch screens have no hover: the light drifts on its own
        light.tx = W * (0.5 + 0.44 * Math.sin(t * 0.33));
        light.ty = H * (0.5 + 0.28 * Math.sin(t * 0.81));
        light.ton = 0.85;
      } else {
        light.ton = 0;
      }
    } else if (touching) {
      light.ton = 1;
    }

    const k = reduced ? 1 : 0.14;
    if (light.x < -300) { light.x = light.tx; light.y = light.ty; }
    light.x += (light.tx - light.x) * k;
    light.y += (light.ty - light.y) * k;
    light.on += (light.ton - light.on) * (reduced ? 1 : 0.08);

    gl.uniform2f(U.uRes, W, H);
    gl.uniform2f(U.uMouse, light.x, light.y);
    gl.uniform1f(U.uOn, light.on);
    gl.uniform1f(U.uTime, reduced ? 0 : t);
    gl.uniform1f(U.uR, R);
    gl.uniform1f(U.uB, B);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const io = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
      if (e.intersectionRatio > 0.6 && introAt < 0 && !reduced && !coarse) introAt = performance.now();
    },
    { threshold: [0, 0.6] }
  );

  let rt = 0;
  const ro = new ResizeObserver(() => {
    clearTimeout(rt);
    rt = setTimeout(layout, 120);
  });

  let disposed = false;
  const start = () => {
    layout();
    stage.classList.add("is-live");
    io.observe(stage);
    ro.observe(stage);
  };
  // the field must be built with the real typeface, not a fallback
  (document.fonts?.load ? document.fonts.load(`400 100px ${family}`).catch(() => {}) : Promise.resolve()).then(() => {
    if (!disposed) start();
  });

  return {
    dispose() {
      disposed = true;
      io.disconnect();
      ro.disconnect();
      clearTimeout(rt);
      cancelAnimationFrame(raf);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerdown", onDown);
      section.removeEventListener("pointerleave", onLeave);
      gl.deleteTexture(tex);
      gl.deleteProgram(prog);
      gl.deleteVertexArray(vao);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
      stage.classList.remove("is-live");
      stage.style.height = "";
    },
  };
}
