"use client";

import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, CalendarDays, Eye, GraduationCap, HeartHandshake, Quote, Sparkles, Sprout, Target } from "lucide-react";
import Image from "next/image";
import PublicShell from "@/components/PublicShell";
import { createClient } from "@/lib/supabase/client";
import { sitePath } from "@/lib/paths";
import { brand, wingCopy } from "@/lib/branding";
import { applyDraftSettings } from "@/lib/draft-preview";
import "./about.css";

/**
 * About page, remade to homepage standard (2026-12-28).
 * Leadership is Principal + Coordinator only (owner instruction):
 * the former Chairman message is no longer displayed publicly.
 * Coordinator copy can be set in the CMS via site_content keys
 * about.coordinator.label / about.coordinator.name /
 * about.coordinator.message (or site_settings.coordinator_message);
 * until then a graceful placeholder is shown — no invented names.
 */

type AboutSettings = {
  school_name?: string | null; school_history?: string | null; mission?: string | null;
  vision?: string | null; principal_message?: string | null; principal_name?: string | null;
  coordinator_message?: string | null; coordinator_name?: string | null;
  core_values?: string | null; accreditations?: string | null;
};

export default function About() {
  const [s, setSettings] = useState<AboutSettings | null>(null);
  const [c, setContent] = useState<Record<string, string>>({});
  const txt = (k: string, f: string) => (c[k]?.trim() ? c[k] : f);
  const clean = (v: string | null | undefined, f: string) => (v?.trim() ? v : f);

  useEffect(() => {
    const sb = createClient();
    if (!sb) return;
    void sb.from("site_settings").select("*").eq("id", true).maybeSingle().then(({ data }) => setSettings(applyDraftSettings(data)));
    void sb.from("site_content").select("content_key,value").eq("is_active", true).then(({ data }) => {
      if (data) setContent(Object.fromEntries(data.map((x: { content_key: string; value: string }) => [x.content_key, x.value])));
    });
  }, []);

  const principalName = txt("about.principal.name", s?.principal_name || "Yam Nath Mainali");
  const coordinatorName = txt("about.coordinator.name", s?.coordinator_name || "Dharma Raj Khatiwada");
  const coordinatorMessage = txt(
    "about.coordinator.message",
    clean(s?.coordinator_message, "Our coordinator's message will be shared here soon."),
  );
  const principalPhoto = txt("about.principal.photo", "");
  const coordinatorPhoto = txt("about.coordinator.photo", "");
  const coreValues = clean(s?.core_values, "Respect · Responsibility · Curiosity · Creativity · Compassion · Excellence")
    .split(/[·|,]/).map((v) => v.trim()).filter(Boolean);
  const affiliations = s?.accreditations?.trim() ? s.accreditations : "";
  const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

  return (
    <PublicShell crumb="About Us">
      <main id="main-content" tabIndex={-1} className="public-content about-page">
        <section className="about-hero">
          <div>
            <span className="eyebrow">
              <Sparkles size={14} aria-hidden="true" /> {txt("about.hero.eyebrow", "About Our School")}
            </span>
            <h1>{clean(s?.school_name, "Apple International School")}</h1>
            <p className="about-motto">{txt("school.motto", brand.motto)}</p>
            <p>
              {clean(s?.school_history, "Apple International School is committed to nurturing confident, capable and compassionate learners.")}
            </p>
            <div className="about-actions">
              <a className="primary-btn" href={sitePath("/admissions")}>
                Explore Admissions <ArrowRight size={16} aria-hidden="true" />
              </a>
              <a className="text-btn" href={sitePath("/calendar")}>
                <CalendarDays size={16} aria-hidden="true" /> School Calendar
              </a>
            </div>
            <div className="hero-proof about-proof">
              <span><b>Seeds &amp; Stars</b><small>Two Wings</small></span>
              <span><b>PG–10</b><small>Learning Journey</small></span>
              <span><b>One</b><small>Apple Family</small></span>
            </div>
          </div>
          <figure className="about-visual">
            <Image
              src={sitePath("/images/welcome-banner.webp")}
              alt="Welcome to Apple — apple mascots in school uniform with grades from Playgroup to Ten"
              width={1920}
              height={480}
              fetchPriority="high"
              decoding="async"
            />
            <figcaption>One Apple Family · Apple Seeds &amp; Apple Stars</figcaption>
          </figure>
        </section>

        <section className="about-values" aria-label="What we stand for">
          <div>
            <BookOpen aria-hidden="true" />
            <span>01 · Purpose</span>
            <h2>{txt("about.values.purpose_title", "Learning With Meaning.")}</h2>
            <p>{txt("about.values.purpose_text", "Strong foundations, curiosity and confidence at every stage.")}</p>
          </div>
          <div>
            <HeartHandshake aria-hidden="true" />
            <span>02 · Belonging</span>
            <h2>{txt("about.values.belonging_title", "Every Child Matters.")}</h2>
            <p>{txt("about.values.belonging_text", "A caring partnership between students, families and educators.")}</p>
          </div>
          <div>
            <GraduationCap aria-hidden="true" />
            <span>03 · Possibility</span>
            <h2>{txt("about.values.future_title", "Ready For Tomorrow.")}</h2>
            <p>{txt("about.values.future_text", "Character, creativity and practical skills for life.")}</p>
          </div>
        </section>

        <div className="about-section-heading">
          <span className="eyebrow">{txt("about.foundation.eyebrow", "Our Foundation")}</span>
          <h2>{txt("about.foundation.title", "What Guides Us Every Day")}</h2>
        </div>
        <div className="public-cards">
          <article className="about-foundation-card">
            <Target aria-hidden="true" />
            <h2>{txt("about.mission.title", "Our Mission")}</h2>
            <p>{clean(s?.mission, "To provide meaningful learning that develops knowledge, character and confidence.")}</p>
          </article>
          <article className="about-foundation-card">
            <Eye aria-hidden="true" />
            <h2>{txt("about.vision.title", "Our Vision")}</h2>
            <p>{clean(s?.vision, "To inspire lifelong learners who contribute positively to their communities.")}</p>
          </article>
        </div>

        <div className="about-section-heading">
          <span className="eyebrow">{wingCopy(txt("about.wings.eyebrow", "Apple Seeds & Apple Stars"))}</span>
          <h2>{wingCopy(txt("about.wings.title", "One Family. Two Wings To Grow In."))}</h2>
        </div>
        <div className="public-cards about-wings">
          <article>
            <Sprout aria-hidden="true" />
            <h2>{wingCopy(txt("about.wings.montessori.title", "Apple Seeds"))}</h2>
            <span className="about-grade-chip">Apple Montessori School · Playgroup – Class One</span>
            <p>{txt("about.wings.montessori.text", "Apple Montessori School, inside Apple International School — a warm, playful and nurturing environment where young children learn through play, exploration and hands-on discovery.")}</p>
            <a href={sitePath("/wings/montessori")}>Discover Apple Seeds <ArrowRight size={15} aria-hidden="true" /></a>
          </article>
          <article>
            <GraduationCap aria-hidden="true" />
            <h2>{wingCopy(txt("about.wings.international.title", "Apple Stars"))}</h2>
            <span className="about-grade-chip">Class Two – Class Ten</span>
            <p>{txt("about.wings.international.text", "A structured, inspiring academic environment that develops knowledge, critical thinking, creativity, leadership and future-ready skills.")}</p>
            <a href={sitePath("/wings/international")}>Discover Apple Stars <ArrowRight size={15} aria-hidden="true" /></a>
          </article>
        </div>

        <div className="about-section-heading">
          <span className="eyebrow">{txt("about.leadership.eyebrow", "A Message To Our Community")}</span>
          <h2>{txt("about.leadership.title", "Leadership That Puts Learners First")}</h2>
        </div>
        <div className="leadership-grid">
          <article>
            <div className="about-leader-head">
              {principalPhoto
                /* eslint-disable-next-line @next/next/no-img-element -- owner-uploaded portrait */
                ? <img className="about-leader-photo" src={principalPhoto} alt={`Portrait of ${principalName}, Principal`} />
                : <span className="about-leader-photo about-leader-initials is-principal" aria-hidden="true">{initials(principalName)}</span>}
              <div>
                <span className="eyebrow">{txt("about.principal.label", "Principal's Message")}</span>
                <h2>{principalName}</h2>
                <span className="about-leader-role">Principal</span>
              </div>
            </div>
            <Quote className="about-quote-icon" aria-hidden="true" />
            <p>{clean(s?.principal_message, "We work in partnership with families to make learning purposeful, safe and inspiring.")}</p>
          </article>
          <article>
            <div className="about-leader-head">
              {coordinatorPhoto
                /* eslint-disable-next-line @next/next/no-img-element -- owner-uploaded portrait */
                ? <img className="about-leader-photo" src={coordinatorPhoto} alt={`Portrait of ${coordinatorName}, Coordinator`} />
                : <span className="about-leader-photo about-leader-initials is-coordinator" aria-hidden="true">{initials(coordinatorName)}</span>}
              <div>
                <span className="eyebrow">{txt("about.coordinator.label", "Coordinator's Message")}</span>
                <h2>{coordinatorName}</h2>
                <span className="about-leader-role">Coordinator</span>
              </div>
            </div>
            <Quote className="about-quote-icon" aria-hidden="true" />
            <p>{coordinatorMessage}</p>
          </article>
        </div>

        <section className={`about-bottom-grid${affiliations ? "" : " is-single"}`}>
          <article>
            <span className="eyebrow">{txt("about.values.label", "Our Core Values")}</span>
            <h2>{txt("about.values.heading", "Values That Shape Character")}</h2>
            <ul className="about-value-chips">{coreValues.map((v) => <li key={v}>{v}</li>)}</ul>
          </article>
          {affiliations && (
          <article>
            <span className="eyebrow">{txt("about.affiliations.label", "Affiliations")}</span>
            <h2>{txt("about.affiliations.heading", "Our School Community")}</h2>
            <p>{affiliations}</p>
          </article>
          )}
        </section>
      </main>
    </PublicShell>
  );
}
