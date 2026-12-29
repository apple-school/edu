"use client";
import { useCallback, useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import { applyDraftContent } from "@/lib/draft-preview";

type ContentRow = { content_key: string; value: string; link_url?: string | null };
type Rows = Record<string, ContentRow>;

/**
 * Shared site-content store.
 *
 * Previously every useSiteContent() call created its own Supabase realtime
 * channel with the SAME topic ("site-content-live"). supabase-js returns the
 * existing channel for a duplicate topic, and calling .on("postgres_changes")
 * on an already-subscribed channel THROWS. Pages mounting two consumers
 * (homepage: EcaSection + HostelSection; admissions: page + HostelSection;
 * campus-life: page + EcaSection) therefore crashed in the browser, while
 * pages with zero/one consumer (gallery, calendar, facilities, admin) loaded.
 *
 * Now: one fetch + one channel shared by all consumers, reference-counted,
 * with a unique topic per subscription generation so a fast remount can never
 * collide with a channel that is still closing. Realtime failure is caught —
 * content simply stays at the last fetched values instead of crashing.
 */
let cache: Rows = {};
let refCount = 0;
let generation = 0;
let channel: ReturnType<NonNullable<ReturnType<typeof createClient>>["channel"]> | null = null;
const listeners = new Set<(rows: Rows) => void>();

function notify() {
  listeners.forEach((fn) => {
    try { fn(cache); } catch { /* a broken listener must not break others */ }
  });
}

function start() {
  /* Seed draft overrides immediately so preview shows unsaved edits
     even before the saved rows finish loading. */
  cache = applyDraftContent(cache);
  const sb = createClient();
  if (!sb) { notify(); return; }
  const load = async () => {
    try {
      const { data } = await sb
        .from("site_content")
        .select("content_key,value,link_url")
        .eq("is_active", true);
      if (data) {
        /* Draft preview (?preview=draft from the Website Editor) merges
           this browser's unsaved edits over the saved rows. Normal
           visitors never have the parameter, so they see saved only. */
        cache = applyDraftContent(Object.fromEntries((data as ContentRow[]).map((row) => [row.content_key, row])));
        notify();
      }
    } catch { /* keep fallbacks */ }
  };
  void load();
  try {
    generation += 1;
    channel = sb
      .channel(`site-content-live-${generation}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "site_content" }, () => { void load(); })
      .subscribe();
  } catch {
    channel = null; // realtime is an enhancement; never crash the page for it
  }
}

function stop() {
  const sb = createClient();
  if (sb && channel) {
    try { void sb.removeChannel(channel); } catch { /* ignore */ }
  }
  channel = null;
}

const EMPTY: Rows = {};
function subscribe(onChange: () => void) {
  const listener = () => onChange();
  listeners.add(listener);
  refCount += 1;
  if (refCount === 1) start();
  return () => {
    listeners.delete(listener);
    refCount -= 1;
    if (refCount <= 0) { refCount = 0; stop(); }
  };
}

export function useSiteContent() {
  const rows = useSyncExternalStore(subscribe, () => cache, () => EMPTY);
  const text = useCallback((key: string, fallback: string) => rows[key]?.value || fallback, [rows]);
  const href = useCallback((key: string, fallback: string) => rows[key]?.link_url || fallback, [rows]);
  return { text, href };
}
