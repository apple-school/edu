"use client";

/**
 * Apple Hostel seats section (owner facts, 2026-12-28).
 * Numbers are CMS-editable via site_content keys:
 *   hostel.total    (fallback "40")
 *   hostel.settled  (fallback "35")
 * Remaining seats and the progress bar are derived, so the owner
 * only ever edits those two numbers. No facilities/prices invented.
 */
import { BedDouble, Phone } from "lucide-react";
import { useSiteContent } from "@/lib/site-content";
import { brand } from "@/lib/branding";

export default function HostelSection({ compact = false }: { compact?: boolean }) {
  const { text } = useSiteContent();
  const total = Math.max(0, parseInt(text("hostel.total", "40"), 10) || 40);
  const settled = Math.min(total, Math.max(0, parseInt(text("hostel.settled", "35"), 10) || 35));
  const remaining = total - settled;
  const pct = total > 0 ? Math.round((settled / total) * 100) : 0;

  return (
    <section className={`hostel-section${compact ? " hostel-compact" : ""}`} aria-labelledby="hostel-heading">
      <div className="hostel-card">
        <span className="eyebrow">
          <BedDouble size={14} aria-hidden="true" /> {text("hostel.eyebrow", "APPLE HOSTEL")}
        </span>
        <h2 id="hostel-heading">{text("hostel.title", "Limited hostel seats")}</h2>
        <p>
          {text(
            "hostel.description",
            "Apple Hostel places are limited and filling fast. Please contact the school office to reserve a seat for your child.",
          )}
        </p>
        <div className="hostel-stats">
          <div>
            <b>{total}</b>
            <small>{text("hostel.total_label", "Total hostel seats")}</small>
          </div>
          <div>
            <b>{settled}</b>
            <small>{text("hostel.settled_label", "Already settled")}</small>
          </div>
          <div className="hostel-remaining">
            <b>{remaining}</b>
            <small>{text("hostel.remaining_label", "Seats remaining")}</small>
          </div>
        </div>
        <div
          className="hostel-progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={settled}
          aria-label={`${settled} of ${total} hostel seats already settled, ${remaining} remaining`}
        >
          <span style={{ width: `${pct}%` }} />
        </div>
        <p className="hostel-progress-text">
          <span>{text("hostel.progress_label", "Hostel seats settled")}</span>
          <b>
            {settled} / {total}
          </b>
        </p>
        <a className="primary-btn hostel-call" href={`tel:${brand.phones[1]}`}>
          <Phone size={15} aria-hidden="true" /> {text("hostel.cta", "Call the office to reserve")} · {brand.phones[1]}
        </a>
      </div>
    </section>
  );
}
