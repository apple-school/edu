"use client";
/** Loading placeholder so list pages never flash a false "empty" message. */
export default function ListSkeleton({ count = 3, label = "Loading…" }: { count?: number; label?: string }) {
  return (
    <div className="list-skeleton" role="status" aria-label={label}>
      {Array.from({ length: count }, (_, i) => (
        <div className="list-skeleton-card" key={i} aria-hidden="true">
          <span className="list-skeleton-line short" />
          <span className="list-skeleton-line" />
          <span className="list-skeleton-line medium" />
        </div>
      ))}
      <span className="list-skeleton-label">{label}</span>
    </div>
  );
}
