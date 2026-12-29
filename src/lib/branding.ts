export const brand = {
  name: "Apple International School",
  motto: "Education For Fruitful Life",
  location: "Gairigaun, Tinkune, Kathmandu, Nepal",
  mapsUrl: "https://maps.app.goo.gl/TpTEo5ecFe7P6YwM6",
  phones: ["01-4112415", "+977 9861371371"],
  email: "appleschoolkathmandu@gmail.com",
  socials: {
    facebook: "https://www.facebook.com/ourappleourpride/",
    instagram: "https://www.instagram.com/appleinternational.school/",
    tiktok: "https://www.tiktok.com/@appleintl.school",
  },
  colors: {
    apple: "#C00000",
    leaf: "#307030",
    burgundy: "#600000",
    ink: "#171717",
    ivory: "#F7F4EF"
  }
} as const;

/**
 * CMS colour guard: brand colours are used as button/header backgrounds
 * with white text AND as text on cream. A light CMS colour (e.g. pale
 * yellow) would make words invisible, so any colour that cannot reach
 * WCAG AA (4.5:1) against white is darkened until it can. Invalid
 * values fall back to the school default.
 */
export function safeBrandColor(cmsValue: string | null | undefined, fallback: string): string {
  const match = /^#([0-9a-fA-F]{6})$/.exec(String(cmsValue ?? "").trim());
  if (!match) return fallback;
  let [r, g, b] = [0, 2, 4].map((i) => parseInt(match[1].slice(i, i + 2), 16));
  const luminance = () => {
    const f = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  // Contrast vs white = 1.05 / (L + 0.05); require >= 4.5.
  for (let i = 0; i < 40 && 1.05 / (luminance() + 0.05) < 4.5; i++) {
    r = Math.floor(r * 0.88); g = Math.floor(g * 0.88); b = Math.floor(b * 0.88);
  }
  const hex = (c: number) => c.toString(16).padStart(2, "0");
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

/** CMS maps link wins when it is a valid https URL; otherwise the school default. */
export function mapsHref(cmsValue?: string | null): string {
  const value = String(cmsValue ?? "").trim();
  return /^https:\/\//i.test(value) ? value : brand.mapsUrl;
}

/**
 * School structure (owner-confirmed 2026-12-29):
 * Apple International School is the main school. Inside it,
 * Apple Montessori School (Playgroup–Class One) is "Apple Seeds",
 * and Class Two–Class Ten is "Apple Stars".
 * The legacy slugs "montessori" / "international" are kept so existing
 * URLs (/wings/montessori, /wings/international), database wing rows and
 * grade assignments keep working — only the display names changed.
 */
export const wings = [
  {
    id: "montessori",
    name: "Apple Seeds",
    subtitle: "Apple Montessori School",
    range: "Playgroup – Class One",
    grades: ["Playgroup", "Nursery", "L.K.G", "U.K.G", "Class One"],
    tone: "nurturing",
    kicker: "A Gentle Start. A Strong Foundation.",
    description:
      "Apple Montessori School, inside Apple International School — a warm, playful and nurturing environment where young children learn through play, exploration and hands-on discovery.",
  },
  {
    id: "international",
    name: "Apple Stars",
    subtitle: "Apple International School",
    range: "Class Two – Class Ten",
    grades: ["Class Two", "Class Three", "Class Four", "Class Five", "Class Six", "Class Seven", "Class Eight", "Class Nine", "Class Ten"],
    tone: "academic",
    kicker: "Think Big. Learn Deeply. Lead Forward.",
    description:
      "A structured, inspiring academic environment that develops knowledge, critical thinking, creativity, leadership and future-ready skills.",
  },
] as const;

export type WingSlug = (typeof wings)[number]["id"];

/** Old display names that may still be stored in the CMS / wings table. */
const LEGACY_WING_NAMES = new Set([
  "apple montessori",
  "apple montessori school",
  "apple international",
  "apple international school",
  "montessori",
  "international",
]);

/**
 * Resolve a wing record (possibly from the database, with legacy names or
 * grade assignments) to the current Seeds/Stars display values. A genuinely
 * custom name/description set by the owner is respected; legacy names and
 * empty descriptions fall back to the canonical wing copy, and the grade
 * list always follows the owner-confirmed PG–1 / 2–10 split.
 */
export function resolveWing(
  slug: string,
  record?: { name?: string | null; description?: string | null } | null,
) {
  const base = wings.find((w) => w.id === slug) ?? wings[0];
  const dbName = String(record?.name ?? "").trim();
  const dbDescription = String(record?.description ?? "").trim();
  return {
    ...base,
    slug: base.id,
    name: dbName && !LEGACY_WING_NAMES.has(dbName.toLowerCase()) ? dbName : base.name,
    description: dbDescription || base.description,
    grades: [...base.grades],
  };
}

/** Stale CMS copy guard: known pre-rename defaults render as the new copy. */
const STALE_WING_COPY: Record<string, string> = {
  "our learning pathways": "Apple Seeds & Apple Stars",
  "one family. two unique wings.": "One Family. Two Wings To Grow In.",
  "our wings": "Seeds & Stars",
  "explore our wings": "Explore Seeds & Stars",
  "apple montessori school": "Apple Seeds",
  "apple montessori": "Apple Seeds",
  "apple international school": "Apple Stars",
  "apple international": "Apple Stars",
};

export function wingCopy(value: string): string {
  return STALE_WING_COPY[value.trim().toLowerCase()] ?? value;
}
