"use client";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useIsMobile } from "@/hooks/useIsMobile";

const steps = [
  { num:"01", title:"Discovery & Vision",    desc:"We begin with deep discovery — understanding your vision, market, audience, and goals before a single decision is made." },
  { num:"02", title:"Concept & Strategy",    desc:"We define the concept's identity, menu direction, spatial language, and market positioning in a comprehensive strategy document." },
  { num:"03", title:"Build & Pre-Opening",   desc:"From construction oversight to hiring, training, and vendor sourcing — we manage every detail of getting you to opening day." },
  { num:"04", title:"Launch & Optimization", desc:"We run a data-informed soft launch, then optimize operations, marketing, and guest experience based on real feedback." },
  { num:"05", title:"Growth & Scaling",      desc:"Once established, we activate growth levers — expansion planning, brand partnerships, and franchise development." },
];

export default function Process() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const isMobile = useIsMobile();

  return (
    <section id="process" ref={ref} style={{ background:"var(--cream)", padding: isMobile ? "80px 24px" : "140px 60px" }}>
      <div style={{ maxWidth:1280, margin:"0 auto" }}>

        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"end", marginBottom: isMobile ? 40 : 80, flexWrap:"wrap", gap:16 }}>
          <div>
            <motion.div initial={{opacity:0,x:-20}} animate={inView ? {opacity:1,x:0} : {}} transition={{duration:0.6}}
              style={{display:"flex",alignItems:"center",gap:16,marginBottom:24}}>
              <div style={{width:28,height:1,background:"var(--rust)"}} />
              <span style={{fontSize:10,letterSpacing:"0.4em",textTransform:"uppercase",color:"var(--rust)"}}>How We Work</span>
            </motion.div>
            <motion.h2 initial={{opacity:0,y:30}} animate={inView ? {opacity:1,y:0} : {}} transition={{duration:0.8,ease:"easeOut",delay:0.1}}
              style={{fontFamily:"var(--font-cormorant)",fontSize: isMobile ? "clamp(38px,10vw,56px)" : "clamp(42px,5vw,68px)",fontWeight:300,lineHeight:1.05}}>
              A Proven <em style={{fontStyle:"italic",color:"var(--rust)"}}>Process</em>
            </motion.h2>
          </div>
          {!isMobile && (
            <motion.p initial={{opacity:0,y:20}} animate={inView ? {opacity:1,y:0} : {}} transition={{duration:0.7,delay:0.2}}
              style={{fontSize:15,lineHeight:1.8,color:"var(--muted)",maxWidth:320,textAlign:"right"}}>
              Careful, deliberate phases — each one building on the last.
            </motion.p>
          )}
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:2 }}>
          {steps.map((s, i) => (
            <motion.div key={s.num}
              initial={{ opacity:0, x: isMobile ? 0 : (i % 2 === 0 ? -40 : 40) }}
              animate={inView ? { opacity:1, x:0 } : {}}
              transition={{ duration:0.7, ease:"easeOut", delay:i*0.1 }}
              style={{
                display:"grid",
                gridTemplateColumns: isMobile ? "44px 1fr" : (i % 2 === 0 ? "80px 1fr auto" : "auto 1fr 80px"),
                gap: isMobile ? 20 : 40,
                alignItems:"center",
                background:"var(--cream-2)",
                border:"1px solid var(--border)",
                padding: isMobile ? "28px 20px" : "44px 48px",
                position:"relative",
                overflow:"hidden",
              }}
            >
              {/* Large number watermark */}
              <span style={{
                position:"absolute",
                [i % 2 === 0 ? "right" : "left"]: isMobile ? "-10px" : "-20px",
                top:"50%", transform:"translateY(-50%)",
                fontFamily:"var(--font-cormorant)",
                fontSize: isMobile ? 100 : 160, fontWeight:300,
                color:"rgba(15,14,13,0.03)", lineHeight:1,
                pointerEvents:"none", userSelect:"none",
              }}>{s.num}</span>

              {/* Mobile layout: always left-aligned */}
              {isMobile ? (
                <>
                  <div style={{fontFamily:"var(--font-cormorant)",fontSize:13,color:"var(--rust)",letterSpacing:"0.1em"}}>{s.num}</div>
                  <div>
                    <h3 style={{fontFamily:"var(--font-cormorant)",fontSize:22,fontWeight:400,marginBottom:8}}>{s.title}</h3>
                    <p style={{fontSize:13,lineHeight:1.75,color:"var(--muted)"}}>{s.desc}</p>
                  </div>
                </>
              ) : i % 2 === 0 ? (
                <>
                  <div style={{fontFamily:"var(--font-cormorant)",fontSize:13,color:"var(--rust)",letterSpacing:"0.1em"}}>{s.num}</div>
                  <div>
                    <h3 style={{fontFamily:"var(--font-cormorant)",fontSize:26,fontWeight:400,marginBottom:10}}>{s.title}</h3>
                    <p style={{fontSize:14,lineHeight:1.75,color:"var(--muted)"}}>{s.desc}</p>
                  </div>
                  <div style={{width:40,height:40,borderRadius:"50%",border:"1px solid var(--border)",display:"flex",alignItems:"center",justifyContent:"center",color:"var(--rust)",fontSize:18}}>→</div>
                </>
              ) : (
                <>
                  <div style={{width:40,height:40,borderRadius:"50%",border:"1px solid var(--border)",display:"flex",alignItems:"center",justifyContent:"center",color:"var(--rust)",fontSize:18}}>←</div>
                  <div style={{textAlign:"right"}}>
                    <h3 style={{fontFamily:"var(--font-cormorant)",fontSize:26,fontWeight:400,marginBottom:10}}>{s.title}</h3>
                    <p style={{fontSize:14,lineHeight:1.75,color:"var(--muted)"}}>{s.desc}</p>
                  </div>
                  <div style={{fontFamily:"var(--font-cormorant)",fontSize:13,color:"var(--rust)",letterSpacing:"0.1em",textAlign:"right"}}>{s.num}</div>
                </>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
