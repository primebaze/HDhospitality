"use client";
import { motion } from "framer-motion";
import { useIsMobile } from "@/hooks/useIsMobile";

export default function VideoHero() {
  const isMobile = useIsMobile();

  return (
    <section style={{ position: "relative", height: "100svh", overflow: "hidden", background: "#0A0907" }}>

      {/* Video background — Pexels clip 7008569, free for commercial use */}
      <video
        autoPlay muted loop playsInline poster="/hero-dining.jpg"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: isMobile ? "45% 50%" : "50% 40%", opacity: 0.65 }}
      >
        <source src="/hero-dining.mp4" type="video/mp4" />
      </video>

      {/* Gradient overlay */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(10,9,7,0.97) 0%, rgba(10,9,7,0.6) 50%, rgba(10,9,7,0.75) 100%)" }} />

      {/* Content */}
      <div style={{
        position: "relative", zIndex: 1,
        height: "100%", display: "flex", flexDirection: "column",
        justifyContent: "flex-end",
        padding: isMobile ? "0 24px 56px" : "0 60px 72px",
        maxWidth: 1400, margin: "0 auto",
        width: "100%",
      }}>

        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: isMobile ? 20 : 28 }}
        >
          <div style={{ width: 28, height: 1, background: "var(--rust)" }} />
          <span style={{ fontSize: 10, letterSpacing: "0.4em", textTransform: "uppercase", color: "rgba(244,239,228,0.8)" }}>
            Hospitality Group · Est. 2026
          </span>
        </motion.div>

        {/* Headline */}
        <div style={{ overflow: "hidden", marginBottom: isMobile ? 30 : 36 }}>
          {["HD Restaurant", "Group"].map((line, i) => (
            <div key={line} style={{ overflow: "hidden", fontSize: isMobile ? "clamp(34px,10.7vw,61px)" : "clamp(58px,6.4vw,90px)", marginBottom: i === 0 ? "-0.14em" : 0 }}>
              <motion.h1
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.45 + i * 0.12 }}
                style={{
                  fontFamily: "var(--font-montserrat)",
                  fontSize: "inherit",
                  fontWeight: 300,
                  lineHeight: 1.02,
                  letterSpacing: "-0.02em",
                  paddingBottom: "0.14em", // room for the "p" inside the clipped line
                  color: "#F4EFE4",
                  margin: 0,
                }}
              >{line}</motion.h1>
            </div>
          ))}
        </div>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.85 }}
          style={{ display: "flex", gap: 12, flexWrap: "wrap" }}
        >
          <a href="#portfolio" style={{
            padding: isMobile ? "13px 28px" : "15px 36px",
            background: "var(--cream)", color: "var(--ink)",
            textDecoration: "none", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase",
            fontWeight: 500, transition: "background 0.3s, color 0.3s",
          }}
            onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background = "var(--rust)"; el.style.color = "var(--cream)"; }}
            onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = "var(--cream)"; el.style.color = "var(--ink)"; }}
          >
            Our Portfolio
          </a>
          <a href="/contact" style={{
            padding: isMobile ? "13px 28px" : "15px 36px",
            border: "1px solid rgba(244,239,228,0.35)", color: "rgba(244,239,228,0.85)",
            textDecoration: "none", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase",
            transition: "border-color 0.3s, color 0.3s",
          }}
            onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = "var(--rust)"; el.style.color = "var(--rust)"; }}
            onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = "rgba(244,239,228,0.35)"; el.style.color = "rgba(244,239,228,0.85)"; }}
          >
            Partner With Us
          </a>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}
        style={{
          position: "absolute", bottom: isMobile ? 28 : 36, right: isMobile ? 24 : 60,
          display: "flex", alignItems: "center", gap: 12,
          fontSize: 10, letterSpacing: "0.3em", textTransform: "uppercase",
          color: "rgba(244,239,228,0.8)", zIndex: 1,
        }}
      >
        Scroll <div className="tick" style={{ width: 1, height: 32, background: "rgba(244,239,228,0.2)" }} />
      </motion.div>
    </section>
  );
}
