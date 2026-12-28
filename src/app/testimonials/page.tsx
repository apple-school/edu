"use client";
import PublicShell from "@/components/PublicShell";
import { useSiteContent } from "@/lib/site-content";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import ListSkeleton from "@/components/ListSkeleton";
import ReviewForm from "@/components/ReviewForm";
import { ChipPicker } from "@/components/ChipPicker";
import StarRating from "@/components/StarRating";
import { parseSeedReviews } from "@/lib/seedReviews";
type Review = { id: string; person_name: string; person_role?: string | null; quote: string; photo_url?: string | null; rating?: number | null; created_at?: string | null };
export default function Testimonials() {
  const { text: txt } = useSiteContent();
  const [rows, setRows] = useState<Review[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [sort, setSort] = useState<"highest" | "newest">("highest");
  useEffect(() => {
    const sb = createClient();
    if (!sb) { setLoaded(true); return; }
    void sb.from("testimonials").select("*").eq("is_published", true).order("created_at", { ascending: false })
      .then(({ data }) => { setRows((data ?? []) as Review[]); setLoaded(true); }, () => setLoaded(true));
  }, []);
  const all = useMemo(() => {
    const seeds = parseSeedReviews(txt("reviews.seed", "")).filter((seed) => !rows.some((r) => r.person_name === seed.person_name));
    return [...rows, ...seeds].sort((a, b) => sort === "highest"
      ? ((b.rating ?? 0) - (a.rating ?? 0)) || String(b.created_at ?? "").localeCompare(String(a.created_at ?? ""))
      : String(b.created_at ?? "").localeCompare(String(a.created_at ?? "")) || ((b.rating ?? 0) - (a.rating ?? 0)));
  }, [rows, txt, sort]);
  const rated = all.filter((r) => r.rating);
  const average = rated.length ? rated.reduce((sum, r) => sum + (r.rating ?? 0), 0) / rated.length : 0;
  const distribution = [5, 4, 3, 2, 1].map((star) => ({ star, count: rated.filter((r) => Math.round(r.rating ?? 0) === star).length }));
  return (
    <PublicShell crumb="Stories">
      <main id="main-content" tabIndex={-1} className="public-content feat-page">
        <span className="eyebrow">{txt("testimonials.eyebrow", "Voices Of Our Community")}</span>
        <h1>{txt("testimonials.title", "Parent Reviews And Stories")}</h1>
        {rated.length > 0 && (
          <section className="feat-card" aria-label="Review Summary" style={{ marginBottom: 24 }}>
            <h2>{`Average Rating ${average.toFixed(1)} Out Of 5`}</h2>
            <StarRating rating={Math.round(average * 2) / 2} />
            <p>{`Based on ${rated.length} parent reviews`}</p>
            <div>{distribution.map(({ star, count }) => (
              <div key={star} style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <span>{`${star} Stars`}</span>
                <span style={{ flex: 1, height: 10, background: "#f3e2c7", borderRadius: 999, overflow: "hidden" }}>
                  <span style={{ display: "block", height: "100%", width: `${rated.length ? (count / rated.length) * 100 : 0}%`, background: "#e69a00" }} />
                </span>
                <span>{count}</span>
              </div>))}
            </div>
            <ChipPicker
              legend="Sort Reviews"
              name="review-sort"
              value={sort}
              onChange={(value) => setSort(value as "highest" | "newest")}
              options={[
                { value: "highest", label: "Highest Rated First" },
                { value: "newest", label: "Newest First" },
              ]}
            />
          </section>
        )}
        <div className="public-cards">
          {all.map((r) => (
            <article key={r.id}>
              {r.photo_url && <img className="testimonial-avatar" loading="lazy" decoding="async" width={400} height={400} src={r.photo_url} alt={r.person_name} />}
              <h2>{r.person_name}</h2>
              {r.person_role && <span className="notice-tag">{r.person_role}</span>}
              {r.rating ? <p><StarRating rating={r.rating} /></p> : null}
              <p>“{r.quote}”</p>
            </article>
          ))}
        </div>
        {loaded && !all.length && (<div className="feat-empty" role="status"><b>Parent Reviews Coming Soon</b><p>Approved parent reviews will appear here. Please check back soon.</p></div>)}
        {!loaded && <ListSkeleton />}
        <ReviewForm />
      </main>
    </PublicShell>
  );
}
