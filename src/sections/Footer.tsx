"use client";
import { useIsMobile } from "@/hooks/useIsMobile";

export default function Footer() {
  const isMobile = useIsMobile();

  return (
    <footer style={{ background: "var(--ink)", borderTop: "1px solid rgba(244,239,228,0.07)", padding: isMobile ? "28px 24px" : "32px 60px" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
        <span style={{ fontFamily: "var(--font-cormorant)", fontSize: 15, fontWeight: 500, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(244,239,228,0.7)" }}>
          HD Restaurant Group
        </span>
        <span style={{ fontSize: 11, color: "rgba(244,239,228,0.25)" }}>© 2026 All rights reserved.</span>
        <span style={{ fontSize: 11, color: "rgba(244,239,228,0.22)" }}>
          Crafted and Designed By{" "}
          <a href="https://bazeflix.co.uk" target="_blank" rel="noopener noreferrer"
            style={{ color: "rgba(244,239,228,0.45)", textDecoration: "none", transition: "color 0.2s" }}
            onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "var(--cream)")}
            onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "rgba(244,239,228,0.45)")}
          >Bazeflix</a>
        </span>
        <div style={{ display: "flex", gap: 24 }}>
          {[["Instagram","https://instagram.com"],["LinkedIn","https://linkedin.com"],["Twitter","https://twitter.com"]].map(([l, url]) => (
            <a key={l} href={url} target="_blank" rel="noopener noreferrer"
              style={{ fontSize: 11, letterSpacing: "0.1em", color: "rgba(244,239,228,0.3)", textDecoration: "none", transition: "color 0.2s" }}
              onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "var(--cream)")}
              onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "rgba(244,239,228,0.3)")}
            >{l}</a>
          ))}
        </div>
      </div>
    </footer>
  );
}
