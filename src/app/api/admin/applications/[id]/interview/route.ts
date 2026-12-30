import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { requireAdmin } from "@/lib/adminAuth";
import { serverError } from "@/lib/apiError";
import { rateLimit, getIp } from "@/lib/rateLimit";
import { sendEmail, FROM, ADMIN } from "@/lib/resend";
import { interviewInvite } from "@/lib/emailTemplates";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

// Sends the interview invite. The saved interview details double as the record
// of what was sent, so the same invite can never go out twice.
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  const { id } = await params;
  const body = await req.json();
  const date     = String(body.date     ?? "").trim();
  const time     = String(body.time     ?? "").trim();
  const location = String(body.location ?? "").trim().slice(0, 300);
  const notes    = String(body.notes    ?? "").trim().slice(0, 1000);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time) || !location) {
    return fail("Please add a date, time and place.", 400);
  }
  const nowInLondon = new Date().toLocaleString("sv-SE", { timeZone: "Europe/London" }).slice(0, 16);
  if (`${date} ${time}` <= nowInLondon) return fail("That date and time has already passed.", 400);

  const { data: app, error } = await supabase
    .from("applications")
    .select("name, email, job_title, status, interview_date, interview_time, interview_location")
    .eq("id", id)
    .single();
  if (error) return serverError(error);

  const before = {
    status:             app.status,
    interview_date:     app.interview_date,
    interview_time:     app.interview_time,
    interview_location: app.interview_location,
  };
  if (before.interview_date === date && before.interview_time === time && before.interview_location === location) {
    return fail("This invite has already been sent.", 409);
  }

  if (!rateLimit(`email:${getIp(req)}`, 30, 60 * 60 * 1000)) return fail("Too many emails sent. Please try again later.", 429);

  // Save before sending, and only if nobody has changed the interview since it
  // was read: of two clicks at the same moment, one saves and the other stops here.
  const { data: saved, error: saveError } = await supabase
    .from("applications")
    .update({ status: "interview", interview_date: date, interview_time: time, interview_location: location })
    .eq("id", id)
    .eq("interview_date", before.interview_date)
    .eq("interview_time", before.interview_time)
    .eq("interview_location", before.interview_location)
    .select("id");
  if (saveError) return serverError(saveError);
  if (!saved.length) return fail("An invite was just sent to this person. Refresh to see it.", 409);

  try {
    await sendEmail({
      from: FROM, to: app.email, replyTo: ADMIN,
      subject: `${before.interview_date ? "Updated Interview Details" : "Interview Invitation"} — ${app.job_title}`,
      html: interviewInvite(app.name, app.job_title, date, time, location, notes),
    });
  } catch (err) {
    console.error(err);
    // Nothing was sent, so put the old details back and let the admin try again
    const { error: undoError } = await supabase.from("applications").update(before).eq("id", id);
    if (undoError) console.error(undoError);
    return fail("The email could not be sent. Please try again.", 500);
  }
  return NextResponse.json({ success: true });
}
