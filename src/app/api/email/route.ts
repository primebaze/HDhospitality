import { NextRequest, NextResponse } from "next/server";
import { resend, FROM, ADMIN } from "@/lib/resend";
import {
  interviewInvite,
  applicationApproved,
  applicationRejected,
  customEmail,
} from "@/lib/emailTemplates";

const ADMIN_TOKEN = process.env.ADMIN_PASSWORD ?? "hdrg2024";

export async function POST(req: NextRequest) {
  const token = req.headers.get("x-admin-token");
  if (token !== ADMIN_TOKEN) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { type, to, name, jobTitle } = body;

  if (!to || !name || !type) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  let subject = "";
  let html    = "";

  switch (type) {
    case "interview": {
      const { date, time, location, notes } = body;
      subject = `Interview Invitation — ${jobTitle}`;
      html    = interviewInvite(name, jobTitle, date, time, location, notes ?? "");
      break;
    }
    case "approved": {
      subject = `Your Application — ${jobTitle}`;
      html    = applicationApproved(name, jobTitle, body.message ?? "");
      break;
    }
    case "rejected": {
      subject = `Re: Your Application — ${jobTitle}`;
      html    = applicationRejected(name, jobTitle, body.message ?? "");
      break;
    }
    case "custom": {
      subject = body.subject ?? "A message from HD Restaurant Group";
      html    = customEmail(name, subject, body.message ?? "");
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
