/* The five services, named exactly as in CLAUDE.md §2 (descriptions are the owner's drafts). */
export const SERVICES = [
  { name: "Social Media Management", text: "Planning, creating, scheduling, and managing content and community across social platforms." },
  { name: "Graphic Design", text: "Logos, brand identity, social creatives, and marketing visuals." },
  { name: "PR", text: "Public relations, brand reputation, and media/press outreach." },
  { name: "Website Design & Development", text: "Custom, responsive business websites, from design through build." },
  { name: "Web App Development", text: "Custom web applications and tools built for a client's specific needs." },
];

export default function Services() {
  return (
    <section className="svc" id="services">
      <div className="whead">
        <h2 className="rv">
          <span className="ln" data-drift="26"><span>What we do<sup>(05)</sup></span></span>
        </h2>
        <div className="r">
          <p className="blurb mono fade">Five services, one team. Pick one or bring us the whole brief.</p>
        </div>
      </div>
      <div className="slist">
        {SERVICES.map((s, i) => (
          <a key={s.name} className="srow" href="#book" aria-label={`${s.name}: book a call`} data-reveal style={{ "--i": i }}>
            <span className="mono">{String(i + 1).padStart(2, "0")}</span>
            <b>{s.name}</b>
            <p>{s.text}</p>
            <span className="go" aria-hidden="true">→</span>
          </a>
        ))}
      </div>
    </section>
  );
}
