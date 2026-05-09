"use client";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useIsMobile } from "@/hooks/useIsMobile";

const concepts = [
  { num:"01", tag:"Fine Dining",   name:"The Amber Room",  year:"2019", location:"New York, NY",  bg:"#1C1007", accent:"#C4533A" },
  { num:"02", tag:"Cocktail Bar",  name:"Dusk & Co.",       year:"2021", location:"Chicago, IL",   bg:"#0A0A14", accent:"#6B7FBB" },
  { num:"03", tag:"Modern Bistro", name:"Field & Table",    year:"2018", location:"Austin, TX",    bg:"#081408", accent:"#6B9B58" },
  { num:"04", tag:"Fast Casual",   name:"Harbor Kitchen",   year:"2022", location:"Miami, FL",     bg:"#140808", accent:"#BB6B6B" },
];

export default function Concepts() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const isMobile = useIsMobile();

  return (
    <section id="concepts" ref={ref} style={{ background:"var(--cream-2)", padding: isMobile ? "80px 24px" : "140px 60px" }}>
      <div style={{ maxWidth:1280, margin:"0 auto" }}>

        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"end", marginBottom: isMobile ? 36 : 64, flexWrap:"wrap", gap:16 }}>
          <div>
            <motion.div initial={{opacity:0,x:-20}} animate={inView ? {opacity:1,x:0} : {}} transition={{duration:0.6}}
              style={{display:"flex",alignItems:"center",gap:16,marginBottom:24}}>
              <div style={{width:28,height:1,background:"var(--rust)"}} />
              <span style={{fontSize:10,letterSpacing:"0.4em",textTransform:"uppercase",color:"var(--rust)"}}>Portfolio</span>
            </motion.div>
            <motion.h2 initial={{opacity:0,y:30}} animate={inView ? {opacity:1,y:0} : {}} transition={{duration:0.8,ease:"easeOut",delay:0.1}}
              style={{fontFamily:"var(--font-cormorant)",fontSize: isMobile ? "clamp(38px,10vw,56px)" : "clamp(42px,5vw,68px)",fontWeight:300,lineHeight:1.05}}>
              Our <em style={{fontStyle:"italic",color:"var(--rust)"}}>Concepts</em>
            </motion.h2>
          </div>
          {!isMobile && (
            <motion.p initial={{opacity:0}} animate={inView ? {opacity:1} : {}} transition={{delay:0.3}}
              style={{fontSize:13,color:"var(--muted)",maxWidth:280,textAlign:"right",lineHeight:1.7}}>
              Every concept in our portfolio is built on a singular vision — a story worth telling.
            </motion.p>
          )}
        </div>

        {/* Desktop: asymmetric grid */}
        {!isMobile ? (
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gridTemplateRows:"320px 320px", gap:2 }}>
            <ConceptCard c={concepts[0]} inView={inView} delay={0}   style={{ gridRow:"span 2" }} />
            <ConceptCard c={concepts[1]} inView={inView} delay={0.1} style={{ gridColumn:"span 2" }} />
            <ConceptCard c={concepts[2]} inView={inView} delay={0.2} style={{}} />
            <ConceptCard c={concepts[3]} inView={inView} delay={0.3} style={{}} />
          </div>
        ) : (
          /* Mobile: 2-column equal grid */
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:2 }}>
            {concepts.map((c, i) => (
              <ConceptCard key={c.num} c={c} inView={inView} delay={i * 0.08} style={{ minHeight: 220 }} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ConceptCard({ c, inView, delay, style }: { c: typeof concepts[0]; inView: boolean; delay: number; style: React.CSSProperties }) {
  return (
    <motion.div
      initial={{ opacity:0, scale:0.97 }}
      animate={inView ? { opacity:1, scale:1 } : {}}
      transition={{ duration:0.7, ease:"easeOut", delay }}
      style={{ position:"relative", overflow:"hidden", background:c.bg, cursor:"pointer", ...style }}
    >
      <motion.div
        whileHover={{ scale:1.05 }}
        transition={{ duration:0.7, ease:"easeOut" }}
        style={{ position:"absolute", inset:0, background:`radial-gradient(ellipse 80% 80% at 30% 40%, ${c.accent}22 0%, transparent 70%)` }}
      />
      <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.1) 60%, transparent 100%)" }} />
      <div style={{ position:"absolute", top:20, right:20, fontSize:10, letterSpacing:"0.2em", color:"rgba(255,255,255,0.2)", textTransform:"uppercase" }}>{c.year}</div>
      <div style={{ position:"absolute", top:20, left:24, fontFamily:"var(--font-cormorant)", fontSize:13, color:c.accent, letterSpacing:"0.1em" }}>{c.num}</div>
      <div style={{ position:"absolute", bottom:0, left:0, right:0, padding:"20px" }}>
        <div style={{ fontSize:9, letterSpacing:"0.35em", textTransform:"uppercase", color:c.accent, marginBottom:6 }}>{c.tag}</div>
        <div style={{ fontFamily:"var(--font-cormorant)", fontSize:22, fontWeight:400, lineHeight:1.1, color:"#F4EFE4", marginBottom:4 }}>{c.name}</div>
        <div style={{ fontSize:11, color:"rgba(255,255,255,0.3)", letterSpacing:"0.06em" }}>{c.location}</div>
      </div>
    </motion.div>
  );
}
