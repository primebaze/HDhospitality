"use client";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useIsMobile } from "@/hooks/useIsMobile";

export default function Contact() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const isMobile = useIsMobile();

  return (
    <section id="contact" ref={ref} style={{ background: "var(--cream)", padding: isMobile ? "80px 24px" : "120px 60px" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>

        <motion.div initial={{ opacity:0, x:-16 }} animate={inView ? {opacity:1,x:0} : {}} transition={{ duration:0.5 }}
          style={{ display:"flex", alignItems:"center", gap:14, marginBottom:24 }}>
          <div style={{ width:24, height:1, background:"var(--rust)" }} />
          <span style={{ fontSize:10, letterSpacing:"0.4em", textTransform:"uppercase", color:"var(--rust)" }}>Get In Touch</span>
        </motion.div>

        <motion.h2
          initial={{ opacity:0, y:30 }} animate={inView ? {opacity:1,y:0} : {}}
          transition={{ duration:0.8, ease:"easeOut", delay:0.1 }}
          style={{ fontFamily:"var(--font-montserrat)", fontSize: isMobile ? "clamp(24px,8.2vw,49px)" : "clamp(42px,4.8vw,67px)", fontWeight:300, lineHeight:1.05, letterSpacing:"-0.02em", color:"var(--ink)", marginBottom: isMobile ? 40 : 56 }}
        >
          Let&apos;s build something<br /><em style={{ fontStyle:"italic", color:"var(--rust)" }}>remarkable.</em>
        </motion.h2>

        <motion.div
          initial={{ opacity:0, y:20 }} animate={inView ? {opacity:1,y:0} : {}}
          transition={{ duration:0.7, delay:0.3 }}
          style={{ display:"flex", gap: isMobile ? 16 : 24, alignItems:"center", flexWrap:"wrap" }}
        >
          <a href="/contact" style={{
            padding: isMobile ? "14px 28px" : "16px 40px",
            background: "var(--ink)", color: "var(--cream)",
            textDecoration: "none", fontSize: 11, letterSpacing: "0.2em",
            textTransform: "uppercase", transition: "background 0.3s",
            borderRadius: 100,
          }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "var(--rust)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "var(--ink)"; }}
          >
            Start a Conversation
          </a>

          <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
            <a href="mailto:hello@hdrestaurantgroup.com"
              style={{ fontSize:15, fontWeight:500, color:"rgba(15,14,13,0.8)", textDecoration:"none", letterSpacing:"0.04em", transition:"color 0.2s" }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = "var(--ink)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = "rgba(15,14,13,0.8)"; }}>
              hello@hdrestaurantgroup.com
            </a>
            <span style={{ fontSize:15, fontWeight:500, color:"rgba(15,14,13,0.8)", letterSpacing:"0.04em" }}>020 3904 6977</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
