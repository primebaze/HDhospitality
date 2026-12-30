"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { Job } from "@/app/api/jobs/route";
import s from "./admin.module.css";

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

const STATUSES: AppStatus[] = ["pending", "reviewed", "interview", "approved", "rejected"];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// CV types a browser can show; Word files can only be downloaded
const VIEWABLE: Record<string, string> = { pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png" };
const viewableType = (filename: string) => VIEWABLE[filename.split(".").pop()?.toLowerCase() ?? ""];

function sendEmail(payload: Record<string, string>, token: string) {
  return fetch("/api/email", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-admin-token": token },
    body: JSON.stringify(payload),
  }).then(r => r.json());
}

const ICONS = {
  jobs:   <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12.5h18" /></>,
  people: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14a6.5 6.5 0 0 1 3.5 6" /></>,
  open:   <path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />,
  file:   <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></>,
  logout: <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10" />,
  plus:   <path d="M12 5v14M5 12h14" />,
  close:  <path d="M6 6l12 12M18 6L6 18" />,
  back:   <path d="M15 5l-7 7 7 7" />,
  down:   <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />,
};

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

function SidePanel({ title, sub, wide, onClose, onBack, children }: {
  title: string; sub?: string; wide?: boolean; onClose: () => void; onBack?: () => void; children: React.ReactNode;
}) {
  const leave = onBack ?? onClose;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") leave(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [leave]);

  return (
    <div className={s.overlay}>
      <div className={s.scrim} onClick={leave} />
      <div className={`${s.panel} ${wide ? s.wide : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className={s.panelHead}>
          {onBack && <button type="button" className={s.iconBtn} onClick={onBack} aria-label="Back"><Icon name="back" /></button>}
          <div>
            <h2>{title}</h2>
            {sub && <div className={s.small}>{sub}</div>}
          </div>
          <button type="button" className={s.iconBtn} onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// Asks before a status change that the applicant would expect to hear about
function AskToEmail({ app, status, onEmail, onLabelOnly, onCancel }: {
  app: Application; status: AppStatus; onEmail: () => void; onLabelOnly: () => void; onCancel: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div className={`${s.overlay} ${s.center}`}>
      <div className={s.scrim} onClick={onCancel} />
      <div className={s.ask} role="dialog" aria-modal="true" aria-labelledby="ask-title">
        <h2 id="ask-title">Email {app.name} too?</h2>
        <p>
          {status === "interview"
            ? "Next you can add the date, time and place, then send the invite."
            : `Next you can add a note, then send the email saying they were ${status === "approved" ? "approved" : "not successful"}.`}
          {" "}Nothing is sent until you press send.
        </p>
        <div className={s.askFoot}>
          <button type="button" autoFocus onClick={onEmail} className={`${s.btn} ${s.primary}`}>Yes, write the email</button>
          <button type="button" onClick={onLabelOnly} className={s.btn}>No, just change the label</button>
          <button type="button" onClick={onCancel} className={`${s.btn} ${s.quiet}`}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

function Notice({ text }: { text: string }) {
  if (!text) return null;
  return <div role="status" className={`${s.note} ${text.startsWith("Error") ? s.bad : s.good}`}>{text}</div>;
}

export default function AdminPage() {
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
  const [panel, setPanel]       = useState<"detail"|"interview"|"email"|"cv"|null>(null);
  const [emailSending, setES]   = useState(false);
  const [emailDone, setED]      = useState("");
  const [cvError, setCvError]   = useState("");
  const [cvUrl, setCvUrl]       = useState("");

  // interview form
  const [iDate, setIDate]       = useState("");
  const [iTime, setITime]       = useState("");
  const [iLoc,  setILoc]        = useState("");
  const [iNotes,setINotes]      = useState("");

  // status picked from the list, waiting for "email them too?"
  const [asking, setAsking]     = useState<{ app: Application; status: AppStatus } | null>(null);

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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    if (res.ok) { setAuthed(true); setPwError(false); loadJobs(); loadApps(); }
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

  const pickStatus = (app: Application, status: AppStatus) => {
    const worthTelling = status === "approved" || status === "rejected" || (status === "interview" && !app.interview_date);
    if (worthTelling) setAsking({ app, status }); else updateStatus(app, status);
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
  const hasInvite  = !!viewApp?.interview_date;
  const sameInvite = hasInvite && iDate === viewApp?.interview_date && iTime === viewApp?.interview_time && iLoc.trim() === viewApp?.interview_location;

  const openInterview = (app: Application) => {
    setViewApp(app);
    setIDate(app.interview_date ?? ""); setITime(app.interview_time ?? "");
    setILoc(app.interview_location ?? ""); setINotes("");
    openPanel("interview");
  };

  const sendInterview = async () => {
    if (!viewApp || emailSending || sameInvite) return;
    if (hasInvite && !confirm(`${viewApp.name} already has an invite for ${fmtDate(viewApp.interview_date!)} at ${viewApp.interview_time}. Email them the new details?`)) return;
    setES(true); setED("");
    const res = await fetch(`/api/applications/${viewApp.id}/interview`, {
      method:"POST", headers:{"Content-Type":"application/json","x-admin-token":pw},
      body:JSON.stringify({ date:iDate, time:iTime, location:iLoc, notes:iNotes }),
    }).then(r => r.json()).catch(() => ({ error:"No connection. Refresh to check whether it was sent before trying again." }));
    if (res.success) setViewApp({ ...viewApp, status:"interview", interview_date:iDate, interview_time:iTime, interview_location:iLoc.trim() });
    setED(res.success ? "Interview invite sent!" : `Error: ${res.error}`);
    setES(false);
    await loadApps();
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

  const fetchCv = async (filename: string) => {
    const res = await fetch(`/api/uploads/${encodeURIComponent(filename)}`, {
      headers: { "x-admin-token": pw },
      redirect: "follow",
    });
    return res.ok ? res.blob() : null;
  };

  const viewCv = async (filename: string) => {
    setCvError("");
    const blob = await fetchCv(filename).catch(() => null);
    if (!blob) { setCvError("The CV could not be opened. Please try again."); return; }
    setCvUrl(URL.createObjectURL(new Blob([blob], { type: viewableType(filename) })));
    setPanel("cv");
  };
  const closeCv = () => { URL.revokeObjectURL(cvUrl); setCvUrl(""); };

  const downloadCv = async (filename: string) => {
    setCvError("");
    const blob = await fetchCv(filename).catch(() => null);
    if (!blob) { setCvError("The CV could not be downloaded. Please try again."); return; }
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };
  const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" });

  const filteredApps = statusFilter === "all" ? apps : apps.filter(a => a.status === statusFilter);

  const closeApp   = () => { setViewApp(null); setPanel(null); };
  const openPanel  = (p: "interview" | "email") => { setPanel(p); setED(""); };
  const openEmail  = (t: "approved" | "rejected" | "custom") => { setEType(t); setESubject(""); setEMsg(""); openPanel("email"); };
  const logOut     = () => { setAuthed(false); setPw(""); setAsking(null); closeApp(); closeJobPanel(); };
  const req        = <span className={s.req}>*</span>;

  // ── Password gate ─────────────────────────────────────────────────────────
  if (!authed) return (
    <main className={`${s.app} ${s.login}`}>
      <form onSubmit={handleLogin} className={s.loginCard}>
        <div className={s.brand}><span className={s.mark}>HD</span>HD Restaurant Group</div>
        <div>
          <h1>Sign in to admin</h1>
          <p className={s.sub}>Manage job openings and applications.</p>
        </div>
        <label className={s.field}>Password
          <input type="password" className={s.input} value={pw} onChange={e => { setPw(e.target.value); setPwError(false); }}
            autoComplete="current-password" autoFocus aria-invalid={pwError} />
          {pwError && <span role="alert" className={s.error}>That password isn&apos;t right. Please try again.</span>}
        </label>
        <button type="submit" className={`${s.btn} ${s.primary}`}>Sign in</button>
        <Link href="/" className={s.backLink}>Back to website</Link>
      </form>
    </main>
  );

  // ── Admin shell ───────────────────────────────────────────────────────────
  return (
    <div className={`${s.app} ${s.shell}`}>
      <aside className={s.sidebar}>
        <div className={s.brand}><span className={s.mark}>HD</span>HD Admin</div>
        <nav className={`${s.nav} ${s.navMain}`} aria-label="Admin">
          <button className={s.navItem} aria-current={tab === "jobs" ? "page" : undefined} onClick={() => setTab("jobs")}>
            <Icon name="jobs" />Jobs<span className={s.count}>{jobs.length}</span>
          </button>
          <button className={s.navItem} aria-current={tab === "applications" ? "page" : undefined} onClick={() => setTab("applications")}>
            <Icon name="people" />Applications<span className={s.count}>{apps.length}</span>
          </button>
        </nav>
        <div className={`${s.nav} ${s.navEnd}`}>
          <Link href="/careers" target="_blank" className={s.navItem}><Icon name="open" />View careers page</Link>
          <button className={s.navItem} onClick={logOut}><Icon name="logout" />Log out</button>
        </div>
      </aside>

      <main className={s.main}>
        <div className={s.inner}>

          {/* ══ JOBS ══ */}
          {tab === "jobs" && (
            <>
              <div className={s.pageHead}>
                <div>
                  <h1>Jobs</h1>
                  <p className={s.sub}>{jobs.filter(j => j.active).length} live on the careers page, {jobs.filter(j => !j.active).length} hidden</p>
                </div>
                <button onClick={openCreate} className={`${s.btn} ${s.primary}`}><Icon name="plus" />Add job</button>
              </div>

              <div className={s.card}>
                {jobs.length === 0 ? (
                  <div className={s.empty}>
                    {loadingJobs ? "Loading…" : <><strong>No jobs yet</strong>Add a job and it will show on the careers page.</>}
                  </div>
                ) : (
                  <table className={s.table}>
                    <thead><tr><th>Job title</th><th>Department</th><th>Location</th><th>Type</th><th>Status</th><th aria-label="Actions" /></tr></thead>
                    <tbody>
                      {jobs.map(job => (
                        <tr key={job.id}>
                          <td className={s.lead}>{job.title}</td>
                          <td>{job.department}</td>
                          <td>{job.location}</td>
                          <td>{job.type}</td>
                          <td>
                            <button role="switch" aria-checked={job.active} aria-label={`Show ${job.title} on the careers page`} className={s.switch} onClick={() => toggleActive(job)}>
                              <span className={s.track} />{job.active ? "Live" : "Hidden"}
                            </button>
                          </td>
                          <td className={s.last}>
                            <div className={s.actions}>
                              <button onClick={() => openEdit(job)} className={`${s.btn} ${s.quiet}`}>Edit</button>
                              <button onClick={() => delJob(job)} className={`${s.btn} ${s.quiet} ${s.danger}`}>Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}

          {/* ══ APPLICATIONS ══ */}
          {tab === "applications" && (
            <>
              <div className={s.pageHead}>
                <div>
                  <h1>Applications</h1>
                  <p className={s.sub}>{apps.filter(a => a.status === "pending").length} waiting for review</p>
                </div>
                <button onClick={loadApps} disabled={loadingApps} className={s.btn}>{loadingApps ? "Refreshing…" : "Refresh"}</button>
              </div>

              <div className={s.filters}>
                {(["all", ...STATUSES] as const).map(f => (
                  <button key={f} className={s.filter} aria-pressed={statusFilter === f} onClick={() => setStatusFilter(f)}>
                    {cap(f)}<span>{f === "all" ? apps.length : apps.filter(a => a.status === f).length}</span>
                  </button>
                ))}
              </div>

              <div className={s.card}>
                {filteredApps.length === 0 ? (
                  <div className={s.empty}>
                    {loadingApps ? "Loading…" : apps.length === 0
                      ? <><strong>No applications yet</strong>New applications from the careers page will show here.</>
                      : <><strong>Nothing here</strong>No applications have this status.</>}
                  </div>
                ) : (
                  <table className={s.table}>
                    <thead><tr><th>Applicant</th><th>Job</th><th>Applied</th><th>Status</th><th aria-label="Actions" /></tr></thead>
                    <tbody>
                      {filteredApps.map(app => (
                        <tr key={app.id}>
                          <td className={s.lead}>{app.name}<div className={s.small}>{app.email}</div></td>
                          <td>{app.job_title}</td>
                          <td>{fmtDate(app.submitted_at)}</td>
                          <td>
                            <select value={app.status} aria-label={`Status for ${app.name}`} className={`${s.status} ${s[app.status]}`}
                              onChange={e => pickStatus(app, e.target.value as AppStatus)}>
                              {STATUSES.map(v => <option key={v} value={v}>{cap(v)}</option>)}
                            </select>
                          </td>
                          <td className={s.last}>
                            <div className={s.actions}>
                              <button onClick={() => { setViewApp(app); setPanel("detail"); setED(""); setCvError(""); }} className={`${s.btn} ${s.quiet}`}>View</button>
                              <button onClick={() => delApp(app)} className={`${s.btn} ${s.quiet} ${s.danger}`}>Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}
        </div>
      </main>

      {/* ══ EMAIL THEM TOO? ══ */}
      {asking && (
        <AskToEmail app={asking.app} status={asking.status} onCancel={() => setAsking(null)}
          onLabelOnly={() => { updateStatus(asking.app, asking.status); setAsking(null); }}
          onEmail={() => {
            if (asking.status === "interview") openInterview(asking.app);
            else { setViewApp(asking.app); openEmail(asking.status as "approved" | "rejected"); }
            setAsking(null);
          }} />
      )}

      {/* ══ ADD / EDIT JOB ══ */}
      {(creating || editing) && (
        <SidePanel title={editing ? "Edit job" : "Add a job"} onClose={closeJobPanel}>
          <form onSubmit={saveJob} className={s.form}>
            <div className={s.panelBody}>
              {(["title", "department", "location"] as const).map(f => (
                <label key={f} className={s.field}>{f === "title" ? "Job title" : cap(f)}
                  <input required className={s.input} value={form[f]} onChange={e => setForm(p => ({ ...p, [f]: e.target.value }))} />
                </label>
              ))}
              <label className={s.field}>Type
                <select className={s.input} value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                  {["Full-time", "Part-time", "Contract", "Internship"].map(t => <option key={t}>{t}</option>)}
                </select>
              </label>
              <label className={s.field}>Description
                <textarea required rows={7} className={s.input} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
              </label>
              <label className={s.check}>
                <input type="checkbox" checked={form.active} onChange={e => setForm(p => ({ ...p, active: e.target.checked }))} />
                Show on the careers page
              </label>
            </div>
            <div className={s.panelFoot}>
              <button type="submit" disabled={saving} className={`${s.btn} ${s.primary}`}>{saving ? "Saving…" : editing ? "Save changes" : "Add job"}</button>
              <button type="button" onClick={closeJobPanel} className={s.btn}>Cancel</button>
            </div>
          </form>
        </SidePanel>
      )}

      {/* ══ APPLICATION ══ */}
      {viewApp && panel === "detail" && (
        <SidePanel wide title={viewApp.name} sub={`Applied ${fmtDate(viewApp.submitted_at)}`} onClose={closeApp}>
          <div className={s.panelBody}>
            <div><span className={`${s.status} ${s[viewApp.status]}`}>{cap(viewApp.status)}</span></div>

            {viewApp.interview_date && (
              <div className={s.note}>
                <strong>Interview: {viewApp.interview_date} at {viewApp.interview_time}</strong>
                {viewApp.interview_location && <div>{viewApp.interview_location}</div>}
              </div>
            )}

            <dl className={s.details}>
              <div><dt>Job</dt><dd>{viewApp.job_title}</dd></div>
              <div><dt>Email</dt><dd>{viewApp.email}</dd></div>
              <div><dt>Phone</dt><dd>{viewApp.phone || "Not given"}</dd></div>
              <div><dt>City</dt><dd>{viewApp.city || "Not given"}</dd></div>
              {viewApp.address && <div className={s.full}><dt>Address</dt><dd>{viewApp.address}</dd></div>}
              {viewApp.linkedin && <div className={s.full}><dt>LinkedIn</dt><dd><a href={viewApp.linkedin} target="_blank" rel="noreferrer" className={s.link}>{viewApp.linkedin}</a></dd></div>}
            </dl>

            <div>
              <div className={s.heading}>CV</div>
              {viewApp.cv_file ? (
                <div className={s.row}>
                  {viewableType(viewApp.cv_file) && (
                    <button onClick={() => viewCv(viewApp.cv_file!)} className={s.btn}><Icon name="file" />View CV</button>
                  )}
                  <button onClick={() => downloadCv(viewApp.cv_file!)} className={`${s.btn} ${viewableType(viewApp.cv_file) ? s.quiet : ""}`}>
                    <Icon name="down" />{viewableType(viewApp.cv_file) ? "Download" : "Download CV (Word file)"}
                  </button>
                </div>
              ) : <span>No file uploaded</span>}
              {cvError && <div role="alert" className={s.error}>{cvError}</div>}
            </div>

            {viewApp.cover && (
              <div>
                <div className={s.heading}>Cover letter</div>
                <p className={s.letter}>{viewApp.cover}</p>
              </div>
            )}

            <label className={s.field}>Private notes
              <textarea key={viewApp.id} defaultValue={viewApp.notes} rows={3} className={s.input}
                onBlur={e => saveNotes(viewApp, e.target.value)} placeholder="Only your team can see these" />
            </label>
          </div>
          <div className={s.panelFoot}>
            <button onClick={() => openInterview(viewApp)} className={`${s.btn} ${s.primary}`}>{hasInvite ? "Change interview" : "Schedule interview"}</button>
            <button onClick={() => openEmail("approved")} className={s.btn}>Approve</button>
            <button onClick={() => openEmail("rejected")} className={s.btn}>Reject</button>
            <button onClick={() => openEmail("custom")} className={s.btn}>Email</button>
            <button onClick={() => delApp(viewApp)} className={`${s.btn} ${s.quiet} ${s.danger} ${s.push}`}>Delete</button>
          </div>
        </SidePanel>
      )}

      {/* ══ CV ══ */}
      {viewApp?.cv_file && cvUrl && panel === "cv" && (
        <SidePanel wide title={`${viewApp.name}'s CV`} onClose={() => { closeCv(); closeApp(); }} onBack={() => { closeCv(); setPanel("detail"); }}>
          <div className={s.preview}>
            {viewableType(viewApp.cv_file) === "application/pdf"
              ? <iframe src={`${cvUrl}#navpanes=0`} title={`${viewApp.name}'s CV`} />
              // eslint-disable-next-line @next/next/no-img-element -- a private file held in the browser, not a site image
              : <img src={cvUrl} alt={`${viewApp.name}'s CV`} />}
          </div>
          <div className={s.panelFoot}>
            <button onClick={() => downloadCv(viewApp.cv_file!)} className={s.btn}><Icon name="down" />Download</button>
            {cvError && <div role="alert" className={s.error}>{cvError}</div>}
          </div>
        </SidePanel>
      )}

      {/* ══ SCHEDULE INTERVIEW ══ */}
      {viewApp && panel === "interview" && (
        <SidePanel title={hasInvite ? "Change interview" : "Schedule interview"} onClose={closeApp} onBack={() => setPanel("detail")}>
          <div className={s.panelBody}>
            <div className={s.note}>
              {hasInvite
                ? <><strong>{viewApp.name}</strong> has already been invited for <strong>{fmtDate(viewApp.interview_date!)} at {viewApp.interview_time}</strong>. To send a new invite, change the date, time or place.</>
                : <>Invite goes to <strong>{viewApp.name}</strong> at {viewApp.email}</>}
            </div>
            <div className={s.two}>
              <label className={s.field}><span>Date {req}</span>
                <input type="date" min={new Date().toLocaleDateString("sv-SE")} className={s.input} value={iDate} onChange={e => setIDate(e.target.value)} required />
              </label>
              <label className={s.field}><span>Time {req}</span>
                <input type="time" className={s.input} value={iTime} onChange={e => setITime(e.target.value)} required />
              </label>
            </div>
            <label className={s.field}><span>Address or video link {req}</span>
              <input className={s.input} value={iLoc} onChange={e => setILoc(e.target.value)} required />
            </label>
            <label className={s.field}>Extra notes
              <textarea rows={4} className={s.input} value={iNotes} onChange={e => setINotes(e.target.value)} />
            </label>
            <Notice text={emailDone} />
          </div>
          <div className={s.panelFoot}>
            <button disabled={emailSending || sameInvite || !iDate || !iTime || !iLoc.trim()} onClick={sendInterview} className={`${s.btn} ${s.primary}`}>
              {emailSending ? "Sending…" : sameInvite ? "Invite sent" : hasInvite ? "Send new invite" : "Send invite"}
            </button>
            <button onClick={() => setPanel("detail")} className={s.btn}>Cancel</button>
          </div>
        </SidePanel>
      )}

      {/* ══ EMAIL ══ */}
      {viewApp && panel === "email" && (
        <SidePanel title={eType === "approved" ? "Approve and email" : eType === "rejected" ? "Reject and email" : "Send an email"} onClose={closeApp} onBack={() => setPanel("detail")}>
          <div className={s.panelBody}>
            <div className={s.note}>To <strong>{viewApp.name}</strong> at {viewApp.email}</div>
            <div className={s.filters} style={{ marginBottom: 0 }}>
              {(["approved", "rejected", "custom"] as const).map(t => (
                <button key={t} className={s.filter} aria-pressed={eType === t} onClick={() => setEType(t)}>{cap(t)}</button>
              ))}
            </div>
            {eType === "custom" && (
              <label className={s.field}>Subject
                <input className={s.input} value={eSubject} onChange={e => setESubject(e.target.value)} />
              </label>
            )}
            <label className={s.field}>{eType === "custom" ? "Message" : "Extra note (optional)"}
              <textarea rows={8} className={s.input} value={eMsg} onChange={e => setEMsg(e.target.value)} />
            </label>
            <Notice text={emailDone} />
          </div>
          <div className={s.panelFoot}>
            <button disabled={emailSending} onClick={sendComposed} className={`${s.btn} ${s.primary}`}>
              {emailSending ? "Sending…" : eType === "approved" ? "Approve and send" : eType === "rejected" ? "Reject and send" : "Send email"}
            </button>
            <button onClick={() => setPanel("detail")} className={s.btn}>Cancel</button>
          </div>
        </SidePanel>
      )}
    </div>
  );
}
