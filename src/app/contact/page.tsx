"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useIsMobile } from "@/hooks/useIsMobile";
import { LIGHT as D } from "@/lib/palette";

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
  const [sent, setSent]       = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError]     = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Something went wrong."); setSending(false); return; }
      setSent(true);
    } catch {
      setError("Network error. Please try again.");
    }
    setSending(false);
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "13px 16px",
    background: D.input,
    border: `1px solid ${D.inputBorder}`,
    fontSize: 14, color: D.text,
    outline: "none", transition: "border-color 0.2s",
    fontFamily: "var(--font-montserrat)",
  };

  return (
    <>
      <Cursor />
      <Nav solid />

      <main style={{ minHeight: "100svh", background: D.bg, paddingTop: isMobile ? 72 : 88 }}>
        <div style={{
          maxWidth: 1100, margin: "0 auto",
          padding: isMobile ? "48px 24px 80px" : "72px 60px 100px",
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
          gap: isMobile ? 2 : 2,
          alignItems: "stretch",
        }}>

          {/* Left — info panel */}
          <motion.div
            initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
            transition={{ duration:0.6, ease:"easeOut" }}
            style={{ background: D.surface, padding: isMobile ? "36px 24px" : "56px 48px", display:"flex", flexDirection:"column", justifyContent:"space-between", gap:40 }}
          >
            <div>
              <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:20 }}>
                <div style={{ width:22, height:1, background:D.accent }} />
                <span style={{ fontSize:11, fontWeight:500, letterSpacing:"0.35em", textTransform:"uppercase", color:D.accent }}>Contact</span>
              </div>
              <h1 style={{ fontFamily:"var(--font-montserrat)", fontSize: isMobile ? "clamp(27px,7vw,37px)" : "clamp(33px,3.6vw,47px)", fontWeight:300, lineHeight:1.08, letterSpacing:"-0.02em", color:D.text, margin:0 }}>
                Let&apos;s start a<br /><em style={{ fontStyle:"italic", color:D.accent }}>conversation.</em>
              </h1>
            </div>

            <div style={{ display:"flex", flexDirection:"column", gap:24, paddingTop:32, borderTop:`1px solid ${D.border}` }}>
              {[
                { label:"Email",   value:"hello@hdrestaurantgroup.com", href:"mailto:hello@hdrestaurantgroup.com" },
                { label:"Phone",   value:"020 3904 6977" },
                { label:"Office",  value:"London, UK" },
              ].map(item => (
                <div key={item.label}>
                  <div style={{ fontSize:11, fontWeight:500, letterSpacing:"0.2em", textTransform:"uppercase", color:D.muted, marginBottom:6 }}>{item.label}</div>
                  {item.href
                    ? <a href={item.href} style={{ fontSize:14, color:D.text, textDecoration:"none", transition:"color 0.2s" }}
                        onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color=D.accent)}
                        onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color=D.text)}
                      >{item.value}</a>
                    : <span style={{ fontSize:14, color:D.text, lineHeight:1.6 }}>{item.value}</span>
                  }
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right — form */}
          <motion.div
            initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
            transition={{ duration:0.6, ease:"easeOut", delay:0.1 }}
            style={{ background: D.surface, padding: isMobile ? "36px 24px" : "56px 48px" }}
          >
            {sent ? (
              <motion.div initial={{ opacity:0, scale:0.97 }} animate={{ opacity:1, scale:1 }}
                style={{ height:"100%", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:16, textAlign:"center" }}>
                <div style={{ width:48, height:48, borderRadius:"50%", border:`1px solid ${D.accent}`, display:"flex", alignItems:"center", justifyContent:"center", color:D.accent, fontSize:20 }}>✓</div>
                <div style={{ fontFamily:"var(--font-montserrat)", fontSize:21, fontWeight:300, color:D.text }}>Message received.</div>
                <div style={{ fontSize:13, color:D.muted }}>We&apos;ll be in touch within 24 hours.</div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display:"flex", flexDirection:"column", gap:18 }}>
                {FIELDS.map(f => (
                  <div key={f.id}>
                    <label style={{ display:"block", fontSize:11, fontWeight:500, letterSpacing:"0.2em", textTransform:"uppercase", color:D.muted, marginBottom:8 }}>
                      {f.label}{f.required && <span style={{ color:D.accent }}> *</span>}
                    </label>
                    <input
                      type={f.type} required={f.required}
                      value={form[f.id]} onChange={e => setForm(p => ({...p,[f.id]:e.target.value}))}
                      style={inputStyle}
                      onFocus={e => (e.target.style.borderColor = D.accent)}
                      onBlur={e  => (e.target.style.borderColor = D.inputBorder)}
                    />
                  </div>
                ))}

                <div>
                  <label style={{ display:"block", fontSize:11, fontWeight:500, letterSpacing:"0.2em", textTransform:"uppercase", color:D.muted, marginBottom:8 }}>
                    Message <span style={{ color:D.accent }}>*</span>
                  </label>
                  <textarea
                    required rows={5}
                    value={form.message} onChange={e => setForm(p => ({...p,message:e.target.value}))}
                    style={{ ...inputStyle, resize:"vertical" }}
                    onFocus={e => (e.target.style.borderColor = D.accent)}
                    onBlur={e  => (e.target.style.borderColor = D.inputBorder)}
                  />
                </div>

                {error && (
                  <div style={{ fontSize:12, color:D.error, padding:"10px 14px", background:D.errorBg, border:`1px solid ${D.errorBorder}` }}>
                    {error}
                  </div>
                )}

                <button type="submit" disabled={sending} style={{
                  marginTop:8, padding:"14px 36px",
                  background: D.accent, color: D.onAccent,
                  border:"none", fontSize:11, fontWeight:600, letterSpacing:"0.2em",
                  textTransform:"uppercase", cursor:"pointer",
                  transition:"background 0.3s", alignSelf:"flex-start",
                  opacity: sending ? 0.7 : 1,
                }}
                  onMouseEnter={e => { if(!sending)(e.currentTarget as HTMLElement).style.background=D.accentHover; }}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background=D.accent}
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
