"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useIsMobile } from "@/hooks/useIsMobile";
import type { Job } from "@/app/api/jobs/route";

// Password is never stored client-side — validated server-side via /api/admin/verify

type FormState = Omit<Job, "id">;
const EMPTY_JOB: FormState = { title:"", department:"", location:"", type:"Full-time", description:"", active:true };

type AppStatus = "pending" | "reviewed" | "interview" | "approved" | "rejected";

type Application = {
  id: string;
  job_id: string;
  job_title: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  linkedin: string;
  cover: string;
  cv_file: string | null;
  status: AppStatus;
  notes: string;
  interview_date?: string;
  interview_time?: string;
  interview_location?: string;
  submitted_at: string;
};

const STATUS_COLORS: Record<AppStatus, { bg: string; color: string }> = {
  pending:   { bg:"rgba(200,160,40,0.12)",  color:"#a07a00" },
  reviewed:  { bg:"rgba(40,120,200,0.12)",  color:"#1a6ab5" },
  interview: { bg:"rgba(120,60,200,0.12)",  color:"#7030c0" },
  approved:  { bg:"rgba(40,160,80,0.12)",   color:"#1a7a40" },
  rejected:  { bg:"rgba(196,83,58,0.12)",   color:"#b03020" },
};

const S = {
  label: { display:"block" as const, fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase" as const, color:"var(--muted)", marginBottom:6 },
  input: { width:"100%", padding:"11px 14px", border:"1px solid var(--border-strong)", fontSize:13, color:"var(--ink)", outline:"none", background:"transparent" },
  panelInput: { width:"100%", padding:"11px 14px", border:"1px solid rgba(244,239,228,0.15)", fontSize:13, color:"#F4EFE4", outline:"none", background:"rgba(255,255,255,0.06)", fontFamily:"var(--font-inter)" },
};

function sendEmail(payload: Record<string, string>, token: string) {
  return fetch("/api/email", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-admin-token": token },
    body: JSON.stringify(payload),
  }).then(r => r.json());
}

export default function AdminPage() {
  const isMobile = useIsMobile();
  const [authed, setAuthed]     = useState(false);
  const [pw, setPw]             = useState("");
  const [pwError, setPwError]   = useState(false);
  const [tab, setTab]           = useState<"jobs" | "applications">("jobs");

  // ── Jobs ──────────────────────────────────────────────────────────────────
  const [jobs, setJobs]         = useState<Job[]>([]);
  const [loadingJobs, setLJ]    = useState(false);
  const [editing, setEditing]   = useState<Job | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm]         = useState<FormState>(EMPTY_JOB);
  const [saving, setSaving]     = useState(false);

  // ── Applications ──────────────────────────────────────────────────────────
  const [apps, setApps]         = useState<Application[]>([]);
  const [loadingApps, setLA]    = useState(false);
  const [viewApp, setViewApp]   = useState<Application | null>(null);
  const [panel, setPanel]       = useState<"detail"|"interview"|"email"|null>(null);
  const [emailSending, setES]   = useState(false);
  const [emailDone, setED]      = useState("");

  // interview form
  const [iDate, setIDate]       = useState("");
  const [iTime, setITime]       = useState("");
  const [iLoc,  setILoc]        = useState("");
  const [iNotes,setINotes]      = useState("");

  // email composer
  const [eType,   setEType]     = useState<"approved"|"rejected"|"custom">("custom");
  const [eSubject,setESubject]  = useState("");
  const [eMsg,    setEMsg]      = useState("");

  // ── Status filter ─────────────────────────────────────────────────────────
  const [statusFilter, setStatusFilter] = useState<AppStatus|"all">("all");

  // ── Load ──────────────────────────────────────────────────────────────────
  const loadJobs = async () => {
    setLJ(true);
    const res = await fetch("/api/jobs", { headers: { "x-admin-token": pw } });
    const data = await res.json();
    setJobs(Array.isArray(data) ? data : []);
    setLJ(false);
  };
  const loadApps = async () => {
    setLA(true);
    const res = await fetch("/api/applications", { headers: { "x-admin-token": pw } });
    const data = await res.json();
    setApps(Array.isArray(data) ? data : []);
    setLA(false);
  };

  useEffect(() => { if (!authed) return; loadJobs(); loadApps(); }, [authed]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    if (res.ok) { setAuthed(true); setPwError(false); }
    else setPwError(true);
  };

  // ── Job CRUD ──────────────────────────────────────────────────────────────
  const openCreate = () => { setForm(EMPTY_JOB); setEditing(null); setCreating(true); };
  const openEdit   = (j: Job) => { setForm({ title:j.title, department:j.department, location:j.location, type:j.type, description:j.description, active:j.active }); setEditing(j); setCreating(false); };
  const closeJobPanel = () => { setCreating(false); setEditing(null); };

  const saveJob = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    if (editing) await fetch(`/api/jobs/${editing.id}`, { method:"PUT", headers:{"Content-Type":"application/json","x-admin-token":pw}, body:JSON.stringify(form) });
    else         await fetch("/api/jobs",                { method:"POST",headers:{"Content-Type":"application/json","x-admin-token":pw}, body:JSON.stringify(form) });
    await loadJobs(); setSaving(false); closeJobPanel();
  };
  const toggleActive = async (j: Job) => {
    await fetch(`/api/jobs/${j.id}`, { method:"PUT", headers:{"Content-Type":"application/json","x-admin-token":pw}, body:JSON.stringify({...j,active:!j.active}) });
    await loadJobs();
  };
  const delJob = async (j: Job) => {
    if (!confirm(`Delete "${j.title}"?`)) return;
    await fetch(`/api/jobs/${j.id}`, { method:"DELETE", headers:{"x-admin-token":pw} });
    await loadJobs();
  };

  // ── Application actions ───────────────────────────────────────────────────
  const updateStatus = async (app: Application, status: AppStatus) => {
    await fetch(`/api/applications/${app.id}`, { method:"PATCH", headers:{"Content-Type":"application/json","x-admin-token":pw}, body:JSON.stringify({ status }) });
    await loadApps();
    if (viewApp?.id === app.id) setViewApp({ ...viewApp, status });
  };

  const saveNotes = async (app: Application, notes: string) => {
    await fetch(`/api/applications/${app.id}`, { method:"PATCH", headers:{"Content-Type":"application/json","x-admin-token":pw}, body:JSON.stringify({ notes }) });
  };

  const delApp = async (app: Application) => {
    if (!confirm(`Delete application from "${app.name}"?`)) return;
    await fetch(`/api/applications/${app.id}`, { method:"DELETE", headers:{"x-admin-token":pw} });
    setViewApp(null); setPanel(null);
    await loadApps();
  };

  // ── Send interview invite ─────────────────────────────────────────────────
  const sendInterview = async () => {
    if (!viewApp) return;
    setES(true); setED("");
    // Save dates to record
    await fetch(`/api/applications/${viewApp.id}`, {
      method:"PATCH", headers:{"Content-Type":"application/json","x-admin-token":pw},
      body:JSON.stringify({ status:"interview", interviewDate:iDate, interviewTime:iTime, interviewLocation:iLoc }),
    });
    const res = await sendEmail({
      type:"interview", to:viewApp.email, name:viewApp.name, jobTitle:viewApp.job_title,
      date:iDate, time:iTime, location:iLoc, notes:iNotes,
    }, pw);
    setES(false);
    setED(res.success ? "Interview invite sent!" : `Error: ${res.error}`);
    await loadApps();
    setViewApp({ ...viewApp, status:"interview", interview_date:iDate, interview_time:iTime, interview_location:iLoc });
  };

  // ── Send email ────────────────────────────────────────────────────────────
  const sendComposed = async () => {
    if (!viewApp) return;
    setES(true); setED("");
    const payload: Record<string,string> = { type:eType, to:viewApp.email, name:viewApp.name, jobTitle:viewApp.job_title, message:eMsg };
    if (eType === "custom") payload.subject = eSubject;
    if (eType === "approved" || eType === "rejected") {
      await updateStatus(viewApp, eType);
    }
    const res = await sendEmail(payload, pw);
    setES(false);
    setED(res.success ? "Email sent!" : `Error: ${res.error}`);
  };

  const downloadCv = async (filename: string) => {
    const res = await fetch(`/api/uploads/${encodeURIComponent(filename)}`, {
      headers: { "x-admin-token": pw },
      redirect: "follow",
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };
  const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" });

  const filteredApps = statusFilter === "all" ? apps : apps.filter(a => a.status === statusFilter);

  // ── Render helpers ────────────────────────────────────────────────────────
  const StatusBadge = ({ s }: { s: AppStatus }) => (
    <span style={{ padding:"3px 10px", borderRadius:100, fontSize:11, fontWeight:500, ...STATUS_COLORS[s] }}>
      {s.charAt(0).toUpperCase() + s.slice(1)}
    </span>
  );

  // ── Password gate ─────────────────────────────────────────────────────────
  if (!authed) return (
    <div style={{ minHeight:"100svh", background:"var(--ink)", display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
      <form onSubmit={handleLogin} style={{ display:"flex", flexDirection:"column", gap:16, width:"100%", maxWidth:360 }}>
        <span style={{ fontFamily:"var(--font-cormorant)", fontSize:22, fontWeight:300, color:"var(--cream)", marginBottom:8 }}>Admin Access</span>
        <input type="password" placeholder="Password" value={pw} onChange={e => setPw(e.target.value)} autoFocus
          style={{ padding:"13px 16px", background:"transparent", border:`1px solid ${pwError?"var(--rust)":"rgba(244,239,228,0.2)"}`, color:"var(--cream)", fontSize:14, outline:"none" }} />
        {pwError && <span style={{ fontSize:12, color:"var(--rust)" }}>Incorrect password</span>}
        <button type="submit" style={{ padding:"13px", background:"var(--rust)", color:"var(--cream)", border:"none", fontSize:11, letterSpacing:"0.18em", textTransform:"uppercase", cursor:"pointer" }}>Enter</button>
        <Link href="/" style={{ fontSize:11, color:"rgba(244,239,228,0.3)", textDecoration:"none", textAlign:"center", letterSpacing:"0.1em" }}>← Back to site</Link>
      </form>
    </div>
  );

  // ── Admin shell ───────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight:"100svh", background:"#F7F4EE", fontFamily:"var(--font-inter),sans-serif" }}>

      {/* Top bar */}
      <div style={{ background:"var(--ink)", padding: isMobile ? "14px 16px" : "16px 32px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <span style={{ fontFamily:"var(--font-cormorant)", fontSize: isMobile ? 15 : 18, fontWeight:500, letterSpacing:"0.08em", color:"var(--cream)", textTransform:"uppercase" }}>
          {isMobile ? "HD Admin" : "HD Restaurant Group — Admin"}
        </span>
        <div style={{ display:"flex", gap:16, alignItems:"center" }}>
          {!isMobile && <Link href="/careers" target="_blank" style={{ fontSize:11, color:"rgba(244,239,228,0.4)", textDecoration:"none", letterSpacing:"0.1em" }}>View Careers ↗</Link>}
          <button onClick={() => setAuthed(false)} style={{ fontSize:11, color:"rgba(244,239,228,0.4)", background:"none", border:"none", cursor:"pointer", letterSpacing:"0.1em" }}>Log out</button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ background:"var(--ink)", borderTop:"1px solid rgba(244,239,228,0.08)", display:"flex", padding: isMobile ? "0 16px" : "0 32px" }}>
        {(["jobs","applications"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding:"12px 0", marginRight: isMobile ? 20 : 32, background:"none", border:"none", cursor:"pointer",
            fontSize:11, letterSpacing:"0.15em", textTransform:"uppercase",
            color: tab===t ? "var(--cream)" : "rgba(244,239,228,0.3)",
            borderBottom: tab===t ? "1px solid var(--rust)" : "1px solid transparent",
            transition:"color 0.2s", whiteSpace:"nowrap",
          }}>
            {t==="jobs" ? `Jobs (${jobs.length})` : `Applications (${apps.length})`}
          </button>
        ))}
      </div>

      <div style={{ maxWidth:1200, margin:"0 auto", padding: isMobile ? "24px 16px" : "48px 32px" }}>

        {/* ══ JOBS TAB ══════════════════════════════════════════════════════ */}
        {tab === "jobs" && (
          <>
            <div style={{ display:"flex", alignItems: isMobile ? "flex-start" : "center", flexDirection: isMobile ? "column" : "row", justifyContent:"space-between", gap:16, marginBottom:24 }}>
              <div>
                <h1 style={{ fontSize:20, fontWeight:500, color:"var(--ink)", marginBottom:4 }}>Job Openings</h1>
                <p style={{ fontSize:13, color:"var(--muted)" }}>{jobs.length} total · {jobs.filter(j=>j.active).length} active</p>
              </div>
              <button onClick={openCreate} style={{ padding:"11px 24px", background:"var(--ink)", color:"var(--cream)", border:"none", fontSize:11, letterSpacing:"0.16em", textTransform:"uppercase", cursor:"pointer", whiteSpace:"nowrap" }}
                onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background="var(--rust)"}
                onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background="var(--ink)"}
              >+ Add Opening</button>
            </div>

            {loadingJobs ? <p style={{ color:"var(--muted)", fontSize:14 }}>Loading…</p> : (
              <div style={{ background:"#fff", border:"1px solid var(--border)", overflowX:"auto" }}>
                {jobs.length===0 ? <p style={{ padding:32, fontSize:14, color:"var(--muted)", textAlign:"center" }}>No openings yet.</p> : (
                  <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13, minWidth: isMobile ? 520 : "unset" }}>
                    <thead>
                      <tr style={{ background:"#F7F4EE", borderBottom:"1px solid var(--border)" }}>
                        {["Title","Department","Location","Type","Status","Actions"].map(h=>(
                          <th key={h} style={{ padding:"12px 16px", textAlign:"left", fontSize:10, letterSpacing:"0.2em", textTransform:"uppercase", color:"var(--muted)", fontWeight:500, whiteSpace:"nowrap" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {jobs.map((job,i)=>(
                        <tr key={job.id} style={{ borderBottom:i<jobs.length-1?"1px solid var(--border)":"none", background:"#fff" }}>
                          <td style={{ padding:"14px 16px", fontWeight:500, color:"var(--ink)", whiteSpace:"nowrap" }}>{job.title}</td>
                          <td style={{ padding:"14px 16px", color:"var(--muted)", whiteSpace:"nowrap" }}>{job.department}</td>
                          <td style={{ padding:"14px 16px", color:"var(--muted)", whiteSpace:"nowrap" }}>{job.location}</td>
                          <td style={{ padding:"14px 16px", color:"var(--muted)", whiteSpace:"nowrap" }}>{job.type}</td>
                          <td style={{ padding:"14px 16px" }}>
                            <button onClick={()=>toggleActive(job)} style={{ padding:"4px 12px", border:"none", borderRadius:100, fontSize:11, cursor:"pointer", background:job.active?"rgba(196,83,58,0.1)":"rgba(15,14,13,0.07)", color:job.active?"var(--rust)":"var(--muted)", fontWeight:500, whiteSpace:"nowrap" }}>
                              {job.active?"Active":"Hidden"}
                            </button>
                          </td>
                          <td style={{ padding:"14px 16px" }}>
                            <div style={{ display:"flex", gap:12 }}>
                              <button onClick={()=>openEdit(job)} style={{ fontSize:12, color:"var(--ink)", background:"none", border:"none", cursor:"pointer", textDecoration:"underline" }}>Edit</button>
                              <button onClick={()=>delJob(job)} style={{ fontSize:12, color:"var(--rust)", background:"none", border:"none", cursor:"pointer", textDecoration:"underline" }}>Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </>
        )}

        {/* ══ APPLICATIONS TAB ══════════════════════════════════════════════ */}
        {tab === "applications" && (
          <>
            <div style={{ display:"flex", alignItems: isMobile ? "flex-start" : "center", flexDirection: isMobile ? "column" : "row", justifyContent:"space-between", gap:16, marginBottom:20 }}>
              <div>
                <h1 style={{ fontSize:20, fontWeight:500, color:"var(--ink)", marginBottom:4 }}>Applications</h1>
                <p style={{ fontSize:13, color:"var(--muted)" }}>{apps.length} total · {apps.filter(a=>a.status==="pending").length} pending</p>
              </div>
              <button onClick={loadApps} style={{ padding:"9px 20px", background:"transparent", color:"var(--ink)", border:"1px solid var(--border-strong)", fontSize:11, letterSpacing:"0.16em", textTransform:"uppercase", cursor:"pointer", whiteSpace:"nowrap" }}>Refresh</button>
            </div>

            {/* Status filter pills */}
            <div style={{ display:"flex", gap:8, marginBottom:24, flexWrap:"wrap" }}>
              {(["all","pending","reviewed","interview","approved","rejected"] as const).map(s=>(
                <button key={s} onClick={()=>setStatusFilter(s)} style={{
                  padding:"5px 14px", borderRadius:100, border:"1px solid", fontSize:11, cursor:"pointer", letterSpacing:"0.06em",
                  background: statusFilter===s ? "var(--ink)" : "transparent",
                  color:      statusFilter===s ? "var(--cream)" : "var(--muted)",
                  borderColor:statusFilter===s ? "var(--ink)"   : "var(--border-strong)",
                }}>
                  {s==="all" ? `All (${apps.length})` : `${s.charAt(0).toUpperCase()+s.slice(1)} (${apps.filter(a=>a.status===s).length})`}
                </button>
              ))}
            </div>

            {loadingApps ? <p style={{ color:"var(--muted)", fontSize:14 }}>Loading…</p> : (
              <div style={{ background:"#fff", border:"1px solid var(--border)", overflowX:"auto" }}>
                {filteredApps.length===0 ? <p style={{ padding:32, fontSize:14, color:"var(--muted)", textAlign:"center" }}>No applications.</p> : (
                  <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13, minWidth: isMobile ? 560 : "unset" }}>
                    <thead>
                      <tr style={{ background:"#F7F4EE", borderBottom:"1px solid var(--border)" }}>
                        {["Applicant","Role","Date","Status","Actions"].map(h=>(
                          <th key={h} style={{ padding:"12px 16px", textAlign:"left", fontSize:10, letterSpacing:"0.2em", textTransform:"uppercase", color:"var(--muted)", fontWeight:500, whiteSpace:"nowrap" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredApps.map((app,i)=>(
                        <tr key={app.id} style={{ borderBottom:i<filteredApps.length-1?"1px solid var(--border)":"none", background:"#fff" }}>
                          <td style={{ padding:"14px 16px" }}>
                            <div style={{ fontWeight:500, color:"var(--ink)", whiteSpace:"nowrap" }}>{app.name}</div>
                            <div style={{ fontSize:11, color:"var(--muted)", marginTop:2 }}>{app.email}</div>
                          </td>
                          <td style={{ padding:"14px 16px", color:"var(--muted)", whiteSpace:"nowrap" }}>{app.job_title}</td>
                          <td style={{ padding:"14px 16px", color:"var(--muted)", whiteSpace:"nowrap" }}>{fmtDate(app.submitted_at)}</td>
                          <td style={{ padding:"14px 16px" }}>
                            <select value={app.status} onChange={e=>updateStatus(app, e.target.value as AppStatus)}
                              style={{ padding:"4px 8px", border:"1px solid var(--border)", fontSize:11, background:"transparent", color:"var(--ink)", cursor:"pointer", outline:"none" }}>
                              {(["pending","reviewed","interview","approved","rejected"] as AppStatus[]).map(s=>(
                                <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>
                              ))}
                            </select>
                          </td>
                          <td style={{ padding:"14px 16px" }}>
                            <div style={{ display:"flex", gap:10 }}>
                              <button onClick={()=>{ setViewApp(app); setPanel("detail"); setED(""); }} style={{ fontSize:12, color:"var(--ink)", background:"none", border:"none", cursor:"pointer", textDecoration:"underline" }}>View</button>
                              <button onClick={()=>delApp(app)} style={{ fontSize:12, color:"var(--rust)", background:"none", border:"none", cursor:"pointer", textDecoration:"underline" }}>Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* ══ JOB SLIDE-OVER ═══════════════════════════════════════════════════ */}
      {(creating||editing) && (
        <div style={{ position:"fixed", inset:0, zIndex:200, display:"flex" }}>
          <div onClick={closeJobPanel} style={{ flex:1, background:"rgba(0,0,0,0.4)" }} />
          <div style={{ width:"min(480px,100vw)", background:"#fff", padding:"40px 32px", overflowY:"auto", display:"flex", flexDirection:"column", gap:24 }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8 }}>
              <h2 style={{ fontSize:18, fontWeight:500, color:"var(--ink)" }}>{editing?"Edit Opening":"New Opening"}</h2>
              <button onClick={closeJobPanel} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color:"var(--muted)" }}>×</button>
            </div>
            <form onSubmit={saveJob} style={{ display:"flex", flexDirection:"column", gap:18 }}>
              {(["title","department","location"] as const).map(f=>(
                <div key={f}>
                  <label style={S.label}>{f}</label>
                  <input required value={form[f]} onChange={e=>setForm(p=>({...p,[f]:e.target.value}))} style={S.input}
                    onFocus={e=>(e.target.style.borderColor="var(--rust)")}
                    onBlur={e=>(e.target.style.borderColor="var(--border-strong)")} />
                </div>
              ))}
              <div>
                <label style={S.label}>Type</label>
                <select value={form.type} onChange={e=>setForm(p=>({...p,type:e.target.value}))} style={{ ...S.input, fontFamily:"var(--font-inter)" }}>
                  {["Full-time","Part-time","Contract","Internship"].map(t=><option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label style={S.label}>Description</label>
                <textarea required rows={5} value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))}
                  style={{ ...S.input, resize:"vertical", fontFamily:"var(--font-inter)" }}
                  onFocus={e=>(e.target.style.borderColor="var(--rust)")}
                  onBlur={e=>(e.target.style.borderColor="var(--border-strong)")} />
              </div>
              <label style={{ display:"flex", alignItems:"center", gap:10, fontSize:13, color:"var(--ink)", cursor:"pointer" }}>
                <input type="checkbox" checked={form.active} onChange={e=>setForm(p=>({...p,active:e.target.checked}))} />
                Visible on careers page
              </label>
              <div style={{ display:"flex", gap:12, paddingTop:8 }}>
                <button type="submit" disabled={saving} style={{ flex:1, padding:"13px", background:"var(--ink)", color:"var(--cream)", border:"none", fontSize:11, letterSpacing:"0.16em", textTransform:"uppercase", cursor:"pointer", opacity:saving?0.7:1 }}>
                  {saving?"Saving…":editing?"Save Changes":"Create Opening"}
                </button>
                <button type="button" onClick={closeJobPanel} style={{ padding:"13px 20px", background:"transparent", color:"var(--muted)", border:"1px solid var(--border-strong)", fontSize:11, cursor:"pointer" }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══ APPLICATION DETAIL PANEL ══════════════════════════════════════════ */}
      {viewApp && panel === "detail" && (
        <div style={{ position:"fixed", inset:0, zIndex:200, display:"flex" }}>
          <div onClick={()=>{ setViewApp(null); setPanel(null); }} style={{ flex:1, background:"rgba(0,0,0,0.5)" }} />
          <div style={{ width:"min(640px,100vw)", background:"#1A1917", padding:"0", overflowY:"auto", display:"flex", flexDirection:"column" }}>

            {/* Panel header */}
            <div style={{ padding:"28px 32px", borderBottom:"1px solid rgba(244,239,228,0.08)", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <div>
                <div style={{ fontSize:12, color:"rgba(244,239,228,0.4)", letterSpacing:"0.2em", textTransform:"uppercase", marginBottom:6 }}>Application</div>
                <div style={{ fontFamily:"var(--font-cormorant)", fontSize:22, fontWeight:300, color:"#F4EFE4" }}>{viewApp.name}</div>
              </div>
              <button onClick={()=>{ setViewApp(null); setPanel(null); }} style={{ background:"none", border:"none", fontSize:22, cursor:"pointer", color:"rgba(244,239,228,0.4)" }}>×</button>
            </div>

            {/* Status bar */}
            <div style={{ padding:"16px 32px", background:"rgba(0,0,0,0.2)", display:"flex", alignItems:"center", gap:16, flexWrap:"wrap" }}>
              <StatusBadge s={viewApp.status as AppStatus} />
              <div style={{ fontSize:11, color:"rgba(244,239,228,0.35)", marginLeft:"auto" }}>{fmtDate(viewApp.submitted_at)}</div>
            </div>

            {/* Content */}
            <div style={{ padding:"28px 32px", display:"flex", flexDirection:"column", gap:24, flex:1 }}>

              {/* Info grid */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
                {[["Role",viewApp.job_title],["Email",viewApp.email],["Phone",viewApp.phone||"—"],["City",viewApp.city||"—"]].map(([k,v])=>(
                  <div key={k}>
                    <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:"rgba(244,239,228,0.3)", marginBottom:4 }}>{k}</div>
                    <div style={{ fontSize:13, color:"#F4EFE4" }}>{v}</div>
                  </div>
                ))}
              </div>

              {viewApp.address && (
                <div>
                  <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:"rgba(244,239,228,0.3)", marginBottom:4 }}>Address</div>
                  <div style={{ fontSize:13, color:"#F4EFE4" }}>{viewApp.address}</div>
                </div>
              )}

              {viewApp.linkedin && (
                <div>
                  <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:"rgba(244,239,228,0.3)", marginBottom:4 }}>LinkedIn</div>
                  <a href={viewApp.linkedin} target="_blank" rel="noreferrer" style={{ fontSize:13, color:"var(--rust)", textDecoration:"none" }}>{viewApp.linkedin}</a>
                </div>
              )}

              {viewApp.interview_date && (
                <div style={{ padding:"14px 16px", background:"rgba(120,60,200,0.1)", borderLeft:"2px solid rgba(120,60,200,0.6)" }}>
                  <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:"rgba(120,60,200,0.8)", marginBottom:8 }}>Interview Scheduled</div>
                  <div style={{ fontSize:13, color:"#F4EFE4" }}>{viewApp.interview_date} at {viewApp.interview_time}</div>
                  {viewApp.interview_location && <div style={{ fontSize:12, color:"rgba(244,239,228,0.45)", marginTop:4 }}>{viewApp.interview_location}</div>}
                </div>
              )}

              {viewApp.cover && (
                <div>
                  <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:"rgba(244,239,228,0.3)", marginBottom:8 }}>Cover Letter</div>
                  <p style={{ fontSize:13, lineHeight:1.7, color:"rgba(244,239,228,0.6)", whiteSpace:"pre-wrap", background:"rgba(0,0,0,0.2)", padding:"14px 16px", margin:0 }}>{viewApp.cover}</p>
                </div>
              )}

              {/* CV */}
              <div>
                <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:"rgba(244,239,228,0.3)", marginBottom:8 }}>CV / Résumé</div>
                {viewApp.cv_file
                  ? <button onClick={() => downloadCv(viewApp.cv_file!)} style={{ display:"inline-flex", alignItems:"center", gap:8, padding:"10px 20px", background:"var(--rust)", color:"#F4EFE4", border:"none", cursor:"pointer", fontSize:11, letterSpacing:"0.16em", textTransform:"uppercase" }}>Download CV ↓</button>
                  : <span style={{ fontSize:13, color:"rgba(244,239,228,0.3)" }}>No file uploaded</span>}
              </div>

              {/* Notes */}
              <div>
                <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:"rgba(244,239,228,0.3)", marginBottom:8 }}>Internal Notes</div>
                <textarea key={viewApp.id} defaultValue={viewApp.notes} rows={3}
                  onBlur={e => saveNotes(viewApp, e.target.value)}
                  placeholder="Add notes…"
                  style={{ ...S.panelInput, resize:"vertical" }} />
              </div>
            </div>

            {/* Action bar */}
            <div style={{ padding: isMobile ? "16px" : "20px 32px", borderTop:"1px solid rgba(244,239,228,0.08)", display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
              <button onClick={()=>{ setPanel("interview"); setED(""); }} style={{ padding:"11px 8px", background:"rgba(120,60,200,0.15)", color:"rgba(200,160,255,0.9)", border:"1px solid rgba(120,60,200,0.3)", fontSize:10, letterSpacing:"0.1em", textTransform:"uppercase", cursor:"pointer" }}>
                Schedule Interview
              </button>
              <button onClick={()=>{ setEType("approved"); setEMsg(""); setPanel("email"); setED(""); }} style={{ padding:"11px 8px", background:"rgba(40,160,80,0.12)", color:"rgba(60,200,100,0.9)", border:"1px solid rgba(40,160,80,0.3)", fontSize:10, letterSpacing:"0.1em", textTransform:"uppercase", cursor:"pointer" }}>
                Approve
              </button>
              <button onClick={()=>{ setEType("rejected"); setEMsg(""); setPanel("email"); setED(""); }} style={{ padding:"11px 8px", background:"rgba(196,83,58,0.12)", color:"rgba(220,120,100,0.9)", border:"1px solid rgba(196,83,58,0.3)", fontSize:10, letterSpacing:"0.1em", textTransform:"uppercase", cursor:"pointer" }}>
                Reject
              </button>
              <button onClick={()=>{ setEType("custom"); setESubject(""); setEMsg(""); setPanel("email"); setED(""); }} style={{ padding:"11px 8px", background:"rgba(255,255,255,0.05)", color:"rgba(244,239,228,0.5)", border:"1px solid rgba(244,239,228,0.1)", fontSize:10, letterSpacing:"0.1em", textTransform:"uppercase", cursor:"pointer" }}>
                Email
              </button>
              <button onClick={()=>delApp(viewApp)} style={{ gridColumn:"1/-1", padding:"11px", background:"transparent", color:"rgba(196,83,58,0.6)", border:"1px solid rgba(196,83,58,0.2)", fontSize:10, cursor:"pointer" }}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══ INTERVIEW SCHEDULER ═══════════════════════════════════════════════ */}
      {viewApp && panel === "interview" && (
        <div style={{ position:"fixed", inset:0, zIndex:300, display:"flex" }}>
          <div onClick={()=>setPanel("detail")} style={{ flex:1, background:"rgba(0,0,0,0.6)" }} />
          <div style={{ width:"min(480px,100vw)", background:"#141312", padding:"36px 32px", overflowY:"auto" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:28 }}>
              <div style={{ fontFamily:"var(--font-cormorant)", fontSize:20, fontWeight:300, color:"#F4EFE4" }}>Schedule Interview</div>
              <button onClick={()=>setPanel("detail")} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color:"rgba(244,239,228,0.4)" }}>←</button>
            </div>

            <div style={{ fontSize:13, color:"rgba(244,239,228,0.45)", marginBottom:24, padding:"12px 14px", background:"rgba(120,60,200,0.1)", borderLeft:"2px solid rgba(120,60,200,0.5)" }}>
              Sending to <strong style={{ color:"#F4EFE4" }}>{viewApp.name}</strong> — {viewApp.email}
            </div>

            <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
              <div>
                <label style={{ ...S.label, color:"rgba(244,239,228,0.35)" }}>Date <span style={{ color:"var(--rust)" }}>*</span></label>
                <input type="date" value={iDate} onChange={e=>setIDate(e.target.value)} required style={S.panelInput} />
              </div>
              <div>
                <label style={{ ...S.label, color:"rgba(244,239,228,0.35)" }}>Time <span style={{ color:"var(--rust)" }}>*</span></label>
                <input type="time" value={iTime} onChange={e=>setITime(e.target.value)} required style={S.panelInput} />
              </div>
              <div>
                <label style={{ ...S.label, color:"rgba(244,239,228,0.35)" }}>Location / Video Link <span style={{ color:"var(--rust)" }}>*</span></label>
                <input value={iLoc} onChange={e=>setILoc(e.target.value)} placeholder="e.g. 123 Main St or Zoom link" required style={S.panelInput} />
              </div>
              <div>
                <label style={{ ...S.label, color:"rgba(244,239,228,0.35)" }}>Additional Notes</label>
                <textarea rows={3} value={iNotes} onChange={e=>setINotes(e.target.value)} style={{ ...S.panelInput, resize:"vertical" }} />
              </div>

              {emailDone && <div style={{ fontSize:12, padding:"10px 14px", background:emailDone.startsWith("Error")?"rgba(196,83,58,0.15)":"rgba(40,160,80,0.12)", color:emailDone.startsWith("Error")?"#e08070":"#60c080", border:`1px solid ${emailDone.startsWith("Error")?"rgba(196,83,58,0.3)":"rgba(40,160,80,0.25)"}` }}>{emailDone}</div>}

              <button disabled={emailSending||!iDate||!iTime||!iLoc} onClick={sendInterview}
                style={{ padding:"13px", background:"var(--rust)", color:"#F4EFE4", border:"none", fontSize:11, letterSpacing:"0.2em", textTransform:"uppercase", cursor:"pointer", opacity:emailSending?0.6:1, marginTop:8 }}>
                {emailSending ? "Sending…" : "Send Invite & Schedule"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══ EMAIL COMPOSER ════════════════════════════════════════════════════ */}
      {viewApp && panel === "email" && (
        <div style={{ position:"fixed", inset:0, zIndex:300, display:"flex" }}>
          <div onClick={()=>setPanel("detail")} style={{ flex:1, background:"rgba(0,0,0,0.6)" }} />
          <div style={{ width:"min(480px,100vw)", background:"#141312", padding:"36px 32px", overflowY:"auto" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:28 }}>
              <div style={{ fontFamily:"var(--font-cormorant)", fontSize:20, fontWeight:300, color:"#F4EFE4" }}>
                {eType==="approved"?"Approve & Notify":eType==="rejected"?"Reject & Notify":"Compose Email"}
              </div>
              <button onClick={()=>setPanel("detail")} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color:"rgba(244,239,228,0.4)" }}>←</button>
            </div>

            <div style={{ fontSize:13, color:"rgba(244,239,228,0.45)", marginBottom:24, padding:"12px 14px", background:"rgba(244,239,228,0.04)", borderLeft:"2px solid rgba(244,239,228,0.15)" }}>
              To: <strong style={{ color:"#F4EFE4" }}>{viewApp.name}</strong> &lt;{viewApp.email}&gt;
            </div>

            {/* Type selector for custom */}
            <div style={{ display:"flex", gap:8, marginBottom:20 }}>
              {(["approved","rejected","custom"] as const).map(t=>(
                <button key={t} onClick={()=>setEType(t)} style={{
                  padding:"6px 14px", border:"1px solid", borderRadius:100, fontSize:11, cursor:"pointer",
                  background: eType===t?"rgba(244,239,228,0.12)":"transparent",
                  color: eType===t?"#F4EFE4":"rgba(244,239,228,0.35)",
                  borderColor: eType===t?"rgba(244,239,228,0.3)":"rgba(244,239,228,0.1)",
                }}>{t.charAt(0).toUpperCase()+t.slice(1)}</button>
              ))}
            </div>

            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              {eType==="custom" && (
                <div>
                  <label style={{ ...S.label, color:"rgba(244,239,228,0.35)" }}>Subject</label>
                  <input value={eSubject} onChange={e=>setESubject(e.target.value)} style={S.panelInput} />
                </div>
              )}
              <div>
                <label style={{ ...S.label, color:"rgba(244,239,228,0.35)" }}>
                  {eType==="custom" ? "Message" : "Additional note (optional)"}
                </label>
                <textarea rows={6} value={eMsg} onChange={e=>setEMsg(e.target.value)} style={{ ...S.panelInput, resize:"vertical" }} />
              </div>

              {emailDone && <div style={{ fontSize:12, padding:"10px 14px", background:emailDone.startsWith("Error")?"rgba(196,83,58,0.15)":"rgba(40,160,80,0.12)", color:emailDone.startsWith("Error")?"#e08070":"#60c080", border:`1px solid ${emailDone.startsWith("Error")?"rgba(196,83,58,0.3)":"rgba(40,160,80,0.25)"}` }}>{emailDone}</div>}

              <button disabled={emailSending} onClick={sendComposed}
                style={{ padding:"13px", background:"var(--rust)", color:"#F4EFE4", border:"none", fontSize:11, letterSpacing:"0.2em", textTransform:"uppercase", cursor:"pointer", opacity:emailSending?0.6:1, marginTop:4 }}>
                {emailSending ? "Sending…" : eType==="approved"?"Approve & Send":eType==="rejected"?"Reject & Send":"Send Email"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
