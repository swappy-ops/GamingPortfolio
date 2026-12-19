import { useState } from "react";
import { GameShell } from "../../components/GameShell";
import { ProjectDetail } from "../../components/ProjectDetail";
import { useGameKeys } from "../../components/keys";
import {
  EDUCATION,
  EXPERIENCE,
  PERSONAL,
  PROJECTS,
  SKILLS,
  TIMELINE,
  type SharedProject,
} from "../../data/portfolio";

/**
 * KINGDOM COME — grounded medieval journal.
 * Parchment ledger, no fantasy decoration: skills learned "through practice",
 * projects as completed activities, education and service as ledger entries.
 * Levels are not invented — the ledger quotes the archive's own periods.
 */

const PAGES = ["SKILLS", "ACTIVITIES", "LEDGER", "CHRONICLE"] as const;
type Page = (typeof PAGES)[number];

export function KingdomComeGame({ onExit }: { onExit: () => void }) {
  const [page, setPage] = useState<Page>("ACTIVITIES");
  const [sel, setSel] = useState(0);
  const [open, setOpen] = useState<SharedProject | null>(null);

  useGameKeys((e) => {
    if (open) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === "Backspace") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (e.key === "ArrowRight") {
      setPage(PAGES[(PAGES.indexOf(page) + 1) % PAGES.length]);
      setSel(0);
      return true;
    }
    if (e.key === "ArrowLeft") {
      setPage(PAGES[(PAGES.indexOf(page) + PAGES.length - 1) % PAGES.length]);
      setSel(0);
      return true;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const len =
        page === "ACTIVITIES" ? PROJECTS.length : page === "SKILLS" ? SKILLS.length : page === "LEDGER" ? EXPERIENCE.length : TIMELINE.length;
      setSel((s) => (s + (e.key === "ArrowDown" ? 1 : -1) + len) % len);
      return true;
    }
    if (e.key === "Enter" && page === "ACTIVITIES") {
      setOpen(PROJECTS[sel]);
      return true;
    }
    return false;
  });

  return (
    <GameShell
      theme="kcd"
      title="Kingdom Come"
      screen={page}
      hints={["←→ turn pages", "↑↓ choose entry", "Enter read activity", "Esc exit"]}
      onExit={onExit}
    >
      <div className="kcd-book">
        <div className="kcd-spine" aria-hidden="true" />
        <header className="kcd-head">
          <div className="kcd-title">{PERSONAL.name} — Scribe of Noida</div>
          <div className="kcd-sub">A true and honest record of the work of {PERSONAL.alias}, as the archive tells it</div>
        </header>

        <nav className="kcd-tabs" role="tablist">
          {PAGES.map((p) => (
            <button
              key={p}
              role="tab"
              aria-selected={p === page}
              className={`kcd-tab ${p === page ? "on" : ""}`}
              onClick={() => {
                setPage(p);
                setSel(0);
              }}
            >
              {p}
            </button>
          ))}
        </nav>

        <div className="kcd-parchment">
          {page === "SKILLS" ? (
            <>
              <div className="kcd-label">Arts learned through documented practice</div>
              {SKILLS.map((g, i) => (
                <div key={g.label} className={`kcd-skill ${i === sel ? "sel" : ""}`} onClick={() => setSel(i)}>
                  <div className="kcd-skill-name">{g.label}</div>
                  <div className="kcd-skill-items">{g.items.join(" · ")}</div>
                </div>
              ))}
              <p className="kcd-note">No numeral levels are written here — the archive records what was practised, not a score of it.</p>
            </>
          ) : null}

          {page === "ACTIVITIES" ? (
            <>
              <div className="kcd-label">Activities & completed works — the projects</div>
              {PROJECTS.map((p, i) => (
                <button
                  key={p.id}
                  className={`kcd-act ${i === sel ? "sel" : ""}`}
                  onClick={() => {
                    setSel(i);
                    setOpen(p);
                  }}
                >
                  <span className="kcd-act-mark">{p.badge ? "✦" : "•"}</span>
                  <span className="kcd-act-body">
                    <span className="kcd-act-name">{p.title}</span>
                    <span className="kcd-act-sub">{p.date ?? p.year} — {p.category}</span>
                    <span className="kcd-act-peek">{p.peek}</span>
                  </span>
                </button>
              ))}
            </>
          ) : null}

          {page === "LEDGER" ? (
            <>
              <div className="kcd-label">Ledger of service & learning</div>
              {EXPERIENCE.map((x, i) => (
                <div key={x.id} className={`kcd-ledger ${i === sel ? "sel" : ""}`} onClick={() => setSel(i)}>
                  <div className="kcd-led-row">
                    <span className="kcd-led-name">{x.title}</span>
                    <span className="kcd-led-period">{x.period}</span>
                  </div>
                  <div className="kcd-led-peek">{x.peek}</div>
                </div>
              ))}
              <div className="kcd-label" style={{ marginTop: 16 }}>
                Schooling
              </div>
              {EDUCATION.map((e2) => (
                <div key={e2.id} className="kcd-ledger">
                  <div className="kcd-led-row">
                    <span className="kcd-led-name">{e2.school}</span>
                    <span className="kcd-led-period">{e2.period} {e2.badge ? `· ${e2.badge}` : ""}</span>
                  </div>
                  <div className="kcd-led-peek">{e2.note}</div>
                </div>
              ))}
            </>
          ) : null}

          {page === "CHRONICLE" ? (
            <>
              <div className="kcd-label">Chronicle — the recorded timeline, 2020 to the present</div>
              {TIMELINE.map((t, i) => (
                <div key={`${t.date}-${t.title}`} className={`kcd-chron ${i === sel ? "sel" : ""}`} onClick={() => setSel(i)}>
                  <span className="kcd-chron-date">{t.date}</span>
                  <span className="kcd-chron-body">
                    <span className="kcd-chron-title">{t.title}</span>
                    <span className="kcd-chron-detail">{t.detail} <i>({t.certainty})</i></span>
                  </span>
                </div>
              ))}
            </>
          ) : null}
        </div>
      </div>
      {open ? <ProjectDetail project={open} theme="kcd" onClose={() => setOpen(null)} extra="ACTIVITY RECORD" /> : null}
    </GameShell>
  );
}
