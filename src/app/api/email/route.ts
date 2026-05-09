import { NextRequest, NextResponse } from "next/server";
import { resend, FROM, ADMIN } from "@/lib/resend";
import { requireAdmin } from "@/lib/adminAuth";
import { rateLimit, getIp } from "@/lib/rateLimit";
import {
  interviewInvite,
  applicationApproved,
  applicationRejected,
  customEmail,
} from "@/lib/emailTemplates";

export async function POST(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  // Rate limit: 30 emails per admin per hour
  if (!rateLimit(`email:${getIp(req)}`, 30, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const body = await req.json();
  const { type } = body;

  const to       = String(body.to       ?? "").trim().slice(0, 200);
  const name     = String(body.name     ?? "").trim().slice(0, 200);
  const jobTitle = String(body.jobTitle ?? "").trim().slice(0, 200);

  if (!to || !name || !type) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    return NextResponse.json({ error: "Invalid recipient email" }, { status: 400 });
  }

  let subject = "";
  let html    = "";

  switch (type) {
    case "interview": {
      const date     = String(body.date     ?? "").trim().slice(0, 100);
      const time     = String(body.time     ?? "").trim().slice(0, 50);
      const location = String(body.location ?? "").trim().slice(0, 300);
      const notes    = String(body.notes    ?? "").trim().slice(0, 1000);
      if (!date || !time || !location) {
        return NextResponse.json({ error: "Missing interview fields" }, { status: 400 });
      }
      subject = `Interview Invitation — ${jobTitle}`;
      html    = interviewInvite(name, jobTitle, date, time, location, notes);
      break;
    }
    case "approved": {
      const message = String(body.message ?? "").trim().slice(0, 2000);
      subject = `Your Application — ${jobTitle}`;
      html    = applicationApproved(name, jobTitle, message);
      break;
    }
    case "rejected": {
      const message = String(body.message ?? "").trim().slice(0, 2000);
      subject = `Re: Your Application — ${jobTitle}`;
      html    = applicationRejected(name, jobTitle, message);
      break;
    }
    case "custom": {
      const message = String(body.message ?? "").trim().slice(0, 5000);
      subject = String(body.subject ?? "A message from HD Restaurant Group").trim().slice(0, 300);
      if (!message) return NextResponse.json({ error: "Message required" }, { status: 400 });
      html = customEmail(name, subject, message);
      break;
    }
    default:
      return NextResponse.json({ error: "Unknown email type" }, { status: 400 });
  }

  try {
    await resend.emails.send({ from: FROM, to, replyTo: ADMIN, subject, html });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Email send failed" }, { status: 500 });
  }
}
