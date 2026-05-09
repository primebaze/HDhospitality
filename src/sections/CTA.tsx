"use client";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useIsMobile } from "@/hooks/useIsMobile";

const offices = [
  { city: "New York",    address: "123 Fifth Ave, Suite 800" },
  { city: "Los Angeles", address: "456 Sunset Blvd, Suite 200" },
  { city: "Chicago",     address: "789 Michigan Ave, Suite 300" },
];

export default function CTA() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const isMobile = useIsMobile();

  return (
    <section id="contact" ref={ref} style={{ padding: isMobile ? "80px 24px" : "160px 60px", background: "var(--cream)", position: "relative", overflow: "hidden" }}>
      {/* Ambient glow */}
      <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 800, height: 400, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(196,83,58,0.06) 0%, transparent 70%)", filter: "blur(60px)", pointerEvents: "none" }} />

      <div style={{ maxWidth: 1280, margin: "0 auto", position: "relative", zIndex: 1 }}>

        {/* Big split row */}
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr auto", gap: isMobile ? 40 : 80, alignItems: "end" }}>
          <div>
            <motion.div initial={{ opacity: 0, x: -20 }} animate={inView ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.6 }}
              style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 36 }}>
              <div style={{ width: 32, height: 1, background: "var(--rust)" }} />
              <span style={{ fontSize: 10, letterSpacing: "0.4em", textTransform: "uppercase", color: "var(--rust)" }}>Let&apos;s Build Something</span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.9, ease: "easeOut", delay: 0.1 }}
              style={{ fontFamily: "var(--font-cormorant)", fontSize: isMobile ? "clamp(44px,11vw,68px)" : "clamp(56px,7vw,96px)", fontWeight: 300, lineHeight: 0.95, color: "var(--ink)" }}>
              Ready to Create<br />Something{" "}
              <em style={{ fontStyle: "italic", color: "var(--rust)" }}>Remarkable?</em>
            </motion.h2>
          </div>

          {/* Contact info */}
          <motion.div
            initial={{ opacity: 0, y: 30 }} animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.3 }}
            style={{ display: "flex", flexDirection: "column", gap: 20, paddingBottom: isMobile ? 0 : 8 }}
          >
            <div style={{ fontSize: 12, color: "var(--muted)", letterSpacing: "0.1em" }}>hello@hdrestaurantgroup.com</div>
            <div style={{ fontSize: 12, color: "var(--muted)", letterSpacing: "0.1em" }}>+1 (234) 567-890</div>
            <motion.a href="mailto:hello@hdrestaurantgroup.com"
              whileHover={{ scale: 1.03 }}
              style={{
                padding: "16px 40px", background: "var(--ink)", color: "var(--cream)",
                textDecoration: "none", fontSize: 11, letterSpacing: "0.2em",
                textTransform: "uppercase", fontWeight: 500, borderRadius: 100,
                display: "inline-block", textAlign: "center", transition: "background 0.3s",
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--rust)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--ink)"; }}
            >
              Start a Conversation
            </motion.a>
          </motion.div>
        </div>

        {/* Divider */}
        <motion.div initial={{ scaleX: 0 }} animate={inView ? { scaleX: 1 } : {}} transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
          style={{ height: 1, background: "linear-gradient(90deg,var(--border-strong),transparent)", marginTop: isMobile ? 56 : 80, transformOrigin: "left" }} />

        {/* Bottom row — offices + social */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7, delay: 0.6 }}
          style={{ display: "flex", justifyContent: "space-between", alignItems: isMobile ? "flex-start" : "center", marginTop: 40, flexDirection: isMobile ? "column" : "row", gap: isMobile ? 32 : 0 }}>
          <div style={{ display: "flex", gap: isMobile ? 24 : 60, flexWrap: "wrap" }}>
            {offices.map((o) => (
              <div key={o.city}>
                <div style={{ fontSize: 10, letterSpacing: "0.3em", textTransform: "uppercase", color: "var(--rust)", marginBottom: 6 }}>{o.city}</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{o.address}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 16 }}>
            {["Instagram", "LinkedIn", "Twitter"].map((s) => (
              <a key={s} href="#"
                style={{ fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase", color: "var(--muted)", textDecoration: "none", transition: "color 0.2s" }}
                onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "var(--ink)")}
                onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "var(--muted)")}
              >{s}</a>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
