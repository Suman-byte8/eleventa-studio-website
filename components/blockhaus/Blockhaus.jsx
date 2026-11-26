"use client";
/* eslint-disable @next/next/no-img-element -- hosted stills moved by the ribbon / peek systems */

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import Statement from "./Statement";
import Reel from "./Reel";
import Work from "./Work";
import Lab from "./Lab";
import Finale from "./Finale";
import Footer from "./Footer";
import { canGL, disposer, isPhone, readView, reducedMotion } from "./lib/util";
import { makeGeo } from "./lib/toykit";
import { initWork } from "./lib/work";
import { initChrome } from "./lib/chrome";
import { initReel } from "./lib/reel";

/* Everything below the Aurevon hero. The page's own UI (reveals, work toggle, reel, gauge)
   is wired first; three.js is imported dynamically afterwards, so a failed download only
   costs the 3D. One requestAnimationFrame loop steps Lenis and every system. */
export default function Blockhaus() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const d = disposer();
    let cancelled = false;

    readView();
    d.on(window, "resize", readView); // registered first, so every system sees fresh sizes

    let lenis = null;
    if (!reducedMotion()) {
      try {
        lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
        window.__lenis = lenis;
        d.add(() => {
          lenis.destroy();
          if (window.__lenis === lenis) window.__lenis = null;
        });
      } catch {}
    }
    const getLenis = () => lenis;

    const work = initWork({ root });
    const chrome = initChrome({ root, getLenis });
    const reel = initReel({ root, getLenis });
    d.add(work.dispose);
    d.add(chrome.dispose);
    d.add(reel.dispose);

    let rib = null, fin = null;
    let raf = requestAnimationFrame(function frame(now) {
      if (lenis) lenis.raf(now);
      const sy = window.scrollY;
      if (rib) rib.tick(sy);
      reel.tick(sy);
      if (fin) fin.tick(sy, now);
      work.tick();
      chrome.tick(sy);
      raf = requestAnimationFrame(frame);
    });
    d.add(() => cancelAnimationFrame(raf));

    const noGL = () => document.documentElement.classList.add("nogl");
    (async () => {
      if (!canGL()) return noGL();
      let m;
      try {
        m = await Promise.all([
          import("three"),
          import("three/addons/geometries/RoundedBoxGeometry.js"),
          import("three/addons/environments/RoomEnvironment.js"),
          import("three/addons/postprocessing/EffectComposer.js"),
          import("three/addons/postprocessing/RenderPass.js"),
          import("three/addons/postprocessing/OutputPass.js"),
          import("three/addons/postprocessing/UnrealBloomPass.js"),
          import("./lib/ribbons"),
          import("./lib/finale"),
        ]);
      } catch (e) {
        console.warn("three.js failed to load", e);
        return noGL();
      }
      if (cancelled) return;
      const THREE = m[0];
      const { RoundedBoxGeometry } = m[1], { RoomEnvironment } = m[2], { EffectComposer } = m[3];
      const { RenderPass } = m[4], { OutputPass } = m[5], { UnrealBloomPass } = m[6];
      const { initRibbons } = m[7], { initFinale } = m[8];

      const GEO = makeGeo(THREE, RoundedBoxGeometry);
      d.add(() => Object.values(GEO).forEach((g) => g.dispose()));

      try {
        rib = initRibbons({ THREE, RoomEnvironment, root });
        d.add(rib.dispose);
      } catch (e) {
        console.warn("ribbon gl failed", e);
        rib = null;
      }
      try {
        fin = initFinale({ THREE, GEO, RoomEnvironment, EffectComposer, RenderPass, OutputPass, UnrealBloomPass, root, phone: isPhone() });
        d.add(fin.dispose);
      } catch (e) {
        console.warn("finale gl failed", e);
        fin = null;
        noGL();
      }
    })();

    return () => {
      cancelled = true;
      rib = fin = null;
      d.run();
    };
  }, []);

  return (
    <div className="bh" ref={rootRef}>
      {/* the fixed ribbon canvas is prepended here by the ribbon system */}
      <div className="rider" id="rider">
        <img src="https://www.vividsites.app/media/flagship/blockhaus/work/p2-s.jpg" alt="" />
        <span className="rl mono">Now playing: Shoal Atlas</span>
      </div>
      <div className="peek" id="peek">
        <img alt="" />
      </div>
      <div className="gauge mono" id="gauge">
        <span id="gnum">000</span>
        <span className="trk"><i id="gbar" /></span>
      </div>

      <main className="bh-main" id="top">
        <Statement />
        <Reel />
        <Work />
        <Lab />
        <Finale />
        <Footer />
      </main>

      <div id="player" role="dialog" aria-label="Reel player" data-lenis-prevent>
        <button type="button" className="x" id="px">Close ×</button>
        <video id="pvid" controls playsInline />
      </div>
    </div>
  );
}
