"use client";

import { useSiteContent } from "@/lib/site-content";

/**
 * Exam / achievement highlights. Hidden completely until the office
 * publishes highlights — nothing is invented here.
 * Site content keys:
 *  - results.title       heading (default: Our Results)
 *  - results.year        session label, e.g. "2083 B.S." (optional)
 *  - results.highlights  one highlight per line; empty = section hidden
 */
export default function ResultsSection() {
  const { text: txt } = useSiteContent();
  const highlights = txt("results.highlights", "")
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\s•\-*·]+/, "").trim())
    .filter(Boolean);

  if (!highlights.length) return null;

  const title = txt("results.title", "Our Results");
  const year = txt("results.year", "").trim();

  return (
    <section className="feat-section feat-results" aria-labelledby="feat-results-heading">
      <div className="section-heading feat-section-head">
        <span className="eyebrow feat-eyebrow">Proud Moments</span>
        <h2 id="feat-results-heading">{title}</h2>
        {year ? (
          <p>
            <span className="notice-tag feat-pill feat-pill-gold feat-results-year">{year}</span>
          </p>
        ) : null}
      </div>
      <ul className="feat-results-grid feat-grid public-cards" style={{ listStyle: "none", padding: 0 }}>
        {highlights.map((highlight, index) => (
          <li
            key={`${index}-${highlight}`}
            className="feat-card feat-result-card"
            style={{
              background: "#fff",
              border: "2px solid #f6e7cf",
              borderRadius: 20,
              padding: "22px 24px",
              display: "flex",
              gap: 14,
              alignItems: "flex-start",
            }}
          >
            <span
              className="feat-result-star"
              aria-hidden="true"
              style={{ color: "#e69a00", fontSize: 22, lineHeight: 1.2 }}
            >
              ★
            </span>
            <p style={{ margin: 0, lineHeight: 1.7 }}>{highlight}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
