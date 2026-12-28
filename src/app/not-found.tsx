import { sitePath } from "@/lib/paths";
import PublicShell from "@/components/PublicShell";

export default function NotFound() {
  return (
    <PublicShell crumb="Page Not Found"><main id="main-content" className="public-content" style={{ textAlign: "center" }}>
      <span className="eyebrow">404</span>
      <h1>Page Not Found</h1>
      <p>Sorry, the page you are looking for does not exist or may have moved.</p>
      <p style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <a className="primary-btn" href={sitePath("/")}>Return Home</a>
        <a className="outline-btn" href={sitePath("/admissions")}>Apply For Admission</a>
        <a className="outline-btn" href={sitePath("/contact")}>Contact the school</a>
      </p>
    </main></PublicShell>
  );
}
