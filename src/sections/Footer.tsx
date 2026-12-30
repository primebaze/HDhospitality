"use client";
import { useIsMobile } from "@/hooks/useIsMobile";

export default function Footer() {
  const isMobile = useIsMobile();
  const stacked = useIsMobile(900); // one row needs about 900px

  return (
    <footer style={{ background: "var(--ink)", borderTop: "1px solid rgba(244,239,228,0.07)", padding: isMobile ? "32px 24px" : "32px 60px" }}>
      <div style={{
        maxWidth: 1280, margin: "0 auto", display: "flex", justifyContent: "space-between",
        flexDirection: stacked ? "column" : "row", alignItems: stacked ? "flex-start" : "center", gap: stacked ? 20 : 32,
      }}>
        <span style={{ fontFamily: "var(--font-montserrat)", fontSize: 15, fontWeight: 500, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--cream)" }}>
          HD Restaurant Group
        </span>
        <div style={{ display: "flex", flexDirection: stacked ? "column" : "row", gap: stacked ? 8 : 32, fontSize: 13, color: "rgba(244,239,228,0.8)" }}>
          <span>© 2026 All rights reserved.</span>
          <span>
            Crafted and Designed By{" "}
            <a href="https://bazeflix.co.uk" target="_blank" rel="noopener noreferrer"
              style={{ color: "rgba(244,239,228,0.8)", textDecoration: "none", transition: "color 0.2s" }}
              onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "var(--cream)")}
              onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "rgba(244,239,228,0.8)")}
            >Bazeflix</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
