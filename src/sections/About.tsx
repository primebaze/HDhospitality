"use client";
import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { useIsMobile } from "@/hooks/useIsMobile";

function Counter({ to, suffix="" }: { to: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    const t0 = performance.now(), dur = 1800;
    const tick = (now: number) => {
      const p = Math.min((now - t0) / dur, 1);
      setVal(Math.round((1 - Math.pow(1 - p, 4)) * to));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, to]);
  return <span ref={ref}>{val}{suffix}</span>;
}

export default function About() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const isMobile = useIsMobile();

  const stats = [
    { num: 15, suffix: "+", label: "Years building hospitality brands" },
    { num: 40, suffix: "+", label: "Restaurant concepts launched" },
    { num: 98, suffix: "%", label: "Client retention rate" },
    { num: 12, suffix: "",  label: "Active markets" },
  ];

  return (
    <section id="about" ref={ref} style={{ background: "var(--cream)", padding: isMobile ? "80px 0" : "140px 0", overflow: "hidden" }}>

      {/* Full-width heading band */}
      <div style={{ padding: isMobile ? "0 24px" : "0 60px", marginBottom: isMobile ? 48 : 80 }}>
        <motion.div initial={{ opacity:0, x:-24 }} animate={inView ? {opacity:1,x:0} : {}} transition={{ duration:0.6 }}
          style={{ display:"flex", alignItems:"center", gap:16, marginBottom:28 }}>
          <div style={{ width:28, height:1, background:"var(--rust)" }} />
          <span style={{ fontSize:10, letterSpacing:"0.4em", textTransform:"uppercase", color:"var(--rust)" }}>About</span>
        </motion.div>
        <motion.h2 initial={{ opacity:0, y:40 }} animate={inView ? {opacity:1,y:0} : {}} transition={{ duration:0.9, ease:"easeOut", delay:0.1 }}
          style={{ fontFamily:"var(--font-cormorant)", fontSize: isMobile ? "clamp(44px,11vw,68px)" : "clamp(52px,7vw,88px)", fontWeight:300, lineHeight:0.95, maxWidth:900 }}>
          Where Vision<br />Meets <em style={{ fontStyle:"italic", color:"var(--rust)" }}>Execution</em>
        </motion.h2>
      </div>

      {/* Layout: desktop = 3-col grid, mobile = stacked */}
      {isMobile ? (
        <div style={{ padding: "0 24px" }}>
          {/* Text */}
          <motion.div initial={{ opacity:0, y:30 }} animate={inView ? {opacity:1,y:0} : {}} transition={{ duration:0.8, ease:"easeOut", delay:0.2 }}>
            <p style={{ fontSize:16, lineHeight:1.85, color:"var(--muted)", marginBottom:24 }}>
              We are a full-service restaurant hospitality group dedicated to building memorable dining brands from the ground up. From concept ideation to daily operations and growth strategy, we partner with visionaries to bring exceptional dining experiences to life.
            </p>
            <p style={{ fontSize:16, lineHeight:1.85, color:"var(--muted)", marginBottom:40 }}>
              Our team brings decades of combined experience in culinary arts, brand development, real estate, and operations — giving every concept we touch an unmatched competitive edge.
            </p>
            <a href="#contact"
              style={{ display:"inline-flex", alignItems:"center", gap:12, fontSize:12, letterSpacing:"0.2em", textTransform:"uppercase", color:"var(--ink)", textDecoration:"none", fontWeight:500, borderBottom:"1px solid var(--ink)", paddingBottom:2 }}>
              Partner With Us <span style={{ fontSize:16 }}>→</span>
            </a>
          </motion.div>

          {/* Stats grid on mobile */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:1, marginTop:48, borderTop:"1px solid var(--border)" }}>
            {stats.map((s, i) => (
              <motion.div key={s.label}
                initial={{ opacity:0, y:20 }} animate={inView ? {opacity:1,y:0} : {}}
                transition={{ duration:0.6, ease:"easeOut", delay:0.1*i+0.3 }}
                style={{ padding:"28px 20px 28px 0", borderBottom: i < 2 ? "1px solid var(--border)" : "none" }}>
                <div style={{ fontFamily:"var(--font-cormorant)", fontSize:52, fontWeight:300, lineHeight:1, color:"var(--ink)", marginBottom:8 }}>
                  <Counter to={s.num} suffix={s.suffix} />
                </div>
                <div style={{ fontSize:12, color:"var(--muted)", letterSpacing:"0.04em", lineHeight:1.4 }}>{s.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1px 1fr", gap:0 }}>
          {/* Left text */}
          <motion.div initial={{ opacity:0, y:30 }} animate={inView ? {opacity:1,y:0} : {}} transition={{ duration:0.8, ease:"easeOut", delay:0.2 }}
            style={{ padding:"0 80px 0 60px" }}>
            <p style={{ fontSize:17, lineHeight:1.85, color:"var(--muted)", marginBottom:28 }}>
              We are a full-service restaurant hospitality group dedicated to building memorable dining brands from the ground up. From concept ideation to daily operations and growth strategy, we partner with visionaries to bring exceptional dining experiences to life.
            </p>
            <p style={{ fontSize:17, lineHeight:1.85, color:"var(--muted)", marginBottom:48 }}>
              Our team brings decades of combined experience in culinary arts, brand development, real estate, and operations — giving every concept we touch an unmatched competitive edge.
            </p>
            <motion.a href="#contact" whileHover={{ x: 4 }}
              style={{ display:"inline-flex", alignItems:"center", gap:12, fontSize:12, letterSpacing:"0.2em", textTransform:"uppercase", color:"var(--ink)", textDecoration:"none", fontWeight:500, borderBottom:"1px solid var(--ink)", paddingBottom:2, transition:"color 0.3s, border-color 0.3s" }}
              onMouseEnter={e => { const el=e.currentTarget as HTMLElement; el.style.color="var(--rust)"; el.style.borderColor="var(--rust)"; }}
              onMouseLeave={e => { const el=e.currentTarget as HTMLElement; el.style.color="var(--ink)"; el.style.borderColor="var(--ink)"; }}
            >
              Partner With Us <span style={{ fontSize:16 }}>→</span>
            </motion.a>
          </motion.div>

          {/* Divider */}
          <div style={{ background:"var(--border)" }} />

          {/* Right — stats */}
          <div style={{ padding:"0 60px 0 80px" }}>
            {stats.map((s, i) => (
              <motion.div key={s.label}
                initial={{ opacity:0, x:40 }} animate={inView ? {opacity:1,x:0} : {}}
                transition={{ duration:0.7, ease:"easeOut", delay:0.15*i+0.25 }}
                style={{ paddingBottom:40, marginBottom:40, borderBottom: i < 3 ? "1px solid var(--border)" : "none" }}>
                <div style={{ fontFamily:"var(--font-cormorant)", fontSize:72, fontWeight:300, lineHeight:1, color:"var(--ink)", marginBottom:8 }}>
                  <Counter to={s.num} suffix={s.suffix} />
                </div>
                <div style={{ fontSize:13, color:"var(--muted)", letterSpacing:"0.05em" }}>{s.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
