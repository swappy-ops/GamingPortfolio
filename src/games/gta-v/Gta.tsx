import { useState } from "react";
import { GameShell } from "../../components/GameShell";
import { ProjectDetail } from "../../components/ProjectDetail";
import { useGameKeys } from "../../components/keys";
import { PERSONAL, PROJECT_MAP, type SharedProject } from "../../data/portfolio";

/**
 * GTA V — open-world navigation over real places.
 * The map carries only locations the archive actually records: Noida (Amity),
 * Kasar Devi, Meerut, Delhi (AUD), Dehradun and online roles. Character
 * switching cycles three working modes grounded in the disciplines. Missions
 * and activities at each location are the archive's own projects and roles.
 */

interface Location {
  id: string;
  name: string;
  x: number; // stylised map coordinates (0-100)
  y: number;
  missions: string[]; // project ids from the archive
  activities: { title: string; sub: string }[];
  note: string;
}

const LOCATIONS: Location[] = [
  {
    id: "noida",
    name: "Noida — Amity University",
    x: 34,
    y: 30,
    missions: ["workgraph", "elena-tutor", "healthcare-omnichannel", "soundcloud-analysis", "gamified-todo", "side-rpg"],
    activities: [
      { title: "Experience Design Club", sub: "Systems Designer & Community Infrastructure Lead · 2025–Present" },
      { title: "B.Des, UX & Interaction Design", sub: "Amity University · 2023–Present · in progress" },
      { title: "Freelance Designer & Creative Technologist", sub: "2022–Present" },
    ],
    note: "Campus chapter: the B.Des arc, the Experience Design Club and campus-born builds.",
  },
  {
    id: "kasar-devi",
    name: "Kasar Devi — Crank's Ridge",
    x: 58,
    y: 22,
    missions: ["stars-pines", "kasareconomy", "waterintel", "kasar-digital-twin", "abbys-place", "thoda-slow"],
    activities: [
      { title: "OABC Fieldwork — Kind Beings", sub: "13–19 Jul 2026 · community outreach around Kasar Devi" },
    ],
    note: "Research & community corridor: hospitality ops, the artist economy, water atlas, ridge builds.",
  },
  {
    id: "meerut",
    name: "Meerut — Ahuja Industries",
    x: 52,
    y: 46,
    missions: ["ntcc-erickshaw"],
    activities: [],
    note: "NTCC industrial design project: e-rickshaw assembly workflow research, May–Jul 2026.",
  },
  {
    id: "delhi",
    name: "Delhi — Ambedkar University",
    x: 40,
    y: 40,
    missions: [],
    activities: [
      { title: "Dr. B. R. Ambedkar University Delhi", sub: "B.Sc Mathematics (Honours) · attended 2020–2023 · no degree awarded" },
    ],
    note: "Where the mathematics years happened — recorded honestly, including the leaving.",
  },
  {
    id: "dehradun",
    name: "Dehradun — Maker Lab",
    x: 26,
    y: 24,
    missions: [],
    activities: [{ title: "Maker Lab Dehradun", sub: "UI/UX & Social Media Manager · Jun–Jul 2023" }],
    note: "Robotics lab: YouTube, Instagram and Meta presence, reels to long-form.",
  },
  {
    id: "online",
    name: "Online — Remote Roles",
    x: 74,
    y: 58,
    missions: ["digidhaara", "stone-age", "menstrual-hygiene-station"],
    activities: [
      { title: "BEIYO", sub: "Designer & Visual Curator / Graphic Design Intern · Apr–Jul 2025 · remote" },
      { title: "InAmigos Foundation", sub: "Graphic Designer · May–Jun 2025 · online" },
      { title: "Shopify Partner Agency", sub: "Design & Development Intern · 2025 · ended (months TBD)" },
      { title: "Freelance Video Editor", sub: "Jul 2020–Present (per resume)" },
    ],
    note: "Remote work: internships and proposals delivered online.",
  },
];

const CHARACTERS = [
  {
    id: "designer",
    name: "THE DESIGNER",
    color: "#5aa0d9",
    note: "UX & interaction design, brand and visual work — the College & Community and proposal work.",
    filter: ["College & Community", "Research & Community"],
  },
  {
    id: "builder",
    name: "THE BUILDER",
    color: "#7ee787",
    note: "Frontend systems, local-first software, AI tooling — the Products & Systems chapter.",
    filter: ["Products & Systems"],
  },
  {
    id: "producer",
    name: "THE PRODUCER",
    color: "#f2cc60",
    note: "Music, spoken word, film and video — the Creative Practice chapter and the audio work.",
    filter: ["Creative Practice"],
  },
];

export function GtaGame({ onExit }: { onExit: () => void }) {
  const [charIdx, setCharIdx] = useState(0);
  const [loc, setLoc] = useState(0);
  const [open, setOpen] = useState<SharedProject | null>(null);
  const [showMissions, setShowMissions] = useState(true);

  const character = CHARACTERS[charIdx];
  const location = LOCATIONS[loc];

  useGameKeys((e) => {
    if (open) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === "Backspace") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (e.key.toLowerCase() === "c") {
      setCharIdx((c) => (c + 1) % CHARACTERS.length);
      return true;
    }
    if (e.key === "ArrowRight") setLoc((l) => (l + 1) % LOCATIONS.length);
    else if (e.key === "ArrowLeft") setLoc((l) => (l + LOCATIONS.length - 1) % LOCATIONS.length);
    else if (e.key === "ArrowDown") setLoc((l) => (l + 3) % LOCATIONS.length);
    else if (e.key === "ArrowUp") setLoc((l) => (l + LOCATIONS.length - 3) % LOCATIONS.length);
    else return false;
    return true;
  });

  const missionList = location.missions.map((id) => PROJECT_MAP.get(id)!).filter(Boolean);

  return (
    <GameShell
      theme="gta"
      title="GTA V"
      screen={`WORLD MAP — ${character.name}`}
      hints={["←→↑↓ move between locations", "C switch character", "Click marker to open", "Esc exit"]}
      onExit={onExit}
    >
      <div className="gta-wrap">
        <div className="gta-map-area">
          <div className="gta-map" role="img" aria-label="Stylised map of recorded work locations">
            <svg viewBox="0 0 100 70" preserveAspectRatio="none" className="gta-svg">
              <defs>
                <linearGradient id="gtaSea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#12331f" />
                  <stop offset="1" stopColor="#0d2718" />
                </linearGradient>
              </defs>
              <rect width="100" height="70" fill="url(#gtaSea)" />
              <path d="M0 8 Q14 4 22 10 T44 8 Q60 2 74 9 T100 7 V0 H0 Z" fill="#1d4a2e" opacity="0.6" />
              <path d="M6 62 Q20 54 34 60 T66 58 Q82 52 96 60 V70 H6 Z" fill="#1d4a2e" opacity="0.6" />
              <path d="M10 26 Q24 20 36 28 T62 30 Q78 26 92 34" stroke="#2c5e3b" strokeWidth="0.7" fill="none" />
              <path d="M16 46 Q30 40 46 46 T78 44" stroke="#2c5e3b" strokeWidth="0.7" fill="none" />
              <text x="3" y="6" fontSize="2.6" fill="#5b8a6b" fontFamily="monospace">NORTH</text>
            </svg>
            {LOCATIONS.map((l, i) => (
              <button
                key={l.id}
                className={`gta-marker ${i === loc ? "sel" : ""} ${character.filter.length && l.missions.some((id) => {
                  const p = PROJECT_MAP.get(id);
                  return p && character.filter.includes(p.category);
                }) ? "char" : ""}`}
                style={{ left: `${l.x}%`, top: `${l.y}%` }}
                onClick={() => setLoc(i)}
                aria-label={l.name}
              >
                <span className="gta-pin" />
                <span className="gta-pin-label">{l.name}</span>
              </button>
            ))}
          </div>
          <div className="gta-charbar">
            {CHARACTERS.map((c, i) => (
              <button
                key={c.id}
                className={`gta-char ${i === charIdx ? "on" : ""}`}
                style={{ borderColor: c.color }}
                onClick={() => setCharIdx(i)}
              >
                <span className="gta-char-dot" style={{ background: c.color }} />
                {c.name}
              </button>
            ))}
            <span className="gta-char-note">{character.note}</span>
          </div>
        </div>

        <aside className="gta-panel">
          <div className="gta-locname">{location.name}</div>
          <div className="gta-locnote">{location.note}</div>

          <div className="gta-switch">
            <button className={`gta-sw ${showMissions ? "on" : ""}`} onClick={() => setShowMissions(true)}>
              MISSIONS ({missionList.length})
            </button>
            <button className={`gta-sw ${!showMissions ? "on" : ""}`} onClick={() => setShowMissions(false)}>
              ACTIVITIES ({location.activities.length})
            </button>
          </div>

          {showMissions ? (
            <div className="gta-list">
              {missionList.length ? (
                missionList.map((p) => (
                  <button
                    key={p.id}
                    className={`gta-item ${character.filter.includes(p.category) ? "char" : ""}`}
                    onClick={() => setOpen(p)}
                  >
                    <span className="gta-item-name">{p.title}</span>
                    <span className="gta-item-sub">{p.category} · {p.date ?? p.year}</span>
                  </button>
                ))
              ) : (
                <p className="gta-note">No mission (project) recorded at this location — activities only.</p>
              )}
            </div>
          ) : (
            <div className="gta-list">
              {location.activities.length ? (
                location.activities.map((a) => (
                  <div key={a.title} className="gta-item static">
                    <span className="gta-item-name">{a.title}</span>
                    <span className="gta-item-sub">{a.sub}</span>
                  </div>
                ))
              ) : (
                <p className="gta-note">No activities recorded beyond the mission above.</p>
              )}
            </div>
          )}
          <p className="gta-foot">Every location exists because the archive records work there. {PERSONAL.alias} operates from {PERSONAL.location}.</p>
        </aside>
      </div>
      {open ? <ProjectDetail project={open} theme="gta" onClose={() => setOpen(null)} extra="MISSION DETAIL" /> : null}
    </GameShell>
  );
}
