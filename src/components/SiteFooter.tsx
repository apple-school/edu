"use client";

/**
 * Shared site footer — one component for the homepage and every
 * PublicShell inner page so the two can never drift apart.
 *
 * Balanced four-column rhythm: brand + about + Session 2084 /
 * hostel mini-CTA + social | Visit Us (contact icons + hours) |
 * Explore (8 links) | Admissions & Resources (8 links). Link lists
 * are real <ul>s with one shared line-height/gap so every column
 * reads at the same density and headings align at the top.
 */
import { ArrowRight, BedDouble, Clock, Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import TikTokIcon from "@/components/TikTokIcon";
import { brand, mapsHref } from "@/lib/branding";
import { sitePath } from "@/lib/paths";

type FooterSettings = {
  school_name?: string | null;
  address?: string | null;
  phone_primary?: string | null;
  phone_secondary?: string | null;
  email?: string | null;
  logo_url?: string | null;
  footer_text?: string | null;
  social_links?: Record<string, string> | null;
} | null;

export default function SiteFooter({
  settings,
  copy,
  contentHref,
  hostelLeft,
}: {
  settings: FooterSettings;
  copy: (key: string, fallback: string) => string;
  contentHref: (key: string, fallback: string) => string;
  hostelLeft: number;
}) {
  const logo = settings?.logo_url || sitePath("/images/apple-logo.webp");
  const schoolShort = (settings?.school_name ?? "Apple International School")
    .replace(/ International School$/i, "")
    .toUpperCase();
  const phonePrimary = settings?.phone_primary ?? brand.phones[0];
  const phoneSecondary = settings?.phone_secondary ?? brand.phones[1];
  const email = (settings?.email ?? brand.email).trim().toLowerCase();
  const hours = copy("school.hours", "Monday–Friday · 9:20 AM – 3:20 PM");
  const hoursParts = hours.split("·").map((part) => part.trim()).filter(Boolean);
  const tel = (value: string) => `tel:${String(value).replace(/[^+\d]/g, "")}`;
  const safeHref = (value: string) =>
    value.startsWith("/") && !value.startsWith("//")
      ? sitePath(value)
      : /^(https?:|mailto:|tel:|#)/i.test(value)
        ? value
        : "#";
  const schoolName = settings?.school_name ?? brand.name;
  const motto = copy("school.motto", brand.motto);
  const mapsUrl = mapsHref(copy("school.maps_link", brand.mapsUrl));
  const footerText = settings?.footer_text?.trim();
  // The school name and motto always sit on two separate lines.
  // Older CMS footer text combined them with a separator
  // ("Apple International School · Education for fruitful life");
  // the identity block below replaces that combined line.
  const footerTextIsIdentity = !!footerText && /education\s+for\s+fruitful\s+life/i.test(footerText);
  const socialLinks = Object.entries(settings?.social_links ?? {}).filter(([, url]) => String(url).trim());
  const socialUrl = (label: string, fallback = "") =>
    socialLinks.find(([key]) => key.trim().toLowerCase() === label.toLowerCase())?.[1] ?? fallback;
  const facebookUrl = socialUrl("Facebook", brand.socials.facebook);
  const instagramUrl = socialUrl("Instagram", brand.socials.instagram);
  const tiktokUrl = socialUrl("TikTok", brand.socials.tiktok);
  const youtubeUrl = socialUrl("YouTube");
  const otherSocialLinks = socialLinks.filter(
    ([label]) => !["facebook", "instagram", "tiktok", "youtube"].includes(label.trim().toLowerCase()),
  );

  const exploreLinks: Array<[string, string]> = [
    [sitePath("/"), copy("home.nav.home", "Home")],
    [sitePath("/about"), copy("home.nav.about", "About")],
    [sitePath("/wings/montessori"), "Apple Seeds (PG–1)"],
    [sitePath("/wings/international"), "Apple Stars (2–10)"],
    [sitePath("/staff"), copy("home.nav.staff", "Staff")],
    [sitePath("/facilities"), copy("home.nav.facilities", "Facilities")],
    [sitePath("/hostel"), copy("home.nav.hostel", "Apple Hostel")],
    [sitePath("/campus-life"), copy("home.nav.campus", "Campus Life")],
  ];
  const admissionsLinks: Array<[string, string]> = [
    [sitePath("/admissions"), copy("home.admission.button", "Apply For Admission")],
    [sitePath("/track-admission"), copy("home.nav.track_admission", "Track Admission")],
    [sitePath("/contact#visit"), copy("home.nav.book_visit", "Book A Visit")],
    [sitePath("/admissions#seats"), copy("home.nav.seat_availability", "Seat Availability")],
    [sitePath("/fees"), copy("home.nav.fees", "Fees")],
    [sitePath("/downloads"), copy("home.nav.downloads", "Downloads")],
    [sitePath("/parent-corner"), copy("home.nav.parent_corner", "Parent Corner")],
    [sitePath("/notices"), copy("home.nav.notices", "Notices")],
  ];

  return (
    <footer id="contact" data-preview-anchor="footer">
      <div className="footer-main">
        <div className="footer-col footer-col-brand">
          <a className="brand footer-brand" href={sitePath("/")} aria-label="Apple International School — home">
            {/* Plain img: CMS logo URLs are arbitrary hosts, matching the homepage. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="brand-logo" src={logo} alt="Apple International School logo" width={512} height={512} loading="lazy" decoding="async" />
            <span>
              <b>{schoolShort}</b>
              <small>International School</small>
            </span>
          </a>
          <p className="footer-identity">
            <span className="footer-school-name">{schoolName}</span>
            <span className="footer-motto">{motto}</span>
          </p>
          {!footerTextIsIdentity && (
            <p className="footer-about">
              {footerText ?? "A joyful place to learn, grow and discover."}
            </p>
          )}
          <div className="footer-mini-cta">
            <span className="footer-mini-cta-title">
              {copy("home.cta.eyebrow", "Admissions Open — Session 2084")}
            </span>
            <a className="footer-hostel-chip" href={sitePath("/hostel")}>
              <BedDouble size={14} aria-hidden="true" />
              <span>
                {hostelLeft > 0
                  ? `${copy("home.nav.hostel", "Apple Hostel")} — ${hostelLeft} ${copy("hostel.seats_left", "Seats Left")}`
                  : `${copy("home.nav.hostel", "Apple Hostel")} — ${copy("hostel.full", "Hostel Full")}`}
              </span>
              <ArrowRight size={13} aria-hidden="true" />
            </a>
            <a className="footer-apply-link" href={contentHref("home.admission.button", "/admissions")}>
              {copy("home.admission.button", "Apply For Admission")} <ArrowRight size={14} aria-hidden="true" />
            </a>
          </div>
          <div className="social-links" role="group" aria-label="Social Media Links">
            <a className="social-facebook" href={safeHref(String(facebookUrl))} target="_blank" rel="noopener noreferrer">
              <Facebook size={13} aria-hidden="true" /> Facebook
            </a>
            <a className="social-instagram" href={safeHref(String(instagramUrl))} target="_blank" rel="noopener noreferrer">
              <Instagram size={13} aria-hidden="true" /> Instagram
            </a>
            <a className="social-tiktok" href={safeHref(String(tiktokUrl))} target="_blank" rel="noopener noreferrer">
              <TikTokIcon size={13} /> TikTok
            </a>
            {youtubeUrl && (
              <a className="social-youtube" href={safeHref(String(youtubeUrl))} target="_blank" rel="noopener noreferrer">
                <Youtube size={13} aria-hidden="true" /> YouTube
              </a>
            )}
            {otherSocialLinks.map(([label, url]) => (
              <a key={label} href={safeHref(String(url))} target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            ))}
          </div>
        </div>

        <nav className="footer-col footer-col-visit" aria-label={copy("home.footer.visit", "Visit Us")}>
          <b className="footer-heading">{copy("home.footer.visit", "Visit Us")}</b>
          <ul className="footer-contact-list">
            <li>
              <MapPin size={15} aria-hidden="true" />
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer">{settings?.address ?? brand.location}</a>
            </li>
            <li>
              <Phone size={15} aria-hidden="true" />
              <span>
                <a href={tel(phonePrimary)}>{phonePrimary}</a>
                <br />
                <a href={tel(phoneSecondary)}>{phoneSecondary}</a>
              </span>
            </li>
            <li className="footer-contact-email">
              <Mail size={15} aria-hidden="true" />
              <a className="footer-email no-titlecase" href={`mailto:${email}`}>
                {email.includes("@") ? (
                  <>
                    {email.slice(0, email.indexOf("@") + 1)}
                    <wbr />
                    {email.slice(email.indexOf("@") + 1)}
                  </>
                ) : (
                  email
                )}
              </a>
            </li>
            <li>
              <Clock size={15} aria-hidden="true" />
              <span>
                <span className="footer-hours-label">{copy("school.hours_label", "School Hours")}</span>
                <br />
                {hoursParts.map((part) => (
                  <span key={part} className="footer-hours-text">{part}</span>
                ))}
              </span>
            </li>
          </ul>
          <div className="footer-visit-actions">
            <a className="footer-contact footer-directions" href={mapsUrl} target="_blank" rel="noopener noreferrer">
              <MapPin size={15} aria-hidden="true" /> {copy("school.get_directions", "Get Directions")}
            </a>
          <a className="footer-contact" href={contentHref("home.footer.contact_button", "/contact")}>
            {copy("home.footer.contact_button", "Send An Inquiry")} <ArrowRight size={15} aria-hidden="true" />
          </a>
          </div>
        </nav>

        <nav className="footer-col footer-col-explore" aria-label={copy("home.footer.explore", "Explore")}>
          <b className="footer-heading">{copy("home.footer.explore", "Explore")}</b>
          <ul className="footer-links">
            {exploreLinks.map(([href, label]) => (
              <li key={href}>
                <a href={href}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="footer-col footer-col-admissions" aria-label={copy("home.footer.admissions_resources", "Admissions & Resources")}>
          <b className="footer-heading">{copy("home.footer.admissions_resources", "Admissions & Resources")}</b>
          <ul className="footer-links">
            {admissionsLinks.map(([href, label]) => (
              <li key={href}>
                <a href={href}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>{`© ${new Date().getFullYear()} Apple International School. All rights reserved.`}</span>
        <span className="footer-bottom-motto" aria-hidden="true">{motto}</span>
        <a href={contentHref("home.footer.admin", "/admin")}>{copy("home.footer.admin", "Admin Access")}</a>
      </div>
    </footer>
  );
}
