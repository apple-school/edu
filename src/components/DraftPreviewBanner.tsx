"use client";
import { useEffect, useState } from "react";
import { clearDraftPreview, draftHasChanges, isDraftPreviewUrl, readDraftPreview } from "@/lib/draft-preview";

/**
 * Shown only on ?preview=draft pages opened from the Website Editor.
 * Makes it unmistakable that unsaved edits are being previewed locally
 * and are NOT public yet. Exit clears the local draft and reloads the
 * same page without the preview parameter (the saved website).
 */
export default function DraftPreviewBanner() {
  const [show, setShow] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);

  useEffect(() => {
    if (!isDraftPreviewUrl()) return;
    const draft = readDraftPreview();
    queueMicrotask(() => { setShow(true); setHasDraft(draftHasChanges(draft)); });
    /* Open AT the edited place: scroll to the target section (below the
       sticky header/banner) and highlight it with an "Edited Here"
       marker. Content loads async, so retry briefly; one corrective
       scroll after layout settles. Reduced motion = instant jump. */
    const target = draft?.target;
    if (!target?.anchor) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let highlighted: HTMLElement | null = null;
    const find = () =>
      document.querySelector<HTMLElement>(`[data-preview-anchor="${target.anchor}"]`) ??
      document.getElementById(target.anchor);
    const go = () => {
      const el = find();
      if (!el) return false;
      if (highlighted !== el) {
        highlighted?.classList.remove("draft-preview-highlight");
        highlighted = el;
        el.classList.add("draft-preview-highlight");
        el.dataset.editedLabel = `✏️ Edited Here${target.label ? `: ${target.label}` : ""}`;
      }
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      return true;
    };
    const timers = [80, 400, 900, 1600].map((ms, i) =>
      window.setTimeout(() => { if (i < 2 || !highlighted) go(); else go(); }, ms),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  if (!show) return null;

  const exit = () => {
    clearDraftPreview();
    const url = new URL(window.location.href);
    url.searchParams.delete("preview");
    window.location.href = url.toString();
  };

  return (
    <div className="draft-preview-banner" role="status">
      <span>
        {hasDraft
          ? "👀 Previewing Unsaved Changes — this is only on your device and is not public yet. Go back to the dashboard and press Save Changes to publish."
          : "👀 Preview mode — no unsaved changes were found on this device, so you are seeing the saved website. Make an edit in the dashboard, then press Preview again."}
      </span>
      <button type="button" onClick={exit}>Exit Preview</button>
    </div>
  );
}
