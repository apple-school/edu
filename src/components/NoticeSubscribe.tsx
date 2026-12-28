"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

/**
 * "Get School Notice Alerts" sign-up. Saves into contact_messages (same
 * columns as the contact page) with the subject "[Notice Alerts] Subscribe"
 * so the office can find subscribers easily, then best-effort emails the
 * office through notify-school-message.
 */
export default function NoticeSubscribe() {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    if (!cleanEmail && !cleanPhone) {
      setError("Please Write Your Email Or Your Phone Number.");
      return;
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please Write A Correct Email Address.");
      return;
    }
    if (cleanPhone && cleanPhone.replace(/\D/g, "").length < 7) {
      setError("Please Write A Correct Phone Number.");
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      setError("The Alerts Service Is Not Ready Yet. Please Contact The School Office.");
      return;
    }
    setBusy(true);
    const { error: insertError } = await supabase.from("contact_messages").insert({
      name: "Notice Alerts Subscriber",
      email: cleanEmail,
      phone: cleanPhone,
      subject: "[Notice Alerts] Subscribe",
      message: [
        "Please Send Me School Notice Alerts.",
        cleanEmail ? `Email: ${cleanEmail}` : "",
        cleanPhone ? `Phone: ${cleanPhone}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    });
    if (insertError) {
      setError("We Could Not Save Your Request. Please Try Again, Or Contact The School Office.");
      setBusy(false);
      return;
    }
    try {
      await supabase.functions.invoke("notify-school-message", {
        body: { type: "contact", name: "Notice Alerts Subscriber", email: cleanEmail },
      });
    } catch {
      /* Email is best-effort; the request is already saved. */
    }
    setDone(true);
    setEmail("");
    setPhone("");
    setBusy(false);
  }

  return (
    <section id="alerts" className="feat-section feat-alerts" aria-labelledby="feat-alerts-heading">
      <div className="section-heading feat-section-head">
        <span className="eyebrow feat-eyebrow">Stay Informed</span>
        <h2 id="feat-alerts-heading">Get School Notice Alerts</h2>
        <p>
          Holidays, Exam Dates, Parent Meetings And Other Important Notices —
          Sent Straight To You, So You Never Miss Anything.
        </p>
      </div>

      {done ? (
        <div className="feat-alerts-success feat-alert feat-alert-success success-card" role="status">
          <h3>Thank You!</h3>
          <p>
            You Are On The Notice Alerts List. The School Office Will Send
            Important Notices To The Email Or Phone Number You Gave Us.
          </p>
          <button
            type="button"
            className="outline-btn feat-btn feat-btn-ghost"
            onClick={() => setDone(false)}
          >
            Add Another Email Or Phone
          </button>
        </div>
      ) : (
        <form className="feat-alerts-form feat-form public-form" onSubmit={submit}>
          <label className="feat-field">
            Email Address
            <input
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label className="feat-field">
            Phone Number
            <input
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              placeholder="98XXXXXXXX"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </label>
          <p className="feat-form-note feat-hint">
            Give Us Your Email, Your Phone Number, Or Both — Whichever Is Easy
            For You.
          </p>
          <button type="submit" className="primary-btn feat-btn feat-btn-primary" disabled={busy}>
            {busy ? "Saving…" : "Subscribe To Notice Alerts"}
          </button>
          {error ? (
            <p className="form-error feat-alert feat-alert-error" role="alert">
              {error}
            </p>
          ) : null}
          <p className="feat-alerts-privacy feat-hint">
            Privacy: We Use Your Email And Phone Number Only For School
            Notices. We Never Share Them With Anyone Else, And You Can Ask The
            School Office To Remove You At Any Time.
          </p>
        </form>
      )}
    </section>
  );
}
