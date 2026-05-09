"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useIsMobile } from "@/hooks/useIsMobile";

const Cursor = dynamic(() => import("@/components/Cursor"), { ssr: false });
const Nav    = dynamic(() => import("@/components/Nav"),    { ssr: false });

const FIELDS = [
  { id: "name",    label: "Full Name",     type: "text",  required: true  },
  { id: "email",   label: "Email Address", type: "email", required: true  },
  { id: "company", label: "Company",       type: "text",  required: false },
  { id: "subject", label: "Subject",       type: "text",  required: true  },
] as const;

type FieldId = typeof FIELDS[number]["id"];

export default function ContactPage() {
  const isMobile = useIsMobile();
  const [form, setForm] = useState<Record<FieldId | "message", string>>({ name:"", email:"", company:"", subject:"", message:"" });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    await new Promise(r => setTimeout(r, 900)); // simulate send
    setSending(false);
    setSent(true);
  };

  return (
    <>
      <Cursor />
      <Nav solid />

      <main style={{ minHeight:"100svh", background:"var(--cream)", paddingTop: isMobile ? 80 : 100 }}>
        <div style={{ maxWidth:1100, margin:"0 auto", padding: isMobile ? "60px 24px 80px" : "80px 60px 120px", display:"grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: isMobile ? 48 : 100, alignItems:"start" }}>

          {/* Left — info */}
          <div>
            <motion.div initial={{opacity:0,x:-16}} animate={{opacity:1,x:0}} transition={{duration:0.5}}
              style={{display:"flex",alignItems:"center",gap:14,marginBottom:24}}>
              <div style={{width:24,height:1,background:"var(--rust)"}} />
              <span style={{fontSize:10,letterSpacing:"0.4em",textTransform:"uppercase",color:"var(--rust)"}}>Contact</span>
            </motion.div>

            <motion.h1 initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:0.7,ease:"easeOut",delay:0.1}}
              style={{fontFamily:"var(--font-cormorant)",fontSize: isMobile ? "clamp(40px,10vw,56px)" : "clamp(48px,5vw,68px)",fontWeight:300,lineHeight:0.95,marginBottom:32,color:"var(--ink)"}}>
              Let&apos;s start a<br /><em style={{fontStyle:"italic",color:"var(--rust)"}}>conversation.</em>
            </motion.h1>

            <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{duration:0.6,delay:0.25}}
              style={{display:"flex",flexDirection:"column",gap:16,paddingTop:32,borderTop:"1px solid var(--border)"}}>
              <div>
                <div style={{fontSize:10,letterSpacing:"0.3em",textTransform:"uppercase",color:"var(--muted)",marginBottom:6}}>Email</div>
                <a href="mailto:hello@hdrestaurantgroup.com" style={{fontSize:14,color:"var(--ink)",textDecoration:"none"}}>hello@hdrestaurantgroup.com</a>
              </div>
              <div>
                <div style={{fontSize:10,letterSpacing:"0.3em",textTransform:"uppercase",color:"var(--muted)",marginBottom:6}}>Phone</div>
                <span style={{fontSize:14,color:"var(--ink)"}}>+1 (234) 567-890</span>
              </div>
              <div>
                <div style={{fontSize:10,letterSpacing:"0.3em",textTransform:"uppercase",color:"var(--muted)",marginBottom:6}}>Offices</div>
                <span style={{fontSize:14,color:"var(--ink)",lineHeight:1.7}}>New York · Los Angeles · Chicago</span>
              </div>
            </motion.div>
          </div>

          {/* Right — form */}
          <motion.div initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:0.7,ease:"easeOut",delay:0.2}}>
            {sent ? (
              <motion.div initial={{opacity:0,scale:0.97}} animate={{opacity:1,scale:1}} transition={{duration:0.5}}
                style={{padding:"48px 40px",background:"var(--cream-2)",border:"1px solid var(--border)",textAlign:"center"}}>
                <div style={{fontSize:32,marginBottom:16}}>✓</div>
                <div style={{fontFamily:"var(--font-cormorant)",fontSize:28,fontWeight:300,color:"var(--ink)",marginBottom:12}}>Message received.</div>
                <div style={{fontSize:14,color:"var(--muted)"}}>We&apos;ll be in touch within 24 hours.</div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} style={{display:"flex",flexDirection:"column",gap:20}}>
                {FIELDS.map(f => (
                  <div key={f.id}>
                    <label style={{display:"block",fontSize:10,letterSpacing:"0.3em",textTransform:"uppercase",color:"var(--muted)",marginBottom:8}}>
                      {f.label}{f.required && <span style={{color:"var(--rust)"}}> *</span>}
                    </label>
                    <input
                      type={f.type} required={f.required}
                      value={form[f.id]} onChange={e => setForm(p => ({...p,[f.id]:e.target.value}))}
                      style={{
                        width:"100%", padding:"14px 16px",
                        background:"transparent", border:"1px solid var(--border-strong)",
                        fontSize:14, color:"var(--ink)", outline:"none",
                        transition:"border-color 0.2s",
                        fontFamily:"var(--font-inter)",
                      }}
                      onFocus={e => (e.target.style.borderColor="var(--rust)")}
                      onBlur={e => (e.target.style.borderColor="var(--border-strong)")}
                    />
                  </div>
                ))}

                <div>
                  <label style={{display:"block",fontSize:10,letterSpacing:"0.3em",textTransform:"uppercase",color:"var(--muted)",marginBottom:8}}>
                    Message <span style={{color:"var(--rust)"}}>*</span>
                  </label>
                  <textarea
                    required rows={5}
                    value={form.message} onChange={e => setForm(p => ({...p,message:e.target.value}))}
                    style={{
                      width:"100%", padding:"14px 16px",
                      background:"transparent", border:"1px solid var(--border-strong)",
                      fontSize:14, color:"var(--ink)", outline:"none", resize:"vertical",
                      transition:"border-color 0.2s", fontFamily:"var(--font-inter)",
                    }}
                    onFocus={e => (e.target.style.borderColor="var(--rust)")}
                    onBlur={e => (e.target.style.borderColor="var(--border-strong)")}
                  />
                </div>

                <button type="submit" disabled={sending} style={{
                  padding:"15px 40px", background:"var(--ink)", color:"var(--cream)",
                  border:"none", fontSize:11, letterSpacing:"0.2em",
                  textTransform:"uppercase", cursor:"pointer",
                  transition:"background 0.3s", alignSelf:"flex-start",
                  opacity: sending ? 0.7 : 1,
                }}
                  onMouseEnter={e => { if(!sending)(e.currentTarget as HTMLElement).style.background="var(--rust)"; }}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background="var(--ink)"}
                >
                  {sending ? "Sending…" : "Send Message"}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </main>
    </>
  );
}
