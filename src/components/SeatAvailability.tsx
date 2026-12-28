"use client";

import { useSiteContent } from "@/lib/site-content";
import { sitePath } from "@/lib/paths";
import { displayClassLabel, parseSeats } from "@/lib/seats";

export default function SeatAvailability() {
  const { text: txt } = useSiteContent();
  const rows = parseSeats(txt("seats.availability", ""));

  return (
    <section className="feat-section feat-seats" aria-labelledby="feat-seats-heading">
      <div className="section-heading feat-section-head">
        <span className="eyebrow feat-eyebrow">New Admission</span>
        <h2 id="feat-seats-heading">Seat Availability</h2>
        <p>
          Seats are limited in every class. Please apply early, or contact the
          school office to confirm the latest position.
        </p>
      </div>

      {rows.length ? (
        <ul className="feat-seat-chips" style={{ listStyle: "none", padding: 0 }}>
          {rows.map((row) => {
            const closed = row.closed || row.seats === 0;
            return (
              <li
                key={row.class}
                className={`feat-seat-chip ${closed ? "feat-seat-chip-full" : "feat-seat-chip-left"}`}
              >
                <small className="feat-seat-class">{displayClassLabel(row.class)}</small>
                <b aria-hidden="true">{closed ? "Full" : row.seats ?? "Few"}</b>
                {closed ? (
                  <span className="feat-pill feat-pill-red notice-tag">Admission Closed</span>
                ) : row.seats !== null ? (
                  <span
                    className={`feat-pill notice-tag ${row.seats <= 5 ? "feat-pill-gold" : "feat-pill-green"}`}
                  >
                    {`${row.seats} ${row.seats === 1 ? "Seat" : "Seats"} Left`}
                  </span>
                ) : (
                  <span className="feat-pill feat-pill-green notice-tag">Few Seats Left</span>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="feat-seats-empty feat-empty public-article" role="status">
          <p>
            <b>Admission is open for the new session.</b> Some classes are
            already full, and there are few seats left in other classes.
          </p>
          <p>
            Please contact the school office to ask about your child&apos;s
            class before you apply.
          </p>
        </div>
      )}

      <p className="feat-seats-actions feat-actions">
        <a className="primary-btn feat-btn feat-btn-primary" href={sitePath("/admissions")}>
          Apply For Admission
        </a>{" "}
        <a className="outline-btn all-link feat-btn feat-btn-ghost" href={sitePath("/contact")}>
          Ask The School Office
        </a>
      </p>
    </section>
  );
}
