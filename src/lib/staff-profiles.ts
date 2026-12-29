export type StaffGroup = "Leadership" | "Apple Seeds" | "Primary" | "Secondary" | "ECA & Sports" | "Admin & Support";
export type StaffProfile = { name: string; role: string; group: StaffGroup; experience: number; photo?: string };
export const STAFF_GROUPS: StaffGroup[] = ["Leadership", "Apple Seeds", "Primary", "Secondary", "ECA & Sports", "Admin & Support"];

/** Starter profiles shown until real staff are added in Dashboard > Website > Faculty Directory.
 *  Principal and Coordinator are the real, owner-confirmed leadership; the other 38 are
 *  editable placeholders to be replaced with real staff names, roles and photos. */
export const STARTER_STAFF: StaffProfile[] = [
  { name: "Yam Nath Mainali", role: "Principal", group: "Leadership", experience: 20 },
  { name: "Dharma Raj Khatiwada", role: "Coordinator", group: "Leadership", experience: 16 },
  { name: "Sunita Shrestha", role: "Apple Seeds In-Charge", group: "Apple Seeds", experience: 12 },
  { name: "Anita Gurung", role: "Playgroup Teacher", group: "Apple Seeds", experience: 6 },
  { name: "Prerana Tamang", role: "Nursery Teacher", group: "Apple Seeds", experience: 5 },
  { name: "Kabita Rai", role: "L.K.G Teacher", group: "Apple Seeds", experience: 7 },
  { name: "Sarita Magar", role: "U.K.G Teacher", group: "Apple Seeds", experience: 8 },
  { name: "Nirmala Poudel", role: "Apple Seeds Teacher", group: "Apple Seeds", experience: 9 },
  { name: "Asmita Karki", role: "Apple Seeds Assistant Teacher", group: "Apple Seeds", experience: 3 },
  { name: "Rojina Shrestha", role: "Early Childhood Teacher", group: "Apple Seeds", experience: 4 },
  { name: "Bishnu Prasad Sharma", role: "Primary In-Charge", group: "Primary", experience: 15 },
  { name: "Gita Adhikari", role: "Class One Teacher", group: "Apple Seeds", experience: 10 },
  { name: "Deepa Bhandari", role: "Class Two Teacher", group: "Primary", experience: 8 },
  { name: "Mina Thapa", role: "Class Three Teacher", group: "Primary", experience: 11 },
  { name: "Sangita KC", role: "Class Four Teacher", group: "Primary", experience: 7 },
  { name: "Ramesh Chandra Joshi", role: "Class Five Teacher", group: "Primary", experience: 13 },
  { name: "Pooja Sharma", role: "English Teacher, Primary", group: "Primary", experience: 6 },
  { name: "Kiran Bahadur Rana", role: "Mathematics Teacher, Primary", group: "Primary", experience: 9 },
  { name: "Laxmi Neupane", role: "Nepali Teacher, Primary", group: "Primary", experience: 12 },
  { name: "Sujan Shrestha", role: "Computer Teacher, Primary", group: "Primary", experience: 5 },
  { name: "Hari Bahadur Thapa", role: "Secondary In-Charge", group: "Secondary", experience: 18 },
  { name: "Rajan Kumar Shrestha", role: "Mathematics Teacher, Secondary", group: "Secondary", experience: 14 },
  { name: "Dr. Sita Ram Pokharel", role: "Science Teacher, Secondary", group: "Secondary", experience: 16 },
  { name: "Manisha Sharma", role: "English Teacher, Secondary", group: "Secondary", experience: 10 },
  { name: "Tek Bahadur Gurung", role: "Nepali Teacher, Secondary", group: "Secondary", experience: 15 },
  { name: "Binod Prasad Acharya", role: "Social Studies Teacher", group: "Secondary", experience: 11 },
  { name: "Anil Kumar Yadav", role: "Optional Mathematics Teacher", group: "Secondary", experience: 9 },
  { name: "Sabina Maharjan", role: "Computer Science Teacher", group: "Secondary", experience: 7 },
  { name: "Prakash Chandra Bhatta", role: "Accountancy Teacher", group: "Secondary", experience: 12 },
  { name: "Usha Kiran Sharma", role: "Health & Environment Teacher", group: "Secondary", experience: 8 },
  { name: "Dipendra Bahadur KC", role: "Physics Teacher", group: "Secondary", experience: 13 },
  { name: "Rita Kumari Chaudhary", role: "Chemistry Teacher", group: "Secondary", experience: 9 },
  { name: "Suraj Tamang", role: "Sports Coordinator", group: "ECA & Sports", experience: 10 },
  { name: "Asha Rai", role: "Music Teacher", group: "ECA & Sports", experience: 8 },
  { name: "Nabin Shrestha", role: "Art Teacher", group: "ECA & Sports", experience: 6 },
  { name: "Chandra Kala Magar", role: "Dance Teacher", group: "ECA & Sports", experience: 7 },
  { name: "Bikash Thapa", role: "Taekwondo Instructor", group: "ECA & Sports", experience: 11 },
  { name: "Kamala Devi Sharma", role: "School Administrator", group: "Admin & Support", experience: 14 },
  { name: "Sarita Kumari Singh", role: "Front Desk Officer", group: "Admin & Support", experience: 5 },
  { name: "Ramesh Bahadur Bista", role: "Hostel Warden", group: "Admin & Support", experience: 12 },
];

export function parseStaffProfiles(raw: string): StaffProfile[] | null {
  if (!raw.trim()) return null;
  try {
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return null;
    const clean = list
      .filter((x: Record<string, unknown>) => x && typeof x.name === "string" && x.name.trim())
      .map((x: Record<string, unknown>) => ({
        name: String(x.name).trim(),
        role: String(x.role ?? x.position ?? "Teacher").trim(),
        group: (x.group === "Montessori" ? "Apple Seeds" : STAFF_GROUPS.includes(x.group as StaffGroup) ? x.group : "Primary") as StaffGroup,
        experience: Math.max(0, Math.min(50, Number(x.experience) || 0)),
        photo: typeof x.photo === "string" && x.photo.startsWith("http") ? x.photo : undefined,
      }));
    return clean.length ? clean : null;
  } catch { return null; }
}

export function staffInitials(name: string) {
  return name.replace(/^Dr\.\s*/i, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
}
