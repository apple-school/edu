"use client";
import { useEffect } from "react";

/**
 * Nav dropdown behaviour for the public header (homepage + PublicShell):
 * only ONE dropdown open at a time. Opening one closes the others;
 * click outside or Escape closes all; on desktop with a fine pointer,
 * hovering a menu opens it (and leaving the header closes it).
 */
export default function NavBehaviour() {
  useEffect(() => {
    const groups = () =>
      Array.from(document.querySelectorAll<HTMLDetailsElement>("details.nav-group"));
    const closeOthers = (keep?: HTMLDetailsElement) =>
      groups().forEach((g) => {
        if (g !== keep && g.open) g.removeAttribute("open");
      });
    const closeAll = () => closeOthers(undefined);

    const onToggle = (e: Event) => {
      const el = e.target as HTMLDetailsElement;
      if (el?.classList?.contains("nav-group") && el.open) closeOthers(el);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement | null)?.closest(".nav-group, .mobile-menu")) closeAll();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAll();
    };
    const finePointer = () =>
      window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1101px)").matches;
    const onMouseOver = (e: MouseEvent) => {
      if (!finePointer()) return;
      const summary = (e.target as HTMLElement | null)?.closest?.(".nav-group > summary");
      if (!summary) return;
      const group = summary.parentElement as HTMLDetailsElement;
      if (!group.open) {
        closeOthers(group);
        group.setAttribute("open", "");
      }
    };
    const onMouseOut = (e: MouseEvent) => {
      if (!finePointer()) return;
      const header = (e.target as HTMLElement | null)?.closest?.(".header");
      if (header && !header.contains(e.relatedTarget as Node | null)) closeAll();
    };

    document.addEventListener("toggle", onToggle, true);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mouseover", onMouseOver);
    document.addEventListener("mouseout", onMouseOut);
    return () => {
      document.removeEventListener("toggle", onToggle, true);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mouseover", onMouseOver);
      document.removeEventListener("mouseout", onMouseOut);
    };
  }, []);
  return null;
}
