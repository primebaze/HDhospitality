"use client";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useIsMobile } from "@/hooks/useIsMobile";

const items = [
  {
    name: "The Amber Room",
    tag: "Fine Dining",
    year: "2019",
    location: "New York, NY",
    // Replace these with your own image URLs
    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=900&q=80",
    accent: "#C4533A",
  },
  {
    name: "Dusk & Co.",
    tag: "Cocktail Bar",
    year: "2021",
    location: "Chicago, IL",
    image: "https://images.unsplash.com/photo-1527482937786-6608f6e14c15?w=900&q=80",
    accent: "#6B7FBB",
  },
  {
    name: "Field & Table",
    tag: "Modern Bistro",
    year: "2018",
    location: "Austin, TX",
    image: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=900&q=80",
    accent: "#6B9B58",
  },
  {
    name: "Harbor Kitchen",
    tag: "Fast Casual",
    year: "2022",
    location: "Miami, FL",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900&q=80",
    accent: "#BB6B6B",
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
              style={{ fontFamily:"var(--font-cormorant)", fontSize: isMobile ? "clamp(34px,9vw,48px)" : "clamp(38px,4vw,56px)", fontWeight:300, lineHeight:1, color:"var(--cream)", margin:0 }}>
              Our Work
            </motion.h2>
          </div>
          {!isMobile && (
            <motion.a href="/contact" initial={{ opacity:0 }} animate={inView ? {opacity:1} : {}} transition={{ delay:0.3 }}
              style={{ fontSize:11, letterSpacing:"0.18em", textTransform:"uppercase", color:"rgba(244,239,228,0.4)", textDecoration:"none", borderBottom:"1px solid rgba(244,239,228,0.15)", paddingBottom:2, transition:"color 0.2s, border-color 0.2s" }}
              onMouseEnter={e => { const el=e.currentTarget as HTMLElement; el.style.color="var(--rust)"; el.style.borderColor="var(--rust)"; }}
              onMouseLeave={e => { const el=e.currentTarget as HTMLElement; el.style.color="rgba(244,239,228,0.4)"; el.style.borderColor="rgba(244,239,228,0.15)"; }}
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
                cursor: "pointer",
                background: "#111",
              }}
            >
              {/* Image */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                style={{
                  position: "absolute", inset: 0,
                  backgroundImage: `url('${item.image}')`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  opacity: 0.7,
                }}
              />

              {/* Gradient */}
              <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top, rgba(0,0,0,0.82) 0%, transparent 55%)" }} />

              {/* Top-right year */}
              <div style={{ position:"absolute", top:20, right:20, fontSize:10, letterSpacing:"0.2em", color:"rgba(255,255,255,0.25)", textTransform:"uppercase" }}>{item.year}</div>

              {/* Bottom content */}
              <div style={{ position:"absolute", bottom:0, left:0, right:0, padding: isMobile ? "20px" : "28px" }}>
                <div style={{ fontSize:9, letterSpacing:"0.35em", textTransform:"uppercase", color:item.accent, marginBottom:8 }}>{item.tag}</div>
                <div style={{ fontFamily:"var(--font-cormorant)", fontSize: isMobile ? 24 : 30, fontWeight:400, color:"#F4EFE4", lineHeight:1.1, marginBottom:6 }}>{item.name}</div>
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", letterSpacing:"0.06em" }}>{item.location}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
