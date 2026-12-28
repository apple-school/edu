"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main
      id="main-content"
      style={{
        minHeight: "70vh", display: "grid", placeItems: "center", padding: 24,
        background: "#fffaf1", color: "#2b2118", fontFamily: "Georgia, serif", textAlign: "center",
      }}
    >
      <div style={{ maxWidth: 520 }}>
        <p style={{ color: "#8a5a00", fontWeight: 800, letterSpacing: ".08em", fontSize: 12 }}>APPLE INTERNATIONAL SCHOOL</p>
        <h1 style={{ color: "#600000", fontSize: 34, margin: "10px 0" }}>Something Went Wrong</h1>
        <p style={{ fontFamily: "Arial, sans-serif", lineHeight: 1.6, color: "#57493a" }}>
          This page hit a problem while loading. Please try again — if it keeps happening,
          contact the school office on +977 9861371371.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginTop: 20, fontFamily: "Arial, sans-serif" }}>
          <button
            type="button"
            onClick={() => reset()}
            style={{ background: "#c00000", color: "#fff", border: 0, borderRadius: 999, padding: "13px 26px", fontWeight: 800, cursor: "pointer" }}
          >
            Try Again
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{ background: "#fff", color: "#600000", border: "2px solid #ecdcc0", borderRadius: 999, padding: "13px 26px", fontWeight: 800, cursor: "pointer" }}
          >
            Reload Page
          </button>
          <a
            href="/edu/"
            style={{ background: "#fff", color: "#600000", border: "2px solid #ecdcc0", borderRadius: 999, padding: "13px 26px", fontWeight: 800, textDecoration: "none" }}
          >
            Back To Home
          </a>
        </div>
      </div>
    </main>
  );
}
