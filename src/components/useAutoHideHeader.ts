"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Auto-hiding header behaviour (public header + dashboard topbar):
 *  - scroll down past ~80px  -> header slides away
 *  - scroll up               -> header appears immediately
 *  - 3 seconds with no scroll / mouse move / touch / key press
 *                            -> header hides (even at the top)
 *  - any mouse movement, touch, scroll-up or key press
 *                            -> header pops back instantly, idle timer resets
 * Mobile (<=820px): NEVER hides — owner instruction 2026-12-29,
 * "don't hide anything while scrolling or staying idle on mobile".
 * Desktop behaviour below is unchanged.
 * Kept visible while: mobile menu open (lockedOpen), pointer hovering the
 * header, keyboard focus inside the header, a dropdown / Updates panel /
 * modal is open. Passive listeners + rAF-throttled scroll handling.
 */
const IDLE_MS = 3000;
const TOP_PX = 80;
const DOWN_DELTA = 10;
const UP_DELTA = 6;
const MOBILE_QUERY = "(max-width: 820px)";
const isMobileViewport = () =>
  typeof window !== "undefined" && window.matchMedia(MOBILE_QUERY).matches;

export function useAutoHideHeader(lockedOpen = false) {
  const [hidden, setHidden] = useState(false);
  const hiddenRef = useRef(false);
  const lockedRef = useRef(lockedOpen);
  useEffect(() => { lockedRef.current = lockedOpen; }, [lockedOpen]);
  const hoverRef = useRef(false);
  const focusRef = useRef(false);
  const lastActivityRef = useRef(0);
  const anchorYRef = useRef(0);

  const set = useCallback((next: boolean) => {
    // Mobile: header/topbar (incl. Updates bell) always stays visible.
    if (next && isMobileViewport()) next = false;
    if (hiddenRef.current === next) return;
    hiddenRef.current = next;
    if (next) {
      // Close any open nav dropdowns as the header leaves.
      document
        .querySelectorAll("details.nav-group[open]")
        .forEach((node) => node.removeAttribute("open"));
    }
    setHidden(next);
  }, []);

  const isLocked = useCallback(
    () =>
      lockedRef.current ||
      hoverRef.current ||
      focusRef.current ||
      !!document.querySelector(
        ".nav.open, .notification-panel, .modal-backdrop, [role='dialog']",
      ) ||
      Array.from(document.querySelectorAll("details.nav-group[open]")).some(
        (d) => {
          const nav = d.closest(".nav");
          return !nav || nav.classList.contains("open") || window.innerWidth > 1100;
        },
      ),
    [],
  );

  const wake = useCallback(() => {
    lastActivityRef.current = Date.now();
    set(false);
  }, [set]);

  useEffect(() => {
    lastActivityRef.current = Date.now();
    anchorYRef.current = window.scrollY;

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        lastActivityRef.current = Date.now();
        const y = window.scrollY;
        if (y <= TOP_PX) {
          anchorYRef.current = y;
          set(false);
          return;
        }
        const diff = y - anchorYRef.current;
        if (diff >= DOWN_DELTA) {
          anchorYRef.current = y;
          if (!isLocked()) set(true);
        } else if (diff <= -UP_DELTA) {
          anchorYRef.current = y;
          set(false);
        }
      });
    };
    const onActivity = () => wake();
    const onVisibility = () => {
      if (!document.hidden) wake();
    };

    const idleCheck = window.setInterval(() => {
      if (hiddenRef.current) return;
      if (Date.now() - lastActivityRef.current < IDLE_MS) return;
      // Never idle-hide at/near the top: the sticky header is in flow, so
      // hiding it there leaves a blank cream band (live finding 2026-12-29).
      if (window.scrollY <= TOP_PX) { set(false); return; }
      if (isLocked()) {
        // Stay visible while interacting; re-check shortly after.
        lastActivityRef.current = Date.now() - IDLE_MS + 1000;
        return;
      }
      set(true);
    }, 400);

    const mobileQuery = window.matchMedia(MOBILE_QUERY);
    const onBreakpoint = () => { if (mobileQuery.matches) wake(); };
    mobileQuery.addEventListener("change", onBreakpoint);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onActivity, { passive: true });
    window.addEventListener("touchstart", onActivity, { passive: true });
    window.addEventListener("pointerdown", onActivity, { passive: true });
    window.addEventListener("keydown", onActivity);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.clearInterval(idleCheck);
      mobileQuery.removeEventListener("change", onBreakpoint);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onActivity);
      window.removeEventListener("touchstart", onActivity);
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [isLocked, set, wake]);

  // Opening the mobile menu (or similar) always brings the header back.
  useEffect(() => {
    if (lockedOpen) wake();
  }, [lockedOpen, wake]);

  const headerProps = {
    onMouseEnter: () => {
      hoverRef.current = true;
      wake();
    },
    onMouseLeave: () => {
      hoverRef.current = false;
      lastActivityRef.current = Date.now();
    },
    onFocus: () => {
      focusRef.current = true;
      wake();
    },
    onBlur: (event: React.FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        focusRef.current = false;
        lastActivityRef.current = Date.now();
      }
    },
  };

  return { hidden, headerProps };
}
