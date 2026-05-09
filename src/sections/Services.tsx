"use client";
import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import { useIsMobile } from "@/hooks/useIsMobile";

const services = [
  { num:"01", title:"Concept Development", desc:"We craft distinctive restaurant identities — from cuisine direction and naming to interior language and guest experience philosophy." },
  { num:"02", title:"Operations Management", desc:"Hands-on oversight, staff training programs, and systems implementation that keep your restaurant running at its peak." },
  { num:"03", title:"Culinary Consulting", desc:"Menu engineering, recipe development, food costing, and kitchen workflow design built to impress guests and protect margins." },
  { num:"04", title:"Brand & Marketing", desc:"Visual identity, digital presence, social strategy, and PR that builds loyal communities and drives consistent traffic." },
  { num:"05", title:"Site Selection", desc:"Market analysis, foot traffic studies, lease negotiation, and buildout oversight — securing the right location at the right terms." },
  { num:"06", title:"Franchise & Expansion", desc:"Scalable systems, franchise documentation, and multi-unit support to grow your brand with confidence." },
];

export default function Services() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [active, setActive] = useState<number|null>(null);
  const isMobile = useIsMobile();

  return (
    <section id="services" ref={ref} style={{ background: "var(--ink)", padding: isMobile ? "80px 24px" : "140px 60px" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ display:"grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: isMobile ? 20 : 80, marginBottom: isMobile ? 48 : 80 }}>
          <div>
            <motion.div initial={{opacity:0,x:-20}} animate={inView ? {opacity:1,x:0} : {}} transition={{duration:0.6}}
              style={{display:"flex",alignItems:"center",gap:16,marginBottom:24}}>
              <div style={{width:28,height:1,background:"var(--rust)"}} />
              <span style={{fontSize:10,letterSpacing:"0.4em",textTransform:"uppercase",color:"var(--rust)"}}>Services</span>
            </motion.div>
            <motion.h2 initial={{opacity:0,y:30}} animate={inView ? {opacity:1,y:0} : {}} transition={{duration:0.8,ease:"easeOut",delay:0.1}}
              style={{fontFamily:"var(--font-cormorant)",fontSize: isMobile ? "clamp(38px,10vw,56px)" : "clamp(42px,5vw,68px)",fontWeight:300,lineHeight:1.05,color:"var(--cream)"}}>
              End-to-End<br /><em style={{fontStyle:"italic",color:"var(--rust)"}}>Hospitality</em><br />Solutions
            </motion.h2>
          </div>
          <motion.p initial={{opacity:0,y:20}} animate={inView ? {opacity:1,y:0} : {}} transition={{duration:0.7,delay:0.2}}
            style={{fontSize:15,lineHeight:1.8,color:"rgba(244,239,228,0.45)",alignSelf:"end",maxWidth:380}}>
            From a single launch to a multi-unit expansion, our capabilities span the full lifecycle of hospitality development.
          </motion.p>
        </div>

        {/* Accordion list */}
        <div style={{borderTop:"1px solid rgba(244,239,228,0.08)"}}>
          {services.map((s, i) => (
            <motion.div key={s.num}
              initial={{opacity:0, y:20}} animate={inView ? {opacity:1,y:0} : {}}
              transition={{duration:0.5,ease:"easeOut",delay:i*0.07+0.2}}
              onClick={() => setActive(active === i ? null : i)}
              style={{ borderBottom:"1px solid rgba(244,239,228,0.08)", padding:"0 4px", cursor:"pointer" }}
            >
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding: isMobile ? "22px 0" : "28px 0", gap: isMobile ? 16 : 40 }}>
                <div style={{ display:"flex", alignItems:"center", gap: isMobile ? 20 : 32 }}>
                  <span style={{ fontFamily:"var(--font-cormorant)", fontSize:13, color:"var(--rust)", letterSpacing:"0.1em", minWidth:28 }}>{s.num}</span>
                  <h3 style={{ fontFamily:"var(--font-cormorant)", fontSize: isMobile ? 22 : 28, fontWeight:400, color:"var(--cream)", transition:"color 0.2s" }}
                    onMouseEnter={e => ((e.target as HTMLElement).style.color="var(--rust)")}
                    onMouseLeave={e => ((e.target as HTMLElement).style.color="var(--cream)")}>
                    {s.title}
                  </h3>
                </div>
                <motion.span
                  animate={{ rotate: active === i ? 45 : 0 }}
                  transition={{ duration: 0.3 }}
                  style={{ fontSize:22, color:"rgba(244,239,228,0.3)", flexShrink:0 }}>
                  +
                </motion.span>
              </div>

              <motion.div
                animate={{ height: active === i ? "auto" : 0, opacity: active === i ? 1 : 0 }}
                initial={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                style={{ overflow:"hidden" }}
              >
                <p style={{ fontSize:15, lineHeight:1.8, color:"rgba(244,239,228,0.45)", paddingLeft: isMobile ? 48 : 60, paddingBottom:28, maxWidth:600 }}>
                  {s.desc}
                </p>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
