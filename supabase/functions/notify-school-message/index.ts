import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import {
  careersOfficeEmail,
  contactOfficeEmail,
  contactSenderEmail,
  isEmail,
  officeEmail,
  sendEmail,
} from "../_shared/email.ts";

// Best-effort email notification for contact-form and careers submissions.
// The browser inserts the row first (existing RLS policies unchanged), then
// calls this function. To limit spoofing, the function only emails when a
// matching row was actually created in the last 10 minutes, and it reads the
// message content from the database row — not from the request body.
// Residual risk: someone who just submitted could trigger a duplicate
// notification for their own row. A database webhook on INSERT would remove
// even that; see EMAIL.md.

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);
  const url = Deno.env.get("SUPABASE_URL")!;
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY");
  if (!url || !key) return reply({ error: "Notification service is not configured." }, 500);
  const origin = req.headers.get("origin") ?? "";
  const allowed = ["https://apple-school.github.io", "http://localhost:3000"];
  if (origin && !allowed.some((x) => origin === x || origin.startsWith(x + "/"))) {
    return reply({ error: "Origin not allowed." }, 403);
  }
  const body = await req.json().catch(() => null);
  const type = body?.type;
  if (type !== "contact" && type !== "careers") {
    return reply({ error: "Invalid notification type." }, 400);
  }
  const admin = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const office = await officeEmail(admin);

  try {
    if (type === "contact") {
      const email = String(body.email ?? "").trim();
      const name = String(body.name ?? "").trim();
      if (name.length < 1 || name.length > 120) return reply({ error: "Invalid name." }, 400);
      let query = admin.from("contact_messages")
        .select("name,email,phone,subject,message,created_at")
        .eq("name", name).gte("created_at", since)
        .order("created_at", { ascending: false }).limit(1);
      if (isEmail(email)) query = query.eq("email", email);
      const { data: row } = await query.maybeSingle();
      if (!row) return reply({ ok: true, notified: false, reason: "no_recent_row" });
      const msg = contactOfficeEmail({
        name: row.name ?? name,
        email: row.email ?? "",
        phone: row.phone ?? "",
        subject: row.subject ?? "",
        message: String(row.message ?? "").slice(0, 3000),
      });
      msg.to = office;
      const results = await Promise.all([
        sendEmail(msg),
        ...(isEmail(row.email)
          ? [sendEmail(contactSenderEmail({ name: row.name ?? name, to: row.email }))]
          : []),
      ]);
      return reply({ ok: true, notified: results[0].sent });
    }

    // careers
    const email = String(body.email ?? "").trim();
    if (!isEmail(email)) return reply({ error: "Invalid email." }, 400);
    const { data: row } = await admin.from("job_applications")
      .select("applicant_name,email,phone,cover_letter,job_id,created_at")
      .eq("email", email).gte("created_at", since)
      .order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (!row) return reply({ ok: true, notified: false, reason: "no_recent_row" });
    let position = "";
    if (row.job_id) {
      const { data: job } = await admin.from("job_postings")
        .select("title").eq("id", row.job_id).maybeSingle();
      position = job?.title ?? "";
    }
    const msg = careersOfficeEmail({
      name: row.applicant_name ?? "",
      email: row.email ?? email,
      phone: row.phone ?? "",
      position,
      coverLetter: String(row.cover_letter ?? "").slice(0, 3000),
    });
    msg.to = office;
    const result = await sendEmail(msg);
    return reply({ ok: true, notified: result.sent });
  } catch (err) {
    console.error("notify-school-message error", err);
    return reply({ ok: true, notified: false, reason: "exception" });
  }
});
