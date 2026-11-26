const LETS = "Let's build it!";
const noSubmit = (e) => e.preventDefault();

export default function Footer() {
  return (
    <footer className="foot" id="contact">
      <div className="fpanel">
        <div className="ask mono"><i />Got something that should be touched?</div>

        {/* each letter carries its own copy (::after) so hover rolls it up by half */}
        <a href="#contact" className="lets" id="lets" aria-label="Let's build it!">
          {[...LETS].map((c, i) =>
            c === " " ? (
              <span key={i} className="ch sp" />
            ) : (
              <span key={i} className="ch" aria-hidden="true">
                <span data-c={c} style={{ transitionDelay: `${i * 18}ms` }}>{c}</span>
              </span>
            )
          )}
        </a>

        <div className="fgrid">
          <div>
            <h4>Studio</h4>
            <p>Unit 4, Cobble Yard<br />18 Rua do Forno Velho<br />Lisbon, Portugal</p>
          </div>
          <div>
            <h4>Say hi</h4>
            <a href="#contact">hello@blockhaus.play</a>
            <a href="#contact">jobs@blockhaus.play</a>
          </div>
          <div>
            <h4>Follow</h4>
            <a href="#contact">Journal</a>
            <a href="#contact">Moodboards</a>
            <a href="#contact">Showreel</a>
            <a href="#contact">Community</a>
          </div>
          <div>
            <h4>The Toybox, one letter a season</h4>
            <form onSubmit={noSubmit}>
              <input type="email" placeholder="Your email" aria-label="Email" />
              <button type="submit" aria-label="Subscribe">→</button>
            </form>
          </div>
        </div>

        <div className="fbase mono">
          <span className="wm" style={{ fontSize: 13, lineHeight: 1, gap: 10, letterSpacing: ".02em" }}>
            <span className="glyph"><i /><i /><i /><i /></span>© <span data-year>2026</span> Blockhaus Play Studio
          </span>
          <span>Made with too many blocks</span>
          <a href="#top">Back to the toybox ↑</a>
        </div>
      </div>
    </footer>
  );
}
