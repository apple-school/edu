/**
 * Draft preview for the Website Editor.
 *
 * Why Preview used to show the OLD text: the Preview links simply opened
 * the public page, and the public page reads only SAVED site_content /
 * site_settings / homepage_sections rows from Supabase. Unsaved typing in
 * the editor existed only in React state, so it could never appear.
 *
 * How it works now: clicking Preview in the editor stores the unsaved
 * (dirty) field values in this browser's localStorage and opens the
 * public page with ?preview=draft. Public components merge those local
 * overrides over the saved rows ONLY when that query parameter is
 * present and the draft is fresh (< 30 minutes). Nothing is written to
 * the server, no other visitor can see it, and it contains only the
 * website text/settings the admin is editing — no personal data.
 * The draft is cleared on save, on Exit Preview, and on expiry.
 */
export type DraftContentRow = { value: string; link_url: string | null };
export type DraftSection = { title?: string; description?: string; is_enabled?: boolean };
export type DraftPreviewTarget = { anchor: string; label: string };
export type DraftPreview = {
  ts: number;
  target?: DraftPreviewTarget;
  content: Record<string, DraftContentRow>;
  settings: Record<string, string | boolean | null>;
  social: Record<string, string>;
  sections: Record<string, DraftSection>;
};

export const DRAFT_PREVIEW_KEY = "apple-draft-preview";
export const DRAFT_PREVIEW_TTL_MS = 30 * 60 * 1000;

export function emptyDraft(): DraftPreview {
  return { ts: Date.now(), content: {}, settings: {}, social: {}, sections: {} };
}

export function writeDraftPreview(draft: DraftPreview): boolean {
  try {
    localStorage.setItem(DRAFT_PREVIEW_KEY, JSON.stringify({ ...draft, ts: Date.now() }));
    return true;
  } catch {
    return false; // storage full/blocked — preview falls back to saved site
  }
}

export function clearDraftPreview() {
  try { localStorage.removeItem(DRAFT_PREVIEW_KEY); } catch { /* ignore */ }
}

/** True only when this page was opened as a draft preview. */
export function isDraftPreviewUrl(): boolean {
  try {
    return new URLSearchParams(window.location.search).get("preview") === "draft";
  } catch {
    return false;
  }
}

/**
 * The stored draft, or null. Returns a draft ONLY in preview mode
 * (?preview=draft) so normal visitors — and the admin browsing the
 * public site normally — always see the saved website. Expired drafts
 * are deleted.
 */
export function readDraftPreview(): DraftPreview | null {
  if (typeof window === "undefined" || !isDraftPreviewUrl()) return null;
  try {
    const raw = localStorage.getItem(DRAFT_PREVIEW_KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw) as DraftPreview;
    if (!draft || typeof draft.ts !== "number" || Date.now() - draft.ts > DRAFT_PREVIEW_TTL_MS) {
      clearDraftPreview();
      return null;
    }
    const target =
      draft.target && /^[a-z0-9][a-z0-9_-]*$/i.test(draft.target.anchor ?? "")
        ? { anchor: draft.target.anchor, label: String(draft.target.label ?? "").slice(0, 80) }
        : undefined;
    return {
      ts: draft.ts,
      target,
      content: draft.content ?? {},
      settings: draft.settings ?? {},
      social: draft.social ?? {},
      sections: draft.sections ?? {},
    };
  } catch {
    clearDraftPreview();
    return null;
  }
}

export function draftChangeCount(draft: DraftPreview | null): number {
  if (!draft) return 0;
  return (
    Object.keys(draft.content).length +
    Object.keys(draft.settings).length +
    Object.keys(draft.social).length +
    Object.keys(draft.sections).length
  );
}

export function draftHasChanges(draft: DraftPreview | null): boolean {
  if (!draft) return false;
  return (
    Object.keys(draft.content).length > 0 ||
    Object.keys(draft.settings).length > 0 ||
    Object.keys(draft.social).length > 0 ||
    Object.keys(draft.sections).length > 0
  );
}

/** Merge draft site_content overrides over saved rows (preview only). */
export function applyDraftContent<T extends { value: string; link_url?: string | null }>(
  rows: Record<string, T>,
): Record<string, T> {
  const draft = readDraftPreview();
  if (!draft || !Object.keys(draft.content).length) return rows;
  const next = { ...rows };
  for (const [key, row] of Object.entries(draft.content)) {
    next[key] = { ...(next[key] ?? ({} as T)), value: row.value, link_url: row.link_url } as T;
  }
  return next;
}

/** Plain value/link maps (homepage + PublicShell keep content this way). */
export function applyDraftContentMaps(
  values: Record<string, string>,
  links: Record<string, string>,
): { values: Record<string, string>; links: Record<string, string> } {
  const draft = readDraftPreview();
  if (!draft || !Object.keys(draft.content).length) return { values, links };
  const nextValues = { ...values };
  const nextLinks = { ...links };
  for (const [key, row] of Object.entries(draft.content)) {
    nextValues[key] = row.value;
    if (row.link_url) nextLinks[key] = row.link_url;
    else delete nextLinks[key];
  }
  return { values: nextValues, links: nextLinks };
}

/** Merge draft site_settings + social_links over a saved settings row. */
export function applyDraftSettings<T extends Record<string, unknown>>(row: T | null): T | null {
  const draft = readDraftPreview();
  if (!draft || (!Object.keys(draft.settings).length && !Object.keys(draft.social).length)) return row;
  const base = (row ?? {}) as Record<string, unknown>;
  const social = { ...((base.social_links as Record<string, string> | null) ?? {}) };
  for (const [key, value] of Object.entries(draft.social)) {
    if (value.trim()) social[key] = value.trim();
    else delete social[key];
  }
  return { ...base, ...draft.settings, social_links: social } as unknown as T;
}

/** Merge draft homepage_sections overrides over saved section rows. */
export function applyDraftSections<T extends { section_key: string; title?: string; content?: { description?: string } & Record<string, unknown>; is_enabled?: boolean }>(
  rows: T[],
): T[] {
  const draft = readDraftPreview();
  if (!draft || !Object.keys(draft.sections).length) return rows;
  const next = rows.map((row) => ({ ...row }));
  for (const [key, section] of Object.entries(draft.sections)) {
    let row = next.find((item) => item.section_key === key);
    if (!row) {
      row = { section_key: key } as T;
      next.push(row);
    }
    if (section.title !== undefined) row.title = section.title;
    if (section.is_enabled !== undefined) row.is_enabled = section.is_enabled;
    if (section.description !== undefined) {
      row.content = { ...(row.content ?? {}), description: section.description };
    }
  }
  return next;
}

/** Preview URL for a public path, preserving any #anchor. */
export function draftPreviewUrl(sitePathFn: (path: string) => string, previewPath: string): string {
  const [path, hash] = previewPath.split("#");
  const base = sitePathFn(path || "/");
  return `${base}${base.includes("?") ? "&" : "?"}preview=draft${hash ? `#${hash}` : ""}`;
}

/**
 * Where an edit lives on the public page, so Preview opens AT the
 * edited place (scroll + "Edited Here" highlight), not at the top.
 * Anchors match section ids / data-preview-anchor attributes.
 */
const GROUP_ANCHORS: Record<string, string> = {
  "hostel-hours": "hostel",
  "admissions-session": "main-content",
  homepage: "hero",
  about: "main-content",
  eca: "eca",
  pages: "main-content",
  "nav-footer": "footer",
  "calendar-types": "main-content",
  branding: "footer",
  "staff-profiles": "main-content",
  "parent-reviews": "reviews",
  whatsapp: "footer",
  "seat-availability": "seats",
  results: "results",
  "hostel-page": "main-content",
  "parent-corner": "main-content",
  "fee-payment": "feat-fees-pay-heading",
  "bus-routes": "feat-bus-heading",
  "forms-alerts": "main-content",
  analytics: "main-content",
};

export function previewAnchorFor(groupId: string, fieldKey?: string, previewPath?: string): string {
  const hash = previewPath?.split("#")[1];
  const key = fieldKey ?? "";
  if (/^(hostel\.|school\.hours)/.test(key) && groupId === "hostel-hours") return "hostel";
  if (key.startsWith("home.hero") || key === "home.admission.button") return "hero";
  if (key.startsWith("home.wings") || key === "wings") return "wings";
  if (key.startsWith("home.values") || key === "learning") return "values";
  if (key.startsWith("home.notices") || key === "notices") return "notices";
  if (key.startsWith("home.campus") || key === "facilities" || key === "seasonal_banner_url") return "campus";
  if (key.startsWith("home.events") || key === "events") return "events";
  if (key.startsWith("home.cta")) return "admissions-cta";
  if (key.startsWith("eca.") || groupId === "eca") return "eca";
  if (key.startsWith("results.") || groupId === "results") return "results";
  if (key.startsWith("reviews.") || key.startsWith("testimonials.") || groupId === "parent-reviews") return "reviews";
  if (key.startsWith("seats.") || groupId === "seat-availability") return "seats";
  if (key.startsWith("fees.payment") || groupId === "fee-payment") return "feat-fees-pay-heading";
  if (key.startsWith("bus.") || groupId === "bus-routes") return "feat-bus-heading";
  if (key.startsWith("footer.") || key.startsWith("home.nav") || key.startsWith("whatsapp.") || groupId === "nav-footer" || groupId === "branding" || groupId === "whatsapp") return "footer";
  return hash || GROUP_ANCHORS[groupId] || "main-content";
}
