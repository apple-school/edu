"use client";
import PublicShell from "@/components/PublicShell";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { sitePath } from "@/lib/paths";
import { useSiteContent } from "@/lib/site-content";
import { resolveWing, wingCopy } from "@/lib/branding";

/**
 * Wing detail page. Legacy slugs stay in the URL (/wings/montessori =
 * Apple Seeds PG–1, /wings/international = Apple Stars 2–10) so existing
 * links and database rows keep working; display names come from
 * resolveWing(), which maps legacy stored names to Seeds/Stars.
 */
export default function WingDetail({ slug }: { slug: string }) {
  const { text: txt } = useSiteContent();
  const [record, setRecord] = useState<{ name?: string; description?: string } | null>(null);
  useEffect(() => {
    const sb = createClient();
    if (!sb) return;
    void sb.from("wings").select("name,description").eq("slug", slug).maybeSingle()
      .then(({ data }) => setRecord(data), () => undefined);
  }, [slug]);
  const wing = resolveWing(slug, record);
  return (
    <PublicShell crumb={wing.name}>
      <main id="main-content" tabIndex={-1} className="public-content">
        <span className="eyebrow">{wingCopy(txt("home.wings.eyebrow", "Apple Seeds & Apple Stars"))}</span>
        <h1>{wing.name}</h1>
        <p className="wing-subtitle">{`${wing.subtitle} · ${wing.range}`}</p>
        <p>{wing.description}</p>
        <div className="grade-list public-grade-list">
          {wing.grades.map((name) => <b key={name}>{name}</b>)}
        </div>
        <p>{txt("wings.detail_text", "Our curriculum, teaching approach and co-curricular programmes are designed to help each learner build confidence, capability and a lifelong love of learning.")}</p>
        <a className="primary-btn" href={sitePath("/admissions")}>{`${txt("home.admission.button", "Apply For Admission")} →`}</a>
      </main>
    </PublicShell>
  );
}
