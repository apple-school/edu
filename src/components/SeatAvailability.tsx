"use client";

import { useSiteContent } from "@/lib/site-content";
import { sitePath } from "@/lib/paths";

/**
 * Seat availability for new admission.
 * Site content key: seats.availability — a JSON array, for example:
 *   [{"class":"Playgroup","seats":8,"closed":false},{"class":"One","seats":0,"closed":true}]
 * Classes: Playgroup, Nursery, L.K.G, U.K.G, One, Two, … Ten.
 * When the key is empty or invalid, only the general message is shown —
 * no seat numbers are ever invented here.
 */
const CLASS_ORDER = [
  "Playgroup",
  "Nursery",
  "L.K.G",
  "U.K.G",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
];

type SeatRow = { class: string; seats: number | null; closed: boolean };

function parseSeats(raw: string): SeatRow[] {
  if (!raw.trim()) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const rows: SeatRow[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const record = item as Record<string, unknown>;
      const name = typeof record.class === "string" ? record.class.trim() : "";
      if (!name) continue;
      const seats =
        typeof record.seats === "number" && Number.isFinite(record.seats)
          ? Math.max(0, Math.floor(record.seats))
          : null;
      rows.push({ class: name, seats, closed: record.closed === true });
    }
    const rank = (name: string) => {
      const index = CLASS_ORDER.findIndex(
        (c) => c.toLowerCase() === name.toLowerCase().replace(/^class\s+/i, ""),
      );
      return index === -1 ? CLASS_ORDER.length : index;
    };
    return rows.sort((a, b) => rank(a.class) - rank(b.class));
  } catch {
    return [];
  }
}

function displayName(name: string): string {
  const bare = name.replace(/^class\s+/i, "");
  return /^(one|two|three|four|five|six|seven|eight|nine|ten)$/i.test(bare)
    ? `Class ${bare[0].toUpperCase()}${bare.slice(1).toLowerCase()}`
    : name;
}

export default function SeatAvailability() {
  const { text: txt } = useSiteContent();
  const rows = parseSeats(txt("seats.availability", ""));

  return (
    <section className="feat-section feat-seats" aria-labelledby="feat-seats-heading">
      <div className="section-heading feat-section-head">
        <span className="eyebrow feat-eyebrow">New Admission</span>
        <h2 id="feat-seats-heading">Seat Availability</h2>
        <p>
          Seats Are Limited In Every Class. Please Apply Early, Or Contact The
          School Office To Confirm The Latest Position.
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
                <small className="feat-seat-class">{displayName(row.class)}</small>
                <b aria-hidden="true">{closed ? "Full" : row.seats ?? "Few"}</b>
                {closed ? (
                  <span className="feat-pill feat-pill-red notice-tag">Admission Closed</span>
                ) : row.seats !== null ? (
                  <span
                    className={`feat-pill notice-tag ${row.seats <= 5 ? "feat-pill-gold" : "feat-pill-green"}`}
                  >
                    {row.seats} {row.seats === 1 ? "Seat" : "Seats"} Left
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
            <b>Admission Is Open For The New Session.</b> Some Classes Are
            Already Full, And There Are Few Seats Left In Other Classes.
          </p>
          <p>
            Please Contact The School Office To Ask About Your Child&apos;s
            Class Before You Apply.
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
