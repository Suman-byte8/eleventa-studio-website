export default function About() {
  return (
    <section className="stmt" id="about">
      <h2 className="big rv">
        <span className="ln" data-drift="34"><span>One studio,</span></span>
        <span className="ln" data-drift="-46"><span>every brief.</span></span>
      </h2>
      <div className="cols">
        <div className="stmt-spacer" />
        <div className="txt rv">
          <p className="lead fade">
            Eleventa Studio is a one-stop creative and digital studio. We bring branding, content, PR and tech under one
            roof, so your brand looks, sounds and works the same everywhere it shows up.
          </p>
          {/* was "View Our Work" (#work) — restore when the Work section is shown again */}
          <a href="#book" className="pill fade"><i />Get in Touch</a>
        </div>
      </div>
    </section>
  );
}
