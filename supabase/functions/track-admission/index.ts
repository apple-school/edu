import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.121.0";

// Public admission-status lookup for /track-admission/.
//
// Privacy contract: the caller must supply BOTH the tracking code issued
// at submission AND the guardian phone or email used on the application.
// The response contains ONLY { found, firstName, status, className,
// session, submittedAt } — never the full student name, parent details,
// address, date of birth, documents or internal notes. A wrong code and
// a wrong phone/email return the identical { found: false } so the
// endpoint cannot be used to probe which tracking codes exist.
//
// admission_inquiries has no session column (see submit-school-admission
// and the dashboard field list), so `session` is read best-effort from
// the editable site_content key "admissions.session_eyebrow"
// (e.g. "Admissions Open — Session 2084" -> "Session 2084").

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
const notFound = () =>
  reply({ found: false, firstName: null, status: null, className: null, session: null, submittedAt: null });

// In-memory per-IP rate limit. Edge instances are ephemeral and may be
// multiplied, so this is a speed bump against casual probing, not a
// hard guarantee — the tracking-code + contact match is the real gate.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 15;
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [key, times] of hits) {
      if (!times.some((t) => now - t < WINDOW_MS)) hits.delete(key);
    }
  }
  return recent.length > MAX_PER_WINDOW;
}

// Compare phone numbers by their last 10 digits so +977 / 977 / 0
// prefixes and spaces, dashes or brackets do not matter.
function phoneKey(value: unknown): string {
  const digits = String(value ?? "").replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : digits;
}
const emailKey = (value: unknown) => String(value ?? "").trim().toLowerCase();
const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY");
  if (!url || !key) return reply({ error: "Tracking service is not configured." }, 500);

  const origin = req.headers.get("origin") ?? "";
  const allowed = ["https://apple-school.github.io", "http://localhost:3000"];
  if (origin && !allowed.some((x) => origin === x || origin.startsWith(x + "/"))) {
    return reply({ error: "Origin not allowed." }, 403);
  }

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) {
    return reply({ error: "Too many attempts. Please wait a few minutes and try again, or call the school office." }, 429);
  }

  const body = await req.json().catch(() => null);
  if (!body) return reply({ error: "Invalid request body." }, 400);

  // Accept a few natural field names; the page sends tracking_code + contact.
  const code = String(body.tracking_code ?? body.trackingCode ?? body.code ?? "")
    .trim().replace(/\s+/g, "");
  const contact = String(body.contact ?? body.phone_or_email ?? body.phone ?? body.email ?? "").trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9-]{2,63}$/.test(code)) {
    return reply({ error: "Please enter the Tracking ID from your application confirmation." }, 400);
  }
  const contactIsEmail = isEmail(contact);
  if (contactIsEmail ? contact.length > 200 : phoneKey(contact).length < 7 || contact.length > 24) {
    return reply({ error: "Please enter the guardian phone number or email used on the application." }, 400);
  }

  const admin = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });

  // Case-insensitive exact match on the tracking code only (charset is
  // validated above, so no LIKE wildcards can sneak in), then compare
  // the contact in code where phone formats can be normalised.
  const { data: row, error } = await admin
    .from("admission_inquiries")
    .select("student_name,parent_email,parent_phone,grade_id,status,created_at")
    .ilike("tracking_code", code)
    .maybeSingle();
  if (error) {
    console.error("track-admission lookup error", error.message);
    return reply({ error: "We could not check your application just now. Please try again or call the school office." }, 500);
  }
  if (!row) return notFound();

  const matches = contactIsEmail
    ? emailKey(row.parent_email) !== "" && emailKey(row.parent_email) === emailKey(contact)
    : phoneKey(row.parent_phone).length >= 7 && phoneKey(row.parent_phone) === phoneKey(contact);
  if (!matches) return notFound();

  let className: string | null = null;
  if (row.grade_id) {
    const { data: grade } = await admin.from("grades").select("name").eq("id", row.grade_id).maybeSingle();
    className = grade?.name ?? null;
  }

  let session: string | null = null;
  try {
    const { data: content } = await admin
      .from("site_content")
      .select("value")
      .eq("content_key", "admissions.session_eyebrow")
      .eq("is_active", true)
      .maybeSingle();
    const raw = String(content?.value ?? "").trim();
    const match = raw.match(/session\s*\S+/i);
    session = match ? match[0].replace(/^session/i, "Session") : raw || null;
  } catch { /* session label is decorative; never fail the lookup for it */ }

  const firstName = String(row.student_name ?? "").trim().split(/\s+/)[0] || null;
  return reply({
    found: true,
    firstName,
    status: row.status ?? null,
    className,
    session,
    submittedAt: row.created_at ?? null,
  });
});
