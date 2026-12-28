"use client";

import { useEffect, useMemo, useState } from "react";
import PublicShell from "@/components/PublicShell";
import ListSkeleton from "@/components/ListSkeleton";
import { useSiteContent } from "@/lib/site-content";
import { createClient } from "@/lib/supabase/client";

/**
 * Downloads centre. Documents come from download_items (published only).
 * The free-text `category` field is grouped into friendly filters:
 * Admissions / Fees / Forms / Calendar / Other.
 */
const GROUPS = ["Admissions", "Fees", "Forms", "Calendar", "Other"] as const;
type Group = (typeof GROUPS)[number];

type DownloadItem = {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  file_url: string;
  file_type: string | null;
};

function groupOf(item: DownloadItem): Group {
  const category = (item.category ?? "").toLowerCase();
  if (category.includes("admission")) return "Admissions";
  if (category.includes("fee")) return "Fees";
  if (category.includes("form")) return "Forms";
  if (category.includes("calendar")) return "Calendar";
  return "Other";
}

export default function Downloads() {
  const { text: txt } = useSiteContent();
  const [items, setItems] = useState<DownloadItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState<"All" | Group>("All");

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setLoaded(true);
      return;
    }
    void supabase
      .from("download_items")
      .select("*")
      .eq("is_published", true)
      .order("sort_order")
      .then(
        ({ data }) => {
          setItems((data ?? []) as DownloadItem[]);
          setLoaded(true);
        },
        () => setLoaded(true),
      );
  }, []);

  const counts = useMemo(() => {
    const result = new Map<Group, number>();
    for (const item of items) {
      const group = groupOf(item);
      result.set(group, (result.get(group) ?? 0) + 1);
    }
    return result;
  }, [items]);

  const visible = filter === "All" ? items : items.filter((item) => groupOf(item) === filter);

  return (
    <PublicShell crumb="Downloads">
      <main id="main-content" tabIndex={-1} className="public-content feat-downloads">
        <span className="eyebrow">{txt("downloads.eyebrow", "School Resources")}</span>
        <h1>{txt("downloads.title", "Downloads Centre")}</h1>
        <p>
          {txt(
            "downloads.intro",
            "Important school documents and resources for families.",
          )}
        </p>

        {loaded && items.length ? (
          <div
            className="filter-row feat-chip-row feat-download-filters"
            role="group"
            aria-label="Filter Downloads"
          >
            <button
              type="button"
              className={`feat-chip${filter === "All" ? " active" : ""}`}
              aria-pressed={filter === "All"}
              onClick={() => setFilter("All")}
            >
              All Documents ({items.length})
            </button>
            {GROUPS.filter((group) => counts.has(group)).map((group) => (
              <button
                key={group}
                type="button"
                className={`feat-chip${filter === group ? " active" : ""}`}
                aria-pressed={filter === group}
                onClick={() => setFilter(group)}
              >
                {group} ({counts.get(group)})
              </button>
            ))}
          </div>
        ) : null}

        {!loaded ? <ListSkeleton /> : null}

        {loaded && items.length && visible.length ? (
          <div className="public-cards feat-grid feat-download-grid">
            {visible.map((item) => (
              <article key={item.id} className="feat-card feat-download-card">
                <span className="notice-tag">{groupOf(item)}</span>
                <h2>{item.title}</h2>
                {item.description ? <p>{item.description}</p> : null}
                {item.file_url ? (
                  <a href={item.file_url} target="_blank" rel="noopener noreferrer">
                    View / Download {item.file_type || "File"} ↗
                  </a>
                ) : (
                  <p>Please ask the school office for this document.</p>
                )}
              </article>
            ))}
          </div>
        ) : null}

        {loaded && items.length && !visible.length ? (
          <p className="feat-downloads-empty feat-empty" role="status">
            No documents in this group yet. Please choose another group above,
            or ask the school office.
          </p>
        ) : null}

        {loaded && !items.length ? (
          <p className="feat-downloads-empty feat-empty" role="status">
            {txt("downloads.empty", "Documents will be added by the school office.")}
          </p>
        ) : null}
      </main>
    </PublicShell>
  );
}
