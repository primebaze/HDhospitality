"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useIsMobile } from "@/hooks/useIsMobile";
import type { Job } from "@/app/api/jobs/route";

const Cursor = dynamic(() => import("@/components/Cursor"), { ssr: false });

export default function CareersPage() {
  const isMobile = useIsMobile();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/jobs")
      .then(r => r.json())
      .then((data: Job[]) => setJobs(data.filter(j => j.active)));
  }, []);

  return (
    <>
      <Cursor />

      {/* Nav strip */}
      <header style={{ position:"fixed", top:0, left:0, right:0, zIndex:100, display:"flex", alignItems:"center", justifyContent:"space-between", padding: isMobile ? "18px 24px" : "24px 48px", background:"rgba(10,9,7,0.95)", backdropFilter:"blur(20px)", borderBottom:"1px solid rgba(244,239,228,0.07)" }}>
        <Link href="/" style={{ fontFamily:"var(--font-cormorant)", fontSize: isMobile ? 14 : 17, fontWeight:500, letterSpacing:"0.1em", color:"var(--cream)", textDecoration:"none", textTransform:"uppercase" }}>
          HD Restaurant Group
        </Link>
        <Link href="/" style={{ fontSize:11, letterSpacing:"0.16em", textTransform:"uppercase", color:"rgba(244,239,228,0.4)", textDecoration:"none", display:"flex", alignItems:"center", gap:8, transition:"color 0.2s" }}
          onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color="var(--cream)")}
          onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color="rgba(244,239,228,0.4)")}
        >← Back</Link>
      </header>

      <main style={{ minHeight:"100svh", background:"var(--ink)", paddingTop: isMobile ? 80 : 100 }}>
        <div style={{ maxWidth:960, margin:"0 auto", padding: isMobile ? "60px 24px 80px" : "80px 60px 120px" }}>

          {/* Header */}
          <motion.div initial={{opacity:0,x:-16}} animate={{opacity:1,x:0}} transition={{duration:0.5}}
            style={{display:"flex",alignItems:"center",gap:14,marginBottom:24}}>
            <div style={{width:24,height:1,background:"var(--rust)"}} />
            <span style={{fontSize:10,letterSpacing:"0.4em",textTransform:"uppercase",color:"var(--rust)"}}>Careers</span>
          </motion.div>

          <motion.h1 initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:0.7,ease:"easeOut",delay:0.1}}
            style={{fontFamily:"var(--font-cormorant)",fontSize: isMobile ? "clamp(40px,10vw,56px)" : "clamp(48px,5vw,68px)",fontWeight:300,lineHeight:0.95,marginBottom:16,color:"var(--cream)"}}>
            Work With <em style={{fontStyle:"italic",color:"var(--rust)"}}>Us</em>
          </motion.h1>

          <motion.p initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{duration:0.6,delay:0.2}}
            style={{fontSize:15,lineHeight:1.8,color:"rgba(244,239,228,0.45)",maxWidth:540,marginBottom: isMobile ? 48 : 64}}>
            We build the best teams in hospitality. If you&apos;re passionate about great food and exceptional experiences, we want to hear from you.
          </motion.p>

          {/* Job listings */}
          {jobs.length === 0 ? (
            <motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.3}}
              style={{fontSize:14,color:"rgba(244,239,228,0.3)",paddingTop:40,borderTop:"1px solid rgba(244,239,228,0.08)"}}>
              No openings right now — check back soon.
            </motion.p>
          ) : (
            <div style={{borderTop:"1px solid rgba(244,239,228,0.08)"}}>
              {jobs.map((job, i) => (
                <motion.div key={job.id}
                  initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}
                  transition={{duration:0.5,ease:"easeOut",delay:i*0.08+0.25}}
                  style={{borderBottom:"1px solid rgba(244,239,228,0.08)"}}
                >
                  {/* Row header */}
                  <button onClick={() => setOpen(open === job.id ? null : job.id)}
                    style={{
                      width:"100%", background:"none", border:"none", cursor:"pointer",
                      display:"flex", alignItems:"center", justifyContent:"space-between",
                      padding: isMobile ? "24px 0" : "28px 0", gap:24, textAlign:"left",
                    }}
                  >
                    <div style={{display:"flex",flexDirection:"column",gap:6}}>
                      <span style={{fontFamily:"var(--font-cormorant)",fontSize: isMobile ? 22 : 26,fontWeight:400,color:"var(--cream)"}}>
                        {job.title}
                      </span>
                      <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
                        <span style={{fontSize:11,color:"var(--rust)",letterSpacing:"0.08em"}}>{job.department}</span>
                        <span style={{fontSize:11,color:"rgba(244,239,228,0.3)",letterSpacing:"0.05em"}}>{job.location}</span>
                        <span style={{fontSize:11,color:"rgba(244,239,228,0.3)",letterSpacing:"0.05em"}}>{job.type}</span>
                      </div>
                    </div>
                    <motion.span animate={{rotate: open === job.id ? 45 : 0}} transition={{duration:0.25}}
                      style={{fontSize:22,color:"rgba(244,239,228,0.3)",flexShrink:0,lineHeight:1}}>
                      +
                    </motion.span>
                  </button>

                  {/* Expanded description */}
                  <AnimatePresence initial={false}>
                    {open === job.id && (
                      <motion.div
                        key="desc"
                        initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}}
                        transition={{duration:0.35,ease:"easeOut"}}
                        style={{overflow:"hidden"}}
                      >
                        <div style={{paddingBottom:28,paddingLeft: isMobile ? 0 : 4}}>
                          <p style={{fontSize:14,lineHeight:1.8,color:"rgba(244,239,228,0.5)",marginBottom:24,maxWidth:600}}>
                            {job.description}
                          </p>
                          <a href={`mailto:hello@hdrestaurantgroup.com?subject=Application – ${encodeURIComponent(job.title)}`}
                            style={{
                              display:"inline-flex",alignItems:"center",gap:10,
                              padding:"12px 28px",background:"var(--rust)",color:"var(--cream)",
                              textDecoration:"none",fontSize:11,letterSpacing:"0.18em",
                              textTransform:"uppercase",transition:"background 0.3s",
                            }}
                            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background="var(--rust-2)"}
                            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background="var(--rust)"}
                          >Apply Now ↗</a>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          )}

          {/* General interest */}
          <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.6}}
            style={{marginTop:64,paddingTop:40,borderTop:"1px solid rgba(244,239,228,0.08)"}}>
            <p style={{fontSize:13,color:"rgba(244,239,228,0.3)",lineHeight:1.7,marginBottom:16}}>
              Don&apos;t see the right role? We&apos;re always interested in exceptional talent.
            </p>
            <a href="mailto:hello@hdrestaurantgroup.com?subject=General Application"
              style={{fontSize:12,color:"rgba(244,239,228,0.45)",letterSpacing:"0.12em",textTransform:"uppercase",textDecoration:"none",borderBottom:"1px solid rgba(244,239,228,0.15)",paddingBottom:2,transition:"color 0.2s,border-color 0.2s"}}
              onMouseEnter={e => { const el=e.currentTarget as HTMLElement; el.style.color="var(--cream)"; el.style.borderColor="rgba(244,239,228,0.4)"; }}
              onMouseLeave={e => { const el=e.currentTarget as HTMLElement; el.style.color="rgba(244,239,228,0.45)"; el.style.borderColor="rgba(244,239,228,0.15)"; }}
            >Send a general application →</a>
          </motion.div>
        </div>
      </main>
    </>
  );
}
