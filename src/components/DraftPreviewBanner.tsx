"use client";
import { useEffect, useState } from "react";
import { clearDraftPreview, draftChangeCount, isDraftPreviewUrl, readDraftPreview } from "@/lib/draft-preview";

/**
 * Shown only on ?preview=draft pages opened from the Website Editor.
 * Makes it unmistakable that unsaved edits are being previewed locally
 * and are NOT public yet. Exit clears the local draft and reloads the
 * same page without the preview parameter (the saved website).
 */
export default function DraftPreviewBanner() {
  const [show, setShow] = useState(false);
  const [changeCount, setChangeCount] = useState(0);

  useEffect(() => {
    if (!isDraftPreviewUrl()) return;
    const draft = readDraftPreview();
    queueMicrotask(() => { setShow(true); setChangeCount(draftChangeCount(draft)); });
    /* Open AT the edited place: scroll to the target section (below the
       sticky header/banner) and highlight it with an "Edited Here"
       marker. Content loads async, so retry until the section exists,
       then allow ONE corrective scroll once layout settles — but never
       yank the page back after the admin starts scrolling themselves.
       Reduced motion = instant jump. */
    const target = draft?.target;
    if (!target?.anchor) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let highlighted: HTMLElement | null = null;
    let userMoved = false;
    const markMoved = () => { userMoved = true; };
    window.addEventListener("wheel", markMoved, { passive: true });
    window.addEventListener("touchmove", markMoved, { passive: true });
    window.addEventListener("keydown", markMoved);
    const find = () =>
      document.querySelector<HTMLElement>(`[data-preview-anchor="${target.anchor}"]`) ??
      document.getElementById(target.anchor);
    const go = (corrective: boolean) => {
      const el = find();
      if (!el) return false;
      if (highlighted !== el) {
        highlighted?.classList.remove("draft-preview-highlight");
        highlighted = el;
        el.classList.add("draft-preview-highlight");
        el.dataset.editedLabel = `✏️ Edited Here${target.label ? `: ${target.label}` : ""}`;
      }
      if (userMoved) return true;
      /* Corrective pass only if async content pushed the section away
         from where the first scroll put it (below header + banner). */
      if (corrective && Math.abs(el.getBoundingClientRect().top - 150) < 180) return true;
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      return true;
    };
    const timers = [80, 400, 900].map((ms) =>
      window.setTimeout(() => { if (!highlighted) go(false); }, ms),
    );
    timers.push(window.setTimeout(() => go(true), 1600));
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener("wheel", markMoved);
      window.removeEventListener("touchmove", markMoved);
      window.removeEventListener("keydown", markMoved);
      highlighted?.classList.remove("draft-preview-highlight");
    };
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
        {changeCount > 0
          ? `👀 Previewing ${changeCount} Unsaved Change${changeCount === 1 ? "" : "s"} — only on your device, not public yet. Press Save Changes in the dashboard to publish.`
          : "👀 Preview Mode — no unsaved changes found on this device, so this is the saved website. Edit in the dashboard, then press Preview again."}
      </span>
      <button type="button" onClick={exit}>Exit Preview</button>
    </div>
  );
}
