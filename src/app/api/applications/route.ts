import { after, NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { sendEmail, FROM, ADMIN } from "@/lib/resend";
import { applicationReceived, adminNewApplication } from "@/lib/emailTemplates";
import { requireAdmin } from "@/lib/adminAuth";
import { rateLimit, getIp } from "@/lib/rateLimit";
import { serverError } from "@/lib/apiError";

// Admin-only: list all applications
export async function GET(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .order("submitted_at", { ascending: false });

  if (error) return serverError(error);
  return NextResponse.json(data);
}

// Public: submit application (file already uploaded directly to Supabase via presigned URL)
export async function POST(req: NextRequest) {
  if (!rateLimit(`apply:${getIp(req)}`, 3, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
  }

  try {
    const body = await req.json();

    const name     = String(body.name     ?? "").trim().slice(0, 200);
    const email    = String(body.email    ?? "").trim().slice(0, 200);
    const phone    = String(body.phone    ?? "").trim().slice(0, 50);
    const address  = String(body.address  ?? "").trim().slice(0, 500);
    const city     = String(body.city     ?? "").trim().slice(0, 200);
    const linkedin = String(body.linkedin ?? "").trim().slice(0, 300);
    const cover    = String(body.cover    ?? "").trim().slice(0, 5000);
    const jobId    = String(body.jobId    ?? "").trim().slice(0, 100);
    const jobTitle = String(body.jobTitle ?? "").trim().slice(0, 200);
    const cvPath   = String(body.cvPath   ?? "").trim().slice(0, 500);

    if (!name || !email || !jobId || !city) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    // Validate cvPath format — must look like our UUID-based storage paths
    const safeCvPath = /^[\d]+-[a-f0-9-]+\.[a-z0-9]+$/.test(cvPath) ? cvPath : null;

    const { data: job } = await supabase
      .from("jobs")
      .select("id")
      .eq("id", jobId)
      .eq("active", true)
      .single();
    if (!job) return NextResponse.json({ error: "Job not found" }, { status: 404 });

    const { data: newApp, error: dbError } = await supabase
      .from("applications")
      .insert({
        job_id: jobId, job_title: jobTitle,
        name, email, phone, address, city, linkedin, cover,
        cv_file: safeCvPath,
        status: "pending",
        notes: "",
      })
      .select()
      .single();

    if (dbError) return serverError(dbError);

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hdrestaurantgroup.com";
    // `after` keeps the server alive until both emails are done; without it the
    // function can stop as soon as the response is sent and the emails are lost.
    after(async () => {
      const results = await Promise.allSettled([
        sendEmail({
          from: FROM, to: email, replyTo: ADMIN,
          subject: `Application Received — ${jobTitle}`,
          html: applicationReceived(name, jobTitle),
        }),
        sendEmail({
          from: FROM, to: ADMIN,
          subject: `New Application: ${name} — ${jobTitle}`,
          html: adminNewApplication(name, email, jobTitle, city, `${siteUrl}/admin`),
        }),
      ]);
      for (const r of results) if (r.status === "rejected") console.error("Application email error:", r.reason);
    });

    return NextResponse.json({ success: true, id: newApp.id }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
