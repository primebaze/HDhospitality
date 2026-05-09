import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { randomUUID } from "crypto";
import { supabase } from "@/lib/supabase";
import { resend, FROM, ADMIN } from "@/lib/resend";
import { applicationReceived, adminNewApplication } from "@/lib/emailTemplates";

const MAX_SIZE = 10 * 1024 * 1024;

const ALLOWED_EXTENSIONS = new Set([".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"]);

const ALLOWED_MIMES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
]);

const MAGIC: Array<{ mime: string; bytes: number[] }> = [
  { mime: "application/pdf",    bytes: [0x25, 0x50, 0x44, 0x46] },
  { mime: "image/png",          bytes: [0x89, 0x50, 0x4e, 0x47] },
  { mime: "image/jpeg",         bytes: [0xff, 0xd8, 0xff] },
  { mime: "application/msword", bytes: [0xd0, 0xcf, 0x11, 0xe0] },
  { mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                                bytes: [0x50, 0x4b, 0x03, 0x04] },
];

function checkMagicBytes(buf: Buffer): string | null {
  for (const sig of MAGIC) {
    if (buf.length >= sig.bytes.length && sig.bytes.every((b, i) => buf[i] === b)) return sig.mime;
  }
  return null;
}

export async function GET() {
  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .order("submitted_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const name     = String(formData.get("name")     ?? "").trim().slice(0, 200);
    const email    = String(formData.get("email")    ?? "").trim().slice(0, 200);
    const phone    = String(formData.get("phone")    ?? "").trim().slice(0, 50);
    const address  = String(formData.get("address")  ?? "").trim().slice(0, 500);
    const city     = String(formData.get("city")     ?? "").trim().slice(0, 200);
    const linkedin = String(formData.get("linkedin") ?? "").trim().slice(0, 300);
    const cover    = String(formData.get("cover")    ?? "").trim().slice(0, 5000);
    const jobId    = String(formData.get("jobId")    ?? "").trim().slice(0, 100);
    const jobTitle = String(formData.get("jobTitle") ?? "").trim().slice(0, 200);

    if (!name || !email || !jobId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    // ── File validation & upload to Supabase Storage ─────────────────────────
    let cvStoragePath: string | null = null;
    const file = formData.get("cv") as File | null;

    if (file && file.size > 0) {
      if (file.size > MAX_SIZE) {
        return NextResponse.json({ error: "File too large (max 10 MB)" }, { status: 400 });
      }
      const ext = path.extname(file.name).toLowerCase();
      if (!ALLOWED_EXTENSIONS.has(ext)) {
        return NextResponse.json({ error: "File type not allowed" }, { status: 400 });
      }
      if (!ALLOWED_MIMES.has(file.type)) {
        return NextResponse.json({ error: "File type not allowed" }, { status: 400 });
      }

      const arrayBuf = await file.arrayBuffer();
      const buf = Buffer.from(arrayBuf);
      const detectedMime = checkMagicBytes(buf);
      if (!detectedMime || !ALLOWED_MIMES.has(detectedMime)) {
        return NextResponse.json({ error: "File content does not match allowed types" }, { status: 400 });
      }

      const extMimeMap: Record<string, string[]> = {
        ".pdf":  ["application/pdf"],
        ".doc":  ["application/msword"],
        ".docx": ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
        ".jpg":  ["image/jpeg"],
        ".jpeg": ["image/jpeg"],
        ".png":  ["image/png"],
      };
      if (!extMimeMap[ext]?.includes(detectedMime)) {
        return NextResponse.json({ error: "File extension does not match file content" }, { status: 400 });
      }

      // Sanitised random filename — never trust user-supplied name
      const safeFilename = `${Date.now()}-${randomUUID()}${ext}`;
      cvStoragePath = safeFilename;

      const { error: uploadError } = await supabase.storage
        .from("cvs")
        .upload(safeFilename, buf, { contentType: detectedMime, upsert: false });

      if (uploadError) {
        return NextResponse.json({ error: "File upload failed" }, { status: 500 });
      }
    }

    // ── Persist application to database ──────────────────────────────────────
    const { data: newApp, error: dbError } = await supabase
      .from("applications")
      .insert({
        job_id:    jobId,
        job_title: jobTitle,
        name, email, phone, address, city, linkedin, cover,
        cv_file:   cvStoragePath,
        status:    "pending",
        notes:     "",
      })
      .select()
      .single();

    if (dbError) return NextResponse.json({ error: dbError.message }, { status: 500 });

    // ── Send emails (fire-and-forget) ─────────────────────────────────────────
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hdrestaurantgroup.com";
    Promise.all([
      resend.emails.send({
        from: FROM, to: email, replyTo: ADMIN,
        subject: `Application Received — ${jobTitle}`,
        html: applicationReceived(name, jobTitle),
      }),
      resend.emails.send({
        from: FROM, to: ADMIN,
        subject: `New Application: ${name} — ${jobTitle}`,
        html: adminNewApplication(name, email, jobTitle, city, `${siteUrl}/admin`),
      }),
    ]).catch(err => console.error("Email error:", err));

    return NextResponse.json({ success: true, id: newApp.id }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
