"use client";
import { useEffect, useMemo, useState } from "react";
import { useSiteContent } from "@/lib/site-content";
import { createClient } from "@/lib/supabase/client";
import { sitePath } from "@/lib/paths";
import { STARTER_STAFF, STAFF_GROUPS, parseStaffProfiles, staffInitials, type StaffProfile } from "@/lib/staff-profiles";

const AVATAR_HUES = ["#C00000", "#307030", "#600000", "#B45309", "#1D4ED8", "#7C3AED", "#0F766E", "#BE185D"];

function groupFromDepartment(dept: string, position: string): StaffProfile["group"] {
  const s = `${dept} ${position}`.toLowerCase();
  if (/principal|coordinator|leadership|head/.test(s)) return "Leadership";
  if (/apple seeds|montessori|playgroup|nursery|l\.?k\.?g|u\.?k\.?g|early|class (one|1)\b/.test(s)) return "Apple Seeds";
  if (/sport|eca|music|dance|art|taekwondo|coach/.test(s)) return "ECA & Sports";
  if (/admin|office|account|warden|support|front desk|reception/.test(s)) return "Admin & Support";
  if (/secondary|class (six|seven|eight|nine|ten|6|7|8|9|10)/.test(s)) return "Secondary";
  return "Primary";
}

export default function StaffProfiles({ preview = false }: { preview?: boolean }) {
  const { text } = useSiteContent();
  const [real, setReal] = useState<StaffProfile[]>([]);
  const [filter, setFilter] = useState<string>("All");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const sb = createClient();
    if (!sb) return;
    void sb.from("staff").select("*").eq("is_published", true).order("sort_order").then(({ data }) => {
      if (!data?.length) return;
      setReal(data.map((x: Record<string, unknown>) => {
        const expMatch = `${x.qualifications ?? ""} ${x.biography ?? ""} ${x.department ?? ""}`.match(/(\d{1,2})\s*(?:\+)?\s*(?:years?|yrs?)/i);
        return {
          name: String(x.full_name ?? "").trim(),
          role: String(x.position ?? "Teacher").trim(),
          group: groupFromDepartment(String(x.department ?? ""), String(x.position ?? "")),
          experience: expMatch ? Number(expMatch[1]) : 0,
          photo: typeof x.photo_url === "string" && x.photo_url ? x.photo_url : undefined,
        } as StaffProfile;
      }).filter((p) => p.name));
    }, () => undefined);
  }, []);

  const profiles = useMemo(() => {
    const edited = parseStaffProfiles(text("staff.profiles", ""));
    const starters = edited ?? STARTER_STAFF;
    const showStarters = text("staff.show_starters", "true") !== "false";
    const realNames = new Set(real.map((p) => p.name.toLowerCase()));
    const merged = [...real, ...(showStarters ? starters.filter((p) => !realNames.has(p.name.toLowerCase())) : [])];
    // Leadership first, then group order, then experience
    return merged.sort((a, b) => STAFF_GROUPS.indexOf(a.group) - STAFF_GROUPS.indexOf(b.group) || b.experience - a.experience);
  }, [real, text]);

  const visible = useMemo(() => {
    let list = profiles;
    if (preview) return list.slice(0, 8);
    if (filter !== "All") list = list.filter((p) => p.group === filter);
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((p) => `${p.name} ${p.role} ${p.group}`.toLowerCase().includes(q));
    return list;
  }, [profiles, filter, query, preview]);

  const card = (p: StaffProfile, i: number) => (
    <article className="staff-card" key={`${p.name}-${p.role}`}>
      {p.photo
        ? <img className="staff-photo" src={p.photo} alt="" width={800} height={800} loading="lazy" decoding="async" />
        : <span className="staff-photo staff-initials" style={{ background: AVATAR_HUES[i % AVATAR_HUES.length] }} aria-hidden="true">{staffInitials(p.name)}</span>}
      <h3>{p.name}</h3>
      <p className="staff-role">{p.role}</p>
      <div className="staff-badges">
        <span className="staff-group-chip">{p.group}</span>
        {p.experience > 0 && <span className="staff-exp-chip">{`${p.experience} ${p.experience === 1 ? "Year" : "Years"} Experience`}</span>}
      </div>
    </article>
  );

  if (preview) return (
    <section className="staff-preview" data-preview-anchor="staff-preview" aria-labelledby="staff-preview-heading">
      <div className="section-heading">
        <span className="eyebrow">The People Behind Apple</span>
        <h2 id="staff-preview-heading">Meet Our Teachers &amp; Staff</h2>
        <p>{`${profiles.length} dedicated educators and team members caring for every Apple learner.`}</p>
      </div>
      <div className="staff-grid-new">{visible.map(card)}</div>
      <p className="staff-preview-more"><a className="primary-btn" href={sitePath("/staff")}>{`Meet All ${profiles.length} Staff Members`}</a></p>
    </section>
  );

  return (
    <>
      <div className="staff-tools">
        <div className="staff-filters" role="group" aria-label="Filter Staff By Group">
          {["All", ...STAFF_GROUPS].map((g) => {
            const count = g === "All" ? profiles.length : profiles.filter((p) => p.group === g).length;
            return <button type="button" key={g} aria-pressed={filter === g} className={filter === g ? "staff-filter active" : "staff-filter"} onClick={() => setFilter(g)}>{g} <span>{count}</span></button>;
          })}
        </div>
        <label className="staff-search">
          <span className="sr-only">Search Staff By Name Or Role</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search By Name Or Role…" />
        </label>
      </div>
      <p className="staff-count" role="status">{`Showing ${visible.length} of ${profiles.length} staff members`}</p>
      {visible.length
        ? <div className="staff-grid-new">{visible.map(card)}</div>
        : <p className="staff-empty">No staff members match your search. Please try another name or group.</p>}
    </>
  );
}
