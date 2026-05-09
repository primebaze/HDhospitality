// Escape user-supplied strings before inserting into HTML
function esc(s: string): string {
  return String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c] ?? c));
}

const base = (content: string) => `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F4EFE4;font-family:'Helvetica Neue',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F4EFE4;padding:40px 20px;">
    <tr><td align="center">
      <table width="580" cellpadding="0" cellspacing="0" style="background:#ffffff;max-width:580px;width:100%;">
        <tr>
          <td style="background:#0F0E0D;padding:28px 40px;">
            <p style="margin:0;font-size:15px;letter-spacing:0.12em;text-transform:uppercase;color:#F4EFE4;font-weight:500;">
              HD Restaurant Group
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:40px 40px 32px;">
            ${content}
          </td>
        </tr>
        <tr>
          <td style="background:#F7F4EE;padding:20px 40px;border-top:1px solid #e8e2d9;">
            <p style="margin:0;font-size:11px;color:#999;letter-spacing:0.05em;">
              HD Restaurant Group &middot; hello@hdrestaurantgroup.com
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

const rust  = "#C4533A";
const ink   = "#0F0E0D";
const muted = "#666";

const btn = (text: string, href: string) =>
  `<a href="${esc(href)}" style="display:inline-block;padding:12px 28px;background:${rust};color:#fff;text-decoration:none;font-size:12px;letter-spacing:0.15em;text-transform:uppercase;margin-top:24px;">${esc(text)}</a>`;
const h1 = (t: string) =>
  `<h1 style="margin:0 0 16px;font-size:26px;font-weight:300;color:${ink};letter-spacing:-0.01em;">${esc(t)}</h1>`;
const p = (t: string) =>
  `<p style="margin:0 0 12px;font-size:14px;line-height:1.7;color:${muted};">${t}</p>`;
const label = (k: string, v: string) =>
  `<tr><td style="padding:8px 0;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#aaa;width:120px;">${esc(k)}</td>
       <td style="padding:8px 0;font-size:13px;color:${ink};">${esc(v)}</td></tr>`;

export function applicationReceived(name: string, jobTitle: string) {
  return base(`
    ${h1("Application Received")}
    ${p(`Hi ${esc(name)},`)}
    ${p(`Thank you for applying for the <strong style="color:${ink};">${esc(jobTitle)}</strong> position at HD Restaurant Group. We've received your application and our team will review it shortly.`)}
    ${p("We typically respond within 5–7 business days. If you have any questions in the meantime, feel free to reach out to us at hello@hdrestaurantgroup.com.")}
    ${p("We appreciate your interest and look forward to learning more about you.")}
    <p style="margin:24px 0 0;font-size:13px;color:${ink};">The HD Restaurant Group Team</p>
  `);
}

export function interviewInvite(
  name: string, jobTitle: string,
  date: string, time: string, location: string, notes: string
) {
  return base(`
    ${h1("You're Invited to Interview")}
    ${p(`Hi ${esc(name)},`)}
    ${p(`We've reviewed your application for <strong style="color:${ink};">${esc(jobTitle)}</strong> and we'd love to meet you. Please find your interview details below.`)}
    <table cellpadding="0" cellspacing="0" style="margin:24px 0;border-left:2px solid ${rust};padding-left:20px;">
      ${label("Role",     jobTitle)}
      ${label("Date",     date)}
      ${label("Time",     time)}
      ${label("Location", location)}
      ${notes ? label("Notes", notes) : ""}
    </table>
    ${p("Please reply to this email to confirm your attendance or if you need to reschedule.")}
    <p style="margin:24px 0 0;font-size:13px;color:${ink};">The HD Restaurant Group Team</p>
  `);
}

export function applicationApproved(name: string, jobTitle: string, message: string) {
  return base(`
    ${h1("Congratulations!")}
    ${p(`Hi ${esc(name)},`)}
    ${p(`We're thrilled to move forward with your application for <strong style="color:${ink};">${esc(jobTitle)}</strong>.`)}
    ${message ? p(esc(message)) : ""}
    ${p("Please reply to this email at your earliest convenience so we can discuss next steps.")}
    <p style="margin:24px 0 0;font-size:13px;color:${ink};">The HD Restaurant Group Team</p>
  `);
}

export function applicationRejected(name: string, jobTitle: string, message: string) {
  return base(`
    ${h1("Thank You for Applying")}
    ${p(`Hi ${esc(name)},`)}
    ${p(`Thank you for your interest in the <strong style="color:${ink};">${esc(jobTitle)}</strong> position at HD Restaurant Group. After careful consideration, we've decided to move forward with other candidates at this time.`)}
    ${message ? p(esc(message)) : ""}
    ${p("We encourage you to keep an eye on our careers page for future opportunities — we'd love to stay in touch.")}
    <p style="margin:24px 0 0;font-size:13px;color:${ink};">The HD Restaurant Group Team</p>
  `);
}

export function customEmail(name: string, subject: string, message: string) {
  return base(`
    ${h1(subject)}
    ${p(`Hi ${esc(name)},`)}
    ${message.split("\n").map(line => p(esc(line) || "&nbsp;")).join("")}
    <p style="margin:24px 0 0;font-size:13px;color:${ink};">The HD Restaurant Group Team</p>
  `);
}

export function adminNewApplication(name: string, email: string, jobTitle: string, city: string, adminUrl: string) {
  return base(`
    ${h1("New Application Received")}
    ${p("A new candidate has applied through the website.")}
    <table cellpadding="0" cellspacing="0" style="margin:24px 0;border-left:2px solid ${rust};padding-left:20px;">
      ${label("Name",  name)}
      ${label("Email", email)}
      ${label("Role",  jobTitle)}
      ${label("City",  city || "—")}
    </table>
    ${btn("View Application", adminUrl)}
  `);
}

export function contactFormEmail(name: string, email: string, company: string, subject: string, message: string) {
  return base(`
    ${h1("New Website Enquiry")}
    ${p("Someone has submitted the contact form on your website.")}
    <table cellpadding="0" cellspacing="0" style="margin:24px 0;border-left:2px solid ${rust};padding-left:20px;">
      ${label("Name",    name)}
      ${label("Email",   email)}
      ${company ? label("Company", company) : ""}
      ${label("Subject", subject)}
    </table>
    <div style="margin-top:16px;">
      <div style="font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#aaa;margin-bottom:8px;">Message</div>
      <p style="font-size:14px;line-height:1.7;color:${ink};white-space:pre-wrap;background:#F7F4EE;padding:16px;margin:0;">${esc(message)}</p>
    </div>
  `);
}
