"use client";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Circle, LifeBuoy, RotateCcw } from "lucide-react";
import { PHOTO_PRESETS, presetLabel } from "@/lib/photoPresets";

/**
 * Owner organisation helpers (Slice 3):
 * - StartHereChecklist: first-tasks checklist on the Overview, with
 *   direct links into the right module/editor group. Ticks are saved
 *   in this browser only (localStorage) — no schema change needed.
 * - HelpGuide: the admin handover guide (docs/WEBSITE_ADMIN_HANDOVER.md)
 *   rendered inside the dashboard, with buttons into each area.
 * - QuickGuide: per-module guide text so the banner always matches
 *   the module actually open (previously group-generic).
 * Navigation is delegated to Workspace via onOpen so this file never
 * touches CRUD state.
 */
export type OpenTarget = { group: string; module?: string; editorGroup?: string };
export type OnOpen = (target: OpenTarget) => void;

/* ------------------------------------------------------------------ */
/* Start Here checklist                                                */
/* ------------------------------------------------------------------ */
type StartTask = {
  id: string;
  title: string;
  detail: string;
  actions: { label: string; target: OpenTarget }[];
};

export const START_TASKS: StartTask[] = [
  {
    id: "class-seats",
    title: "Fill Class Seats & Closed Classes",
    detail: "Set how many seats each class has for Session 2084 and mark classes where admission is closed, so families see correct availability.",
    actions: [
      { label: "Seat Availability", target: { group: "Website", editorGroup: "seat-availability" } },
      { label: "Admissions Session", target: { group: "Website", editorGroup: "admissions-session" } },
    ],
  },
  {
    id: "photos",
    title: "Upload Photos By Category",
    detail: "Choose the photo category first (Events, Classroom, Sports & ECA, Apple Hostel, Campus). The right size is set automatically — larger photos are resized for you.",
    actions: [
      { label: "Gallery Albums", target: { group: "Website", module: "gallery_albums" } },
      { label: "Gallery Media", target: { group: "Website", module: "gallery_media" } },
    ],
  },
  {
    id: "notices-calendar",
    title: "Publish Notices & Calendar Events",
    detail: "Post the latest notice for parents and add holidays, exams and school events to the BS calendar.",
    actions: [
      { label: "Notices", target: { group: "Website", module: "notices" } },
      { label: "School Calendar", target: { group: "Calendar" } },
    ],
  },
  {
    id: "fees-payment",
    title: "Check Fees & Payment Details",
    detail: "Confirm fee amounts and the bank / eSewa / Khalti payment details parents use. Wrong payment details send money to the wrong place — check carefully.",
    actions: [
      { label: "Fee Payment Details", target: { group: "Website", editorGroup: "fee-payment" } },
      { label: "Fee Rates", target: { group: "Finance", module: "fee_items" } },
    ],
  },
  {
    id: "hostel-numbers",
    title: "Update Apple Hostel Numbers",
    detail: "Keep total hostel seats and settled students up to date so the website always shows the correct seats left.",
    actions: [
      { label: "Hostel & School Hours", target: { group: "Website", editorGroup: "hostel-hours" } },
      { label: "Hostel Page", target: { group: "Website", editorGroup: "hostel-page" } },
    ],
  },
  {
    id: "approve-reviews",
    title: "Approve Parent Reviews",
    detail: "Reviews sent from the website wait for your approval. Approve genuine reviews; reject spam. Nothing is public until you approve it.",
    actions: [{ label: "Testimonials & Parent Reviews", target: { group: "Website", module: "testimonials" } }],
  },
  {
    id: "check-inquiries",
    title: "Check Admission & Contact Inquiries",
    detail: "New admission inquiries and contact messages appear in the dashboard. Check every school day and update each inquiry's status after you contact the family.",
    actions: [
      { label: "Admission Inquiries", target: { group: "Admissions", module: "admission_inquiries" } },
      { label: "Contact Messages", target: { group: "Admissions", module: "contact_messages" } },
    ],
  },
];

const STORAGE_KEY = "apple-start-here-v1";

export function StartHereChecklist({ onOpen }: { onOpen: OnOpen }) {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setDone(JSON.parse(raw) as Record<string, boolean>);
    } catch { /* private mode etc. — checklist still works for the session */ }
    setLoaded(true);
  }, []);

  function toggle(id: string) {
    setDone((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }

  function reset() {
    setDone({});
    try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
  }

  const doneCount = START_TASKS.filter((t) => done[t.id]).length;
  const allDone = doneCount === START_TASKS.length;

  return (
    <section className="start-here" aria-label="Start Here Owner Checklist">
      <div className="start-here-head">
        <div>
          <h3>Start Here — Owner Checklist</h3>
          <p>
            {allDone
              ? "All first tasks are done. Well done — keep notices, seats and inquiries updated each week."
              : "Do these first tasks in any order. Open each area, finish it, then tick it off."}
          </p>
        </div>
        <div className="start-here-progress">
          <b>{`${doneCount} Of ${START_TASKS.length} Done`}</b>
          <span className="start-here-bar" aria-hidden="true">
            <i style={{ width: `${(doneCount / START_TASKS.length) * 100}%` }} />
          </span>
          {doneCount > 0 && (
            <button type="button" className="start-here-reset" onClick={reset}>
              <RotateCcw size={13} aria-hidden="true" /> Reset Checklist
            </button>
          )}
        </div>
      </div>
      <ol className="start-here-list">
        {START_TASKS.map((task, i) => {
          const isDone = !!done[task.id];
          return (
            <li key={task.id} className={isDone ? "is-done" : ""}>
              <button
                type="button"
                className="start-here-tick"
                aria-pressed={isDone}
                aria-label={`${isDone ? "Mark Not Done" : "Mark Done"}: ${task.title}`}
                onClick={() => toggle(task.id)}
                disabled={!loaded}
              >
                {isDone ? <CheckCircle2 size={24} aria-hidden="true" /> : <Circle size={24} aria-hidden="true" />}
              </button>
              <div className="start-here-body">
                <b>{`${i + 1}. ${task.title}`}</b>
                <p>{task.detail}</p>
                <div className="start-here-actions">
                  {task.actions.map((a) => (
                    <button key={a.label} type="button" onClick={() => onOpen(a.target)}>
                      {a.label} <ArrowRight size={13} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="start-here-note">
        Ticks are saved on this device and browser only.{" "}
        <button type="button" className="start-here-help-link" onClick={() => onOpen({ group: "Help & Guide" })}>
          <LifeBuoy size={13} aria-hidden="true" /> Open The Full Help &amp; Guide
        </button>
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Quick Guide — one entry per module/view                             */
/* ------------------------------------------------------------------ */
const MODULE_GUIDES: Record<string, string> = {
  website_editor: "Choose a group on the left, change the words or numbers, then press Save Changes. Everything is written in plain English — no codes needed.",
  page_builder: "Build custom pages from sections. Save Draft keeps changes private; Publish Page makes them public. Preview on Desktop and Mobile before publishing.",
  site_settings: "Advanced area. To change the school logo the easy way, use Website Editor (Easy) → Logo & School Details. Only edit here if you are sure.",
  site_content: "Advanced area holding raw website text. For everyday wording changes, use Website Editor (Easy) instead — it is safer and grouped by topic.",
  homepage_sections: "Advanced area for homepage section data. To show, hide or reword homepage sections, use Website Editor (Easy) → Homepage.",
  notices: "Add a notice, set its date and category, and publish it. Attach a PDF or image if needed — choose the Notice / Event Image category and it is resized automatically.",
  events: "School events shown on the website. For holidays and the full BS calendar, use Calendar in the left menu.",
  hero_slides: "Homepage top banners. Choose the Hero Banner photo category (1920×1080) — larger photos are resized automatically. Keep titles short.",
  gallery_albums: "Create an album first and choose its category (Events, Classroom, Sports & ECA, Apple Hostel, Campus), then add photos to it. The cover photo category must match the album category.",
  gallery_media: "Add photos or videos to an album. Choose the album first, then the matching photo category — the size is set automatically (1600×1200).",
  staff: "Faculty Directory shown on the Staff page. The site currently shows 40 starter profiles (Principal and Coordinator are real) — replace the starter names with real staff here: add Full Name, Position, Department (Leadership / Apple Seeds / Primary / Secondary / ECA & Sports / Admin & Support), upload a round Staff Portrait photo (800×800, Top/Faces crop), write experience like \"12 Years\" in Qualifications, then Publish. Real published staff appear first automatically; when the real directory is complete, turn off Show Starter Staff Profiles in Website Editor → Staff Profiles.",
  facilities: "Facility cards on the website. Facility Photos are 1600×1000 and resized automatically when you upload.",
  testimonials: "Parent reviews sent from the website wait here for approval — approve genuine reviews, reject spam. Approved reviews appear on the website.",
  download_items: "Documents families can download (forms, calendars, lists). Upload the PDF or document file and give it a clear title.",
  wings: "The school's two wings inside Apple International School: Apple Seeds (Apple Montessori School, Playgroup–Class One) and Apple Stars (Class Two–Ten). Keep the slugs montessori/international so links keep working; Class One belongs to the montessori (Apple Seeds) wing.",
  grades: "Grade levels within each wing. Keep the order correct so classes list from youngest to oldest.",
  admission_inquiries: "Admission inquiries from the website. Open one to see family details and documents, contact the family, then update its status. Check this every school day.",
  contact_messages: "Messages sent from the website contact form. Reply to the family, then mark the message handled. Check this every school day.",
  job_postings: "Vacancies shown on the Careers page. Add the post, requirements and closing date; unpublish when the post is filled.",
  job_applications: "Applications sent for vacancies. CVs are private — open them from the application record; viewing links expire after a few minutes.",
  subjects: "Subjects taught at the school. Teachers are assigned to subjects under Teacher Subject Assignments.",
  teacher_assignments: "Which teacher teaches which subject and grade. Keep this current so teacher workspaces show the right classes.",
  student_records: "Student records for the school office. Keep names, grades and guardian contacts accurate.",
  attendance_records: "Daily student attendance. Choose the date and grade, mark Present / Absent / Late / Leave, then save.",
  homework: "Homework and assignments by grade and subject. Add the task and due date so students and parents can see it.",
  exam_results: "Exam marks by student and subject. Check full marks and marks obtained carefully before saving.",
  fee_items: "Fee rates used by the website fee estimator and office. Changing a rate here changes what families see — confirm amounts first.",
  invoices: "Student invoices. Check the student, amount and due date carefully before saving; unpaid invoices show on the Overview.",
  payments: "Payments received and receipts issued. Record the amount, date and method exactly as received.",
  expense_entries: "School expenses. Record what was bought, the amount and the date; keep receipts with the office.",
  staff_attendance: "Daily staff attendance. Mark each staff member Present / Absent / Late / Leave for the date.",
  profiles: "Staff logins. To create one, enter the person's name and email, choose Teacher, Accountant or Admin, then Send Invitation — they set their own password from the email. Deactivate access when someone leaves.",
  audit_logs: "A read-only record of important dashboard changes (Owner only). Use it to see who changed what and when.",
};

const GROUP_GUIDES: Record<string, { title: string; body: string }> = {
  Overview: {
    title: "Overview",
    body: "Your school at a glance. Work through the Start Here checklist below, then use the left menu — or search above with an everyday word like logo, notice, photo or fee.",
  },
  Calendar: {
    title: "Calendar",
    body: "Choose a date to add or edit an event. Use colours to distinguish holidays, exams and school activities.",
  },
  "Help & Guide": {
    title: "Help & Guide",
    body: "Step-by-step help for every dashboard area. Use the buttons in each section to jump straight to the right place.",
  },
};

export function QuickGuide({ group, moduleKey, moduleTitle }: { group: string; moduleKey: string; moduleTitle?: string }) {
  const groupGuide = GROUP_GUIDES[group];
  const body =
    groupGuide?.body ||
    (moduleKey && MODULE_GUIDES[moduleKey]) ||
    "Choose an area from the left menu. Use the search above to find a page or setting using an everyday word.";
  const title = groupGuide
    ? groupGuide.title
    : moduleKey === "website_editor" ? "Website Editor (Easy)"
    : moduleKey === "page_builder" ? "Visual Page Builder"
    : moduleTitle || group;
  return (
    <section className="dashboard-guide">
      <div>
        <b>{`Quick Guide · ${title}`}</b>
        <p>{body}</p>
      </div>
      <span>Tip: Search with simple words. Your changes are not public until you save or publish.</span>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Help & Guide — handover guide inside the dashboard                  */
/* (source: docs/WEBSITE_ADMIN_HANDOVER.md, kept in sync manually)     */
/* ------------------------------------------------------------------ */
type HelpSection = {
  id: string;
  title: string;
  body: string[];
  actions?: { label: string; target: OpenTarget }[];
  photoTable?: boolean;
};

const HELP_SECTIONS: HelpSection[] = [
  {
    id: "start",
    title: "Start Here — First Tasks",
    body: [
      "New to the dashboard? Open Overview and work through the Start Here checklist: class seats, photos by category, notices and calendar, fees and payment details, Apple Hostel numbers, parent reviews, and admission/contact inquiries. Each task has a button that opens the right place.",
      "To find anything later, use “What do you want to edit?” at the top and type an everyday word such as logo, notice, photo, fee, calendar, staff or gallery.",
    ],
    actions: [{ label: "Open Overview Checklist", target: { group: "Overview" } }],
  },
  {
    id: "website-editor",
    title: "Edit Your Website Easily",
    body: [
      "Website → Website Editor (Easy) is the safe place for everyday changes: homepage words, school hours, Apple Hostel seats, admissions session, About page, ECA, fees and payment details, logo and school details, and social links.",
      "Choose a group on the left, change the words or numbers, then press Save Changes. Unsaved changes are counted for you, and the editor warns before you leave with unsaved work. Content changes go live from the database — no developer or deployment needed.",
      "The Advanced tabs (Homepage Sections, Website Text & Buttons, Logo, Branding & Site Settings) hold raw records. Use them only when the Easy editor does not have what you need.",
    ],
    actions: [
      { label: "Website Editor (Easy)", target: { group: "Website", editorGroup: "homepage" } },
      { label: "Logo & School Details", target: { group: "Website", editorGroup: "branding" } },
    ],
  },
  {
    id: "photos",
    title: "Photos — Choose The Category First",
    body: [
      "Every photo upload works the same way: 1) Choose the photo category, 2) Choose the photo, 3) Upload. The category fixes the display size and larger photos are resized automatically — you can upload any size from a phone or camera.",
      "For gallery photos, create the album and choose its category first (Events & Celebrations, Classroom & Learning, Sports & ECA, Apple Hostel, Campus & Facilities), then add photos with the matching category. If the categories do not match, the upload stops and tells you why.",
      "Use Top (Faces) crop for staff and testimonial portraits so heads are not cut off. Get parent/guardian permission before publishing identifiable student photos, and write meaningful titles.",
    ],
    photoTable: true,
    actions: [
      { label: "Gallery Albums", target: { group: "Website", module: "gallery_albums" } },
      { label: "Hero Slider", target: { group: "Website", module: "hero_slides" } },
    ],
  },
  {
    id: "notices-calendar",
    title: "Notices & School Calendar",
    body: [
      "Publish notices under Website → Notices: title, date, category, message, and an optional PDF or image attachment. Keep the newest, most important notice at the top.",
      "Add holidays, exams and events in Calendar (left menu) using BS dates and colours. Publish important notices in both English and Nepali — dashboard content stays in the language you type it in.",
    ],
    actions: [
      { label: "Notices", target: { group: "Website", module: "notices" } },
      { label: "School Calendar", target: { group: "Calendar" } },
    ],
  },
  {
    id: "admissions",
    title: "Admissions, Contact Messages & Job Applications",
    body: [
      "Check Admissions every school day. New admission inquiries, contact messages and job applications appear in the dashboard — do not rely on email alerts unless they have been set up and tested.",
      "Open an inquiry to see family details and uploaded documents, contact the family, then update its status (for example Contacted, Visit Scheduled, Admitted, Closed). Families quote the tracking ID they received when they phone the office.",
      "Admission documents and CVs are private. Open them from the dashboard record; the viewing link expires after a few minutes.",
    ],
    actions: [
      { label: "Admission Inquiries", target: { group: "Admissions", module: "admission_inquiries" } },
      { label: "Contact Messages", target: { group: "Admissions", module: "contact_messages" } },
      { label: "Job Applications", target: { group: "Admissions", module: "job_applications" } },
    ],
  },
  {
    id: "seats-hostel-fees",
    title: "Class Seats, Apple Hostel & Fees",
    body: [
      "Class seats: Website Editor → Seat Availability sets seats per class and which classes are closed for Session 2084. Admissions Session sets the session wording and class capacity.",
      "Apple Hostel: Website Editor → School Hours & Apple Hostel sets total hostel seats and settled students; seats left is calculated for you. The Hostel Page group edits the hostel page wording.",
      "Fees: Website Editor → Fee Payment holds the bank / eSewa / Khalti details parents pay to — check these character by character. Finance → Fee Estimator Rates holds the fee amounts families see.",
    ],
    actions: [
      { label: "Seat Availability", target: { group: "Website", editorGroup: "seat-availability" } },
      { label: "Apple Hostel Numbers", target: { group: "Website", editorGroup: "hostel-hours" } },
      { label: "Fee Payment Details", target: { group: "Website", editorGroup: "fee-payment" } },
    ],
  },
  {
    id: "reviews",
    title: "Parent Reviews",
    body: [
      "Reviews submitted on the website wait under Website → Testimonials & Parent Reviews. Approve genuine reviews to publish them; reject spam or abusive ones. Nothing from the public appears on the website until you approve it.",
    ],
    actions: [{ label: "Testimonials & Parent Reviews", target: { group: "Website", module: "testimonials" } }],
  },
  {
    id: "staff-accounts",
    title: "Staff Accounts & Roles",
    body: [
      "People → Staff Accounts: enter the staff member's full name and email, choose the access level, then Send Invitation. They receive an email, set their own password, and land in their own workspace. Teacher and Accountant invitees go to their workspace automatically.",
      "Teacher — academic work and assigned teaching tools. Accountant — finance and payment records. Admin — school management and website editing. Owner — full control; only an Owner can assign this role, and Admins cannot create or modify Owner accounts.",
      "Give each person their own login — never share one administrator password. Deactivate access when a staff member leaves. Keep at least two Owners with working logins, and keep the school's GitHub and Supabase accounts under school control, not a personal account.",
    ],
    actions: [{ label: "Staff Accounts", target: { group: "People", module: "profiles" } }],
  },
  {
    id: "page-builder",
    title: "Visual Page Builder & Custom Pages",
    body: [
      "Website → Visual Page Builder builds pages from sections (Hero, Text, Image, Feature Cards, Photo Gallery, Call To Action, Spacer). Drag section cards to reorder, or use the up/down arrows.",
      "Save Draft stores private edits — visitors keep seeing the published version. Publish Page makes edits public. View Live Page opens the published page. Unpublish removes a page from public view but keeps its draft. The Home page cannot be deleted.",
      "For a new page, choose New, enter a title and a lowercase URL slug (letters, numbers, hyphens — for example school-life), add sections, Save Draft, then Publish. Tick “Show this page in website navigation” to list it under the public Resources menu.",
      "The builder is section-based, not a free-form canvas: it cannot add arbitrary HTML/JavaScript/CSS. New block types or structural changes still need a developer and a website deployment.",
    ],
    actions: [{ label: "Visual Page Builder", target: { group: "Website", module: "page_builder" } }],
  },
  {
    id: "passwords",
    title: "Signing In & Forgotten Passwords",
    body: [
      "Authorised Owner/Admin emails register once at the /setup/ page; if email confirmation is on, open the confirmation email before signing in. Staff sign in at /admin/ (Teachers and Accountants are redirected to their workspace; /teacher/ and /accountant/ also work directly).",
      "Forgot a password? Use “Forgot password?” on the staff login. Reset links expire — if a link says invalid or expired, request a new one.",
      "“Account not set up yet” means that email has no staff profile — invite that exact email from People → Staff Accounts. “Access removed” means the account was deactivated; an Owner/Admin must reactivate it.",
    ],
  },
  {
    id: "nepali",
    title: "Nepali Language",
    body: [
      "Visitors switch between English and नेपाली with the language button; the choice is remembered on that device. The switch translates the website's built-in labels.",
      "Notices, fees, staff details and other dashboard content stay in the language typed, so publish important notices in both languages. If you reword a built-in label, its Nepali translation may stop matching — ask a developer to update it.",
    ],
  },
  {
    id: "safety",
    title: "Safety Checklist",
    body: [
      "Before handing access to staff: test an Owner account and a separate Admin account; confirm Teacher/Accountant accounts cannot open website design tools; test Save Draft on a published page (the live page must not change until Publish); test a custom page, navigation visibility and mobile layout.",
      "Only Owner and Admin roles can edit public website content and design. The Audit Log (Owner only) records important dashboard changes.",
      "This guide also lives in the project as docs/WEBSITE_ADMIN_HANDOVER.md for handover printing.",
    ],
    actions: [{ label: "Audit Log", target: { group: "People", module: "audit_logs" } }],
  },
];

export function HelpGuide({ onOpen }: { onOpen: OnOpen }) {
  return (
    <section className="help-guide" aria-label="Help And Guide">
      <div className="module-head">
        <div>
          <span className="eyebrow">Help &amp; Guide</span>
          <h2>Website Admin Guide</h2>
          <p>Everything the Owner/Admin needs, in plain English. Jump to a topic, or open the area directly.</p>
        </div>
      </div>
      <nav className="help-guide-toc" aria-label="Guide Topics">
        {HELP_SECTIONS.map((s) => (
          <a key={s.id} href={`#help-${s.id}`}>{s.title}</a>
        ))}
      </nav>
      {HELP_SECTIONS.map((s) => (
        <article key={s.id} id={`help-${s.id}`} className="help-guide-section">
          <h3>{s.title}</h3>
          {s.body.map((p, i) => <p key={i}>{p}</p>)}
          {s.photoTable && (
            <div className="help-photo-table-wrap">
              <table className="help-photo-table">
                <thead><tr><th>Photo Category</th><th>Default Size</th><th>Used For</th></tr></thead>
                <tbody>
                  {Object.values(PHOTO_PRESETS).map((p) => (
                    <tr key={p.id}><td>{p.label}</td><td>{`${presetLabel(p)}px`}</td><td>{p.guidance}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {s.actions && (
            <div className="start-here-actions">
              {s.actions.map((a) => (
                <button key={a.label} type="button" onClick={() => onOpen(a.target)}>
                  {a.label} <ArrowRight size={13} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </article>
      ))}
    </section>
  );
}
