"use client";

import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, CalendarDays, GraduationCap, HeartHandshake, Sparkles, Sprout } from "lucide-react";
import Image from "next/image";
import PublicShell from "@/components/PublicShell";
import { createClient } from "@/lib/supabase/client";
import { sitePath } from "@/lib/paths";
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
  const txt = (k: string, f: string) => c[k] || f;

  useEffect(() => {
    const sb = createClient();
    if (!sb) return;
    void sb.from("site_settings").select("*").eq("id", true).maybeSingle().then(({ data }) => setSettings(data));
    void sb.from("site_content").select("content_key,value").eq("is_active", true).then(({ data }) => {
      if (data) setContent(Object.fromEntries(data.map((x: { content_key: string; value: string }) => [x.content_key, x.value])));
    });
  }, []);

  const principalName = txt("about.principal.name", s?.principal_name ?? "");
  const coordinatorName = txt("about.coordinator.name", s?.coordinator_name ?? "");
  const coordinatorMessage = txt(
    "about.coordinator.message",
    s?.coordinator_message ?? "Our coordinator's message will be shared here soon.",
  );

  return (
    <PublicShell crumb="About us">
      <main id="main-content" className="public-content about-page">
        <section className="about-hero">
          <div>
            <span className="eyebrow">
              <Sparkles size={14} aria-hidden="true" /> {txt("about.hero.eyebrow", "ABOUT OUR SCHOOL")}
            </span>
            <h1>{s?.school_name ?? "Apple International School"}</h1>
            <p>
              {s?.school_history ??
                "Apple International School is committed to nurturing confident, capable and compassionate learners."}
            </p>
            <div className="about-actions">
              <a className="primary-btn" href={sitePath("/admissions")}>
                Explore admissions <ArrowRight size={16} aria-hidden="true" />
              </a>
              <a className="text-btn" href={sitePath("/calendar")}>
                <CalendarDays size={16} aria-hidden="true" /> School calendar
              </a>
            </div>
            <div className="hero-proof about-proof">
              <span><b>Two</b><small>learning pathways</small></span>
              <span><b>PG–10</b><small>learning journey</small></span>
              <span><b>One</b><small>Apple family</small></span>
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
            <figcaption>One Apple family · Two learning pathways</figcaption>
          </figure>
        </section>

        <section className="about-values" aria-label="What we stand for">
          <div>
            <BookOpen aria-hidden="true" />
            <span>01 / PURPOSE</span>
            <h2>{txt("about.values.purpose_title", "Learning with meaning.")}</h2>
            <p>{txt("about.values.purpose_text", "Strong foundations, curiosity and confidence at every stage.")}</p>
          </div>
          <div>
            <HeartHandshake aria-hidden="true" />
            <span>02 / BELONGING</span>
            <h2>{txt("about.values.belonging_title", "Every child matters.")}</h2>
            <p>{txt("about.values.belonging_text", "A caring partnership between students, families and educators.")}</p>
          </div>
          <div>
            <GraduationCap aria-hidden="true" />
            <span>03 / POSSIBILITY</span>
            <h2>{txt("about.values.future_title", "Ready for tomorrow.")}</h2>
            <p>{txt("about.values.future_text", "Character, creativity and practical skills for life.")}</p>
          </div>
        </section>

        <div className="about-section-heading">
          <span className="eyebrow">{txt("about.foundation.eyebrow", "OUR FOUNDATION")}</span>
          <h2>{txt("about.foundation.title", "What guides us every day")}</h2>
        </div>
        <div className="public-cards">
          <article>
            <h2>{txt("about.mission.title", "Our mission")}</h2>
            <p>{s?.mission ?? "To provide meaningful learning that develops knowledge, character and confidence."}</p>
          </article>
          <article>
            <h2>{txt("about.vision.title", "Our vision")}</h2>
            <p>{s?.vision ?? "To inspire lifelong learners who contribute positively to their communities."}</p>
          </article>
        </div>

        <div className="about-section-heading">
          <span className="eyebrow">{txt("about.wings.eyebrow", "OUR LEARNING PATHWAYS")}</span>
          <h2>{txt("about.wings.title", "One family. Two unique wings.")}</h2>
        </div>
        <div className="public-cards about-wings">
          <article>
            <Sprout aria-hidden="true" />
            <h2>Apple Montessori School</h2>
            <p>A warm, playful and nurturing environment where young children build confidence through exploration, purposeful play and hands-on discovery.</p>
            <a href={sitePath("/wings/montessori")}>Discover this wing <ArrowRight size={15} aria-hidden="true" /></a>
          </article>
          <article>
            <GraduationCap aria-hidden="true" />
            <h2>Apple International School</h2>
            <p>A structured, inspiring academic environment that develops knowledge, critical thinking, creativity, leadership and future-ready skills.</p>
            <a href={sitePath("/wings/international")}>Discover this wing <ArrowRight size={15} aria-hidden="true" /></a>
          </article>
        </div>

        <div className="about-section-heading">
          <span className="eyebrow">{txt("about.leadership.eyebrow", "A MESSAGE TO OUR COMMUNITY")}</span>
          <h2>{txt("about.leadership.title", "Leadership that puts learners first")}</h2>
        </div>
        <div className="leadership-grid">
          <article>
            <span className="eyebrow">{txt("about.principal.label", "PRINCIPAL'S MESSAGE")}</span>
            {principalName && <h2>{principalName}</h2>}
            <p>{s?.principal_message ?? "We work in partnership with families to make learning purposeful, safe and inspiring."}</p>
          </article>
          <article>
            <span className="eyebrow">{txt("about.coordinator.label", "COORDINATOR'S MESSAGE")}</span>
            {coordinatorName && <h2>{coordinatorName}</h2>}
            <p>{coordinatorMessage}</p>
          </article>
        </div>

        <section className="about-bottom-grid">
          <article>
            <span className="eyebrow">{txt("about.values.label", "OUR CORE VALUES")}</span>
            <h2>{txt("about.values.heading", "Values that shape character")}</h2>
            <p>{s?.core_values ?? "Respect · Responsibility · Curiosity · Creativity · Compassion · Excellence"}</p>
          </article>
          <article>
            <span className="eyebrow">{txt("about.affiliations.label", "AFFILIATIONS")}</span>
            <h2>{txt("about.affiliations.heading", "Our school community")}</h2>
            <p>{s?.accreditations ?? "Please contact the school office for current affiliation and accreditation information."}</p>
          </article>
        </section>
      </main>
    </PublicShell>
  );
}
