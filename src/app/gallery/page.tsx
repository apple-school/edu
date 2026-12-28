"use client";
import PublicShell from "@/components/PublicShell";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { createClient } from "@/lib/supabase/client";
import { GALLERY_CATEGORIES } from "@/lib/photoPresets";
import { ChevronLeft, ChevronRight, Download, Images, Share2, X } from "lucide-react";

type Album={id:string;title:string;description?:string|null;category?:string|null;cover_url?:string|null};
type Media={id:string;media_url:string;media_type?:string|null;caption?:string|null;alt_text?:string|null};
function categoryLabel(raw?: string | null) {
  const value = (raw || "").trim();
  const known = GALLERY_CATEGORIES.find((c) => c.albumCategory.toLowerCase() === value.toLowerCase() || c.id === value.toLowerCase());
  return known ? known.albumCategory : value || "School Life";
}

export default function Gallery() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [active, setActive] = useState<Album|null>(null);
  const [media, setMedia] = useState<Media[]>([]);
  const [filter, setFilter] = useState("All");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [c, setC] = useState<Record<string, string>>({});
  const touchX = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const txt = (k: string, f: string) => c[k] || f;

  useEffect(() => {
    const s = createClient();
    if (!s) { setLoaded(true); return; }
    void s.from("gallery_albums").select("*").eq("is_published", true).order("event_date", { ascending: false })
      .then(({ data }) => { setAlbums(data ?? []); setLoaded(true); });
    void s.from("site_content").select("content_key,value").eq("is_active", true)
      .then(({ data }) => { if (data) setC(Object.fromEntries(data.map((x: {content_key:string;value:string}) => [x.content_key, x.value]))); });
  }, []);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of albums) counts.set(categoryLabel(a.category), (counts.get(categoryLabel(a.category)) ?? 0) + 1);
    const ordered = GALLERY_CATEGORIES.map((g) => g.albumCategory).filter((label) => counts.has(label));
    const extra = [...counts.keys()].filter((label) => !ordered.includes(label)).sort();
    return [...ordered, ...extra].map((label) => ({ label, count: counts.get(label) ?? 0 }));
  }, [albums]);
  const visibleAlbums = filter === "All" ? albums : albums.filter((a) => categoryLabel(a.category) === filter);
  const photos = media.filter((m) => m.media_type !== "video");

  async function open(album: Album) {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    setActive(album); setMedia([]); setLightbox(null);
    const s = createClient();
    if (s) {
      const { data } = await s.from("gallery_media").select("*").eq("album_id", album.id).order("sort_order");
      setMedia(data ?? []);
    }
  }
  const step = useCallback((dir: number) => {
    setLightbox((i) => (i === null || !photos.length ? i : (i + dir + photos.length) % photos.length));
  }, [photos.length]);

  const lightboxOpen = lightbox !== null;
  useEffect(() => {
    if (!lightboxOpen) return;
    // Focus the dialog once on open (not on every prev/next step) and
    // return focus to the tile that opened it on close.
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "Tab") {
        const box = closeRef.current?.closest(".lightbox");
        const focusables = box ? Array.from(box.querySelectorAll<HTMLElement>("button, a[href]")) : [];
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      opener?.focus?.();
    };
  }, [lightboxOpen, step]);

  async function share(url: string, title: string) {
    try {
      if (navigator.share) await navigator.share({ title, url });
      else await navigator.clipboard.writeText(url);
    } catch { /* visitor cancelled */ }
  }

  const current = lightbox !== null ? photos[lightbox] : null;
  return (
    <PublicShell crumb="Gallery">
      <main id="main-content" tabIndex={-1} className="public-content gallery-page">
        <span className="eyebrow">{txt("gallery.eyebrow", "Moments At Apple")}</span>
        <h1>{txt("gallery.title", "Photo & Video Gallery")}</h1>
        {!active && (
          <>
            <div className="gallery-filters" role="group" aria-label="Filter Albums By Category">
              <button type="button" className={filter === "All" ? "active" : ""} aria-pressed={filter === "All"} onClick={() => setFilter("All")}>
                {`All Albums `}<span>{albums.length}</span>
              </button>
              {categories.map(({ label, count }) => (
                <button key={label} type="button" className={filter === label ? "active" : ""} aria-pressed={filter === label} onClick={() => setFilter(label)}>
                  {`${label} `}<span>{count}</span>
                </button>
              ))}
            </div>
            {!loaded && <div className="gallery-shimmer" aria-label="Loading Albums"><i /><i /><i /></div>}
            {loaded && !visibleAlbums.length && (
              <div className="gallery-empty"><Images size={34} aria-hidden="true" /><h2>No Albums Here Yet</h2><p>Photo albums will be published here soon.</p></div>
            )}
            <div className="public-cards gallery-albums">
              {visibleAlbums.map((a) => (
                <button className="album-card" key={a.id} onClick={() => void open(a)}>
                  {a.cover_url
                    // eslint-disable-next-line @next/next/no-img-element -- CMS photo at system default size
                    ? <img loading="lazy" decoding="async" width={1600} height={1200} src={a.cover_url} alt={a.title} />
                    : <span className="album-cover-fallback"><Images size={36} aria-hidden="true" /></span>}
                  <span className="notice-tag">{categoryLabel(a.category)}</span>
                  <h2>{a.title}</h2><p>{a.description}</p><b>View Album →</b>
                </button>
              ))}
            </div>
          </>
        )}
        {active && (
          <section aria-label={active.title}>
            <button className="outline-btn" onClick={() => { setActive(null); setLightbox(null); window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior }); }}>← All Albums</button>
            <span className="notice-tag gallery-album-tag">{categoryLabel(active.category)}</span>
            <h2 className="gallery-album-title">{active.title}</h2>
            {active.description && <p>{active.description}</p>}
            {!media.length && <div className="gallery-empty"><Images size={34} aria-hidden="true" /><h2>Photos Coming Soon</h2><p>Photos for this album will be published here.</p></div>}
            <div className="gallery-grid">
              {media.map((m) => m.media_type === "video" ? (
                <figure key={m.id} className="gallery-tile">
                  <video src={m.media_url} controls preload="metadata" />
                  {m.caption && <figcaption>{m.caption}</figcaption>}
                </figure>
              ) : (
                <figure key={m.id} className="gallery-tile">
                  <button type="button" className="gallery-tile-btn" onClick={() => setLightbox(photos.indexOf(m))}
                    aria-label={`View Photo${m.caption ? `: ${m.caption}` : ""}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- CMS photo at system default size */}
                    <img loading="lazy" decoding="async" width={1600} height={1200} src={m.media_url} alt={m.alt_text || m.caption || active.title} />
                    {m.caption && <span className="gallery-caption">{m.caption}</span>}
                  </button>
                </figure>
              ))}
            </div>
          </section>
        )}
        {current && lightbox !== null && createPortal(
          <div className="lightbox" role="dialog" aria-modal="true" aria-label={current.caption || active?.title || "Photo"}
            onClick={() => setLightbox(null)}
            onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
              touchX.current = null;
            }}>
            <button ref={closeRef} type="button" className="lightbox-btn lightbox-close" aria-label="Close Photo" onClick={() => setLightbox(null)}><X /></button>
            <button type="button" className="lightbox-btn lightbox-prev" aria-label="Previous Photo" onClick={(e) => { e.stopPropagation(); step(-1); }}><ChevronLeft /></button>
            <figure className="lightbox-figure" onClick={(e) => e.stopPropagation()}>
              {/* eslint-disable-next-line @next/next/no-img-element -- full-size CMS photo */}
              <img src={current.media_url} alt={current.alt_text || current.caption || active?.title || ""} />
              <figcaption>
                <span>{current.caption || active?.title}</span>
                <span className="lightbox-counter">{`${lightbox + 1} / ${photos.length}`}</span>
              </figcaption>
              <div className="lightbox-actions">
                <a href={current.media_url} download target="_blank" rel="noopener noreferrer"><Download size={15} aria-hidden="true" /> Download</a>
                <button type="button" onClick={() => void share(current.media_url, current.caption || active?.title || "Apple International School")}><Share2 size={15} aria-hidden="true" /> Share</button>
              </div>
            </figure>
            <button type="button" className="lightbox-btn lightbox-next" aria-label="Next Photo" onClick={(e) => { e.stopPropagation(); step(1); }}><ChevronRight /></button>
          </div>, document.body)}
      </main>
    </PublicShell>
  );
}
