"use client";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useIsMobile } from "@/hooks/useIsMobile";

const testimonials = [
  { text:"Working with HD Restaurant Group transformed a rough idea into a flagship dining destination. Their strategic guidance at every stage was invaluable.", name:"Marcus Reid",    role:"Founder, The Amber Room" },
  { text:"The depth of expertise they brought to our menu development and kitchen operations gave us a massive competitive advantage on day one.",              name:"Priya Nair",     role:"CEO, Field & Table Group" },
  { text:"From site selection to our grand opening, HD Restaurant Group handled every detail with precision. Our second location is already in the works.",    name:"James Holloway", role:"Owner, Harbor Kitchen" },
];

export default function Testimonials() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin:"-80px" });
  const isMobile = useIsMobile();

  return (
    <section ref={ref} style={{ background:"var(--ink)", padding: isMobile ? "80px 24px" : "140px 60px" }}>
      <div style={{ maxWidth:1280, margin:"0 auto" }}>

        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"end", marginBottom: isMobile ? 40 : 72 }}>
          <div>
            <motion.div initial={{opacity:0,x:-20}} animate={inView ? {opacity:1,x:0} : {}} transition={{duration:0.6}}
              style={{display:"flex",alignItems:"center",gap:16,marginBottom:24}}>
              <div style={{width:28,height:1,background:"var(--rust)"}} />
              <span style={{fontSize:10,letterSpacing:"0.4em",textTransform:"uppercase",color:"var(--rust)"}}>Testimonials</span>
            </motion.div>
            <motion.h2 initial={{opacity:0,y:30}} animate={inView ? {opacity:1,y:0} : {}} transition={{duration:0.8,ease:"easeOut",delay:0.1}}
              style={{fontFamily:"var(--font-cormorant)",fontSize: isMobile ? "clamp(38px,10vw,56px)" : "clamp(42px,5vw,68px)",fontWeight:300,lineHeight:1.05,color:"var(--cream)"}}>
              Partners in <em style={{fontStyle:"italic",color:"var(--rust)"}}>Success</em>
            </motion.h2>
          </div>
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:0, borderTop:"1px solid rgba(244,239,228,0.08)" }}>
          {testimonials.map((t, i) => (
            <motion.div key={t.name}
              initial={{ opacity:0, y:30 }}
              animate={inView ? {opacity:1,y:0} : {}}
              transition={{ type:"spring", stiffness:70, damping:18, delay:i*0.12 }}
              style={{
                display: isMobile ? "flex" : "grid",
                flexDirection: isMobile ? "column" : undefined,
                gridTemplateColumns: isMobile ? undefined : "1fr 280px",
                gap: isMobile ? 24 : 60,
                padding: isMobile ? "36px 0" : "56px 0",
                borderBottom:"1px solid rgba(244,239,228,0.08)",
              }}
            >
              <div>
                <div style={{ fontFamily:"var(--font-cormorant)", fontSize: isMobile ? 48 : 60, lineHeight:0.5, color:"var(--rust)", opacity:0.35, marginBottom:24 }}>&ldquo;</div>
                <p style={{ fontSize: isMobile ? 16 : 18, lineHeight:1.75, color:"rgba(244,239,228,0.65)", fontStyle:"italic", fontFamily:"var(--font-cormorant)" }}>
                  {t.text}
                </p>
              </div>
              <div style={{
                borderLeft: isMobile ? "none" : "1px solid rgba(244,239,228,0.08)",
                borderTop: isMobile ? "1px solid rgba(244,239,228,0.08)" : "none",
                paddingLeft: isMobile ? 0 : 48,
                paddingTop: isMobile ? 20 : 0,
              }}>
                <div style={{ fontSize:15, fontWeight:500, color:"var(--cream)", marginBottom:6 }}>{t.name}</div>
                <div style={{ fontSize:12, color:"rgba(244,239,228,0.35)", letterSpacing:"0.06em" }}>{t.role}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
