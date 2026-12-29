"use client";

import { useState } from "react";
import {
  BookOpen,
  Crown,
  HeartPulse,
  Leaf,
  Palette,
  Sparkles,
  Trophy,
  Wrench,
} from "lucide-react";
import { sitePath } from "@/lib/paths";
import { useSiteContent } from "@/lib/site-content";

type EcaCategory = {
  id: string;
  title: string;
  tagline: string;
  outcome: string;
  icon: typeof BookOpen;
  tone: string;
  clubs: string[];
};

/* Content transcribed from the school's official "School's ECA Structures"
   poster supplied by the owner. Keep in sync with that poster. */
export const ecaCategories: EcaCategory[] = [
  {
    id: "academic",
    title: "Academic & Intellectual Activities",
    tagline: "To improve knowledge and critical thinking.",
    outcome: "Helps students become confident and knowledgeable",
    icon: BookOpen,
    tone: "red",
    clubs: [
      "Science Club",
      "Math Club",
      "ICT / Coding Club",
      "English Speaking Club",
      "Nepali Literature Club",
      "Debate Club",
      "Public Speaking Club",
      "GK & Current Affairs Club",
      "Robotics Club",
    ],
  },
  {
    id: "creative",
    title: "Creative & Arts Activities",
    tagline: "To develop creativity and expression.",
    outcome: "Builds confidence and creativity",
    icon: Palette,
    tone: "gold",
    clubs: [
      "Drawing & Painting",
      "Craft Making",
      "Music Club",
      "Dance Club",
      "Drama & Theatre",
      "Singing",
      "Instrumental Music",
      "Poetry Writing",
      "Story Writing",
      "Photography Club",
    ],
  },
  {
    id: "sports",
    title: "Sports & Physical Activities",
    tagline: "For health and teamwork.",
    outcome: "Improves physical and mental health",
    icon: Trophy,
    tone: "green",
    clubs: [
      "Football",
      "Basketball",
      "Cricket",
      "Table Tennis / Badminton",
      "Volleyball",
      "Chess",
      "Karate / Taekwondo",
      "Yoga",
      "Athletics",
      "Zumba / Aerobics",
    ],
  },
  {
    id: "leadership",
    title: "Leadership & Social Activities",
    tagline: "To develop leadership and responsibility.",
    outcome: "Develops discipline and leadership",
    icon: Crown,
    tone: "burgundy",
    clubs: [
      "Student Council",
      "Junior Red Cross",
      "Leadership Club",
      "Volunteer Club",
      "Social Service Club",
      "Environment Club",
      "Peace & Kindness Club",
    ],
  },
  {
    id: "life-skills",
    title: "Life Skills & Practical Learning",
    tagline: "To prepare students for real life.",
    outcome: "Builds future-ready students",
    icon: Wrench,
    tone: "teal",
    clubs: [
      "Communication Skills",
      "Personality Development",
      "Financial Literacy",
      "Entrepreneurship Club",
      "Public Speaking",
      "First Aid Training",
      "Digital Skills",
      "Career Counseling Club",
    ],
  },
  {
    id: "culture",
    title: "Culture & Heritage Activities",
    tagline: "To preserve Nepali culture.",
    outcome: "Promotes national identity and values",
    icon: Leaf,
    tone: "orange",
    clubs: [
      "Cultural Dance",
      "Folk Music",
      "Traditional Dress Program",
      "Festival Celebration Club",
      "Sanskrit & Sloka Club",
      "Heritage Awareness Club",
    ],
  },
  {
    id: "health",
    title: "Health & Awareness Activities",
    tagline: "Very useful in Kathmandu schools.",
    outcome: "Builds responsible citizens",
    icon: HeartPulse,
    tone: "blue",
    clubs: [
      "Health Awareness Club",
      "Cleanliness Campaign",
      "Anti-Smoking Campaign",
      "Mental Health Awareness",
      "Nutrition Awareness",
      "Cancer Awareness Program",
      "Community Health Club",
    ],
  },
];

export default function EcaSection({ compact = false }: { compact?: boolean }) {
  const { text } = useSiteContent();
  const [activeId, setActiveId] = useState(ecaCategories[0].id);
  // Owner-editable via Website Editor (site_content eca.* keys);
  // poster content above remains the fallback.
  const categories = ecaCategories.map((category) => ({
    ...category,
    title: text(`eca.${category.id}.title`, category.title),
    tagline: text(`eca.${category.id}.tagline`, category.tagline),
    outcome: text(`eca.${category.id}.outcome`, category.outcome),
    clubs: text(`eca.${category.id}.clubs`, category.clubs.join("\n"))
      .split(/\n|,/).map((club) => club.trim()).filter(Boolean),
  }));
  const active =
    categories.find((category) => category.id === activeId) ?? categories[0];
  const ActiveIcon = active.icon;
  const poster = sitePath("/images/eca-structures.webp");

  return (
    <section className="eca-section" id="eca" aria-labelledby="eca-heading">
      <div className="section-heading">
        <span className="eyebrow">
          <Sparkles size={14} /> {text("eca.eyebrow", "Extra-Curricular Activities")}
        </span>
        <h2 id="eca-heading">{text("eca.title", "Discover Your Spark.")}</h2>
        <p>{text("eca.intro", "Seven ECA pathways, dozens of clubs — every Apple learner finds a place to shine beyond the classroom.")}</p>
      </div>

      <div className="eca-tabs" role="tablist" aria-label="ECA Categories">
        {categories.map((category) => {
          const Icon = category.icon;
          const selected = category.id === active.id;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              id={`eca-tab-${category.id}`}
              aria-selected={selected}
              aria-controls={`eca-panel-${category.id}`}
              tabIndex={selected ? 0 : -1}
              onKeyDown={(e)=>{const i=categories.findIndex(c=>c.id===category.id);let n:number|null=null;if(e.key==="ArrowRight")n=(i+1)%categories.length;else if(e.key==="ArrowLeft")n=(i-1+categories.length)%categories.length;else if(e.key==="Home")n=0;else if(e.key==="End")n=categories.length-1;if(n!==null){e.preventDefault();setActiveId(categories[n].id);document.getElementById(`eca-tab-${categories[n].id}`)?.focus();}}}
              className={`eca-tab tone-${category.tone}${selected ? " active" : ""}`}
              onClick={() => setActiveId(category.id)}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{category.title.replace(" Activities", "").replace(" & Practical Learning", "")}</span>
            </button>
          );
        })}
      </div>

      <div
        className={`eca-panel tone-${active.tone}`}
        role="tabpanel"
        id={`eca-panel-${active.id}`}
        aria-labelledby={`eca-tab-${active.id}`}
      >
        <div className="eca-panel-head">
          <span className="eca-panel-icon" aria-hidden="true">
            <ActiveIcon size={26} />
          </span>
          <div>
            <h3>{active.title}</h3>
            <p>{active.tagline}</p>
          </div>
          <span className="eca-outcome">✓ {active.outcome}</span>
        </div>
        <ul className="eca-clubs">
          {active.clubs.map((club) => (
            <li key={club}>{club}</li>
          ))}
        </ul>
      </div>

      {!compact && (
        <figure className="eca-poster">
          <a href={poster} target="_blank" rel="noopener noreferrer">
            <img
              src={poster}
              alt="School's ECA Structures poster listing all seven activity categories and their clubs at Apple International School"
              loading="lazy"
              decoding="async"
              width={1920}
              height={785}
            />
          </a>
          <figcaption>
            Our official ECA Structures poster — tap to view it larger.
          </figcaption>
        </figure>
      )}
    </section>
  );
}
