/**
 * THE SHARED PORTFOLIO DATA MODEL.
 *
 * Everything here is DERIVED from the verbatim archive copy in ./archive/
 * (extracted from swappy-ops/FinalPortfolio) — the single source of truth.
 * Every game interface in src/games/ consumes this file and only this file
 * for portfolio content. No portfolio facts are invented, duplicated or
 * restated inside game modules; where the archive is silent (metrics,
 * missing dates) the field stays empty and every interface marks it
 * "not recorded" instead of guessing.
 */

import { ROOT, findNode } from "./archive/nodes";
import { CROSS_LINKS } from "./archive/links";
import type { BoardNode, NodeStatus } from "./archive/types";
import { EMAIL, PROFILES } from "./archive/contact";
import { PIECE_INDEX } from "./archive/pieceIndex";

/* ── Personal ──────────────────────────────────────────────────────────── */

export interface Personal {
  name: string;
  alias: string;
  headline: string;
  location: string;
  summary: string[];
  profiles: { label: string; handle?: string; url: string }[];
}

const root = ROOT;

export const PERSONAL: Personal = {
  name: root.title,
  alias: "Swappy",
  headline: root.peek,
  location: root.facts?.find((f) => f.label === "Location")?.value ?? "Not recorded",
  summary: root.summary ?? [],
  profiles: PROFILES,
};

export const EMAIL_ADDRESS = EMAIL;

/* ── Categories ────────────────────────────────────────────────────────── */

const CHAPTER_LABEL: Record<string, string> = {
  products: "Products & Systems",
  creative: "Creative Practice",
  research: "Research & Community",
  college: "College & Community",
};

const PROJECT_CHAPTERS = ["products", "college", "research", "creative"];

const CATEGORY_NOTE: Record<string, string> = {
  "Products & Systems":
    "Interfaces and local-first systems. Stacks, repositories and live demos are recorded where they exist.",
  "College & Community":
    "Campus work and the degree arc — systems built for the place the work happened in.",
  "Research & Community": "Field research and public infrastructure for a village corridor.",
  "Creative Practice":
    "Sound, spoken word and immersive work. Source texts stay attached to the builds they fed.",
};

const CATEGORY_ORDER = [
  "Products & Systems",
  "College & Community",
  "Research & Community",
  "Creative Practice",
];

/* ── Projects ──────────────────────────────────────────────────────────── */

export interface SharedFact {
  label: string;
  value: string;
}
export interface SharedLink {
  label: string;
  url: string;
}

export interface SharedProject {
  id: string;
  no: string;
  title: string;
  category: string;
  date?: string;
  year: string;
  peek: string;
  badge?: string;
  status?: NodeStatus;
  paragraphs: string[];
  facts: SharedFact[];
  links: SharedLink[];
  related: { title: string; note?: string; id: string }[];
  featured: boolean;
}

const FEATURED = new Set([
  "workgraph",
  "projskep",
  "lifeos",
  "auditorium",
  "kasareconomy",
  "stars-pines",
  "elena-tutor",
  "ntcc-erickshaw",
  "kasar-digital-twin",
]);

function relatedFor(node: BoardNode): SharedProject["related"] {
  const out: { title: string; note?: string; id: string }[] = [];
  for (const id of node.related ?? []) {
    const target = findNode(id);
    if (target) {
      const link = CROSS_LINKS.find(
        (l) => (l.from === node.id && l.to === id) || (l.to === node.id && l.from === id),
      );
      out.push({ title: target.title, note: link?.label, id });
    }
  }
  return out;
}

const rawProjects: { node: BoardNode; chapter: string }[] = (root.children ?? [])
  .filter((c) => PROJECT_CHAPTERS.includes(c.id))
  .flatMap((c) => (c.children ?? []).map((child) => ({ node: child, chapter: c.id })))
  .filter(({ node }) => node.kind === "item" && Boolean(node.summary?.length));

export const PROJECTS: SharedProject[] = rawProjects.map(({ node, chapter }, i) => ({
  id: node.id,
  no: String(i + 1).padStart(2, "0"),
  title: node.title,
  category: CHAPTER_LABEL[chapter] ?? "Archive",
  date: node.date,
  year: node.date && /\d{4}/.test(node.date) ? (node.date.match(/\d{4}/)?.[0] ?? "n.d.") : "n.d.",
  peek: node.peek,
  badge: node.badge,
  status: node.status,
  paragraphs: node.summary ?? [],
  facts: node.facts ?? [],
  links: node.links ?? [],
  related: relatedFor(node),
  featured: FEATURED.has(node.id),
}));

export const PROJECT_MAP = new Map(PROJECTS.map((p) => [p.id, p]));

export const CATEGORIES = CATEGORY_ORDER.filter((c) => PROJECTS.some((p) => p.category === c));

export function categoryNote(category: string): string {
  return CATEGORY_NOTE[category] ?? "";
}

export function projectsIn(category: string): SharedProject[] {
  return PROJECTS.filter((p) => p.category === category);
}

/* ── Experience & Leadership ───────────────────────────────────────────── */

export interface SharedExperience {
  id: string;
  title: string;
  period: string;
  peek: string;
  badge?: string;
  status?: NodeStatus;
  paragraphs: string[];
  facts: SharedFact[];
}

export const EXPERIENCE: SharedExperience[] = (findNode("experience")?.children ?? [])
  .filter((n) => n.kind === "item")
  .map((n) => ({
    id: n.id,
    title: n.title,
    period: n.date ?? "Period not recorded",
    peek: n.peek,
    badge: n.badge,
    status: n.status,
    paragraphs: n.summary ?? [],
    facts: n.facts ?? [],
  }));

/* ── Education ─────────────────────────────────────────────────────────── */

export interface SharedEducation {
  id: string;
  school: string;
  period: string;
  programme: string;
  badge?: string;
  note: string;
}

export const EDUCATION: SharedEducation[] = (findNode("education")?.children ?? [])
  .filter((n) => n.kind === "item")
  .map((n) => ({
    id: n.id,
    school: n.title,
    period: n.date ?? "",
    programme: n.facts?.[0]?.value ?? n.peek,
    badge: n.badge,
    note: (n.summary ?? [])[0] ?? n.peek,
  }));

/* ── Skills (the archive's Working Vocabulary, verbatim) ───────────────── */

export interface SkillGroup {
  label: string;
  items: string[];
}

export const SKILLS: SkillGroup[] = [
  {
    label: "UX and product",
    items: [
      "UX & UI design",
      "Interaction design",
      "Design systems",
      "Information architecture",
      "Wireframing",
      "Product thinking",
      "Visual storytelling",
      "Motion design",
      "Usability",
    ],
  },
  {
    label: "Frontend and engineering",
    items: [
      "HTML5",
      "CSS3",
      "JavaScript",
      "TypeScript",
      "React",
      "Next.js",
      "Vite",
      "Python",
      "FastAPI",
      "Express",
      "SQLite",
      "Alembic",
      "Responsive design",
      "API integration",
      "Liquid templating",
      "Godot Engine",
    ],
  },
  {
    label: "AI and systems",
    items: [
      "AI-assisted workflows",
      "Prompt systems",
      "Automation thinking",
      "AI product ideation",
      "Ollama / local LLMs",
      "Context engineering and persistent-memory orchestration",
    ],
  },
  {
    label: "Visual and creative",
    items: [
      "Figma",
      "Photoshop",
      "Illustrator",
      "Lightroom",
      "GIMP",
      "After Effects",
      "Premiere Pro",
      "DaVinci Resolve",
    ],
  },
  {
    label: "Audio and music",
    items: [
      "FL Studio",
      "Ableton Live",
      "Serum",
      "Sound design",
      "Spoken-word production",
      "Mixing and mastering",
    ],
  },
];

export const CERTIFICATIONS = [
  { label: "Google — Digital Marketing & E-commerce", note: "Resume-listed" },
];

/* ── Disciplines (the archive's five-part self-description) ────────────── */

export interface Discipline {
  no: string;
  title: string;
  note: string;
  count: number;
}

export const DISCIPLINES: Discipline[] = [
  {
    no: "01",
    title: "Interface",
    note: "I build products and software systems",
    count: PROJECTS.filter((p) => p.category === "Products & Systems").length,
  },
  {
    no: "02",
    title: "Practice",
    note: "I lead experience, teams and events",
    count: findNode("experience")?.children?.length ?? 0,
  },
  {
    no: "03",
    title: "Sound",
    note: "I produce music, film scores and spoken word",
    count: findNode("creative")?.children?.length ?? 0,
  },
  {
    no: "04",
    title: "Research",
    note: "I study communities and field systems",
    count: PROJECTS.filter((p) => p.category === "Research & Community").length,
  },
  {
    no: "05",
    title: "Writing",
    note: "I write titled essays and poems",
    count: PIECE_INDEX.length,
  },
];

/* ── Timeline (verbatim from the source archive's presentation layer) ──── */

export interface TimelineEntry {
  year: string;
  date: string;
  title: string;
  detail: string;
  kind: string;
  certainty: "confirmed" | "per resume" | "proposal" | "approximate";
}

export const TIMELINE: TimelineEntry[] = [
  { year: "2020", date: "2020", title: "Senior Secondary, Commerce", detail: "Delhi Public School, Noida — 88.75%.", kind: "Education", certainty: "confirmed" },
  { year: "2020", date: "Jul 2020 – present", title: "Freelance Video Editor", detail: "Storyboarding and post-production. Period as listed in the resume.", kind: "Work", certainty: "per resume" },
  { year: "2020–23", date: "2020–2023", title: "B.Sc Mathematics (Honours), attended", detail: "Dr. B. R. Ambedkar University Delhi. Left in 2023 before completion; no degree awarded.", kind: "Education", certainty: "confirmed" },
  { year: "2022–", date: "2022 – present", title: "Freelance Designer & Creative Technologist", detail: "UX/UI systems, interactive web, immersive frontend, typography and motion, audiovisual work.", kind: "Practice", certainty: "confirmed" },
  { year: "2023", date: "May–Jun 2023", title: "Vishy's / VSPM Trust", detail: "Graphic and logo design, social media — women-led handmade products.", kind: "Work", certainty: "confirmed" },
  { year: "2023", date: "Jun–Jul 2023", title: "Maker Lab Dehradun", detail: "UI/UX and social media manager for a robotics lab.", kind: "Work", certainty: "confirmed" },
  { year: "2023–", date: "2023 – present", title: "B.Des, UX & Interaction Design", detail: "Amity University, Noida. In progress.", kind: "Education", certainty: "confirmed" },
  { year: "2025", date: "2025", title: "Local LLM Proxy", detail: "Node.js, Ollama and ROCm on a self-built AMD machine. Historical work, cross-linked with Baton.", kind: "Project", certainty: "confirmed" },
  { year: "2025", date: "Apr–Jul 2025 · online", title: "BEIYO", detail: "Designer and Visual Curator / Graphic Design Intern, remote.", kind: "Work", certainty: "confirmed" },
  { year: "2025", date: "May–Jun 2025 · online", title: "InAmigos Foundation", detail: "Graphic designer, online — Project SEVA social creatives.", kind: "Work", certainty: "confirmed" },
  { year: "2025", date: "2025 · ended", title: "Shopify Partner Agency", detail: "Shopify design and development internship. Months and agency name not supplied.", kind: "Work", certainty: "approximate" },
  { year: "2025", date: "2025", title: "Fallacy of Belief in a System", detail: "Dark psytrance at 135 BPM with three-voice narration. On SoundCloud.", kind: "Sound", certainty: "confirmed" },
  { year: "2025–", date: "2025 – present", title: "Experience Design Club", detail: "Systems Designer and Community Infrastructure Lead. Start month still to be checked.", kind: "Community", certainty: "approximate" },
  { year: "2026", date: "June 2026", title: "DigiDhaara", detail: "Two-domain proposal for a foundation. Proposal only — not a launched site.", kind: "Proposal", certainty: "proposal" },
  { year: "2026", date: "June 2026", title: "Stone Age Huts, Pangot", detail: "Digital growth proposal and itemised quotation, delivered as static HTML.", kind: "Proposal", certainty: "proposal" },
  { year: "2026", date: "May–Jul 2026", title: "NTCC — UX Research at Ahuja Industries", detail: "Industrial Design Project: workflow optimisation for e-rickshaw assembly operations, Meerut.", kind: "Project", certainty: "confirmed" },
  { year: "2026", date: "13–19 Jul 2026", title: "OABC Fieldwork — Kind Beings", detail: "Week 1: topic finalisation and initial familiarisation for community outreach around Kasar Devi.", kind: "Fieldwork", certainty: "confirmed" },
];

export const isOngoing = (t: TimelineEntry): boolean => /present/i.test(t.date);

/* ── Writing ───────────────────────────────────────────────────────────── */

export interface WritingPiece {
  id: string;
  date: string;
  title: string;
  snippet: string;
}

export const WRITING: WritingPiece[] = PIECE_INDEX.map((p) => ({
  id: p.id,
  date: p.date,
  title: p.title,
  snippet: p.snippet,
}));

/* ── Status language (honest, from the archive's STATUS_NOTE) ──────────── */

export const STATUS_NOTE: Record<NodeStatus, string> = {
  live: "A live demo is recorded in the archive.",
  verified: "Verified in the source archive.",
  proposal: "Proposal stage — not built or launched.",
  resume: "Resume-only concept — not a shipped product.",
  historical: "Historical work; kept as a record, not a current workflow claim.",
  private: "Private project — no public repository.",
  tbd: "Details are unresolved in the source and are not filled in here.",
  ended: "The role has ended; exact months and agency name were not supplied.",
  confirmed: "Confirmed in the source archive.",
};

/** How far along a piece of work is, expressed only with archive states. */
export function stageOf(status?: NodeStatus): "shipped" | "recorded" | "in progress" | "unresolved" {
  if (!status) return "recorded";
  if (status === "live") return "shipped";
  if (status === "verified" || status === "confirmed") return "recorded";
  if (status === "proposal" || status === "resume" || status === "historical") return "in progress";
  return "unresolved";
}

export const SOURCE_OF_TRUTH = {
  repo: "https://github.com/swappy-ops/FinalPortfolio",
  live: "https://swappy-ops.github.io/FinalPortfolio/",
  biodata: "https://swappy-ops.github.io/FinalPortfolio/biodata",
};

/** Short legal-style note shown in the selector footer. */
export const SOURCE_NOTE =
  "All personal and professional information on this site comes from one source of truth: the FinalPortfolio archive. Nothing is invented; missing details are marked as not recorded.";
