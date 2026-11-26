import { Fragment } from "react";

const LINES = ["Every block", "is a decision.", "Stack them with care"];

export default function Finale() {
  return (
    <section className="fin" id="fin">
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
          <h3>Fifty-eight blocks.<br />Zero <em>glue.</em></h3>
          <p className="mono" style={{ maxWidth: 280, lineHeight: 1.6, color: "rgba(247,245,240,.7)" }}>
            Every piece you just watched land was drawn in your browser, live, as you scrolled.
          </p>
        </div>
        <div className="cap mono">
          <span><b>■</b> Fig. 01: the haus</span>
          <span id="fcount">00 / 58 blocks placed</span>
        </div>
        <div className="grain" />
        <div className="flood" id="flood" />
      </div>
    </section>
  );
}
