"use client";

import { useEffect, useRef } from "react";
import { Flower2 } from "lucide-react";

/* A dark interlude before the finale: "ELEVENTA" set huge in glass letters that light up
   wherever the cursor goes (lib/glowword.js). Without WebGL2 the word stays as faint CSS type. */
export default function GlowWord() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => {
    let glow = null, cancelled = false;
    (async () => {
      const { initGlowWord } = await import("./lib/glowword");
      if (cancelled) return;
      try {
        glow = initGlowWord({
          section: sectionRef.current,
          stage: stageRef.current,
          text: textRef.current,
          reduced: matchMedia("(prefers-reduced-motion:reduce)").matches,
          coarse: matchMedia("(pointer:coarse)").matches,
        });
      } catch (e) {
        console.warn("glow word unavailable", e);
      }
    })();
    return () => {
      cancelled = true;
      glow?.dispose();
    };
  }, []);

  return (
    <section className="glow" id="eleventa" ref={sectionRef} data-dark aria-label="Eleventa Studio">
      <div className="glow-stage" ref={stageRef}>
        <p className="glow-word" ref={textRef} aria-hidden="true">ELEVENTA</p>
      </div>
      <div className="glow-row">
        <p className="glow-tag">Eleventa Studio</p>
        <p className="glow-mid">
          <Flower2 aria-hidden="true" />
          Let Us Elevate What You Create
        </p>
        <p className="glow-hint mono">
          <span className="glow-hint-fine">Move across the letters</span>
          <span className="glow-hint-touch">Tap the letters</span>
        </p>
      </div>
    </section>
  );
}
