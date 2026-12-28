"use client";

/**
 * Optional website analytics, controlled from the Website Editor
 * (site_content keys analytics.provider / analytics.id).
 * Nothing loads until the owner sets both: provider "ga4" with a
 * Google Analytics 4 measurement ID (G-XXXXXXXXXX), or provider
 * "plausible" with the site domain registered in Plausible.
 * IDs are strictly validated before any script is injected.
 */
import { useEffect } from "react";
import { useSiteContent } from "@/lib/site-content";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export default function Analytics() {
  const { text } = useSiteContent();
  const provider = text("analytics.provider", "").trim().toLowerCase();
  const id = text("analytics.id", "").trim();

  useEffect(() => {
    if (!provider || !id) return;
    const marker = `${provider}:${id}`;
    if (document.querySelector(`script[data-apple-analytics="${marker}"]`)) return;

    if ((provider === "ga4" || provider === "google" || provider === "google-analytics") && /^G-[A-Z0-9-]{4,}$/i.test(id)) {
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
      script.dataset.appleAnalytics = marker;
      document.head.appendChild(script);
      window.dataLayer = window.dataLayer || [];
      window.gtag = (...args: unknown[]) => { window.dataLayer?.push(args); };
      window.gtag("js", new Date());
      window.gtag("config", id);
    } else if (provider === "plausible" && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(id)) {
      const script = document.createElement("script");
      script.defer = true;
      script.src = "https://plausible.io/js/script.js";
      script.dataset.domain = id;
      script.dataset.appleAnalytics = marker;
      document.head.appendChild(script);
    }
  }, [provider, id]);

  return null;
}
