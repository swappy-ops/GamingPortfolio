import { useState } from "react";
import { GameFrame } from "../../components/GameFrame";
import { ProjectDetail } from "../../components/ProjectDetail";
import { move, useGameKeys } from "../../components/keys";
import {
  CERTIFICATIONS,
  EDUCATION,
  PERSONAL,
  PROJECTS,
  SKILLS,
  SOURCE_OF_TRUTH,
  TIMELINE,
  isOngoing,
  type SharedProject,
} from "../../data/portfolio";
import "./kingdom-come.css";

/**
 * KINGDOM COME: DELIVERANCE · Henry's inventory desk: ribbon compass with
 * the archive's own hour, candle-lit parchment journal pages that turn as
 * you switch books, an alchemy bench of tinctures per skill group, and a
 * save screen of recorded deeds. All original CSS illumination.
 */

const BOOKS = ["JOURNAL", "PURSES & TOOLS", "ALCHEMY", "SAVES"] as const;

const TINCTURES = [
  { name: "Silver of Rattay", color: "#c8b06a", note: "discipline" },
  { name: "Bane of the Deep", color: "#7a4f3a", note: "craft" },
  { name: "Cockatrice Feather", color: "#8aa46a", note: "boon" },
  { name: "Deer Thistle", color: "#6a8aa4", note: "vigour" },
  { name: "Mullein", color: "#a48a6a", note: "clear mind" },
];

export function KingdomComeGame({ onExit }: { onExit: () => void }) {
  const [book, setBook] = useState(0);
  const [sel, setSel] = useState(0);
  const [turn, setTurn] = useState(0);
  const [open, setOpen] = useState<SharedProject | null>(null);

  const switchBook = (i: number) => {
    setBook(((i + BOOKS.length) % BOOKS.length) as typeof book);
    setSel(0);
    setTurn((t) => t + 1);
  };

  const questList = [...PROJECTS].sort((a, b) => Number(b.featured) - Number(a.featured));
  const cur = questList[Math.min(sel, questList.length - 1)];

  useGameKeys((e) => {
    if (open) {
      if (e.key === "Escape" || e.key === "Enter") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      switchBook(book + (e.key === "ArrowLeft" ? -1 : 1));
      return true;
    }
    if (e.key === "ArrowUp") { setSel((s) => move(s, -1, listLen())); return true; }
    if (e.key === "ArrowDown") { setSel((s) => move(s, 1, listLen())); return true; }
    if (e.key === "Enter") {
      if (book === 0 && cur) setOpen(cur);
      return true;
    }
    return false;
  });

  function listLen() {
    if (book === 0) return questList.length;
    if (book === 1) return SKILLS.flatMap((g) => g.items).length;
    if (book === 2) return SKILLS.length;
    return EDUCATION.length + CERTIFICATIONS.length;
  }

  const hour = 6 + (sel % 18);

  return (
    <GameFrame theme="kingdom-come" label="Kingdom Come inventory and journal" exitText="ESC · LOWER LIGHT" onExit={onExit}>
      <div className="kc-room" data-par="3" aria-hidden="true">
        <div className="kc-candle glow" />
        <div className="kc-flicker" />
      </div>

      {/* ribbon compass */}
      <div className="kc-compass">
        <div className="kc-ribbon">
          {["MORN", "NOON", "EVEN", "NIGHT"].map((s, i) => (
            <span key={s} className={Math.floor(hour / 6) - 1 === i ? "on" : ""}>{s}</span>
          ))}
        </div>
        <div className="kc-hours">
          {Array.from({ length: 13 }, (_, i) => (
            <i key={i} className={i * 2 + 6 === hour ? "now" : ""}>
              {i * 2 + 6}
            </i>
          ))}
        </div>
        <div className="kc-clockface">
          {String(hour).padStart(2, "0")}:00 · ANNO {Math.max(...PROJECTS.map((p) => Number(p.year)) || [2026])}
        </div>
      </div>

      <div className="kc-desk">
        {/* left: the scribe */}
        <aside className="kc-who">
          <div className="kc-portrait" aria-hidden="true">
            <svg viewBox="0 0 80 110">
              <path className="hood" d="M40 8 C58 8 66 26 64 44 C62 62 52 74 40 76 C28 74 18 62 16 44 C14 26 22 8 40 8Z" />
              <path className="face" d="M30 30 C34 24 46 24 50 30 C52 40 48 52 40 56 C32 52 28 40 30 30Z" />
              <path className="collar" d="M18 80 Q40 68 62 80 L64 104 L16 104 Z" />
            </svg>
          </div>
          <h3>{PERSONAL.name.toUpperCase()}</h3>
          <p className="kc-role">
            Apprentice of Interfaces · Son of no lord, keeper of one archive
          </p>
          <div className="kc-vitals">
            <div>
              <span>DEEDS</span>
              <b>{PROJECTS.length}</b>
            </div>
            <div>
              <span>CRAFTS</span>
              <b>{SKILLS.flatMap((g) => g.items).length}</b>
            </div>
            <div>
              <span>UNDONE</span>
              <b>{TIMELINE.filter(isOngoing).length}</b>
            </div>
          </div>
        </aside>

        {/* right: the parchment */}
        <section className="kc-page" key={turn}>
          <div className="kc-page-edge" aria-hidden="true" />
          <h4 className="kc-book-title">{BOOKS[book]}</h4>

          {book === 0 ? (
            <ol className="kc-quests">
              {questList.map((p, i) => (
                <li key={p.id}>
                  <button
                    className={`kc-quest ${i === sel ? "on" : ""}`}
                    onClick={() => {
                      setSel(i);
                      setOpen(p);
                    }}
                  >
                    <i className="kc-wax" style={{ background: p.featured ? "#8d2b23" : "#5c5142" }} />
                    <span>
                      <b>{p.title}</b>
                      <em>{p.category} · set down {p.date ?? p.year}</em>
                    </span>
                    <span className="kc-done">{p.status === "live" ? "fulfilled" : (p.badge ?? "chronicled")}</span>
                  </button>
                </li>
              ))}
            </ol>
          ) : null}

          {book === 1 ? (
            <div className="kc-tools stg">
              {SKILLS.flatMap((g) =>
                g.items.map((it) => (
                  <span key={it} className="kc-tool" title={g.label}>
                    {it}
                  </span>
                )),
              )}
              <p className="kc-note">
                Every tool listed was recorded in the archive’s working vocabulary; none is added
                for show.
              </p>
            </div>
          ) : null}

          {book === 2 ? (
            <div className="kc-alc">
              {SKILLS.map((g, i) => (
                <div className="kc-tincture" key={g.label}>
                  <div className={`kc-bottle b${i}`} style={{ ["--brew" as never]: TINCTURES[i].color }}>
                    <i />
                  </div>
                  <b>{g.label.toUpperCase()}</b>
                  <span>{g.items.length} ingredients · {TINCTURES[i].note}</span>
                  <p>{g.items.slice(0, 5).join(", ")}{g.items.length > 5 ? "…" : ""}</p>
                </div>
              ))}
            </div>
          ) : null}

          {book === 3 ? (
            <div className="kc-saves">
              {[...EDUCATION.map((e) => ({ id: e.id, head: e.school, sub: `${e.programme} · ${e.period}`, note: e.note })), ...CERTIFICATIONS.map((c) => ({ id: c.label, head: c.label, sub: c.note, note: "Kept under the guild seal." }))].map(
                (s, i) => (
                  <button
                    key={s.id}
                    className={`kc-save ${i === sel ? "on" : ""}`}
                    onClick={() => setSel(i)}
                  >
                    <span className="kc-save-slot">SLOT {i + 1}</span>
                    <b>{s.head}</b>
                    <em>{s.sub}</em>
                    <p>{s.note}</p>
                    <span className="kc-play">▸ load chronicle</span>
                  </button>
                ),
              )}
              <a className="kc-save archive" href={SOURCE_OF_TRUTH.repo} target="_blank" rel="noreferrer">
                <span className="kc-save-slot">THE SCRIPTORIUM</span>
                <b>FINALPORTFOLIO ARCHIVE ↗</b>
                <em>where every page of this desk came from</em>
              </a>
            </div>
          ) : null}
        </section>
      </div>

      <div className="kc-keys">
        <span>← → TURN BOOK</span>
        <span>↑ ↓ MOVE</span>
        <span>ENTER READ</span>
        <span>ESC EXIT</span>
      </div>

      {open ? <ProjectDetail project={open} theme="kingdom-come" onClose={() => setOpen(null)} extra="CHRONICLE ENTRY" /> : null}
    </GameFrame>
  );
}
