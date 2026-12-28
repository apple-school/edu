"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { sitePath } from "@/lib/paths";
import { ChipPicker, ClassPicker } from "@/components/ChipPicker";

/**
 * "Book A School Visit" form. Saves into contact_messages (same columns as
 * the contact page: name, email, phone, subject, message) with a
 * "[School Visit]" subject, then best-effort emails the office through the
 * notify-school-message function. The office confirms the visit by phone.
 */
const TIMES = ["Morning", "Midday", "Afternoon"];

type Fields = {
  name: string;
  phone: string;
  className: string;
  date: string;
  time: string;
  message: string;
};

const EMPTY: Fields = { name: "", phone: "", className: "", date: "", time: "", message: "" };

export default function VisitForm() {
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<Fields | null>(null);

  const set = (key: keyof Fields) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => setFields((current) => ({ ...current, [key]: event.target.value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    if (fields.phone.replace(/\D/g, "").length < 7) {
      setError("Please Write A Correct Phone Number, So We Can Call You Back.");
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      setError("The Visit Booking Service Is Not Ready Yet. Please Phone The School Office.");
      return;
    }
    setBusy(true);
    const details = [
      "School Visit Request",
      `Parent / Guardian Name: ${fields.name}`,
      `Phone: ${fields.phone}`,
      `Class For Admission: ${fields.className || "Not Sure Yet"}`,
      `Preferred Visit Date: ${fields.date || "Any School Day"}`,
      `Preferred Time: ${fields.time || "Any Time In School Hours"}`,
      fields.message ? `Message: ${fields.message}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    const { error: insertError } = await supabase.from("contact_messages").insert({
      name: fields.name,
      email: "",
      phone: fields.phone,
      subject: `[School Visit] ${fields.name}${fields.className ? ` — ${fields.className}` : ""}`,
      message: details,
    });
    if (insertError) {
      setError("We Could Not Send Your Visit Request. Please Try Again, Or Phone The School Office.");
      setBusy(false);
      return;
    }
    try {
      await supabase.functions.invoke("notify-school-message", {
        body: { type: "contact", name: fields.name, email: "" },
      });
    } catch {
      /* Email is best-effort; the request is already saved. */
    }
    setDone(fields);
    setFields(EMPTY);
    setBusy(false);
  }

  return (
    <section id="visit" className="feat-section feat-visit" aria-labelledby="feat-visit-heading">
      <div className="section-heading feat-section-head">
        <span className="eyebrow feat-eyebrow">Come And See Apple</span>
        <h2 id="feat-visit-heading">Book A School Visit</h2>
        <p>
          Visit our campus, meet our teachers, and see our classes. Fill in this
          short form and the school office will call you to confirm your visit.
        </p>
      </div>

      {done ? (
        <div className="feat-visit-success feat-alert feat-alert-success success-card" role="status">
          <h3>Thank You, {done.name}!</h3>
          <p>
            Your visit request has been sent
            {done.date ? (
              <>
                {" "}
                For <b>{done.date}</b>
                {done.time ? (
                  <>
                    {" "}
                    in the <b>{done.time}</b>
                  </>
                ) : null}
              </>
            ) : null}
            . The school office will phone you on <b>{done.phone}</b> to
            confirm. School hours are Monday to Friday, 9:20 AM to 3:20 PM.
          </p>
          <p>
            <button
              type="button"
              className="outline-btn feat-btn feat-btn-ghost"
              onClick={() => setDone(null)}
            >
              Book Another Visit
            </button>{" "}
            <a className="all-link" href={sitePath("/admissions")}>
              See Admission Details
            </a>
          </p>
        </div>
      ) : (
        <form className="feat-visit-form feat-form public-form" onSubmit={submit}>
          <label className="feat-field">
            Your Name
            <input
              required
              autoComplete="name"
              placeholder="Parent / Guardian Name"
              value={fields.name}
              onChange={set("name")}
            />
          </label>
          <label className="feat-field">
            Phone Number
            <input
              required
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              placeholder="98XXXXXXXX"
              value={fields.phone}
              onChange={set("phone")}
            />
          </label>
          <ClassPicker
            legend="Class For Admission"
            name="visit-class"
            value={fields.className}
            onChange={(className) => setFields((current) => ({ ...current, className }))}
            extraOption={{ value: "Not Sure Yet", label: "Not Sure Yet" }}
          />
          <label className="feat-field">
            Preferred Visit Date
            <input type="date" value={fields.date} onChange={set("date")} />
          </label>
          <ChipPicker
            legend="Preferred Time"
            name="visit-time"
            value={fields.time}
            onChange={(time) => setFields((current) => ({ ...current, time }))}
            options={[
              { value: "", label: "Any Time In School Hours" },
              ...TIMES.map((time) => ({ value: time, label: time })),
            ]}
          />
          <label className="feat-field">
            Your Message (Optional)
            <textarea
              rows={3}
              placeholder="Anything You Want To Ask Or See During Your Visit?"
              value={fields.message}
              onChange={set("message")}
            />
          </label>
          <button type="submit" className="primary-btn feat-btn feat-btn-primary" disabled={busy}>
            {busy ? "Sending…" : "Request A Visit"}
          </button>
          {error ? (
            <p className="form-error feat-alert feat-alert-error" role="alert">
              {error}
            </p>
          ) : null}
          <p className="feat-form-note feat-hint">
            We will use your phone number only to confirm your visit.
          </p>
        </form>
      )}
    </section>
  );
}
