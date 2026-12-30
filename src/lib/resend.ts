import { Resend } from "resend";

export const resend = new Resend(process.env.RESEND_API_KEY);
export const FROM   = "HD Restaurant Group <no-reply@hdrestaurantgroup.com>";
export const ADMIN  = process.env.ADMIN_EMAIL ?? "hello@hdrestaurantgroup.com";

type Email = { from: string; to: string; replyTo?: string; subject: string; html: string };

// Resend reports a failed send in its result instead of throwing, so a plain
// `await resend.emails.send()` looks successful even when nothing was sent.
export async function sendEmail(email: Email): Promise<void> {
  const { error } = await resend.emails.send(email);
  if (error) throw new Error(`Email not sent (${error.name}): ${error.message}`);
}
