"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { sitePath } from "@/lib/paths";
import { useSiteContent } from "@/lib/site-content";
import { parseSeedReviews } from "@/lib/seedReviews";
import StarRating from "@/components/StarRating";

/**
 * Parent & student stories for the homepage / inner pages.
 * Reads the same published testimonials as /testimonials
 * (person_name, person_role, quote, photo_url, rating, sort_order).
 * Hidden completely when there are no published stories.
 */
type Testimonial = {
  id: string;
  person_name: string;
  person_role: string | null;
  quote: string;
  photo_url: string | null;
  rating: number | null;
  created_at?: string | null;
};

export default function TestimonialsSection() {
  const { text } = useSiteContent();
  const [rows, setRows] = useState<Testimonial[]>([]);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    let cancelled = false;
    void supabase
      .from("testimonials")
      .select("id,person_name,person_role,quote,photo_url,rating,created_at")
      .eq("is_published", true)
      .order("sort_order")
      .limit(50)
      .then(
        ({ data }) => {
          if (!cancelled && data) setRows(data as Testimonial[]);
        },
        () => {
          /* Keep the section hidden if stories cannot be loaded. */
        },
      );
    return () => {
      cancelled = true;
    };
  }, []);

  const published = rows.filter((row) => row.quote?.trim() && row.person_name?.trim());
  const seeds = parseSeedReviews(text("reviews.seed", ""));
  const stories = [...published, ...seeds.filter(seed=>!published.some(r=>r.person_name===seed.person_name))].sort((a,b)=>((b.rating??0)-(a.rating??0))||String((b as {created_at?:string}).created_at??"").localeCompare(String((a as {created_at?:string}).created_at??""))).slice(0,5);
  if (!stories.length) return null;

  return (
    <section
      id="reviews" data-preview-anchor="reviews" className="feat-section feat-testimonials"
      aria-labelledby="feat-testimonials-heading"
    >
      <div className="section-heading feat-section-head">
        <span className="eyebrow feat-eyebrow">Voices Of Our Community</span>
        <h2 id="feat-testimonials-heading">What Our Parents Say</h2>
        <p>Real stories from the families who learn and grow with Apple.</p>
      </div>

      <div className="feat-testimonials-grid feat-grid public-cards">
        {stories.map((story) => (
          <article key={story.id} className="feat-card feat-testimonial-card">
            {story.photo_url ? (
              <img
                className="testimonial-avatar feat-testimonial-avatar"
                loading="lazy"
                decoding="async"
                width={400}
                height={400}
                src={story.photo_url}
                alt={story.person_name}
              />
            ) : (
              <span
                className="feat-testimonial-initial"
                aria-hidden="true"
                style={{
                  display: "grid",
                  placeItems: "center",
                  width: 84,
                  height: 84,
                  borderRadius: "50%",
                  background: "#fff3d6",
                  color: "#8a5a00",
                  fontFamily: "Georgia, serif",
                  fontSize: 34,
                  marginBottom: 12,
                }}
              >
                {story.person_name.trim().charAt(0).toUpperCase()}
              </span>
            )}
            <p className="feat-testimonial-quote">“{story.quote}”</p>
            {story.rating ? <StarRating rating={story.rating}/> : null}
            <h3 className="feat-testimonial-name">{story.person_name}</h3>
            {story.person_role ? (
              <span className="notice-tag feat-pill feat-pill-gold feat-testimonial-role">{story.person_role}</span>
            ) : null}
          </article>
        ))}
      </div>

      <p className="feat-testimonials-more">
        <a className="all-link feat-btn feat-btn-ghost" href={sitePath("/testimonials")}>
          See All Reviews
        </a>
      </p>
    </section>
  );
}
