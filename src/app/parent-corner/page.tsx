"use client";

/**
 * /parent-corner/ — one friendly hub for parents.
 * Homework / Class Routine / Exam Schedule are editable text blocks
 * (parent.homework / parent.routine / parent.exam); while a key is
 * empty the section shows a gentle empty state instead of invented
 * content. Multi-line values render as a checklist. No private or
 * per-student data is shown anywhere on this page.
 */
import {
  ArrowRight, BellRing, BookOpenCheck, CalendarDays, CalendarCheck,
  Clock3, Download, GraduationCap, Megaphone, Phone, Search, Sparkles, Wallet,
} from "lucide-react";
import PublicShell from "@/components/PublicShell";
import { useSiteContent } from "@/lib/site-content";
import { sitePath } from "@/lib/paths";
import { brand } from "@/lib/branding";
import "../features.css";

function TextBlock({ value, emptyTitle, emptyText }: { value: string; emptyTitle: string; emptyText: string }) {
  const lines = value.split(/\r?\n/).map((line) => line.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
  if (!lines.length) {
    return (
      <div className="feat-empty feat-empty-compact">
        <Sparkles size={22} aria-hidden="true" />
        <b>{emptyTitle}</b>
        <p>{emptyText}</p>
      </div>
    );
  }
  if (lines.length === 1) return <p className="feat-prewrap">{lines[0]}</p>;
  return (
    <ul className="feat-list">
      {lines.map((line, i) => (
        <li key={`${i}-${line.slice(0, 24)}`}>
          <BookOpenCheck size={16} aria-hidden="true" />
          <span>{line}</span>
        </li>
      ))}
    </ul>
  );
}

export default function ParentCornerPage() {
  const { text } = useSiteContent();
  const phone = brand.phones[1];
  const telHref = `tel:${phone.replace(/[^+\d]/g, "")}`;

  const sections = [
    {
      key: "parent.homework",
      id: "homework",
      icon: BookOpenCheck,
      iconClass: "",
      tint: "feat-card-tint-red",
      title: text("parent.homework_title", "Homework"),
      emptyTitle: text("parent.homework_empty_title", "Homework Updates Coming Soon"),
      emptyText: text(
        "parent.homework_empty",
        "Class homework notes will be posted here by the school. Until then, please check your child's diary and bag each evening, or call the office if anything is unclear.",
      ),
    },
    {
      key: "parent.routine",
      id: "routine",
      icon: Clock3,
      iconClass: "feat-card-icon-gold",
      tint: "feat-card-tint-gold",
      title: text("parent.routine_title", "Class Routine"),
      emptyTitle: text("parent.routine_empty_title", "Class Routine Coming Soon"),
      emptyText: text(
        "parent.routine_empty",
        "The class routine will be published here soon. School hours are shown below, and the office can confirm your child's class timetable.",
      ),
    },
    {
      key: "parent.exam",
      id: "exam",
      icon: GraduationCap,
      iconClass: "feat-card-icon-green",
      tint: "feat-card-tint-green",
      title: text("parent.exam_title", "Exam Schedule"),
      emptyTitle: text("parent.exam_empty_title", "Exam Schedule Coming Soon"),
      emptyText: text(
        "parent.exam_empty",
        "Exam dates will be announced here and on the Notices page. Please keep an eye on both, and call the office if you need the dates sooner.",
      ),
    },
  ];

  const quickLinks = [
    {
      href: sitePath("/calendar/"), icon: CalendarDays,
      title: text("parent.link_calendar", "School Calendar"),
      text: text("parent.link_calendar_text", "Holidays, events and important dates in the BS calendar."),
    },
    {
      href: sitePath("/notices/"), icon: Megaphone,
      title: text("parent.link_notices", "Notices"),
      text: text("parent.link_notices_text", "The latest announcements from the school office."),
    },
    {
      href: `${sitePath("/notices/")}#alerts`, icon: BellRing,
      title: text("parent.link_alerts", "Notice Alerts"),
      text: text("parent.link_alerts_text", "Get new notices sent to you so nothing is missed."),
    },
    {
      href: sitePath("/downloads/"), icon: Download,
      title: text("parent.link_downloads", "Downloads"),
      text: text("parent.link_downloads_text", "Forms and documents shared by the school."),
    },
    {
      href: sitePath("/fees/"), icon: Wallet,
      title: text("parent.link_fees", "Fee Structure"),
      text: text("parent.link_fees_text", "Published fees for every class, from PlayGroup to Apple 10."),
    },
    {
      href: sitePath("/track-admission/"), icon: Search,
      title: text("parent.link_track", "Track Your Admission"),
      text: text("parent.link_track_text", "Check an admission application with your Tracking ID."),
    },
    {
      href: `${sitePath("/contact/")}#visit`, icon: CalendarCheck,
      title: text("parent.link_visit", "Book A School Visit"),
      text: text("parent.link_visit_text", "Come and see the school, meet the team and ask questions."),
    },
    {
      href: sitePath("/hostel/"), icon: Sparkles,
      title: text("parent.link_hostel", "Apple Hostel"),
      text: text("parent.link_hostel_text", "Hostel seats, facilities, routine and how to reserve."),
    },
  ];

  return (
    <PublicShell crumb="Parent Corner">
      <main id="main-content" tabIndex={-1} className="public-content feat-page">
        <section className="feat-hero">
          <span className="feat-eyebrow">
            <BookOpenCheck size={14} aria-hidden="true" /> {text("parent.eyebrow", "For Our Apple Families")}
          </span>
          <h1>{text("parent.title", "Parent Corner")}</h1>
          <p>
            {text(
              "parent.intro",
              "Homework, class routine, exam schedule and every useful school link — gathered in one place for parents and guardians.",
            )}
          </p>
          <div className="feat-chip-row">
            <span className="feat-chip feat-chip-green">
              {`${text("school.hours_label", "School Hours")}: ${text("school.hours", "Monday–Friday · 9:20 AM – 3:20 PM")}`}
            </span>
            <span className="feat-chip feat-chip-gold">{text("admissions.session_eyebrow", "Admissions Open — Session 2084")}</span>
          </div>
          <div className="feat-actions">
            <a className="feat-btn feat-btn-primary" href={`${sitePath("/notices/")}#alerts`}>
              <BellRing size={16} aria-hidden="true" /> {text("parent.alerts_cta", "Get Notice Alerts")}
            </a>
            <a className="feat-btn feat-btn-ghost" href={telHref}>
              <Phone size={16} aria-hidden="true" /> {`${text("parent.call_office", "Call The School Office")}: ${phone}`}
            </a>
          </div>
        </section>

        <section className="feat-section" aria-labelledby="parent-updates-heading">
          <div className="feat-section-head">
            <span className="feat-eyebrow">{text("parent.updates_eyebrow", "This Term At Apple")}</span>
            <h2 id="parent-updates-heading">{text("parent.updates_title", "Homework, Routine And Exams")}</h2>
            <p>
              {text(
                "parent.updates_intro",
                "These sections are updated by the school office. If a section is still being prepared, the Notices page and the office always have the latest word.",
              )}
            </p>
          </div>
          <div className="feat-grid">
            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <article key={section.key} id={section.id} className={`feat-card ${section.tint}`}>
                  <span className={`feat-card-icon ${section.iconClass}`}>
                    <Icon size={24} aria-hidden="true" />
                  </span>
                  <h3>{section.title}</h3>
                  <TextBlock
                    value={text(section.key, "")}
                    emptyTitle={section.emptyTitle}
                    emptyText={section.emptyText}
                  />
                </article>
              );
            })}
          </div>
        </section>

        <section className="feat-section" aria-labelledby="parent-links-heading">
          <div className="feat-section-head">
            <span className="feat-eyebrow">{text("parent.links_eyebrow", "Quick Links For Parents")}</span>
            <h2 id="parent-links-heading">{text("parent.links_title", "Everything Else In One Tap")}</h2>
          </div>
          <div className="feat-grid feat-grid-4">
            {quickLinks.map((link) => {
              const Icon = link.icon;
              return (
                <a key={link.href} className="feat-link-card" href={link.href}>
                  <Icon size={24} aria-hidden="true" />
                  <b>{link.title}</b>
                  <span>{link.text}</span>
                  <em>
                    {text("parent.open_link", "Open")} <ArrowRight size={14} aria-hidden="true" />
                  </em>
                </a>
              );
            })}
          </div>
        </section>

        <section className="feat-cta-band" aria-labelledby="parent-cta-heading">
          <h2 id="parent-cta-heading">{text("parent.cta_title", "Questions About Your Child's Class?")}</h2>
          <p>
            {text(
              "parent.cta_text",
              "The school office is happy to help with homework, routine, exams, fees and hostel places — call us, or book a visit and talk in person.",
            )}
          </p>
          <div className="feat-actions">
            <a className="feat-btn feat-btn-gold" href={`${sitePath("/contact/")}#visit`}>
              <CalendarCheck size={16} aria-hidden="true" /> {text("parent.link_visit", "Book A School Visit")}
            </a>
            <a className="feat-btn feat-btn-ghost" href={telHref}>
              <Phone size={16} aria-hidden="true" /> {phone}
            </a>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
