/* eslint-disable @next/next/no-img-element -- hosted key art, lazy-loaded and transformed by CSS */
import { WORK, WORK_BASE } from "./lib/work";

const pad = (n) => String(n).padStart(2, "0");

export default function Work() {
  return (
    <section className="work" id="work">
      <div className="whead">
        <h2 className="rv">
          <span className="ln"><span>Selected play<sup>(08)</sup></span></span>
        </h2>
        <div className="r">
          <p className="blurb mono fade">
            Eight recent launches, worlds and toys, for brands that would rather be touched than scrolled past.
          </p>
          <div className="tog" id="tog">
            <span className="kn" id="kn" />
            <button type="button" className="on" data-v="grid">Grid</button>
            <button type="button" data-v="list">Index</button>
          </div>
        </div>
      </div>

      <div className="grid" id="grid">
        {WORK.map(([name, disc, year, id], i) => (
          <a key={id} className={`pc${i % 4 === 0 || i % 4 === 3 ? " wide" : ""}`} href="#work">
            <div className="im">
              <img loading="lazy" src={`${WORK_BASE}${id}.jpg`} alt={`${name} key art`} />
              <span className="idx mono">{pad(i + 1)} / 08</span>
              <span className="chip">↗</span>
            </div>
            <div className="tags mono">
              <span>{disc}</span>
              <span>{year}</span>
            </div>
            <h3><span className="ar">→</span>{name}</h3>
          </a>
        ))}
      </div>

      <div className="index" id="index">
        {WORK.map(([name, disc, year, id], i) => (
          <a key={id} className="irow" href="#work" data-i={i}>
            <span className="mono">{pad(i + 1)}</span>
            <b>{name}</b>
            <span className="mono disc">{disc}</span>
            <span className="mono">{year}</span>
          </a>
        ))}
      </div>

      <div className="wfoot">
        <a href="#work" className="pill"><i />Every project, 2017–<span data-year>2026</span></a>
      </div>
    </section>
  );
}
