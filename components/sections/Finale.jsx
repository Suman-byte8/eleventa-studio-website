import { Fragment } from "react";

const LINES = ["Let us elevate", "what you", "create"];

export default function Finale() {
  return (
    <section className="fin" id="fin" data-dark>
      <div className="stick">
        {/* the WebGL canvas is prepended here by the finale system */}
        <div className="vig" />
        <div className="kin">
          <div className="blk" id="kin">
            {LINES.map((line, li) => (
              <Fragment key={line}>
                {li > 0 && <br />}
                {line.split(" ").map((w, wi) => (
                  <Fragment key={wi}>
                    {wi > 0 && " "}
                    <span className="kw">{w}</span>
                  </Fragment>
                ))}
              </Fragment>
            ))}
          </div>
        </div>
        <div className="end" id="fend">
          <h3>Branding, content, PR, tech.<br />One <em>roof.</em></h3>
          <p className="mono" style={{ maxWidth: 280, lineHeight: 1.6, color: "rgba(255,252,239,.7)" }}>
            Everything your brand needs to look, sound and work its best, built by one team.
          </p>
        </div>
        <div className="cap mono">
          <span><b>■</b> Fig. 01: the studio</span>
          <span id="fcount">00 / 58 pieces placed</span>
        </div>
        <div className="grain" />
        <div className="flood" id="flood" />
      </div>
    </section>
  );
}
