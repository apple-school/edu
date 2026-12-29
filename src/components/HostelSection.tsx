"use client";

/**
 * Apple Hostel seats section (owner facts, 2026-12-28).
 * Numbers are CMS-editable via site_content keys:
 *   hostel.total    (fallback "40")
 *   hostel.settled  (fallback "35")
 * Remaining seats and the progress bar are derived, so the owner
 * only ever edits those two numbers. No facilities/prices invented.
 */
import { ArrowRight, BedDouble, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { useSiteContent } from "@/lib/site-content";
import { createClient } from "@/lib/supabase/client";
import { brand } from "@/lib/branding";
import { sitePath } from "@/lib/paths";
import { applyDraftSettings } from "@/lib/draft-preview";

export default function HostelSection({ compact = false }: { compact?: boolean }) {
  const { text } = useSiteContent();
  const [phone, setPhone] = useState<string>(brand.phones[1]);
  useEffect(() => {
    const sb = createClient();
    if (!sb) return;
    void sb.from("site_settings").select("phone_secondary").limit(1).maybeSingle()
      .then(({ data }) => { const merged=applyDraftSettings(data); if (merged?.phone_secondary) setPhone(merged.phone_secondary); });
  }, []);
  const total = Math.max(0, parseInt(text("hostel.total", "40"), 10) || 40);
  const settled = Math.min(total, Math.max(0, parseInt(text("hostel.settled", "35"), 10) || 35));
  const remaining = total - settled;
  const pct = total > 0 ? Math.round((settled / total) * 100) : 0;

  return (
    <section id="hostel" className={`hostel-section${compact ? " hostel-compact" : " hostel-feature"}`} aria-labelledby="hostel-heading">
      <div className="hostel-card">
        <span className="eyebrow">
          <BedDouble size={14} aria-hidden="true" /> {text("hostel.eyebrow", "A Main Part Of Our School")}
        </span>
        <h2 id="hostel-heading">{text("hostel.title", "Apple Hostel — Limited Seats")}</h2>
        <span className="hostel-badge">{`${remaining} ${text("hostel.badge", "Seats Left")}`}</span>
        <p>
          {text(
            "hostel.description",
            "Apple Hostel places are limited and filling fast. Please contact the school office to reserve a seat for your child.",
          )}
        </p>
        <div className="hostel-stats">
          <div>
            <b>{`${total} `}</b>
            <small>{text("hostel.total_label", "Total Hostel Seats")}</small>
          </div>
          <div>
            <b>{`${settled} `}</b>
            <small>{text("hostel.settled_label", "Already Settled")}</small>
          </div>
          <div className="hostel-remaining">
            <b>{`${remaining} `}</b>
            <small>{text("hostel.remaining_label", "Seats Remaining")}</small>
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
          <span>{`${text("hostel.progress_label", "Hostel Seats Settled")} ${settled} / ${total}`}</span>
        </p>
        <div className="hostel-actions">
          <a className="primary-btn hostel-call" href={`tel:${String(phone).replace(/[^+\d]/g,"")}`}>
            <Phone size={15} aria-hidden="true" /> {`${text("hostel.cta", "Call The Office To Reserve")}: ${phone}`}
          </a>
          <a className="outline-btn hostel-page-link" href={sitePath("/hostel")}>
            {text("hostel.page_link", "Visit Apple Hostel")} <ArrowRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
