const items = ["Restaurant Development","Culinary Consulting","Brand Identity","Operations Management","Concept Creation","Staff Training","Menu Engineering","Hospitality Excellence"];

export default function Marquee() {
  const doubled = [...items, ...items];
  return (
    <div style={{ background: "var(--rust)", padding: "18px 0", overflow: "hidden", borderTop: "1px solid rgba(0,0,0,0.1)", borderBottom: "1px solid rgba(0,0,0,0.1)" }}>
      <div className="animate-marquee" style={{ display: "flex", whiteSpace: "nowrap" }}>
        {doubled.map((item, i) => (
          <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 24, padding: "0 24px", fontSize: 11, letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(244,239,228,0.85)" }}>
            <span style={{ width: 3, height: 3, borderRadius: "50%", background: "rgba(244,239,228,0.5)", flexShrink: 0, display: "inline-block" }} />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
