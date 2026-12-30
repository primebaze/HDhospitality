"use client";
import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useIsMobile } from "@/hooks/useIsMobile";
import type { Job } from "@/app/api/jobs/route";

const Cursor = dynamic(() => import("@/components/Cursor"), { ssr: false });
const Nav    = dynamic(() => import("@/components/Nav"),    { ssr: false });

const D = {
  bg:       "#0F0E0D",
  surface:  "#1A1917",
  surface2: "#141312",
  input:    "#242220",
  border:   "rgba(244,239,228,0.08)",
  borderHi: "rgba(196,83,58,0.7)",
  text:     "#F4EFE4",
  muted:    "rgba(244,239,228,0.75)",
  muted2:   "rgba(244,239,228,0.75)",
  rust:     "#C4533A",
  rust2:    "#A8432C",
};

const ALLOWED_TYPES = ".pdf,.doc,.docx,.jpg,.jpeg,.png";
const MAX_MB = 10;

export default function ApplyView({ initialJob }: { initialJob: Job | null }) {
  const { id } = useParams<{ id: string }>();
  const router  = useRouter();
  const isMobile = useIsMobile();
  const fileRef  = useRef<HTMLInputElement>(null);

  const [job, setJob] = useState<Job | null>(initialJob);
  const [notFound, setNotFound] = useState(false);

  const [form, setForm] = useState({
    name: "", email: "", phone: "", address: "", city: "", linkedin: "", cover: "",
  });
  const [file, setFile]       = useState<File | null>(null);
  const [fileErr, setFileErr] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting]   = useState(false);
  const [done, setDone]       = useState(false);
  const [error, setError]     = useState("");

  // Only needed when the server did not find the job
  useEffect(() => {
    if (initialJob) return;
    fetch(`/api/jobs/${id}`)
      .then(r => r.ok ? r.json() : null)
      .then((data: Job | null) => {
        if (data?.id) setJob(data);
        else setNotFound(true);
      })
      .catch(() => setNotFound(true));
  }, [id, initialJob]);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(p => ({ ...p, [k]: e.target.value }));
    if (fieldErrors[k]) setFieldErrors(p => { const n = { ...p }; delete n[k]; return n; });
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileErr("");
    const f = e.target.files?.[0];
    if (!f) { setFile(null); return; }

    const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
    const allowed = ["pdf","doc","docx","jpg","jpeg","png"];
    if (!allowed.includes(ext)) {
      setFileErr("Only PDF, Word (.doc/.docx), JPG, or PNG files are accepted.");
      e.target.value = "";
      setFile(null);
      return;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      setFileErr(`File must be under ${MAX_MB} MB.`);
      e.target.value = "";
      setFile(null);
      return;
    }
    setFile(f);
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim())  errs.name  = "Full name is required.";
    if (!form.email.trim()) errs.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Enter a valid email address.";
    if (!form.city.trim())  errs.city  = "City is required.";
    if (!file)              errs.cv    = "Please upload your CV or résumé.";
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!job) return;
    setError("");

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      const firstKey = Object.keys(errs)[0];
      document.getElementById(`field-${firstKey}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setFieldErrors({});
    setSubmitting(true);

    try {
      // Step 1: get a presigned upload URL from the server
      let cvPath: string | null = null;
      if (file) {
        const ext = "." + (file.name.split(".").pop()?.toLowerCase() ?? "");
        const presignRes = await fetch("/api/uploads/presign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ext }),
        });
        if (!presignRes.ok) {
          const d = await presignRes.json();
          setError(d.error ?? "Could not prepare file upload. Please try again.");
          setSubmitting(false); return;
        }
        const { signedUrl, path } = await presignRes.json();

        // Step 2: upload file directly to Supabase (bypasses Vercel timeout)
        const uploadRes = await fetch(signedUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type || "application/octet-stream" },
          body: file,
        });
        if (!uploadRes.ok) {
          setError("File upload failed. Please try again.");
          setSubmitting(false); return;
        }
        cvPath = path;
      }

      // Step 3: submit form data (no file — just the storage path)
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, jobId: job.id, jobTitle: job.title, cvPath }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Submission failed. Please try again."); setSubmitting(false); return; }
      setDone(true);
    } catch {
      setError("Network error. Please try again.");
    }
    setSubmitting(false);
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "13px 16px",
    background: D.input, border: `1px solid ${D.border}`,
    fontSize: 14, color: D.text, outline: "none",
    transition: "border-color 0.2s", fontFamily: "var(--font-montserrat)",
  };
  const labelStyle: React.CSSProperties = {
    display: "block", fontSize: 11, letterSpacing: "0.2em",
    textTransform: "uppercase", color: D.muted, marginBottom: 8,
  };
  const onFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    (e.target.style.borderColor = D.borderHi);
  const onBlur  = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    (e.target.style.borderColor = D.border);

  if (notFound) {
    return (
      <>
        <Cursor /><Nav solid />
        <main style={{ minHeight:"100svh", background:D.bg, paddingTop:100, display:"flex", alignItems:"center", justifyContent:"center" }}>
          <div style={{ textAlign:"center", color:D.text }}>
            <div style={{ fontFamily:"var(--font-montserrat)", fontSize:26, marginBottom:16 }}>Position not found</div>
            <button onClick={() => router.push("/careers")}
              style={{ fontSize:11, letterSpacing:"0.2em", textTransform:"uppercase", color:D.rust, background:"none", border:"none", cursor:"pointer" }}>
              ← Back to careers
            </button>
          </div>
        </main>
      </>
    );
  }

  if (done) {
    return (
      <>
        <Cursor /><Nav solid />
        <main style={{ minHeight:"100svh", background:D.bg, display:"flex", alignItems:"center", justifyContent:"center" }}>
          <motion.div initial={{ opacity:0, scale:0.96 }} animate={{ opacity:1, scale:1 }}
            style={{ textAlign:"center", padding:40, maxWidth:480 }}>
            <div style={{ width:56, height:56, borderRadius:"50%", border:`1px solid ${D.rust}`, display:"flex", alignItems:"center", justifyContent:"center", color:D.rust, fontSize:22, margin:"0 auto 24px" }}>✓</div>
            <div style={{ fontFamily:"var(--font-montserrat)", fontSize:27, fontWeight:300, color:D.text, marginBottom:12 }}>Application Received</div>
            <div style={{ fontSize:14, color:D.muted, lineHeight:1.8, marginBottom:32 }}>
              Thank you for applying to <em style={{ color:D.text, fontStyle:"normal" }}>{job?.title}</em>.<br />
              We&apos;ll review your application and be in touch within 5–7 business days.
            </div>
            <button onClick={() => router.push("/careers")}
              style={{ fontSize:11, letterSpacing:"0.2em", textTransform:"uppercase", color:D.rust, background:"none", border:"none", cursor:"pointer" }}>
              ← Back to careers
            </button>
          </motion.div>
        </main>
      </>
    );
  }

  return (
    <>
      <Cursor /><Nav solid />
      <main style={{ minHeight:"100svh", background:D.bg, paddingTop: isMobile ? 72 : 88 }}>
        <div style={{ maxWidth:760, margin:"0 auto", padding: isMobile ? "48px 24px 80px" : "64px 40px 100px" }}>

          {/* Header */}
          <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.5 }}>
            <button onClick={() => router.push("/careers")}
              style={{ fontSize:11, letterSpacing:"0.2em", textTransform:"uppercase", color:D.muted2, background:"none", border:"none", cursor:"pointer", marginBottom:32, display:"flex", alignItems:"center", gap:8 }}>
              ← Careers
            </button>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:16 }}>
              <div style={{ width:20, height:1, background:D.rust }} />
              <span style={{ fontSize:10, letterSpacing:"0.4em", textTransform:"uppercase", color:D.rust }}>
                {job?.department ?? ""}
              </span>
            </div>
            <h1 style={{ fontFamily:"var(--font-montserrat)", fontSize: isMobile ? "clamp(25px,7vw,34px)" : "clamp(30px,3.2vw,41px)", fontWeight:300, color:D.text, lineHeight:1.12, letterSpacing:"-0.015em", marginBottom:8 }}>
              {job ? <>Apply — <em style={{ fontStyle:"italic", color:D.rust }}>{job.title}</em></> : <span style={{ opacity:0.3 }}>Loading…</span>}
            </h1>
            {job && (
              <div style={{ fontSize:12, color:D.muted, marginBottom:40, display:"flex", gap:20 }}>
                <span>{job.location}</span>
                <span>{job.type}</span>
              </div>
            )}
          </motion.div>

          {/* Form */}
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.6, delay:0.1 }}
            style={{ background:D.surface, padding: isMobile ? "32px 24px" : "48px 48px" }}>

            <form onSubmit={handleSubmit} style={{ display:"flex", flexDirection:"column", gap:0 }}>

              {/* Section: Personal */}
              <div style={{ marginBottom:32 }}>
                <div style={{ fontSize:10, letterSpacing:"0.35em", textTransform:"uppercase", color:D.rust, marginBottom:24, paddingBottom:12, borderBottom:`1px solid ${D.border}` }}>
                  Personal Information
                </div>
                <div style={{ display:"grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap:20 }}>
                  <div id="field-name">
                    <label style={labelStyle}>Full Name <span style={{ color:D.rust }}>*</span></label>
                    <input value={form.name} onChange={set("name")} style={{ ...inputStyle, borderColor: fieldErrors.name ? "#e05252" : undefined }} onFocus={onFocus} onBlur={onBlur} />
                    {fieldErrors.name && <div style={{ fontSize:12, color:"#e05252", marginTop:6 }}>{fieldErrors.name}</div>}
                  </div>
                  <div id="field-email">
                    <label style={labelStyle}>Email Address <span style={{ color:D.rust }}>*</span></label>
                    <input type="email" value={form.email} onChange={set("email")} style={{ ...inputStyle, borderColor: fieldErrors.email ? "#e05252" : undefined }} onFocus={onFocus} onBlur={onBlur} />
                    {fieldErrors.email && <div style={{ fontSize:12, color:"#e05252", marginTop:6 }}>{fieldErrors.email}</div>}
                  </div>
                  <div>
                    <label style={labelStyle}>Phone Number</label>
                    <input type="tel" value={form.phone} onChange={set("phone")} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                  </div>
                  <div id="field-city">
                    <label style={labelStyle}>City / Location <span style={{ color:D.rust }}>*</span></label>
                    <input value={form.city} onChange={set("city")} style={{ ...inputStyle, borderColor: fieldErrors.city ? "#e05252" : undefined }} onFocus={onFocus} onBlur={onBlur} />
                    {fieldErrors.city && <div style={{ fontSize:12, color:"#e05252", marginTop:6 }}>{fieldErrors.city}</div>}
                  </div>
                </div>
              </div>

              {/* Section: Address */}
              <div style={{ marginBottom:32 }}>
                <div style={{ fontSize:10, letterSpacing:"0.35em", textTransform:"uppercase", color:D.rust, marginBottom:24, paddingBottom:12, borderBottom:`1px solid ${D.border}` }}>
                  Address
                </div>
                <div>
                  <label style={labelStyle}>Street Address</label>
                  <input value={form.address} onChange={set("address")} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                </div>
              </div>

              {/* Section: Professional */}
              <div style={{ marginBottom:32 }}>
                <div style={{ fontSize:10, letterSpacing:"0.35em", textTransform:"uppercase", color:D.rust, marginBottom:24, paddingBottom:12, borderBottom:`1px solid ${D.border}` }}>
                  Professional
                </div>
                <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
                  <div>
                    <label style={labelStyle}>LinkedIn Profile</label>
                    <input type="url" value={form.linkedin} onChange={set("linkedin")} placeholder="https://linkedin.com/in/…" style={{ ...inputStyle, color: form.linkedin ? D.text : D.muted }} onFocus={onFocus} onBlur={onBlur} />
                  </div>
                  <div>
                    <label style={labelStyle}>Cover Letter</label>
                    <textarea rows={5} value={form.cover} onChange={set("cover")}
                      style={{ ...inputStyle, resize:"vertical" }}
                      onFocus={onFocus} onBlur={onBlur} />
                  </div>
                </div>
              </div>

              {/* Section: CV Upload */}
              <div id="field-cv" style={{ marginBottom:40 }}>
                <div style={{ fontSize:10, letterSpacing:"0.35em", textTransform:"uppercase", color:D.rust, marginBottom:24, paddingBottom:12, borderBottom:`1px solid ${D.border}` }}>
                  CV / Résumé <span style={{ color:D.rust }}>*</span>
                </div>
                <input
                  ref={fileRef} type="file" accept={ALLOWED_TYPES}
                  onChange={e => { handleFile(e); if (fieldErrors.cv) setFieldErrors(p => { const n={...p}; delete n.cv; return n; }); }}
                  style={{ display:"none" }} id="cv-upload"
                />
                <label htmlFor="cv-upload" style={{
                  display:"block", padding:"28px 20px",
                  border:`1px dashed ${fieldErrors.cv ? "#e05252" : file ? D.rust : D.border}`,
                  textAlign:"center", cursor:"pointer", transition:"border-color 0.2s",
                }}>
                  {file ? (
                    <div>
                      <div style={{ fontSize:13, color:D.text, marginBottom:4 }}>{file.name}</div>
                      <div style={{ fontSize:11, color:D.muted }}>{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                      <div style={{ fontSize:10, color:D.rust, marginTop:8, letterSpacing:"0.1em", textTransform:"uppercase" }}>Click to change</div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ fontSize:13, color:D.muted, marginBottom:6 }}>Click to upload your CV</div>
                      <div style={{ fontSize:11, color:D.muted2 }}>PDF, Word (.doc/.docx), JPG, PNG — max 10 MB</div>
                    </div>
                  )}
                </label>
                {(fileErr || fieldErrors.cv) && <div style={{ fontSize:12, color:"#e05252", marginTop:8 }}>{fileErr || fieldErrors.cv}</div>}
              </div>

              {error && (
                <div style={{ fontSize:13, color:"#e05252", marginBottom:20, padding:"12px 16px", background:"rgba(224,82,82,0.08)", border:"1px solid rgba(224,82,82,0.2)" }}>
                  {error}
                </div>
              )}

              <button type="submit" disabled={submitting || !job} style={{
                padding:"15px 40px", background:D.rust, color:D.text,
                border:"none", fontSize:11, letterSpacing:"0.2em",
                textTransform:"uppercase", cursor:"pointer",
                transition:"background 0.3s", alignSelf:"flex-start",
                opacity: (submitting || !job) ? 0.6 : 1,
              }}
                onMouseEnter={e => { if (!submitting)(e.currentTarget as HTMLElement).style.background = D.rust2; }}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = D.rust}
              >
                {submitting ? "Submitting…" : "Submit Application"}
              </button>
            </form>
          </motion.div>
        </div>
      </main>
    </>
  );
}
