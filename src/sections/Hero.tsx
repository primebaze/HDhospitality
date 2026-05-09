"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useIsMobile } from "@/hooks/useIsMobile";

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const isMobile = useIsMobile();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // Disable parallax on mobile (keep at 0)
  const rightY = useTransform(scrollYProgress, [0, 1], isMobile ? [0, 0] : [0, -80]);
  const leftY  = useTransform(scrollYProgress, [0, 1], isMobile ? [0, 0] : [0, 60]);

  return (
    <section ref={ref} style={{
      minHeight: "100svh",
      display: "grid",
      gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
      overflow: "hidden",
      position: "relative",
    }}>

      {/* LEFT — dark ink panel */}
      <motion.div style={{
        y: leftY,
        background: "var(--ink)",
        display: "flex", flexDirection: "column", justifyContent: "flex-end",
        padding: isMobile ? "120px 28px 56px" : "140px 60px 80px",
        position: "relative", overflow: "hidden",
        minHeight: isMobile ? "60svh" : undefined,
      }}>
        {/* Rust circle accents */}
        <div style={{ position: "absolute", top: -120, right: -120, width: 400, height: 400, borderRadius: "50%", border: "1px solid rgba(196,83,58,0.2)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: -60,  right: -60,  width: 280, height: 280, borderRadius: "50%", border: "1px solid rgba(196,83,58,0.12)", pointerEvents: "none" }} />

        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: isMobile ? 32 : 48 }}
        >
          <div style={{ width: 28, height: 1, background: "var(--rust)" }} />
          <span style={{ fontSize: 10, letterSpacing: "0.4em", textTransform: "uppercase", color: "var(--rust)" }}>Hospitality · Est. 2026</span>
        </motion.div>

        {/* Big heading */}
        <div>
          {["Crafting", "Exceptional", "Dining"].map((word, i) => (
            <div key={word} style={{ overflow: "hidden" }}>
              <motion.div
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.9, ease: "easeOut", delay: 0.4 + i * 0.13 }}
                style={{
                  fontFamily: "var(--font-cormorant)",
                  fontSize: isMobile ? "clamp(56px,14vw,80px)" : "clamp(64px,8.5vw,108px)",
                  fontWeight: 300,
                  lineHeight: 0.92,
                  color: word === "Exceptional" ? "var(--rust)" : "#F4EFE4",
                  fontStyle: word === "Exceptional" ? "italic" : "normal",
                }}
              >{word}</motion.div>
            </div>
          ))}
        </div>

        {/* Scroll cue — hide on mobile */}
        {!isMobile && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}
            style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 64, color: "rgba(244,239,228,0.35)", fontSize: 10, letterSpacing: "0.3em", textTransform: "uppercase" }}>
            <div className="tick" style={{ width: 1, height: 48, background: "rgba(244,239,228,0.25)" }} />
            Scroll to explore
          </motion.div>
        )}
      </motion.div>

      {/* RIGHT — cream panel */}
      <motion.div style={{
        y: rightY,
        background: "var(--cream-2)",
        display: "flex", flexDirection: "column",
        justifyContent: isMobile ? "flex-start" : "space-between",
        padding: isMobile ? "48px 28px 60px" : "160px 60px 80px 64px",
        borderLeft: isMobile ? "none" : "1px solid var(--border)",
        borderTop: isMobile ? "1px solid var(--border)" : "none",
        gap: isMobile ? 36 : 0,
      }}>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, x: isMobile ? 0 : 30 }} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.7 }}
          style={{ fontSize: isMobile ? 15 : 17, lineHeight: 1.8, color: "var(--muted)", maxWidth: 380 }}
        >
          A full-service hospitality group that develops, operates, and elevates restaurant concepts that redefine what it means to dine well.
        </motion.p>

        {/* Year accent — hide on mobile to save space */}
        {!isMobile && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
            <div style={{ height: 1, background: "var(--border)", marginBottom: 32 }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span style={{ fontFamily: "var(--font-cormorant)", fontSize: 120, fontWeight: 300, color: "rgba(15,14,13,0.06)", lineHeight: 1 }}>2026</span>
              <span style={{ fontSize: 11, color: "var(--muted)", letterSpacing: "0.15em", textTransform: "uppercase" }}>Founded</span>
            </div>
          </motion.div>
        )}

        {/* CTAs + stats */}
        <motion.div
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 1.1 }}
        >
          <div style={{ display: "flex", gap: 12, marginBottom: isMobile ? 32 : 48, flexWrap: "wrap" }}>
            <a href="#concepts" style={{
              padding: isMobile ? "12px 24px" : "14px 32px",
              background: "var(--ink)", color: "var(--cream)",
              textDecoration: "none", fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase",
              transition: "background 0.3s", flex: isMobile ? "1 1 auto" : "0 0 auto", textAlign: "center",
            }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "var(--rust)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "var(--ink)"; }}>
              View Concepts
            </a>
            <a href="#about" style={{
              padding: isMobile ? "12px 24px" : "14px 32px",
              border: "1px solid var(--border-strong)", color: "var(--ink)",
              textDecoration: "none", fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase",
              transition: "background 0.3s, color 0.3s", flex: isMobile ? "1 1 auto" : "0 0 auto", textAlign: "center",
            }}
              onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background = "var(--ink)"; el.style.color = "var(--cream)"; }}
              onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = "transparent"; el.style.color = "var(--ink)"; }}>
              Our Story
            </a>
          </div>

          {/* Inline stats */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 1, borderTop: "1px solid var(--border)" }}>
            {[["40+","Concepts"],["15+","Years"],["12","Markets"]].map(([n, l]) => (
              <div key={l} style={{ padding: "20px 0 0", paddingRight: 16 }}>
                <div style={{ fontFamily: "var(--font-cormorant)", fontSize: isMobile ? 26 : 32, fontWeight: 300, color: "var(--ink)", lineHeight: 1 }}>{n}</div>
                <div style={{ fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--muted)", marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
