/**
 * Shared class list + seat-availability parsing.
 * Site content key: seats.availability — a JSON array, for example:
 *   [{"class":"Playgroup","seats":8,"closed":false},{"class":"One","seats":0,"closed":true}]
 * When the key is empty or invalid, no seat numbers are shown —
 * numbers are never invented here.
 */
export const CLASS_ORDER = [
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

/** Display labels used by the class picker (values submitted stay unchanged). */
export const CLASS_LABELS = [
  "Playgroup",
  "Nursery",
  "L.K.G",
  "U.K.G",
  "Class One",
  "Class Two",
  "Class Three",
  "Class Four",
  "Class Five",
  "Class Six",
  "Class Seven",
  "Class Eight",
  "Class Nine",
  "Class Ten",
];

export type SeatRow = { class: string; seats: number | null; closed: boolean };

const NUMBER_WORDS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/** Canonical key so "Apple 5", "Class Five", "Five" and "5" all match. */
export function canonicalClassKey(name: string): string {
  const cleaned = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (cleaned === "playgroup" || cleaned === "pg") return "playgroup";
  if (cleaned === "nursery") return "nursery";
  if (cleaned === "lkg") return "lkg";
  if (cleaned === "ukg") return "ukg";
  const bare = cleaned.replace(/^(class|apple|grade)/, "");
  const digit = Number(bare);
  if (Number.isInteger(digit) && digit >= 1 && digit <= 10) return NUMBER_WORDS[digit - 1];
  return bare;
}

/** Wing for a class: Apple Seeds = Playgroup–Class One, Apple Stars = Class Two–Ten. */
export function wingForClass(name: string): "Apple Seeds" | "Apple Stars" | null {
  const key = canonicalClassKey(name);
  const index = CLASS_ORDER.findIndex((c) => canonicalClassKey(c) === key);
  if (index === -1) return null;
  return index <= 4 ? "Apple Seeds" : "Apple Stars";
}

/** Friendly display label: "PlayGroup" → "Playgroup", "LKG" → "L.K.G", "Apple 5" → "Class Five". */
export function displayClassLabel(name: string): string {
  const key = canonicalClassKey(name);
  const index = CLASS_ORDER.findIndex((c) => canonicalClassKey(c) === key);
  return index === -1 ? name : CLASS_LABELS[index];
}

export function parseSeats(raw: string): SeatRow[] {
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
        (c) => canonicalClassKey(c) === canonicalClassKey(name),
      );
      return index === -1 ? CLASS_ORDER.length : index;
    };
    return rows.sort((a, b) => rank(a.class) - rank(b.class));
  } catch {
    return [];
  }
}

export function seatRowFor(rows: SeatRow[], className: string): SeatRow | undefined {
  const key = canonicalClassKey(className);
  return rows.find((row) => canonicalClassKey(row.class) === key);
}
