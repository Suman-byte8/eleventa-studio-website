import { REEL_URL } from "./lib/reel";

export default function Reel() {
  return (
    <section className="reel" id="reel">
      <div className="stick">
        <div className="words k" id="wk">
          <span className="wd" data-w="l">Show</span>
          <span className="wd" data-w="r">reel</span>
        </div>
        <div className="card" id="rcard">
          <video
            id="rvid"
            src={REEL_URL}
            muted
            loop
            playsInline
            preload="metadata"
            aria-label="Eleventa Studio showreel (placeholder)"
          />
        </div>
        <div className="words w" id="ww">
          <span className="wd" data-w="l">Show</span>
          <span className="wd" data-w="r">reel</span>
        </div>
        <div className="playb mono" id="playb">
          <span>
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg>
            Play
          </span>
        </div>
        <i className="tmark" data-m="0" />
        <i className="tmark" data-m="1" />
        <i className="tmark" data-m="2" />
        <i className="tmark" data-m="3" />
        <div className="meta mono" id="rmeta">
          <span>Eleventa Studio showreel</span>
          <span>Branding · Content · PR · Tech</span>
        </div>
      </div>
    </section>
  );
}
