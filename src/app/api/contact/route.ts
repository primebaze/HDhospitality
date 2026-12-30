import { NextRequest, NextResponse } from "next/server";
import { sendEmail, FROM, ADMIN } from "@/lib/resend";
import { contactFormEmail } from "@/lib/emailTemplates";
import { rateLimit, getIp } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  // Rate limit: 5 submissions per IP per hour
  if (!rateLimit(`contact:${getIp(req)}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  const body = await req.json();

  const name    = String(body.name    ?? "").trim().slice(0, 200);
  const email   = String(body.email   ?? "").trim().slice(0, 200);
  const company = String(body.company ?? "").trim().slice(0, 200);
  const subject = String(body.subject ?? "").trim().slice(0, 300);
  const message = String(body.message ?? "").trim().slice(0, 5000);

  if (!name || !email || !subject || !message) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
  }

  try {
    await sendEmail({
      from: FROM,
      to: ADMIN,
      replyTo: email,
      subject: `Website Enquiry: ${subject}`,
      html: contactFormEmail(name, email, company, subject, message),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Contact email error:", err);
    return NextResponse.json({ error: "Sorry, your message could not be sent. Please email hello@hdrestaurantgroup.com or call 020 3904 6977." }, { status: 500 });
  }
}
