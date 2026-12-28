"use client";
import PublicShell from "@/components/PublicShell";

import EcaSection from "@/components/EcaSection";
import { useSiteContent } from "@/lib/site-content";
import { sitePath } from "@/lib/paths";
import { ArrowRight, Images, Landmark } from "lucide-react";

export default function CampusLifePage() {
  const { text: txt } = useSiteContent();
  return (
    <PublicShell crumb="Campus Life"><main id="main-content" tabIndex={-1} className="public-content campus-life-page">
      <span className="eyebrow">Life At Apple</span>
      <h1>{txt("campus.title", "Campus Life At Apple")}</h1>
      <p>
        {txt(
          "campus.intro",
          "Explore academics, creative arts, sports, leadership, life skills, culture and health-awareness activities.",
        )}
      </p>
      <figure className="campus-banner">
        <img
          src={sitePath("/images/welcome-banner.webp")}
          alt="Welcome to Apple — apple mascots in school uniform with grades from Playgroup to Ten"
          width={1920}
          height={480}
          fetchPriority="high"
          decoding="async"
        />
      </figure>
      <p>
        {txt(
          "campus.details",
          "Students take part in academic clubs, creative arts, sports, leadership, practical life skills, cultural heritage and health-awareness activities.",
        )}
      </p>

      <EcaSection />

      <div className="campus-cta-cards">
        <a href={sitePath("/facilities")}>
          <Landmark size={22} aria-hidden="true" />
          <b>Explore Our Facilities</b>
          <span>Classrooms, play spaces and learning corners.</span>
          <em>
            Visit Facilities <ArrowRight size={14} />
          </em>
        </a>
        <a href={sitePath("/gallery")}>
          <Images size={22} aria-hidden="true" />
          <b>View School Gallery</b>
          <span>Moments from events, activities and celebrations.</span>
          <em>
            Open Gallery <ArrowRight size={14} />
          </em>
        </a>
      </div>
    </main></PublicShell>
  );
}
