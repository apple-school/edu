"use client";

import { useEffect, useState } from "react";
import { useSiteContent } from "@/lib/site-content";

/**
 * Floating WhatsApp chat button (bottom-right, safe-area aware).
 * Site content keys:
 *  - whatsapp.enabled  "true" / "false" (default: true)
 *  - whatsapp.number   digits with country code (default: 9779861371371)
 *  - whatsapp.message  prefilled first message
 * Hides itself while a modal/dialog/lightbox is open and when printing.
 */
export default function WhatsAppButton() {
  const { text: txt } = useSiteContent();
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    const check = () => {
      const candidates = document.querySelectorAll(
        'dialog[open], [role="dialog"], [aria-modal="true"], .lightbox',
      );
      let open = false;
      candidates.forEach((el) => {
        if (open) return;
        const node = el as HTMLElement;
        if (node.hidden) return;
        const style = window.getComputedStyle(node);
        if (style.display === "none" || style.visibility === "hidden") return;
        const rect = node.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) open = true;
      });
      setDialogOpen(open);
    };
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["open", "hidden", "class", "style", "aria-hidden"],
    });
    return () => observer.disconnect();
  }, []);

  const enabled = txt("whatsapp.enabled", "true").trim().toLowerCase();
  if (enabled === "false" || enabled === "0" || enabled === "no" || enabled === "off") {
    return null;
  }
  const number = txt("whatsapp.number", "9779861371371").replace(/\D/g, "");
  if (number.length < 7 || dialogOpen) return null;

  const message = txt(
    "whatsapp.message",
    "Namaste! I Want To Know About Admission At Apple International School.",
  );
  const href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

  return (
    <>
      <style>{`
        @media print { .feat-whatsapp { display: none !important; } }
        @media (max-width: 1100px) { .feat-whatsapp-label { display: none !important; } .feat-whatsapp { padding: 15px !important; } }
        @media (prefers-reduced-motion: reduce) { .feat-whatsapp { transition: none !important; } }
      `}</style>
      <a
        className="feat-whatsapp"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat With Apple International School On WhatsApp"
        title="Chat With Us On WhatsApp"
        style={{
          position: "fixed",
          right: "max(28px, env(safe-area-inset-right))",
          bottom: "calc(28px + env(safe-area-inset-bottom))",
          zIndex: 60,
          display: "inline-flex",
          alignItems: "center",
          gap: 9,
          minHeight: 56,
          padding: "0 18px 0 15px",
          borderRadius: 999,
          background: "#25d366",
          color: "#ffffff",
          fontWeight: 800,
          fontSize: 14,
          textDecoration: "none",
          boxShadow: "0 14px 34px rgba(18, 140, 126, 0.38)",
          transition: "transform 0.18s ease, box-shadow 0.18s ease",
        }}
      >
        <svg
          className="feat-whatsapp-icon"
          viewBox="0 0 24 24"
          width="27"
          height="27"
          fill="currentColor"
          aria-hidden="true"
          focusable="false"
          style={{ flexShrink: 0 }}
        >
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
        </svg>
        <span className="feat-whatsapp-label">Chat With Us</span>
      </a>
    </>
  );
}
