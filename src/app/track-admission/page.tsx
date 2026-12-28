"use client";

/**
 * /track-admission/ — public admission-status lookup.
 * Calls the `track-admission` edge function with the Tracking ID plus
 * the guardian phone/email from the application. The function returns
 * only { found, firstName, status, className, session, submittedAt }.
 * If the function is not deployed yet (or is unreachable) the page
 * degrades to a friendly "call the office" message instead of an error.
 */
import { useState } from "react";
import {
  AlertTriangle, ArrowRight, CalendarCheck, Check, Clock, HelpCircle,
  Phone, Search, ShieldCheck, X,
} from "lucide-react";
import PublicShell from "@/components/PublicShell";
import { useSiteContent } from "@/lib/site-content";
import { createClient } from "@/lib/supabase/client";
import { sitePath } from "@/lib/paths";
import { brand } from "@/lib/branding";
import "../features.css";

type TrackResult = {
  found: boolean;
  firstName: string | null;
  status: string | null;
  className: string | null;
  session: string | null;
  submittedAt: string | null;
};
type Notice = { kind: "notfound" | "unavailable" | "error"; message: string } | null;

/** Map dashboard statuses (Pending/Reviewed/Approved/Waitlisted/Rejected)
 *  — and any future wording — onto the three public steps. */
function statusInfo(raw: string | null) {
  const s = (raw ?? "").trim().toLowerCase();
  if (/(approv|accept|confirm|admitted|enrolled)/.test(s))
    return { step: 3, decision: "Accepted", pill: "feat-pill-green", label: "Accepted",
      note: "Wonderful news — a seat has been offered. Please contact the school office to complete admission and confirm the next steps." };
  if (/(wait)/.test(s))
    return { step: 2, decision: "Waitlisted", pill: "feat-pill-gold", label: "Waitlisted",
      note: "Your child is on the waiting list for this class. The school office will contact you if a seat opens — please keep your phone reachable." };
  if (/(reject|declin|not accepted|unsuccessful)/.test(s))
    return { step: 3, decision: "Not Accepted", pill: "feat-pill-red", label: "Not Accepted", declined: true,
      note: "We are sorry — we could not offer a seat this time, as places in this class are very limited. Please call the school office to discuss other options." };
  if (/(review|process|interview|assess|shortlist)/.test(s))
    return { step: 2, decision: "Decision", pill: "feat-pill-gold", label: "Under Review",
      note: "Our admissions team is reviewing the application. We will contact the guardian phone or email you provided if we need anything more." };
  if (/(pending|received|new|submitted|inquiry|enquiry)/.test(s) || s === "")
    return { step: 1, decision: "Decision", pill: "feat-pill-gold", label: "Received",
      note: "We have received the application. It is in the queue for review — no action is needed from you right now." };
  // Unknown status wording: show it as-is, keep the steps at "Received".
  return { step: 1, decision: "Decision", pill: "feat-pill-grey", label: raw!.trim(),
    note: "This is the latest update from the school office. Please call us if you would like us to explain the next step." };
}

export default function TrackAdmissionPage() {
  const { text } = useSiteContent();
  const [code, setCode] = useState("");
  const [contact, setContact] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<TrackResult | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  const phone = brand.phones[1];
  const telHref = `tel:${phone.replace(/[^+\d]/g, "")}`;
  const unavailable = (): Notice => ({
    kind: "unavailable",
    message: text(
      "track.unavailable",
      "Online tracking is not available just now. Please call the school office and quote your Tracking ID — we will happily check the status for you.",
    ),
  });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setResult(null);
    setNotice(null);
    const trackingCode = code.trim().replace(/\s+/g, "");
    const contactValue = contact.trim();
    if (trackingCode.length < 3 || contactValue.length < 7) {
      setNotice({
        kind: "error",
        message: "Please enter your Tracking ID and the guardian phone number or email used on the application.",
      });
      return;
    }
    const supabase = createClient();
    if (!supabase) { setNotice(unavailable()); return; }
    setBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("track-admission", {
        body: { tracking_code: trackingCode, contact: contactValue },
      });
      if (error || !data || typeof data.found !== "boolean") {
        // Function not deployed yet / network / 5xx: friendly fallback.
        // A 429 or a validation message from the function is shown as-is.
        let status = 0;
        let detail = typeof data?.error === "string" ? data.error : "";
        const ctx = (error as { context?: { status?: number; json?: () => Promise<{ error?: string }> } } | null)?.context;
        if (ctx?.status) status = ctx.status;
        if (!detail && ctx?.json) {
          try { detail = (await ctx.json())?.error ?? ""; } catch { /* not JSON */ }
        }
        if (status === 429) {
          setNotice({ kind: "error", message: detail || "Too many attempts. Please wait a few minutes and try again, or call the school office." });
        } else if (status === 400 && detail) {
          setNotice({ kind: "error", message: detail });
        } else {
          setNotice(unavailable());
        }
        return;
      }
      if (!data.found) {
        setNotice({
          kind: "notfound",
          message: text(
            "track.not_found",
            "We could not find an application matching that Tracking ID and phone or email. Please check both details — the phone or email must be the guardian contact given on the application — and try again.",
          ),
        });
        return;
      }
      setResult(data as TrackResult);
    } catch {
      setNotice(unavailable());
    } finally {
      setBusy(false);
    }
  }

  const info = result ? statusInfo(result.status) : null;
  const submitted = result?.submittedAt
    ? new Date(result.submittedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : null;
  const steps = info
    ? [
        { label: "Received", state: info.step > 1 ? "done" : "current" },
        { label: "Under Review", state: info.step > 2 ? "done" : info.step === 2 ? "current" : "todo" },
        {
          label: info.decision,
          state: info.step === 3 ? (info.declined ? "declined" : "done") : "todo",
        },
      ]
    : [];

  return (
    <PublicShell crumb="Track Your Admission">
      <main id="main-content" tabIndex={-1} className="public-content feat-page">
        <section className="feat-hero">
          <span className="feat-eyebrow">
            <Search size={14} aria-hidden="true" /> {text("track.eyebrow", "Admissions · Application Status")}
          </span>
          <h1>{text("track.title", "Track Your Admission")}</h1>
          <p>
            {text(
              "track.intro",
              "Enter the Tracking ID you received when you submitted the admission form, together with the guardian phone number or email from the application, to see the latest status.",
            )}
          </p>
          <div className="feat-chip-row">
            <span className="feat-chip feat-chip-gold">{text("admissions.session_eyebrow", "Admissions Open — Session 2084")}</span>
            <span className="feat-chip feat-chip-green">
              <ShieldCheck size={14} aria-hidden="true" /> {text("track.privacy_chip", "Only Your Application Status Is Shown")}
            </span>
          </div>
        </section>

        <section className="feat-section" aria-labelledby="track-form-heading">
          <form className="feat-form" onSubmit={submit} noValidate>
            <h2 id="track-form-heading">{text("track.form_title", "Check Application Status")}</h2>
            <div className="feat-form-row">
              <label className="feat-field">
                {text("track.code_label", "Tracking ID")}
                <input
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder={text("track.code_placeholder", "For Example: APL-2084-XXXX")}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  aria-describedby="track-code-hint"
                />
                <span className="feat-hint" id="track-code-hint">
                  {text("track.code_hint", "Shown on the confirmation screen and in our email after you applied.")}
                </span>
              </label>
              <label className="feat-field">
                {text("track.contact_label", "Guardian Phone Or Email")}
                <input
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder={text("track.contact_placeholder", "98XXXXXXXX Or Parent Email")}
                  autoComplete="tel"
                  inputMode="text"
                  aria-describedby="track-contact-hint"
                />
                <span className="feat-hint" id="track-contact-hint">
                  {text("track.contact_hint", "Must match the guardian contact given on the application.")}
                </span>
              </label>
            </div>
            <div className="feat-actions">
              <button type="submit" className="feat-btn feat-btn-primary" disabled={busy}>
                <Search size={16} aria-hidden="true" />
                {busy ? text("track.checking", "Checking…") : text("track.submit", "Check Status")}
              </button>
              <a className="feat-btn feat-btn-ghost" href={telHref}>
                <Phone size={16} aria-hidden="true" /> {`${text("track.call_office", "Call The School Office")}: ${phone}`}
              </a>
            </div>
          </form>
        </section>

        <div aria-live="polite">
          {notice && (
            <section className="feat-section">
              <div className={`feat-alert ${notice.kind === "unavailable" ? "feat-alert-warn" : notice.kind === "notfound" ? "feat-alert-info" : "feat-alert-error"}`} role={notice.kind === "error" ? "alert" : "status"}>
                {notice.kind === "notfound"
                  ? <HelpCircle size={20} aria-hidden="true" />
                  : <AlertTriangle size={20} aria-hidden="true" />}
                <div>
                  <b>
                    {notice.kind === "notfound"
                      ? text("track.not_found_title", "No Matching Application Found")
                      : notice.kind === "unavailable"
                        ? text("track.unavailable_title", "Online Tracking Is Resting For A Moment")
                        : text("track.error_title", "Please Check And Try Again")}
                  </b>
                  <p style={{ margin: "5px 0 0" }}>{notice.message}</p>
                  <p style={{ margin: "9px 0 0" }}>
                    <a href={telHref}>{`${text("track.call_office", "Call The School Office")}: ${phone}`}</a>
                    {" · "}
                    <a href={sitePath("/contact/")}>{text("track.contact_link", "Contact Us")}</a>
                  </p>
                </div>
              </div>
            </section>
          )}

          {result && info && (
            <section className="feat-section" aria-labelledby="track-result-heading">
              <article className={`feat-card ${info.declined ? "feat-card-tint-red" : info.step === 3 ? "feat-card-tint-green" : "feat-card-tint-gold"}`}>
                <span className={`feat-pill ${info.pill}`}>
                  {info.declined ? <X size={13} aria-hidden="true" /> : info.step === 3 ? <Check size={13} aria-hidden="true" /> : <Clock size={13} aria-hidden="true" />}
                  {info.label}
                </span>
                <h2 id="track-result-heading">
                  {result.firstName
                    ? `${text("track.result_for", "Application Status For")} ${result.firstName}`
                    : text("track.result_title", "Your Application Status")}
                </h2>
                <ol className="feat-steps" aria-label={`Application Progress: ${info.label}`}>
                  {steps.map((step) => (
                    <li
                      key={step.label}
                      className={`feat-step${step.state === "done" ? " feat-step-done" : step.state === "current" ? " feat-step-current" : step.state === "declined" ? " feat-step-declined" : ""}`}
                      aria-current={step.state === "current" || step.state === "declined" ? "step" : undefined}
                    >
                      <span className="feat-step-dot">
                        {step.state === "done" ? <Check size={18} aria-hidden="true" />
                          : step.state === "declined" ? <X size={18} aria-hidden="true" />
                          : step.state === "current" ? <Clock size={18} aria-hidden="true" />
                          : <span aria-hidden="true">•</span>}
                      </span>
                      {step.label}
                    </li>
                  ))}
                </ol>
                <p>{info.note}</p>
                <dl className="feat-meta">
                  <div>
                    <dt>{text("track.class_label", "Class Applied For")}</dt>
                    <dd>{result.className || text("track.class_unknown", "To Be Confirmed By The Office")}</dd>
                  </div>
                  <div>
                    <dt>{text("track.session_label", "Admission Session")}</dt>
                    <dd>{result.session || text("track.session_fallback", "Session 2084")}</dd>
                  </div>
                  {submitted && (
                    <div>
                      <dt>{text("track.submitted_label", "Application Submitted")}</dt>
                      <dd>{submitted}</dd>
                    </div>
                  )}
                  <div>
                    <dt>{text("track.code_label", "Tracking ID")}</dt>
                    <dd>{code.trim().toUpperCase()}</dd>
                  </div>
                </dl>
                <div className="feat-actions">
                  <a className="feat-btn feat-btn-green" href={`${sitePath("/contact/")}#visit`}>
                    <CalendarCheck size={16} aria-hidden="true" /> {text("track.visit_link", "Book A School Visit")}
                  </a>
                  <a className="feat-btn feat-btn-ghost" href={telHref}>
                    <Phone size={16} aria-hidden="true" /> {`${text("track.call_office", "Call The School Office")}: ${phone}`}
                  </a>
                  <a className="feat-btn feat-btn-ghost" href={sitePath("/contact/")}>
                    {text("track.contact_link", "Contact Us")} <ArrowRight size={16} aria-hidden="true" />
                  </a>
                </div>
              </article>
            </section>
          )}
        </div>

        <section className="feat-section">
          <div className="feat-alert feat-alert-info">
            <ShieldCheck size={20} aria-hidden="true" />
            <div>
              <b>{text("track.privacy_title", "Your Family Details Stay Private")}</b>
              <p style={{ margin: "5px 0 0" }}>
                {text(
                  "track.privacy_text",
                  "This page only shows the application status, class and session. Personal details from your application are never displayed here, and both your Tracking ID and guardian contact are needed to see anything at all.",
                )}
              </p>
              <p style={{ margin: "9px 0 0" }}>
                {text("track.no_code", "Lost Your Tracking ID?")}{" "}
                <a href={telHref}>{`${text("track.call_office", "Call The School Office")}: ${phone}`}</a>
                {" · "}
                <a href={sitePath("/admissions/")}>{text("track.apply_link", "Apply For Admission")}</a>
              </p>
            </div>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
