"use client";

/**
 * /hostel/ — Apple Hostel page (a main part of the school).
 * Seat numbers are live from the same CMS keys as the homepage
 * HostelSection (hostel.total / hostel.settled). Detail blocks come
 * from hostel.facilities_text / hostel.routine / hostel.food /
 * hostel.warden; while a key is empty the block shows a friendly
 * "ask the office" placeholder — no facilities, menus, timings or
 * names are invented here. Multi-line values render as a checklist,
 * single-paragraph values as prose.
 */
import {
  ArrowRight, BedDouble, CalendarClock, Check, Images, Phone,
  ShieldCheck, Sparkles, UtensilsCrossed,
} from "lucide-react";
import PublicShell from "@/components/PublicShell";
import { useSiteContent } from "@/lib/site-content";
import { sitePath } from "@/lib/paths";
import { brand } from "@/lib/branding";
import "../features.css";

function TextBlock({ value, emptyTitle, emptyText, topics }: { value: string; emptyTitle: string; emptyText: string; topics: string[] }) {
  const lines = value.split(/\r?\n/).map((line) => line.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
  if (!lines.length) {
    // Compact placeholder: shows the structure of what will be
    // listed here (topics only — no invented specifics) until the
    // office fills the editable block in the dashboard.
    return (
      <div className="feat-empty feat-empty-compact">
        <Sparkles size={22} aria-hidden="true" />
        <b>{emptyTitle}</b>
        <p>{emptyText}</p>
        <ul className="feat-list feat-empty-topics">
          {topics.map((topic) => (
            <li key={topic}>
              <Check size={15} aria-hidden="true" />
              <span>{topic}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (lines.length === 1) return <p className="feat-prewrap">{lines[0]}</p>;
  return (
    <ul className="feat-list">
      {lines.map((line, i) => (
        <li key={`${i}-${line.slice(0, 24)}`}>
          <Check size={16} aria-hidden="true" />
          <span>{line}</span>
        </li>
      ))}
    </ul>
  );
}

export default function HostelPage() {
  const { text } = useSiteContent();
  const phone = brand.phones[1];
  const telHref = `tel:${phone.replace(/[^+\d]/g, "")}`;

  const total = Math.max(0, parseInt(text("hostel.total", "40"), 10) || 40);
  const settled = Math.min(total, Math.max(0, parseInt(text("hostel.settled", "35"), 10) || 35));
  const remaining = total - settled;
  const pct = total > 0 ? Math.round((settled / total) * 100) : 0;

  const blocks = [
    {
      key: "hostel.facilities_text",
      topics: ["Sleeping And Study Spaces", "Shared Common Areas", "Ask The Office For A Tour"],
      icon: BedDouble,
      iconClass: "",
      tint: "feat-card-tint-red",
      title: text("hostel.facilities_title", "Hostel Facilities"),
      emptyTitle: text("hostel.facilities_empty_title", "Facilities Details Coming Soon"),
      emptyText: text(
        "hostel.facilities_empty",
        "We are preparing the full facilities list for this page. Please call the school office or book a visit to see the hostel rooms and shared spaces in person.",
      ),
    },
    {
      key: "hostel.routine",
      topics: ["Wake-Up And Breakfast", "Study Time And Play", "Rest And Lights-Out"],
      icon: CalendarClock,
      iconClass: "feat-card-icon-gold",
      tint: "feat-card-tint-gold",
      title: text("hostel.routine_title", "Daily Routine"),
      emptyTitle: text("hostel.routine_empty_title", "Daily Routine Coming Soon"),
      emptyText: text(
        "hostel.routine_empty",
        "The hostel daily routine — study time, play, rest and lights-out — will be published here soon. The school office can walk you through a typical day.",
      ),
    },
    {
      key: "hostel.food",
      topics: ["Breakfast, Lunch And Dinner", "Tell Us About Dietary Needs"],
      icon: UtensilsCrossed,
      iconClass: "feat-card-icon-green",
      tint: "feat-card-tint-green",
      title: text("hostel.food_title", "Food And Nutrition"),
      emptyTitle: text("hostel.food_empty_title", "Food Details Coming Soon"),
      emptyText: text(
        "hostel.food_empty",
        "Meal details will be shared here soon. Please ask the school office about hostel food, and tell us about any dietary needs your child has.",
      ),
    },
    {
      key: "hostel.warden",
      topics: ["Hostel Warden And Care Team", "Study Supervision", "Updates For Parents"],
      icon: ShieldCheck,
      iconClass: "",
      tint: "",
      title: text("hostel.warden_title", "Care And Supervision"),
      emptyTitle: text("hostel.warden_empty_title", "Meet The Hostel Team Soon"),
      emptyText: text(
        "hostel.warden_empty",
        "Details about the hostel warden and care team will be introduced here soon. In the meantime, the school office can answer questions about supervision and safety.",
      ),
    },
  ];

  return (
    <PublicShell crumb="Apple Hostel">
      <main id="main-content" tabIndex={-1} className="public-content feat-page">
        <section className="feat-hero">
          <span className="feat-eyebrow">
            <BedDouble size={14} aria-hidden="true" /> {text("hostel.eyebrow", "A Main Part Of Our School")}
          </span>
          <h1>{text("hostel.page_title", "Apple Hostel — A Home Away From Home")}</h1>
          <p>
            {text(
              "hostel.description",
              "Apple Hostel places are limited and filling fast. Please contact the school office to reserve a seat for your child.",
            )}
          </p>
          <div className="feat-chip-row">
            <span className="feat-badge">
              {remaining > 0
                ? `${remaining} ${text("hostel.badge", "Seats Left")}`
                : text("hostel.full_badge", "Hostel Full — Ask About The Waiting List")}
            </span>
            <span className="feat-chip">{text("admissions.session_eyebrow", "Admissions Open — Session 2084")}</span>
            <span className="feat-chip feat-chip-green">
              {`${text("school.hours_label", "School Hours")}: ${text("school.hours", "Monday–Friday · 9:20 AM – 3:20 PM")}`}
            </span>
          </div>

          <div className="feat-seat-chips" aria-label="Apple Hostel Seat Availability">
            <div className="feat-seat-chip">
              <b>{total}</b>
              <small>{text("hostel.total_label", "Total Hostel Seats")}</small>
            </div>
            <div className="feat-seat-chip">
              <b>{settled}</b>
              <small>{text("hostel.settled_label", "Already Settled")}</small>
            </div>
            <div className={`feat-seat-chip ${remaining > 0 ? "feat-seat-chip-left" : "feat-seat-chip-full"}`}>
              <b>{remaining}</b>
              <small>{text("hostel.remaining_label", "Seats Remaining")}</small>
            </div>
          </div>
          <div
            className="feat-progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={settled}
            aria-label={`${settled} of ${total} hostel seats already settled, ${remaining} remaining`}
          >
            <span style={{ width: `${pct}%` }} />
          </div>
          <p className="feat-progress-text">
            <span>{`${text("hostel.progress_label", "Hostel Seats Settled")} ${settled} / ${total}`}</span>
            <span>{remaining > 0 ? `${remaining} ${text("hostel.badge", "Seats Left")}` : text("hostel.full_badge", "Hostel Full — Ask About The Waiting List")}</span>
          </p>

          <div className="feat-actions">
            <a className="feat-btn feat-btn-primary" href={sitePath("/admissions/")}>
              {text("hostel.apply_cta", "Apply For Admission And Hostel")} <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a className="feat-btn feat-btn-green" href={telHref}>
              <Phone size={16} aria-hidden="true" /> {`${text("hostel.cta", "Call The Office To Reserve")}: ${phone}`}
            </a>
            <a className="feat-btn feat-btn-ghost" href={sitePath("/gallery/")}>
              <Images size={16} aria-hidden="true" /> {text("hostel.gallery_link", "See School Life In The Gallery")}
            </a>
          </div>
        </section>

        <section className="feat-section" aria-labelledby="hostel-life-heading">
          <div className="feat-section-head">
            <span className="feat-eyebrow">{text("hostel.life_eyebrow", "Life At Apple Hostel")}</span>
            <h2 id="hostel-life-heading">{text("hostel.life_title", "Comfort, Routine And Care")}</h2>
            <p>
              {text(
                "hostel.life_intro",
                "Everything below is updated by the school office. If a section is still being prepared, call us — we are happy to answer and to show you around.",
              )}
            </p>
          </div>
          <div className="feat-grid feat-grid-2">
            {blocks.map((block) => {
              const Icon = block.icon;
              return (
                <article key={block.key} className={`feat-card ${block.tint}`}>
                  <span className={`feat-card-icon ${block.iconClass}`}>
                    <Icon size={24} aria-hidden="true" />
                  </span>
                  <h3>{block.title}</h3>
                  <TextBlock
                    value={text(block.key, "")}
                    emptyTitle={block.emptyTitle}
                    emptyText={block.emptyText}
                    topics={block.topics}
                  />
                </article>
              );
            })}
          </div>
        </section>

        <section className="feat-cta-band" aria-labelledby="hostel-cta-heading">
          <h2 id="hostel-cta-heading">
            {remaining > 0
              ? text("hostel.cta_title", "Reserve Your Child's Hostel Seat Early")
              : text("hostel.cta_full_title", "Ask About The Hostel Waiting List")}
          </h2>
          <p>
            {text(
              "hostel.cta_text",
              "Hostel seats are confirmed through the school office alongside admission. Apply online, then call us to discuss your child's place.",
            )}
          </p>
          <div className="feat-actions">
            <a className="feat-btn feat-btn-gold" href={sitePath("/admissions/")}>
              {text("hostel.apply_cta", "Apply For Admission And Hostel")} <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a className="feat-btn feat-btn-ghost" href={telHref}>
              <Phone size={16} aria-hidden="true" /> {phone}
            </a>
            <a className="feat-btn feat-btn-ghost" href={`${sitePath("/contact/")}#visit`}>
              {text("hostel.visit_link", "Book A School Visit")}
            </a>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
