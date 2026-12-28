// Provider-agnostic email sender for Apple International School Edge Functions.
//
// Configuration (Supabase Edge Function secrets — never in the repo):
//   RESEND_API_KEY          Resend API key (preferred provider)
//   EMAIL_FROM              From address, e.g. "Apple International School <noreply@yourdomain>"
//   EMAIL_OFFICE            Office notification recipient (fallback if dashboard field empty)
//   SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS  Generic SMTP fallback (implicit TLS on 465,
//                           STARTTLS on 587). Used only when RESEND_API_KEY is absent.
// If nothing is configured, sendEmail returns {sent:false, reason:"not_configured"}
// and callers must treat email as best-effort (never fail the submission).

export type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
};

export type EmailResult = { sent: boolean; reason?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isEmail = (v: unknown): v is string =>
  typeof v === "string" && v.length <= 200 && EMAIL_RE.test(v.trim());

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function fromAddress(): string {
  return Deno.env.get("EMAIL_FROM") ??
    "Apple International School <onboarding@resend.dev>";
}

async function sendViaResend(msg: EmailMessage, apiKey: string): Promise<EmailResult> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromAddress(),
      to: [msg.to],
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
      ...(msg.replyTo && isEmail(msg.replyTo) ? { reply_to: msg.replyTo } : {}),
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("Resend send failed", res.status, detail.slice(0, 300));
    return { sent: false, reason: `resend_${res.status}` };
  }
  return { sent: true };
}

// Minimal SMTP client (AUTH LOGIN) over Deno TLS/TCP — no dependencies.
async function sendViaSmtp(msg: EmailMessage): Promise<EmailResult> {
  const host = Deno.env.get("SMTP_HOST");
  const user = Deno.env.get("SMTP_USER");
  const pass = Deno.env.get("SMTP_PASS");
  const port = Number(Deno.env.get("SMTP_PORT") ?? "587");
  if (!host || !user || !pass) return { sent: false, reason: "not_configured" };

  const from = fromAddress();
  const fromEmail = from.match(/<([^>]+)>/)?.[1] ?? from;
  const boundary = `apple-${crypto.randomUUID()}`;
  const headers = [
    `From: ${from}`,
    `To: ${msg.to}`,
    ...(msg.replyTo && isEmail(msg.replyTo) ? [`Reply-To: ${msg.replyTo}`] : []),
    `Subject: =?UTF-8?B?${btoa(String.fromCharCode(...new TextEncoder().encode(msg.subject)))}?=`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ].join("\r\n");
  const body = [
    headers, "",
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"', "", msg.text, "",
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"', "", msg.html, "",
    `--${boundary}--`, "",
  ].join("\r\n").replace(/^\./gm, "..");

  let conn: Deno.Conn = port === 465
    ? await Deno.connectTls({ hostname: host, port })
    : await Deno.connect({ hostname: host, port });
  const enc = new TextEncoder();
  const dec = new TextDecoder();
  const buf = new Uint8Array(4096);
  const read = async (): Promise<string> => {
    let out = "";
    while (!/\n\d{3} /.test("\n" + out)) {
      const n = await conn.read(buf);
      if (n === null) break;
      out += dec.decode(buf.subarray(0, n));
      if (out.length > 16384) break;
    }
    return out;
  };
  const cmd = async (line: string, expect: string): Promise<void> => {
    await conn.write(enc.encode(line + "\r\n"));
    const res = await read();
    if (!res.includes(expect)) throw new Error(`SMTP ${expect} expected, got: ${res.slice(0, 200)}`);
  };
  try {
    await read(); // greeting
    await cmd(`EHLO apple-school`, "250");
    if (port !== 465) {
      await cmd("STARTTLS", "220");
      conn = await Deno.startTls(conn as Deno.TcpConn, { hostname: host });
      await cmd(`EHLO apple-school`, "250");
    }
    await cmd("AUTH LOGIN", "334");
    await cmd(btoa(user), "334");
    await cmd(btoa(pass), "235");
    await cmd(`MAIL FROM:<${fromEmail}>`, "250");
    await cmd(`RCPT TO:<${msg.to}>`, "250");
    await cmd("DATA", "354");
    await conn.write(enc.encode(body + "\r\n.\r\n"));
    const res = await read();
    if (!res.includes("250")) throw new Error(`SMTP DATA failed: ${res.slice(0, 200)}`);
    await cmd("QUIT", "221").catch(() => {});
    return { sent: true };
  } catch (err) {
    console.error("SMTP send failed", err instanceof Error ? err.message : err);
    return { sent: false, reason: "smtp_error" };
  } finally {
    try { conn.close(); } catch { /* already closed */ }
  }
}

export async function sendEmail(msg: EmailMessage): Promise<EmailResult> {
  if (!isEmail(msg.to)) return { sent: false, reason: "invalid_recipient" };
  try {
    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (resendKey) return await sendViaResend(msg, resendKey);
    return await sendViaSmtp(msg);
  } catch (err) {
    console.error("Email send failed", err instanceof Error ? err.message : err);
    return { sent: false, reason: "exception" };
  }
}

// Resolve the office notification recipient: dashboard field
// (site_content key "notifications.office_email") -> EMAIL_OFFICE secret ->
// site_settings.email -> school fallback.
type AdminClient = {
  // deno-lint-ignore no-explicit-any
  from: (table: string) => any;
};

export async function officeEmail(admin: AdminClient): Promise<string> {
  try {
    const { data } = await admin.from("site_content")
      .select("value").eq("content_key", "notifications.office_email").maybeSingle();
    if (isEmail(data?.value?.trim())) return data.value.trim();
  } catch { /* fall through */ }
  const env = Deno.env.get("EMAIL_OFFICE");
  if (isEmail(env?.trim())) return env!.trim();
  try {
    const { data } = await admin.from("site_settings")
      .select("email").eq("id", true).maybeSingle();
    if (isEmail(data?.email?.trim())) return data.email.trim();
  } catch { /* fall through */ }
  return "appleschoolkathmandu@gmail.com";
}

const DASHBOARD_URL = "https://apple-school.github.io/edu/admin/";
export const SCHOOL_PHONE = "+977 9861371371";
export const SCHOOL_HOURS = "Monday–Friday · 9:20 AM – 3:20 PM";

function layout(title: string, intro: string, rows: [string, string][], footer: string) {
  const rowHtml = rows.map(([k, v]) =>
    `<tr><td style="padding:8px 12px;font-weight:700;color:#600000;white-space:nowrap;vertical-align:top">${escapeHtml(k)}</td>` +
    `<td style="padding:8px 12px;color:#333">${escapeHtml(v)}</td></tr>`
  ).join("");
  const html = `<!doctype html><html><body style="margin:0;background:#fff8ec;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:600px;margin:0 auto;padding:24px 16px">
<div style="background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #f0dfc8">
<div style="background:linear-gradient(120deg,#600000,#C00000 60%,#307030);padding:24px">
<p style="margin:0;color:#ffd98a;font-size:12px;letter-spacing:2px">APPLE INTERNATIONAL SCHOOL</p>
<h1 style="margin:8px 0 0;color:#ffffff;font-size:24px">${escapeHtml(title)}</h1></div>
<div style="padding:24px">
<p style="margin:0 0 16px;color:#444;line-height:1.6">${escapeHtml(intro)}</p>
<table style="width:100%;border-collapse:collapse;background:#fff8ec;border-radius:12px">${rowHtml}</table>
<p style="margin:20px 0 0;color:#444;line-height:1.6">${footer}</p>
</div></div>
<p style="text-align:center;color:#998;font-size:12px;margin:16px 0 0">Apple International School · Gairigaun, Tinkune, Kathmandu · ${SCHOOL_PHONE}</p>
</div></body></html>`;
  const text = [
    title, "", intro, "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "", footer.replace(/<[^>]+>/g, ""),
    "", `Apple International School · Gairigaun, Tinkune, Kathmandu · ${SCHOOL_PHONE}`,
  ].join("\n");
  return { html, text };
}

export function admissionOfficeEmail(d: {
  student: string; parent: string; phone: string; email: string;
  grade: string; trackingCode: string; message: string;
}): EmailMessage & { to: string } {
  const { html, text } = layout(
    "New Admission Inquiry Received",
    "A new admission inquiry was submitted on the school website. Documents are stored securely in the dashboard — this email contains no attachments.",
    [
      ["Tracking Code", d.trackingCode],
      ["Student Name", d.student],
      ["Parent / Guardian", d.parent],
      ["Phone", d.phone],
      ["Email", d.email || "Not provided"],
      ["Applying Grade", d.grade || "Not specified"],
      ["Message", d.message || "—"],
    ],
    `Open the <a href="${DASHBOARD_URL}" style="color:#C00000;font-weight:700">Owner / Admin Dashboard</a> to view documents and follow up. Reply to this email to contact the parent directly.`,
  );
  return {
    to: "", // filled by caller via officeEmail()
    subject: `New Admission Inquiry — ${d.student} (${d.trackingCode})`,
    html, text,
    replyTo: d.email || undefined,
  };
}

export function admissionParentEmail(d: {
  student: string; parent: string; trackingCode: string; to: string;
}): EmailMessage {
  const { html, text } = layout(
    "Your Admission Inquiry Is Received",
    `Namaste ${d.parent}, thank you for choosing Apple International School. We have received the admission inquiry for ${d.student}.`,
    [
      ["Tracking Code", d.trackingCode],
      ["Student Name", d.student],
      ["School Hours", SCHOOL_HOURS],
      ["School Phone", SCHOOL_PHONE],
    ],
    "Our admissions team will contact you soon. Please keep your tracking code for future communication. Seats are limited for Session 2084 — if you do not hear from us within two school days, please call the office.",
  );
  return {
    to: d.to,
    subject: `Admission Inquiry Received — ${d.student} (${d.trackingCode})`,
    html, text,
  };
}

export function contactOfficeEmail(d: {
  name: string; email: string; phone: string; subject: string; message: string;
}): EmailMessage {
  const { html, text } = layout(
    "New Website Message Received",
    "A visitor sent a message through the school website contact form.",
    [
      ["Name", d.name],
      ["Email", d.email || "Not provided"],
      ["Phone", d.phone || "Not provided"],
      ["Subject", d.subject || "—"],
      ["Message", d.message],
    ],
    `Reply to this email to answer the sender, or open the <a href="${DASHBOARD_URL}" style="color:#C00000;font-weight:700">Owner / Admin Dashboard</a>.`,
  );
  return {
    to: "",
    subject: `Website Message — ${d.subject || d.name}`,
    html, text,
    replyTo: d.email || undefined,
  };
}

export function contactSenderEmail(d: { name: string; to: string }): EmailMessage {
  const { html, text } = layout(
    "Thank You For Contacting Apple",
    `Namaste ${d.name}, thank you for your message. The school office will reply soon.`,
    [
      ["School Hours", SCHOOL_HOURS],
      ["School Phone", SCHOOL_PHONE],
    ],
    "For anything urgent, please call the school office during school hours.",
  );
  return { to: d.to, subject: "Thank You For Contacting Apple International School", html, text };
}

export function careersOfficeEmail(d: {
  name: string; email: string; phone: string; position: string; coverLetter: string;
}): EmailMessage {
  const { html, text } = layout(
    "New Job Application Received",
    "A job application was submitted on the school website. The CV is stored securely in the dashboard — this email contains no attachments.",
    [
      ["Applicant Name", d.name],
      ["Position", d.position || "General Application"],
      ["Email", d.email],
      ["Phone", d.phone || "Not provided"],
      ["Cover Letter", d.coverLetter || "—"],
    ],
    `Open the <a href="${DASHBOARD_URL}" style="color:#C00000;font-weight:700">Owner / Admin Dashboard</a> to view the CV. Reply to this email to contact the applicant.`,
  );
  return {
    to: "",
    subject: `Job Application — ${d.name} (${d.position || "General Application"})`,
    html, text,
    replyTo: d.email || undefined,
  };
}
