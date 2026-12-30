"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useIsMobile } from "@/hooks/useIsMobile";
import { LIGHT as D } from "@/lib/palette";
import type { Job } from "@/app/api/jobs/route";

const Cursor = dynamic(() => import("@/components/Cursor"), { ssr: false });
const Nav    = dynamic(() => import("@/components/Nav"),    { ssr: false });

export default function CareersView({ initialJobs }: { initialJobs: Job[] | null }) {
  const isMobile = useIsMobile();
  const [jobs, setJobs] = useState<Job[] | null>(initialJobs);
  const [open, setOpen] = useState<string | null>(null);

  // Only needed when the server could not load the jobs
  useEffect(() => {
    if (initialJobs) return;
    fetch("/api/jobs")
      .then(r => r.json())
      .then((data) => setJobs(Array.isArray(data) ? data.filter((j: Job) => j.active) : []))
      .catch(() => setJobs([]));
  }, [initialJobs]);

  return (
    <>
      <Cursor />
      <Nav solid />

      <main style={{ minHeight:"100svh", background:D.bg, paddingTop: isMobile ? 80 : 100 }}>
        <div style={{ maxWidth:960, margin:"0 auto", padding: isMobile ? "60px 24px 80px" : "80px 60px 120px" }}>

          {/* Header */}
          <motion.div initial={{opacity:0,x:-16}} animate={{opacity:1,x:0}} transition={{duration:0.5}}
            style={{display:"flex",alignItems:"center",gap:14,marginBottom:24}}>
            <div style={{width:24,height:1,background:D.accent}} />
            <span style={{fontSize:11,fontWeight:500,letterSpacing:"0.35em",textTransform:"uppercase",color:D.accent}}>Careers</span>
          </motion.div>

          <motion.h1 initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:0.7,ease:"easeOut",delay:0.1}}
            style={{fontFamily:"var(--font-montserrat)",fontSize: isMobile ? "clamp(31px,7.8vw,43px)" : "clamp(38px,4vw,54px)",fontWeight:300,lineHeight:1.05,letterSpacing:"-0.02em",marginBottom:16,color:D.text}}>
            Work With <em style={{fontStyle:"italic",color:D.accent}}>Us</em>
          </motion.h1>

          <motion.p initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{duration:0.6,delay:0.2}}
            style={{fontSize:15,lineHeight:1.8,color:D.muted,maxWidth:540,marginBottom: isMobile ? 48 : 64}}>
            We build the best teams in hospitality. If you&apos;re passionate about great food and exceptional experiences, we want to hear from you.
          </motion.p>

          {/* Job listings */}
          {!jobs ? null : jobs.length === 0 ? (
            <p
              style={{fontSize:14,color:D.muted,paddingTop:40,borderTop:`1px solid ${D.borderPage}`}}>
              No openings right now — check back soon.
            </p>
          ) : (
            <div style={{borderTop:`1px solid ${D.borderPage}`}}>
              {jobs.map((job) => (
                <div key={job.id}
                  style={{borderBottom:`1px solid ${D.borderPage}`}}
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
                      <span style={{fontFamily:"var(--font-montserrat)",fontSize: isMobile ? 18 : 21,fontWeight:400,color:D.text}}>
                        {job.title}
                      </span>
                      <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
                        <span style={{fontSize:12,fontWeight:500,color:D.accent,letterSpacing:"0.08em"}}>{job.department}</span>
                        <span style={{fontSize:12,fontWeight:500,color:D.muted,letterSpacing:"0.05em"}}>{job.location}</span>
                        <span style={{fontSize:12,fontWeight:500,color:D.muted,letterSpacing:"0.05em"}}>{job.type}</span>
                      </div>
                    </div>
                    <motion.span animate={{rotate: open === job.id ? 45 : 0}} transition={{duration:0.25}}
                      style={{fontSize:22,color:D.muted,flexShrink:0,lineHeight:1}}>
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
                          <p style={{fontSize:14,lineHeight:1.8,whiteSpace:"pre-line",color:D.muted,marginBottom:24,maxWidth:600}}>
                            {job.description}
                          </p>
                          <Link href={`/careers/apply/${job.id}`}
                            style={{
                              display:"inline-flex",alignItems:"center",gap:10,
                              padding:"12px 28px",background:D.accent,color:D.onAccent,
                              textDecoration:"none",fontSize:11,fontWeight:600,letterSpacing:"0.18em",
                              textTransform:"uppercase",transition:"background 0.3s",
                            }}
                            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background=D.accentHover}
                            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background=D.accent}
                          >Apply Now ↗</Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          )}

          {/* General interest */}
          <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.6}}
            style={{marginTop:64,paddingTop:40,borderTop:`1px solid ${D.borderPage}`}}>
            <p style={{fontSize:13,color:D.muted,lineHeight:1.7,marginBottom:16}}>
              Don&apos;t see the right role? We&apos;re always interested in exceptional talent.
            </p>
            <Link href="/contact"
              style={{fontSize:12,color:D.muted,letterSpacing:"0.12em",textTransform:"uppercase",textDecoration:"none",borderBottom:`1px solid ${D.inputBorder}`,paddingBottom:2,transition:"color 0.2s,border-color 0.2s"}}
              onMouseEnter={e => { const el=e.currentTarget as HTMLElement; el.style.color=D.accent; el.style.borderColor=D.accent; }}
              onMouseLeave={e => { const el=e.currentTarget as HTMLElement; el.style.color=D.muted; el.style.borderColor=D.inputBorder; }}
            >Contact Us →</Link>
          </motion.div>
        </div>
      </main>
    </>
  );
}
