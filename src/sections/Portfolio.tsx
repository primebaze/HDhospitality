"use client";
import { motion, useInView } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { useIsMobile } from "@/hooks/useIsMobile";

const items = [
  {
    name: "Demi’s Restaurant",
    tag: "Nigerian Restaurant",
    location: "Cricklewood & Streatham Hill, London",
    background: "#111",
    photo: "/brands/demis-table.jpg",
    accent: "#E8CC9C",
    logo: { src: "/brands/demis-logo.png", alt: "Demi’s Nigerian Restaurant logo", width: 1200, height: 361, desktop: 290, mobile: 190 },
  },
  {
    name: "DEMZ",
    tag: "Caribbean Takeaway & Catering",
    location: "London, UK",
    background: "#0E3626",
    photo: null, // logo only until there is a DEMZ food photo
    accent: "#F7AE1D",
    logo: { src: "/brands/demz-logo.svg", alt: "DEMZ Caribbean Takeaway & Catering logo", width: 1354, height: 844, desktop: 250, mobile: 165 },
  },
];

export default function Portfolio() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const isMobile = useIsMobile();

  return (
    <section id="portfolio" ref={ref} style={{ background: "var(--ink)", padding: isMobile ? "72px 24px" : "100px 60px" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: isMobile ? 32 : 48 }}>
          <div>
            <motion.div initial={{ opacity:0, x:-16 }} animate={inView ? {opacity:1,x:0} : {}} transition={{ duration:0.5 }}
              style={{ display:"flex", alignItems:"center", gap:14, marginBottom:16 }}>
              <div style={{ width:24, height:1, background:"var(--rust)" }} />
              <span style={{ fontSize:10, letterSpacing:"0.4em", textTransform:"uppercase", color:"var(--rust)" }}>Portfolio</span>
            </motion.div>
            <motion.h2 initial={{ opacity:0, y:20 }} animate={inView ? {opacity:1,y:0} : {}} transition={{ duration:0.7, ease:"easeOut", delay:0.1 }}
              style={{ fontFamily:"var(--font-montserrat)", fontSize: isMobile ? "clamp(26px,7vw,37px)" : "clamp(30px,3.2vw,45px)", fontWeight:300, lineHeight:1.05, letterSpacing:"-0.015em", color:"var(--cream)", margin:0 }}>
              Our Work
            </motion.h2>
          </div>
          {!isMobile && (
            <motion.a href="/contact" initial={{ opacity:0 }} animate={inView ? {opacity:1} : {}} transition={{ delay:0.3 }}
              style={{ fontSize:11, letterSpacing:"0.18em", textTransform:"uppercase", color:"rgba(244,239,228,0.8)", textDecoration:"none", borderBottom:"1px solid rgba(244,239,228,0.15)", paddingBottom:2, transition:"color 0.2s, border-color 0.2s" }}
              onMouseEnter={e => { const el=e.currentTarget as HTMLElement; el.style.color="var(--rust)"; el.style.borderColor="var(--rust)"; }}
              onMouseLeave={e => { const el=e.currentTarget as HTMLElement; el.style.color="rgba(244,239,228,0.8)"; el.style.borderColor="rgba(244,239,228,0.15)"; }}
            >Start a Project →</motion.a>
          )}
        </div>

        {/* 2-column grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
          gap: isMobile ? 2 : 3,
        }}>
          {items.map((item, i) => (
            <motion.div
              key={item.name}
              initial={{ opacity:0, y:24 }}
              animate={inView ? {opacity:1,y:0} : {}}
              transition={{ duration:0.7, ease:"easeOut", delay:i*0.1 }}
              style={{
                position: "relative",
                height: isMobile ? 260 : 420,
                overflow: "hidden",
                background: item.background,
              }}
            >
              {/* Photo */}
              {item.photo && (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                  style={{ position: "absolute", inset: 0, opacity: 0.45 }}
                >
                  <Image src={item.photo} alt="" fill sizes="(max-width: 767px) 100vw, 640px"
                    style={{ objectFit: "cover", objectPosition: "50% 64%" }} />
                </motion.div>
              )}

              {/* Gradient */}
              <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top, rgba(0,0,0,0.82) 0%, transparent 55%)", pointerEvents:"none" }} />

              {/* Logo */}
              <div style={{ position:"absolute", top:0, left:0, right:0, bottom: isMobile ? 78 : 96, display:"flex", alignItems:"center", justifyContent:"center", pointerEvents:"none" }}>
                <Image src={item.logo.src} alt={item.logo.alt} width={item.logo.width} height={item.logo.height}
                  style={{ width: isMobile ? item.logo.mobile : item.logo.desktop, height:"auto" }} />
              </div>

              {/* Bottom content */}
              <div style={{ position:"absolute", bottom:0, left:0, right:0, padding: isMobile ? "20px" : "28px", pointerEvents:"none" }}>
                <div style={{ fontSize:9, letterSpacing:"0.35em", textTransform:"uppercase", color:item.accent, marginBottom:8 }}>{item.tag}</div>
                <div style={{ fontFamily:"var(--font-montserrat)", fontSize: isMobile ? 21 : 26, fontWeight:400, color:"#F4EFE4", lineHeight:1.1, marginBottom:6 }}>{item.name}</div>
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.8)", letterSpacing:"0.06em" }}>{item.location}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
