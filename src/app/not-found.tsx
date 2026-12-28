import { sitePath } from "@/lib/paths";
import PublicShell from "@/components/PublicShell";

export default function NotFound() {
  return (
    <PublicShell crumb="Page not found"><main id="main-content" className="public-content" style={{ textAlign: "center" }}>
      <span className="eyebrow">404</span>
      <h1>Page not found</h1>
      <p>Sorry, the page you are looking for does not exist or may have moved.</p>
      <p>
        <a className="primary-btn" href={sitePath("/")}>Return home</a>{" "}
        <a className="outline-btn" href={sitePath("/admissions")}>Apply for Admission</a>{" "}
        <a className="outline-btn" href={sitePath("/contact")}>Contact the school</a>
      </p>
    </main></PublicShell>
  );
}
