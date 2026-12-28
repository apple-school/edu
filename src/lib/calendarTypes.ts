/**
 * Admin-manageable calendar entry types.
 *
 * Stored as JSON in the EXISTING site_content table under the key
 * "calendar.entry_types" (no schema change):
 *   [{ "id": "exam", "label_en": "Examination",
 *      "label_ne": "परीक्षा", "colour": "#d97706" }, ...]
 *
 * Owners/Admins edit the list from Dashboard → Calendar →
 * "Manage Entry Types" (or Website Editor → Calendar Entry Types).
 * When the row is missing/invalid the defaults below are used, so the
 * calendar always works. Existing entries keep working: their stored
 * day_type / category value is matched to a type id, with legacy
 * aliases mapped (see LEGACY_ALIASES), and unknown values still
 * display with a readable label and fallback colour.
 */
export type CalendarEntryType = {
  id: string;
  label_en: string;
  label_ne: string;
  colour: string;
};

export const CALENDAR_TYPES_KEY = "calendar.entry_types";

export const DEFAULT_CALENDAR_TYPES: CalendarEntryType[] = [
  { id: "holiday", label_en: "Public / School Holiday", label_ne: "सार्वजनिक / विद्यालय बिदा", colour: "#dc2626" },
  { id: "event", label_en: "School Event", label_ne: "विद्यालय कार्यक्रम", colour: "#16a34a" },
  { id: "exam", label_en: "Examination", label_ne: "परीक्षा", colour: "#d97706" },
  { id: "ptm", label_en: "Parent–Teacher Meeting", label_ne: "अभिभावक–शिक्षक बैठक", colour: "#2563eb" },
  { id: "sports", label_en: "Sports", label_ne: "खेलकुद", colour: "#0891b2" },
  { id: "cultural", label_en: "Cultural Programme", label_ne: "सांस्कृतिक कार्यक्रम", colour: "#9333ea" },
  { id: "meeting", label_en: "Meeting", label_ne: "बैठक", colour: "#4f46e5" },
  { id: "working_day", label_en: "Working Day", label_ne: "कार्य दिन", colour: "#64748b" },
];

/** Old stored values that should resolve to a current type id. */
const LEGACY_ALIASES: Record<string, string> = {
  public_holiday: "holiday",
  school_holiday: "holiday",
  holidays: "holiday",
  events: "event",
  school_event: "event",
  examination: "exam",
  exams: "exam",
  test: "exam",
  parent_teacher_meeting: "ptm",
  parent_meeting: "ptm",
  cultural_programme: "cultural",
  cultural_program: "cultural",
  festival: "cultural",
  culture: "cultural",
  sport: "sports",
  workingday: "working_day",
  work_day: "working_day",
};

export const slugifyTypeId = (label: string) =>
  label.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40) || "type";

export const normalizeTypeId = (value: string | null | undefined) => {
  const raw = String(value ?? "").toLowerCase().trim().replace(/[\s-]+/g, "_");
  return LEGACY_ALIASES[raw] ?? raw;
};

const isHex = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v);

/** Parse the stored JSON; fall back to defaults on anything unusable. */
export function parseCalendarTypes(raw: string | null | undefined): CalendarEntryType[] {
  if (!raw) return DEFAULT_CALENDAR_TYPES;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_CALENDAR_TYPES;
    const seen = new Set<string>();
    const types: CalendarEntryType[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const row = item as Record<string, unknown>;
      const id = normalizeTypeId(typeof row.id === "string" ? row.id : "");
      const label_en = String(row.label_en ?? "").trim();
      if (!id || !label_en || seen.has(id)) continue;
      seen.add(id);
      types.push({
        id,
        label_en,
        label_ne: String(row.label_ne ?? "").trim(),
        colour: isHex(row.colour) ? row.colour : isHex(row.color) ? row.color : "#64748b",
      });
    }
    return types.length ? types : DEFAULT_CALENDAR_TYPES;
  } catch {
    return DEFAULT_CALENDAR_TYPES;
  }
}

export const serializeCalendarTypes = (types: CalendarEntryType[]) => JSON.stringify(types);

/** Resolve a stored entry value to its type, synthesising one for legacy/unknown values. */
export function resolveCalendarType(types: CalendarEntryType[], value: string | null | undefined): CalendarEntryType {
  const id = normalizeTypeId(value) || "event";
  const found = types.find((t) => t.id === id);
  if (found) return found;
  const fallback = DEFAULT_CALENDAR_TYPES.find((t) => t.id === id);
  if (fallback) return fallback;
  return {
    id,
    label_en: id.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    label_ne: "",
    colour: "#64748b",
  };
}
