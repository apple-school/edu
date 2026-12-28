"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Every new page starts at the top.
 * - Route change without an in-page anchor (#hostel etc.): instant scroll to top.
 * - Anchor links keep their target (hash present -> do nothing).
 * - Browser back/forward (popstate) keeps the browser's restored position.
 */
export default function ScrollManager() {
  const pathname = usePathname();
  const firstRender = useRef(true);
  const poppedRef = useRef(false);

  useEffect(() => {
    const onPop = () => { poppedRef.current = true; };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      // Fresh load / reload of a page (no anchor): start at the top
      // instead of a browser-restored mid-page position.
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      if (!window.location.hash && nav?.type !== "back_forward") {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      }
      return;
    }
    if (poppedRef.current) { poppedRef.current = false; return; }
    if (window.location.hash) return; // in-page anchor: let it land on its section
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    document.querySelector(".workspace-main")?.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  return null;
}
