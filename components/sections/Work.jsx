import { WORK } from "./lib/work";

const pad = (n) => String(n).padStart(2, "0");
const total = pad(WORK.length);

/* Featured work. Every entry is a clearly marked placeholder until real projects exist. */
export default function Work() {
  return (
    <section className="work" id="work">
      <div className="whead">
        <h2 className="rv">
          <span className="ln"><span>Selected work<sup>({total})</sup></span></span>
        </h2>
        <div className="r">
          <p className="blurb mono fade">Recent projects across branding, content, PR and tech. Case studies coming soon.</p>
          <div className="tog" id="tog">
            <span className="kn" id="kn" />
            <button type="button" className="on" data-v="grid">Grid</button>
            <button type="button" data-v="list">Index</button>
          </div>
        </div>
      </div>

      <div className="grid" id="grid">
        {WORK.map((w, i) => (
          <a key={i} className={`pc${i % 4 === 0 || i % 4 === 3 ? " wide" : ""}`} href="#work">
            <div className="im">
              <div className={`ph ${w.tone}`} role="img" aria-label={`${w.service} project placeholder`}>
                <span />
                <span className="mk">{w.mark}</span>
              </div>
              <span className="idx mono">{pad(i + 1)} / {total}</span>
              <span className="chip" aria-hidden="true">↗</span>
            </div>
            <div className="tags mono">
              <span>{w.service}</span>
              <span>{w.client}</span>
            </div>
            <h3><span className="ar">→</span>{w.name}</h3>
          </a>
        ))}
      </div>

      <div className="index" id="index">
        {WORK.map((w, i) => (
          <a key={i} className="irow" href="#work" data-i={i}>
            <span className="mono">{pad(i + 1)}</span>
            <b>{w.name}</b>
            <span className="mono disc">{w.service}</span>
            <span className="mono">{w.client}</span>
          </a>
        ))}
      </div>

      <div className="wfoot">
        <a href="#contact" className="pill primary"><i />Book a Call</a>
      </div>
    </section>
  );
}
