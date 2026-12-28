"use client";

/**
 * Shared public-site shell: topline, sticky header (logo → home,
 * Home link, nav groups, Updates, language switcher portal target,
 * Apply CTA), breadcrumb/back-to-home row, admissions CTA band and
 * footer — identical in look to the homepage so every inner page
 * matches it. Pages keep their own data fetching and forms; this
 * component only fetches site_settings/site_content for branding,
 * nav labels and custom nav pages, exactly as the homepage does.
 */
import { useEffect, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, ChevronRight, Facebook, Home, Menu, Phone } from "lucide-react";
import Image from "next/image";
import NotificationCenter from "@/components/NotificationCenter";
import WhatsAppButton from "@/components/WhatsAppButton";
import { useAutoHideHeader } from "@/components/useAutoHideHeader";
import { brand } from "@/lib/branding";
import { createClient } from "@/lib/supabase/client";
import { sitePath } from "@/lib/paths";
import "@/app/home.css";


type SiteSettings = {
  school_name?: string | null; address?: string | null; phone_primary?: string | null;
  phone_secondary?: string | null; email?: string | null; logo_url?: string | null;
  footer_text?: string | null; urgent_ticker_enabled?: boolean | null; urgent_ticker_text?: string | null;
  theme_mode?: string | null; primary_color?: string | null; secondary_color?: string | null;
  accent_color?: string | null; brand_colors?: Record<string, string> | null;
  social_links?: Record<string, string> | null;
};
type ContentRow = { content_key: string; value: string; link_url: string | null };
type NavPage = { slug: string; title: string };

export default function PublicShell({
  crumb,
  hideCta = false,
  children,
}: {
  /** Current page name shown in the breadcrumb, e.g. "About Us". */
  crumb?: string;
  /** Hide the admissions CTA band (e.g. on the admissions page). */
  hideCta?: boolean;
  children: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { hidden: headerHidden, headerProps } = useAutoHideHeader(menuOpen);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [siteContent, setSiteContent] = useState<Record<string, string>>({});
  const [siteLinks, setSiteLinks] = useState<Record<string, string>>({});
  const [customNavPages, setCustomNavPages] = useState<NavPage[]>([]);

  const copy = (key: string, fallback: string) => siteContent[key] || fallback;
  const hostelTotal = Math.max(0, parseInt(copy("hostel.total", "40"), 10) || 40);
  const hostelLeft = hostelTotal - Math.min(hostelTotal, Math.max(0, parseInt(copy("hostel.settled", "35"), 10) || 35));
  const hostelBadge = hostelLeft > 0 ? `${hostelLeft} Seats Left` : "Hostel Full";
  const safeHref = (value: string) =>
    value.startsWith("/") && !value.startsWith("//")
      ? sitePath(value)
      : /^(https?:|mailto:|tel:|#)/i.test(value)
        ? value
        : "#";
  const contentHref = (key: string, fallback: string) => safeHref(siteLinks[key] || fallback);
  const close = () => setMenuOpen(false);

  useEffect(() => {
    const closePopups = (event: PointerEvent) => {
      if ((event.target as HTMLElement | null)?.closest(".nav-group, .mobile-menu")) return;
      document.querySelectorAll("details.nav-group[open]").forEach((node) => node.removeAttribute("open"));
      setMenuOpen(false);
    };
    const closeEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      document.querySelectorAll("details.nav-group[open]").forEach((node) => node.removeAttribute("open"));
      setMenuOpen(false);
    };
    document.addEventListener("pointerdown", closePopups);
    document.addEventListener("keydown", closeEscape);
    return () => {
      document.removeEventListener("pointerdown", closePopups);
      document.removeEventListener("keydown", closeEscape);
    };
  }, []);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    void supabase
      .from("site_settings")
      .select("*")
      .eq("id", true)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setSettings(data);
      });
    void supabase
      .from("site_content")
      .select("content_key,value,link_url")
      .eq("is_active", true)
      .then(({ data }) => {
        if (data) {
          setSiteContent(Object.fromEntries(data.map((item: ContentRow) => [item.content_key, item.value])));
          setSiteLinks(
            Object.fromEntries(data.filter((item: ContentRow): item is ContentRow & { link_url: string } => Boolean(item.link_url)).map((item) => [item.content_key, item.link_url])),
          );
        }
      });
    void supabase
      .from("site_pages")
      .select("slug,title")
      .eq("is_published", true)
      .eq("show_in_navigation", true)
      .neq("slug", "home")
      .order("sort_order")
      .then(({ data }) => {
        if (data) setCustomNavPages(data as NavPage[]);
      });
  }, []);

  const palette = settings?.brand_colors ?? {};
  const themeStyle = {
    "--apple-red": settings?.primary_color ?? palette.primary ?? "#C00000",
    "--apple-green": settings?.secondary_color ?? palette.secondary ?? "#307030",
    "--apple-burgundy": settings?.accent_color ?? palette.accent ?? "#600000",
  } as CSSProperties;
  const logo = settings?.logo_url || sitePath("/images/apple-logo.webp");
  const schoolShort = (settings?.school_name ?? "Apple International School").replace(/ International School$/i, "").toUpperCase();

  return (
    <div className={`public-shell${settings?.theme_mode === "dark" ? " site-dark" : ""}`} style={themeStyle}>
      {settings?.urgent_ticker_enabled && settings?.urgent_ticker_text && (
        <div className="urgent-ticker">{settings.urgent_ticker_text}</div>
      )}
      <div className="topline">
        <span>{settings?.address ?? brand.location}</span>
        <a href={`tel:${String(settings?.phone_secondary ?? brand.phones[1]).replace(/[^+\d]/g,"")}`}>
          <Phone size={13} /> {settings?.phone_secondary ?? brand.phones[1]}
        </a>
        <a href={`mailto:${settings?.email ?? brand.email}`}>{settings?.email ?? brand.email}</a>
      </div>
      <header className={headerHidden ? "header header--hidden" : "header"} {...headerProps}>
        <a className="brand" href={sitePath("/")} aria-label="Apple International School — home">
          <Image className="brand-logo" src={logo} alt="Apple International School logo" width={512} height={512} />
          <span>
            <b>{schoolShort}</b>
            <small>International School</small>
          </span>
        </a>
        <button
          type="button"
          className="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
        >
          <Menu />
        </button>
        <NotificationCenter />
        <nav id="main-navigation" aria-label="Main navigation" className={menuOpen ? "nav open" : "nav"}>
          <a className="nav-home" onClick={close} href={sitePath("/")}>
            <Home size={15} aria-hidden="true" /> {copy("home.nav.home", "Home")}
          </a>
          <details className="nav-group">
            <summary>{copy("home.nav.our_school", "Our School")}</summary>
            <div className="nav-dropdown">
              <a onClick={close} href={contentHref("home.nav.about", "/about")}>{copy("home.nav.about", "About")}</a>
              <a onClick={close} href={sitePath("/#wings")}>{copy("home.nav.wings", "Our Wings")}</a>
              <a onClick={close} href={contentHref("home.nav.staff", "/staff")}>{copy("home.nav.staff", "Staff")}</a>
              <a onClick={close} href={contentHref("home.nav.facilities", "/facilities")}>{copy("home.nav.facilities", "Facilities")}</a>
              <a className="nav-hostel" onClick={close} href={sitePath("/hostel")}>{`${copy("home.nav.hostel", "Apple Hostel")} `}<span className="nav-badge">{hostelBadge}</span></a>
              <a onClick={close} href={contentHref("home.nav.campus", "/campus-life")}>{copy("home.nav.campus", "Campus Life")}</a>
              <a onClick={close} href={sitePath("/#eca")}>{copy("home.nav.eca", "ECA Clubs")}</a>
              <a onClick={close} href={contentHref("home.nav.stories", "/testimonials")}>{copy("home.nav.stories", "Stories")}</a>
            </div>
          </details>
          <details className="nav-group">
            <summary>{copy("home.nav.admissions", "Admissions")}</summary>
            <div className="nav-dropdown">
              <a onClick={close} href={contentHref("home.admission.button", "/admissions")}>{copy("home.admission.button", "Apply For Admission")}</a>
              <a onClick={close} href={sitePath("/track-admission")}>{copy("home.nav.track_admission", "Track Admission")}</a>
              <a onClick={close} href={sitePath("/contact#visit")}>{copy("home.nav.book_visit", "Book A Visit")}</a>
              <a onClick={close} href={contentHref("home.nav.fees", "/fees")}>{copy("home.nav.fees", "Fees")}</a>
              <a onClick={close} href={sitePath("/admissions#seats")}>{copy("home.nav.seat_availability", "Seat Availability")}</a>
            </div>
          </details>
          <details className="nav-group">
            <summary>{copy("home.nav.news_events", "News & Events")}</summary>
            <div className="nav-dropdown">
              <a onClick={close} href={contentHref("home.nav.notices", "/notices")}>{copy("home.nav.notices", "Notices")}</a>
              <a onClick={close} href={contentHref("home.nav.calendar", "/calendar")}>{copy("home.nav.calendar", "BS Calendar")}</a>
              <a onClick={close} href={contentHref("home.nav.gallery", "/gallery")}>{copy("home.nav.gallery", "Gallery")}</a>
              <a onClick={close} href={sitePath("/#results")}>{copy("home.nav.results", "Results")}</a>
            </div>
          </details>
          <details className="nav-group">
            <summary>{copy("home.nav.resources", "Resources")}</summary>
            <div className="nav-dropdown">
              <a onClick={close} href={contentHref("home.nav.downloads", "/downloads")}>{copy("home.nav.downloads", "Downloads")}</a>
              <a onClick={close} href={sitePath("/parent-corner")}>{copy("home.nav.parent_corner", "Parent Corner")}</a>
              <a onClick={close} href={sitePath("/track-admission")}>{copy("home.nav.track_admission", "Track Admission")}</a>
              <a onClick={close} href={contentHref("home.nav.careers", "/careers")}>{copy("home.nav.careers", "Careers")}</a>
              <a onClick={close} href={contentHref("home.nav.contact", "/contact")}>{copy("home.nav.contact", "Contact")}</a>
              {customNavPages.map((p: NavPage) => (
                <a key={p.slug} onClick={close} href={sitePath("/pages/?slug=" + encodeURIComponent(p.slug))}>
                  {p.title}
                </a>
              ))}
            </div>
          </details>
          <a className="nav-cta" onClick={close} href={contentHref("home.admission.button", "/admissions")}>
            {copy("home.admission.button", "Apply For Admission")} <ArrowRight size={15} />
          </a>
        </nav>
      </header>

      <nav className="page-crumb" aria-label="Breadcrumb">
        <a className="back-home-pill" href={sitePath("/")}>
          {`← ${copy("home.back", "Back To Home")}`}
        </a>
        {crumb && (
          <span className="crumb-trail">
            <a href={sitePath("/")}>{copy("home.nav.home", "Home")}</a>
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page">{crumb}</span>
          </span>
        )}
      </nav>

      {children}

      {!hideCta && (
        <section className="admissions-cta" aria-labelledby="admissions-cta-heading">
          <Image src={logo} alt="" width={512} height={512} loading="lazy" decoding="async" />
          <div>
            <span className="eyebrow">{copy("home.cta.eyebrow", "Admissions Open — Session 2084")}</span>
            <h2 id="admissions-cta-heading">{copy("home.cta.title", "Ready To Join The Apple Family?")}</h2>
            <p>{copy("home.cta.description", "Session 2084 admissions are open — 36 seats per class, some classes already closed and only a few seats left in others. Visit us at Gairigaun, Tinkune, or start your admission inquiry online.")}</p>
          </div>
          <div className="admissions-cta-actions">
            <a className="primary-btn" href={contentHref("home.admission.button", "/admissions")}>
              {copy("home.admission.button", "Apply For Admission")} <ArrowRight size={16} />
            </a>
            <a className="cta-call" href={`tel:${String(settings?.phone_secondary ?? brand.phones[1]).replace(/[^+\d]/g,"")}`}>
              <Phone size={15} /> {settings?.phone_secondary ?? brand.phones[1]}
            </a>
          </div>
        </section>
      )}

      <footer id="contact">
        <div className="footer-main">
          <div>
            <a className="brand footer-brand" href={sitePath("/")} aria-label="Apple International School — home">
              <Image className="brand-logo" src={logo} alt="Apple International School logo" width={512} height={512} />
              <span>
                <b>{schoolShort}</b>
                <small>International School</small>
              </span>
            </a>
            <p>{settings?.footer_text ?? "A joyful place to learn, grow and discover."}</p>
          </div>
          <div>
            <b>{copy("home.footer.visit", "Visit Us")}</b>
            <p>{settings?.address ?? brand.location}</p>
            <p>
              <a href={`tel:${String(settings?.phone_primary ?? brand.phones[0]).replace(/[^+\d]/g,"")}`}>{settings?.phone_primary ?? brand.phones[0]}</a>
              <br />
              <a href={`tel:${String(settings?.phone_secondary ?? brand.phones[1]).replace(/[^+\d]/g,"")}`}>{settings?.phone_secondary ?? brand.phones[1]}</a>
            </p>
            <p className="footer-hours">
              <span>{`${copy("school.hours_label", "School Hours")} `}</span>
              <br />
              {copy("school.hours", "Monday–Friday · 9:20 AM – 3:20 PM")}
            </p>
          </div>
          <div>
            <b>{copy("home.footer.explore", "Explore")}</b>
            <p><a href={sitePath("/")}>{copy("home.nav.home", "Home")}</a></p>
            <p><a href={sitePath("/about")}>{copy("home.nav.about", "About")}</a></p>
            <p><a href={sitePath("/wings/montessori")}>Apple Montessori</a></p>
            <p><a href={sitePath("/wings/international")}>Apple International</a></p>
            <p><a href={sitePath("/staff")}>{copy("home.nav.staff", "Staff")}</a></p>
            <p><a href={sitePath("/facilities")}>{copy("home.nav.facilities", "Facilities")}</a></p>
            <p><a href={sitePath("/hostel")}>{copy("home.nav.hostel", "Apple Hostel")}</a></p>
            <p><a href={sitePath("/campus-life")}>{copy("home.nav.campus", "Campus Life")}</a></p>
          </div>
          <div>
            <b>{copy("home.footer.admissions_resources", "Admissions & Resources")}</b>
            <p><a href={sitePath("/admissions")}>{copy("home.admission.button", "Apply For Admission")}</a></p>
            <p><a href={sitePath("/track-admission")}>{copy("home.nav.track_admission", "Track Admission")}</a></p>
            <p><a href={sitePath("/contact#visit")}>{copy("home.nav.book_visit", "Book A Visit")}</a></p>
            <p><a href={sitePath("/admissions#seats")}>{copy("home.nav.seat_availability", "Seat Availability")}</a></p>
            <p><a href={sitePath("/fees")}>{copy("home.nav.fees", "Fees")}</a></p>
            <p><a href={sitePath("/downloads")}>{copy("home.nav.downloads", "Downloads")}</a></p>
            <p><a href={sitePath("/parent-corner")}>{copy("home.nav.parent_corner", "Parent Corner")}</a></p>
            <p><a href={sitePath("/notices")}>{copy("home.nav.notices", "Notices")}</a></p>
            <p><a href={`mailto:${settings?.email ?? brand.email}`}>{settings?.email ?? brand.email}</a></p>
            <a className="footer-contact" href={contentHref("home.footer.contact_button", "/contact")}>
              {copy("home.footer.contact_button", "Send An Inquiry")} <ArrowRight size={15} />
            </a>
            <div className="social-links">
              {!Object.keys(settings?.social_links ?? {}).some((label) => label.toLowerCase().includes("facebook")) && (
                <a href="https://www.facebook.com/ourappleourpride/" target="_blank" rel="noopener noreferrer">
                  <Facebook size={13} /> Facebook
                </a>
              )}
              {Object.entries(settings?.social_links ?? {}).map(([label, url]) => (
                <a key={label} href={safeHref(String(url))} target="_blank" rel="noopener noreferrer">
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>{`© ${new Date().getFullYear()} Apple International School. All rights reserved.`}</span>
          <a href={contentHref("home.footer.admin", "/admin")}>{copy("home.footer.admin", "Admin Access")}</a>
        </div>
      </footer>
      <WhatsAppButton />
    </div>
  );
}
