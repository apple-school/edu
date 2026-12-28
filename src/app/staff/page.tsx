"use client";
import PublicShell from "@/components/PublicShell";
import StaffProfiles from "@/components/StaffProfiles";
import { useSiteContent } from "@/lib/site-content";

export default function Staff() {
  const { text: txt } = useSiteContent();
  return (
    <PublicShell crumb="Staff">
      <main id="main-content" tabIndex={-1} className="public-content">
        <span className="eyebrow">{txt("staff.eyebrow", "The People Behind Apple")}</span>
        <h1>{txt("staff.title", "Our Faculty & Staff")}</h1>
        <p className="staff-intro">{txt("staff.intro", "Meet the teachers and team members who make Apple International School a caring place to learn, grow and discover.")}</p>
        <StaffProfiles />
      </main>
    </PublicShell>
  );
}
