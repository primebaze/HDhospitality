"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { Job } from "@/app/api/jobs/route";

const ADMIN_PASSWORD = "hdrg2024"; // change this

type FormState = Omit<Job, "id">;
const EMPTY: FormState = { title:"", department:"", location:"", type:"Full-time", description:"", active:true };

type Application = {
  id: string;
  jobId: string;
  jobTitle: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  linkedin: string;
  cover: string;
  cvFile: string | null;
  submittedAt: string;
};

const S = {
  label: {
    display:"block", fontSize:10, letterSpacing:"0.25em",
    textTransform:"uppercase" as const, color:"var(--muted)", marginBottom:6,
  },
  input: {
    width:"100%", padding:"11px 14px", border:"1px solid var(--border-strong)",
    fontSize:13, color:"var(--ink)", outline:"none", background:"transparent",
  },
};

export default function AdminPage() {
  const [authed, setAuthed]   = useState(false);
  const [pw, setPw]           = useState("");
  const [pwError, setPwError] = useState(false);
  const [tab, setTab]         = useState<"jobs" | "applications">("jobs");

  // ── Jobs state ────────────────────────────────────────────────────────────
  const [jobs, setJobs]       = useState<Job[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [editing, setEditing] = useState<Job | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm]       = useState<FormState>(EMPTY);
  const [saving, setSaving]   = useState(false);

  // ── Applications state ────────────────────────────────────────────────────
  const [apps, setApps]       = useState<Application[]>([]);
  const [loadingApps, setLoadingApps] = useState(false);
  const [viewApp, setViewApp] = useState<Application | null>(null);

  const loadJobs = async () => {
    setLoadingJobs(true);
    const res = await fetch("/api/jobs");
    setJobs(await res.json());
    setLoadingJobs(false);
  };

  const loadApps = async () => {
    setLoadingApps(true);
    const res = await fetch("/api/applications");
    setApps(await res.json());
    setLoadingApps(false);
  };

  useEffect(() => {
    if (!authed) return;
    loadJobs();
    loadApps();
  }, [authed]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pw === ADMIN_PASSWORD) { setAuthed(true); setPwError(false); }
    else setPwError(true);
  };

  // ── Jobs actions ──────────────────────────────────────────────────────────
  const openCreate = () => { setForm(EMPTY); setEditing(null); setCreating(true); };
  const openEdit   = (job: Job) => {
    setForm({ title:job.title, department:job.department, location:job.location, type:job.type, description:job.description, active:job.active });
    setEditing(job); setCreating(false);
  };
  const closePanel = () => { setCreating(false); setEditing(null); };

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    if (editing) {
      await fetch(`/api/jobs/${editing.id}`, { method:"PUT", headers:{"Content-Type":"application/json"}, body:JSON.stringify(form) });
    } else {
      await fetch("/api/jobs", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(form) });
    }
    await loadJobs(); setSaving(false); closePanel();
  };

  const toggleActive = async (job: Job) => {
    await fetch(`/api/jobs/${job.id}`, { method:"PUT", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ ...job, active:!job.active }) });
    await loadJobs();
  };

  const delJob = async (job: Job) => {
    if (!confirm(`Delete "${job.title}"?`)) return;
    await fetch(`/api/jobs/${job.id}`, { method:"DELETE" });
    await loadJobs();
  };

  // ── Application actions ───────────────────────────────────────────────────
  const delApp = async (app: Application) => {
    if (!confirm(`Delete application from "${app.name}"?`)) return;
    await fetch(`/api/applications/${app.id}`, { method:"DELETE" });
    setViewApp(null);
    await loadApps();
  };

  const cvUrl = (filename: string) =>
    `/api/uploads/${encodeURIComponent(filename)}?token=${ADMIN_PASSWORD}`;

  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" });

  // ── Password gate ─────────────────────────────────────────────────────────
  if (!authed) return (
    <div style={{ minHeight:"100svh", background:"var(--ink)", display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
      <form onSubmit={handleLogin} style={{ display:"flex", flexDirection:"column", gap:16, width:"100%", maxWidth:360 }}>
        <span style={{ fontFamily:"var(--font-cormorant)", fontSize:22, fontWeight:300, color:"var(--cream)", marginBottom:8 }}>Admin Access</span>
        <input type="password" placeholder="Password" value={pw} onChange={e => setPw(e.target.value)} autoFocus
          style={{ padding:"13px 16px", background:"transparent", border:`1px solid ${pwError ? "var(--rust)" : "rgba(244,239,228,0.2)"}`, color:"var(--cream)", fontSize:14, outline:"none" }} />
        {pwError && <span style={{ fontSize:12, color:"var(--rust)" }}>Incorrect password</span>}
        <button type="submit" style={{ padding:"13px", background:"var(--rust)", color:"var(--cream)", border:"none", fontSize:11, letterSpacing:"0.18em", textTransform:"uppercase", cursor:"pointer" }}>
          Enter
        </button>
        <Link href="/" style={{ fontSize:11, color:"rgba(244,239,228,0.3)", textDecoration:"none", textAlign:"center", letterSpacing:"0.1em" }}>← Back to site</Link>
      </form>
    </div>
  );

  // ── Admin UI ──────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight:"100svh", background:"#F7F4EE", fontFamily:"var(--font-inter), sans-serif" }}>

      {/* Top bar */}
      <div style={{ background:"var(--ink)", padding:"16px 32px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <span style={{ fontFamily:"var(--font-cormorant)", fontSize:18, fontWeight:500, letterSpacing:"0.1em", color:"var(--cream)", textTransform:"uppercase" }}>
          HD Restaurant Group — Admin
        </span>
        <div style={{ display:"flex", gap:20, alignItems:"center" }}>
          <Link href="/careers" target="_blank" style={{ fontSize:11, color:"rgba(244,239,228,0.4)", textDecoration:"none", letterSpacing:"0.1em" }}>View Careers ↗</Link>
          <button onClick={() => setAuthed(false)} style={{ fontSize:11, color:"rgba(244,239,228,0.4)", background:"none", border:"none", cursor:"pointer", letterSpacing:"0.1em" }}>Log out</button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ background:"var(--ink)", borderTop:"1px solid rgba(244,239,228,0.08)", display:"flex", padding:"0 32px" }}>
        {(["jobs","applications"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding:"14px 0", marginRight:32,
            background:"none", border:"none", cursor:"pointer",
            fontSize:11, letterSpacing:"0.2em", textTransform:"uppercase",
            color: tab === t ? "var(--cream)" : "rgba(244,239,228,0.3)",
            borderBottom: tab === t ? "1px solid var(--rust)" : "1px solid transparent",
            transition:"color 0.2s",
          }}>
            {t === "jobs" ? `Job Openings (${jobs.length})` : `Applications (${apps.length})`}
          </button>
        ))}
      </div>

      <div style={{ maxWidth:1100, margin:"0 auto", padding:"48px 32px" }}>

        {/* ── JOBS TAB ── */}
        {tab === "jobs" && (
          <>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:32 }}>
              <div>
                <h1 style={{ fontSize:22, fontWeight:500, color:"var(--ink)", marginBottom:4 }}>Job Openings</h1>
                <p style={{ fontSize:13, color:"var(--muted)" }}>{jobs.length} total · {jobs.filter(j=>j.active).length} active</p>
              </div>
              <button onClick={openCreate} style={{ padding:"11px 24px", background:"var(--ink)", color:"var(--cream)", border:"none", fontSize:11, letterSpacing:"0.16em", textTransform:"uppercase", cursor:"pointer", transition:"background 0.2s" }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background="var(--rust)"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background="var(--ink)"}
              >+ Add Opening</button>
            </div>

            {loadingJobs ? <p style={{ color:"var(--muted)", fontSize:14 }}>Loading…</p> : (
              <div style={{ background:"#fff", border:"1px solid var(--border)", overflow:"hidden" }}>
                {jobs.length === 0 ? (
                  <p style={{ padding:32, fontSize:14, color:"var(--muted)", textAlign:"center" }}>No openings yet.</p>
                ) : (
                  <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                    <thead>
                      <tr style={{ background:"#F7F4EE", borderBottom:"1px solid var(--border)" }}>
                        {["Title","Department","Location","Type","Status","Actions"].map(h => (
                          <th key={h} style={{ padding:"12px 16px", textAlign:"left", fontSize:10, letterSpacing:"0.2em", textTransform:"uppercase", color:"var(--muted)", fontWeight:500 }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {jobs.map((job, i) => (
                        <tr key={job.id} style={{ borderBottom: i < jobs.length-1 ? "1px solid var(--border)" : "none", background:"#fff" }}>
                          <td style={{ padding:"14px 16px", fontWeight:500, color:"var(--ink)" }}>{job.title}</td>
                          <td style={{ padding:"14px 16px", color:"var(--muted)" }}>{job.department}</td>
                          <td style={{ padding:"14px 16px", color:"var(--muted)" }}>{job.location}</td>
                          <td style={{ padding:"14px 16px", color:"var(--muted)" }}>{job.type}</td>
                          <td style={{ padding:"14px 16px" }}>
                            <button onClick={() => toggleActive(job)} style={{
                              padding:"4px 12px", border:"none", borderRadius:100, fontSize:11, cursor:"pointer",
                              background: job.active ? "rgba(196,83,58,0.1)" : "rgba(15,14,13,0.07)",
                              color: job.active ? "var(--rust)" : "var(--muted)", fontWeight:500,
                            }}>
                              {job.active ? "Active" : "Hidden"}
                            </button>
                          </td>
                          <td style={{ padding:"14px 16px" }}>
                            <div style={{ display:"flex", gap:12 }}>
                              <button onClick={() => openEdit(job)} style={{ fontSize:12, color:"var(--ink)", background:"none", border:"none", cursor:"pointer", textDecoration:"underline" }}>Edit</button>
                              <button onClick={() => delJob(job)} style={{ fontSize:12, color:"var(--rust)", background:"none", border:"none", cursor:"pointer", textDecoration:"underline" }}>Delete</button>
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

        {/* ── APPLICATIONS TAB ── */}
        {tab === "applications" && (
          <>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:32 }}>
              <div>
                <h1 style={{ fontSize:22, fontWeight:500, color:"var(--ink)", marginBottom:4 }}>Applications</h1>
                <p style={{ fontSize:13, color:"var(--muted)" }}>{apps.length} received</p>
              </div>
              <button onClick={loadApps} style={{ padding:"11px 24px", background:"transparent", color:"var(--ink)", border:"1px solid var(--border-strong)", fontSize:11, letterSpacing:"0.16em", textTransform:"uppercase", cursor:"pointer" }}>
                Refresh
              </button>
            </div>

            {loadingApps ? <p style={{ color:"var(--muted)", fontSize:14 }}>Loading…</p> : (
              <div style={{ background:"#fff", border:"1px solid var(--border)", overflow:"hidden" }}>
                {apps.length === 0 ? (
                  <p style={{ padding:32, fontSize:14, color:"var(--muted)", textAlign:"center" }}>No applications yet.</p>
                ) : (
                  <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                    <thead>
                      <tr style={{ background:"#F7F4EE", borderBottom:"1px solid var(--border)" }}>
                        {["Applicant","Role","Location","Date","CV","Actions"].map(h => (
                          <th key={h} style={{ padding:"12px 16px", textAlign:"left", fontSize:10, letterSpacing:"0.2em", textTransform:"uppercase", color:"var(--muted)", fontWeight:500 }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[...apps].reverse().map((app, i) => (
                        <tr key={app.id} style={{ borderBottom: i < apps.length-1 ? "1px solid var(--border)" : "none", background:"#fff" }}>
                          <td style={{ padding:"14px 16px" }}>
                            <div style={{ fontWeight:500, color:"var(--ink)" }}>{app.name}</div>
                            <div style={{ fontSize:11, color:"var(--muted)", marginTop:2 }}>{app.email}</div>
                          </td>
                          <td style={{ padding:"14px 16px", color:"var(--muted)" }}>{app.jobTitle}</td>
                          <td style={{ padding:"14px 16px", color:"var(--muted)" }}>{app.city || "—"}</td>
                          <td style={{ padding:"14px 16px", color:"var(--muted)", whiteSpace:"nowrap" }}>{fmtDate(app.submittedAt)}</td>
                          <td style={{ padding:"14px 16px" }}>
                            {app.cvFile ? (
                              <a href={cvUrl(app.cvFile)} target="_blank" rel="noreferrer"
                                style={{ fontSize:11, color:"var(--rust)", textDecoration:"none", letterSpacing:"0.1em", textTransform:"uppercase", borderBottom:"1px solid rgba(196,83,58,0.3)", paddingBottom:1 }}>
                                Download ↓
                              </a>
                            ) : <span style={{ fontSize:11, color:"var(--muted)" }}>None</span>}
                          </td>
                          <td style={{ padding:"14px 16px" }}>
                            <div style={{ display:"flex", gap:12 }}>
                              <button onClick={() => setViewApp(app)} style={{ fontSize:12, color:"var(--ink)", background:"none", border:"none", cursor:"pointer", textDecoration:"underline" }}>View</button>
                              <button onClick={() => delApp(app)} style={{ fontSize:12, color:"var(--rust)", background:"none", border:"none", cursor:"pointer", textDecoration:"underline" }}>Delete</button>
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

      {/* ── Job slide-over ─────────────────────────────────────────────────── */}
      {(creating || editing) && (
        <div style={{ position:"fixed", inset:0, zIndex:200, display:"flex" }}>
          <div onClick={closePanel} style={{ flex:1, background:"rgba(0,0,0,0.4)" }} />
          <div style={{ width:"min(480px,100vw)", background:"#fff", padding:"40px 32px", overflowY:"auto", display:"flex", flexDirection:"column", gap:24 }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8 }}>
              <h2 style={{ fontSize:18, fontWeight:500, color:"var(--ink)" }}>{editing ? "Edit Opening" : "New Opening"}</h2>
              <button onClick={closePanel} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color:"var(--muted)" }}>×</button>
            </div>
            <form onSubmit={save} style={{ display:"flex", flexDirection:"column", gap:18 }}>
              {(["title","department","location"] as const).map(field => (
                <div key={field}>
                  <label style={S.label}>{field}</label>
                  <input required value={form[field]} onChange={e => setForm(p => ({...p,[field]:e.target.value}))}
                    style={S.input}
                    onFocus={e => (e.target.style.borderColor="var(--rust)")}
                    onBlur={e => (e.target.style.borderColor="var(--border-strong)")}
                  />
                </div>
              ))}
              <div>
                <label style={S.label}>Type</label>
                <select value={form.type} onChange={e => setForm(p => ({...p,type:e.target.value}))}
                  style={{ ...S.input, fontFamily:"var(--font-inter)" }}>
                  {["Full-time","Part-time","Contract","Internship"].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label style={S.label}>Description</label>
                <textarea required rows={5} value={form.description} onChange={e => setForm(p => ({...p,description:e.target.value}))}
                  style={{ ...S.input, resize:"vertical", fontFamily:"var(--font-inter)" }}
                  onFocus={e => (e.target.style.borderColor="var(--rust)")}
                  onBlur={e => (e.target.style.borderColor="var(--border-strong)")}
                />
              </div>
              <label style={{ display:"flex", alignItems:"center", gap:10, fontSize:13, color:"var(--ink)", cursor:"pointer" }}>
                <input type="checkbox" checked={form.active} onChange={e => setForm(p => ({...p,active:e.target.checked}))} />
                Visible on careers page
              </label>
              <div style={{ display:"flex", gap:12, paddingTop:8 }}>
                <button type="submit" disabled={saving} style={{ flex:1, padding:"13px", background:"var(--ink)", color:"var(--cream)", border:"none", fontSize:11, letterSpacing:"0.16em", textTransform:"uppercase", cursor:"pointer", opacity:saving?0.7:1 }}>
                  {saving ? "Saving…" : editing ? "Save Changes" : "Create Opening"}
                </button>
                <button type="button" onClick={closePanel} style={{ padding:"13px 20px", background:"transparent", color:"var(--muted)", border:"1px solid var(--border-strong)", fontSize:11, cursor:"pointer" }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Application detail slide-over ──────────────────────────────────── */}
      {viewApp && (
        <div style={{ position:"fixed", inset:0, zIndex:200, display:"flex" }}>
          <div onClick={() => setViewApp(null)} style={{ flex:1, background:"rgba(0,0,0,0.4)" }} />
          <div style={{ width:"min(560px,100vw)", background:"#fff", padding:"40px 32px", overflowY:"auto" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:28 }}>
              <h2 style={{ fontSize:18, fontWeight:500, color:"var(--ink)" }}>Application Detail</h2>
              <button onClick={() => setViewApp(null)} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color:"var(--muted)" }}>×</button>
            </div>

            <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
              {/* Role */}
              <div style={{ padding:"14px 16px", background:"rgba(196,83,58,0.06)", borderLeft:"2px solid var(--rust)" }}>
                <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:"var(--rust)", marginBottom:4 }}>Applied for</div>
                <div style={{ fontSize:15, fontWeight:500, color:"var(--ink)" }}>{viewApp.jobTitle}</div>
                <div style={{ fontSize:11, color:"var(--muted)", marginTop:2 }}>{fmtDate(viewApp.submittedAt)}</div>
              </div>

              {/* Personal info grid */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
                {[
                  ["Full Name",  viewApp.name],
                  ["Email",      viewApp.email],
                  ["Phone",      viewApp.phone || "—"],
                  ["City",       viewApp.city  || "—"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:"var(--muted)", marginBottom:4 }}>{label}</div>
                    <div style={{ fontSize:13, color:"var(--ink)" }}>{value}</div>
                  </div>
                ))}
              </div>

              {viewApp.address && (
                <div>
                  <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:"var(--muted)", marginBottom:4 }}>Address</div>
                  <div style={{ fontSize:13, color:"var(--ink)" }}>{viewApp.address}</div>
                </div>
              )}

              {viewApp.linkedin && (
                <div>
                  <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:"var(--muted)", marginBottom:4 }}>LinkedIn</div>
                  <a href={viewApp.linkedin} target="_blank" rel="noreferrer"
                    style={{ fontSize:13, color:"var(--rust)", textDecoration:"none" }}>{viewApp.linkedin}</a>
                </div>
              )}

              {viewApp.cover && (
                <div>
                  <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:"var(--muted)", marginBottom:8 }}>Cover Letter</div>
                  <p style={{ fontSize:13, lineHeight:1.7, color:"var(--ink)", whiteSpace:"pre-wrap", background:"#F7F4EE", padding:"14px 16px" }}>{viewApp.cover}</p>
                </div>
              )}

              {/* CV */}
              <div>
                <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:"var(--muted)", marginBottom:8 }}>CV / Résumé</div>
                {viewApp.cvFile ? (
                  <a href={cvUrl(viewApp.cvFile)} target="_blank" rel="noreferrer"
                    style={{ display:"inline-flex", alignItems:"center", gap:8, padding:"11px 20px", background:"var(--ink)", color:"var(--cream)", textDecoration:"none", fontSize:11, letterSpacing:"0.16em", textTransform:"uppercase" }}>
                    Download CV ↓
                  </a>
                ) : <span style={{ fontSize:13, color:"var(--muted)" }}>No file uploaded</span>}
              </div>

              {/* Actions */}
              <div style={{ borderTop:"1px solid var(--border)", paddingTop:20, display:"flex", gap:12 }}>
                <a href={`mailto:${viewApp.email}?subject=Re: Your application for ${encodeURIComponent(viewApp.jobTitle)}`}
                  style={{ flex:1, padding:"12px", background:"var(--rust)", color:"var(--cream)", textDecoration:"none", fontSize:11, letterSpacing:"0.16em", textTransform:"uppercase", textAlign:"center" }}>
                  Reply by Email
                </a>
                <button onClick={() => delApp(viewApp)} style={{ padding:"12px 20px", background:"transparent", color:"var(--rust)", border:"1px solid rgba(196,83,58,0.3)", fontSize:11, cursor:"pointer", letterSpacing:"0.1em", textTransform:"uppercase" }}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
