import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.121.0";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  const url = Deno.env.get("SUPABASE_URL")!;
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY");
  if (!url || !key) return reply({ error: "Server credentials are not configured." }, 500);
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\\s+/i, "");
  if (!token) return reply({ error: "Sign in is required." }, 401);
  const admin = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: authData, error: authError } = await admin.auth.getUser(token);
  if (authError || !authData.user) return reply({ error: "Invalid session." }, 401);
  const { data: caller, error: callerError } = await admin.from("profiles").select("id,role,is_active").eq("id", authData.user.id).maybeSingle();
  if (callerError || !caller?.is_active || !["owner", "admin"].includes(caller.role)) return reply({ error: "You do not have permission to manage staff accounts." }, 403);
  const body = await req.json().catch(() => ({}));
  const action = body.action ?? "invite";
  if (action === "invite") {
    const email = String(body.email ?? "").trim().toLowerCase();
    const fullName = String(body.full_name ?? "").trim();
    const role = String(body.role ?? "teacher");
    const phone = String(body.phone ?? "").trim();
    const jobTitle = String(body.job_title ?? "").trim();
    const department = String(body.department ?? "").trim();
    if (!email.includes("@") || !fullName) return reply({ error: "A valid email and full name are required." }, 400);
    if (!["admin", "teacher", "accountant", "owner"].includes(role)) return reply({ error: "Invalid role." }, 400);
    if (caller.role === "admin" && role === "owner") return reply({ error: "Admins cannot create owner accounts." }, 403);
    if (role === "owner" && caller.role !== "owner") return reply({ error: "Only owners can create owners." }, 403);
    if (["appleschoolkathmandu@gmail.com","aim.csn@gmail.com","sachetchudal@gmail.com"].includes(email)) return reply({ error: "This email is reserved for a configured super owner." }, 409);
    const { data: invited, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
      redirectTo: "https://apple-school.github.io/edu/admin/",
      data: { full_name: fullName, job_title: jobTitle, department },
    });
    if (inviteError || !invited.user) return reply({ error: inviteError?.message ?? "Invitation failed." }, 400);
    const { error: metadataError } = await admin.auth.admin.updateUserById(invited.user.id, { app_metadata: { role } });
    if (metadataError) return reply({ error: metadataError.message }, 500);
    const { error: profileError } = await admin.from("profiles").upsert({
      id: invited.user.id, email, display_name: fullName, role, phone, job_title: jobTitle, department, is_active: true,
    });
    if (profileError) return reply({ error: profileError.message }, 500);
    await admin.from("audit_logs").insert({ actor_id: caller.id, action: "invite_staff", entity_type: "profile", entity_id: invited.user.id, after_data: { email, role, full_name: fullName } });
    return reply({ ok: true, user_id: invited.user.id, email, role, message: "Invitation sent." });
  }
  if (action === "deactivate") {
    const userId = String(body.user_id ?? "");
    const { data: target } = await admin.from("profiles").select("role,email").eq("id", userId).maybeSingle();
    if (!target) return reply({ error: "User not found." }, 404);
    if (target.role === "owner" && caller.role !== "owner") return reply({ error: "Admins cannot deactivate owners." }, 403);
    if (target.role === "owner" && userId === caller.id) return reply({ error: "You cannot deactivate your own owner account." }, 400);
    const { error } = await admin.from("profiles").update({ is_active: false }).eq("id", userId);
    if (error) return reply({ error: error.message }, 500);
    await admin.from("audit_logs").insert({ actor_id: caller.id, action: "deactivate_staff", entity_type: "profile", entity_id: userId, after_data: { email: target.email } });
    return reply({ ok: true });
  }
  if (action === "update") {
    const userId = String(body.user_id ?? "");
    const { data: target } = await admin.from("profiles").select("role,email").eq("id", userId).maybeSingle();
    if (!target) return reply({ error: "User not found." }, 404);
    const nextRole = String(body.role ?? target.role);
    if (!["owner", "admin", "teacher", "accountant", "public"].includes(nextRole)) return reply({ error: "Invalid role." }, 400);
    if (target.role === "owner" && caller.role !== "owner") return reply({ error: "Admins cannot modify Owners." }, 403);
    if (nextRole === "owner" && caller.role !== "owner") return reply({ error: "Only Owners can assign the Owner role." }, 403);
    const patch: Record<string, unknown> = { role: nextRole };
    if (typeof body.is_active === "boolean") patch.is_active = body.is_active;
    for (const key of ["display_name", "phone", "job_title", "department"]) {
      if (typeof body[key] === "string") patch[key] = body[key].trim();
    }
    const { error: authUpdateError } = await admin.auth.admin.updateUserById(userId, { app_metadata: { role: nextRole } });
    if (authUpdateError) return reply({ error: authUpdateError.message }, 500);
    const { error } = await admin.from("profiles").update(patch).eq("id", userId);
    if (error) return reply({ error: error.message }, 500);
    await admin.from("audit_logs").insert({
      actor_id: caller.id, action: "update_staff_account", entity_type: "profile",
      entity_id: userId, after_data: { email: target.email, role: nextRole, is_active: patch.is_active ?? null },
    });
    return reply({ ok: true, role: nextRole, is_active: patch.is_active ?? null });
  }
  return reply({ error: "Unsupported action." }, 400);
});
