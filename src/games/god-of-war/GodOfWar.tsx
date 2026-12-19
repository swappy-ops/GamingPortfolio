import { useState } from "react";
import { GameShell } from "../../components/GameShell";
import { ProjectDetail } from "../../components/ProjectDetail";
import { useGameKeys } from "../../components/keys";
import {
  CATEGORIES,
  DISCIPLINES,
  SKILLS,
  TIMELINE,
  projectsIn,
  type SharedProject,
} from "../../data/portfolio";

/**
 * GOD OF WAR — Norse-flavoured journal with an original design.
 * Journeys are the portfolio's chapters, trials are the projects inside a
 * journey, and the ledger holds skills and milestones. Navigation mirrors a
 * travel journal: pick a journey, read its trials.
 */

const PANES = ["JOURNEYS", "TRIALS", "LEDGER"] as const;
type Pane = (typeof PANES)[number];

export function GodOfWarGame({ onExit }: { onExit: () => void }) {
  const [pane, setPane] = useState<Pane>("JOURNEYS");
  const [journey, setJourney] = useState(0);
  const [sel, setSel] = useState(0);
  const [open, setOpen] = useState<SharedProject | null>(null);

  const trials = projectsIn(CATEGORIES[journey]);

  useGameKeys((e) => {
    if (open) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === "Backspace") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (e.key === "ArrowLeft") {
      setPane(PANES[(PANES.indexOf(pane) + PANES.length - 1) % PANES.length]);
      setSel(0);
      return true;
    }
    if (e.key === "ArrowRight") {
      setPane(PANES[(PANES.indexOf(pane) + 1) % PANES.length]);
      setSel(0);
      return true;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const len = pane === "JOURNEYS" ? CATEGORIES.length : pane === "TRIALS" ? trials.length : DISCIPLINES.length + TIMELINE.length;
      setSel((s) => (s + (e.key === "ArrowDown" ? 1 : -1) + len) % len);
      return true;
    }
    if ((e.key === "Enter" || e.key === " ") && pane === "TRIALS" && trials[sel]) {
      setOpen(trials[sel]);
      return true;
    }
    if ((e.key === "Enter" || e.key === " ") && pane === "JOURNEYS") {
      setJourney(sel);
      setPane("TRIALS");
      setSel(0);
      return true;
    }
    return false;
  });

  return (
    <GameShell
      theme="gow"
      title="God of War"
      screen={pane}
      hints={["←→ journeys / trials / ledger", "↑↓ select", "Enter open journey or trial", "Esc exit"]}
      onExit={onExit}
    >
      <div className="gow-wrap">
        <div className="gow-panes">
          <section className={`gow-pane ${pane === "JOURNEYS" ? "on" : ""}`} aria-hidden={pane !== "JOURNEYS"}>
            <div className="gow-pane-label">JOURNEYS — CHAPTERS OF THE WORK</div>
            {CATEGORIES.map((c, i) => (
              <button
                key={c}
                className={`gow-item ${pane === "JOURNEYS" && i === sel ? "on" : ""} ${i === journey ? "active" : ""}`}
                onClick={() => {
                  setJourney(i);
                  setSel(i);
                }}
              >
                <span className="gow-rune">ᛟ</span>
                <span className="gow-item-body">
                  <span className="gow-item-name">{c}</span>
                  <span className="gow-item-sub">{projectsIn(c).length} trials recorded</span>
                </span>
              </button>
            ))}
            <button className="gow-open" onClick={() => { setPane("TRIALS"); setSel(0); }}>
              ENTER JOURNEY ▸
            </button>
          </section>

          <section className={`gow-pane ${pane === "TRIALS" ? "on" : ""}`} aria-hidden={pane !== "TRIALS"}>
            <div className="gow-pane-label">TRIALS OF “{CATEGORIES[journey].toUpperCase()}”</div>
            {trials.map((p, i) => (
              <button
                key={p.id}
                className={`gow-item ${pane === "TRIALS" && i === sel ? "on" : ""}`}
                onClick={() => {
                  setSel(i);
                  setOpen(p);
                }}
              >
                <span className="gow-rune small">ᚱ</span>
                <span className="gow-item-body">
                  <span className="gow-item-name">{p.title}</span>
                  <span className="gow-item-sub">{p.date ?? p.year} · {p.badge ?? "recorded"}</span>
                </span>
              </button>
            ))}
            {trials.length === 0 ? <p className="gow-empty">No trials recorded in this journey.</p> : null}
          </section>

          <section className={`gow-pane ${pane === "LEDGER" ? "on" : ""}`} aria-hidden={pane !== "LEDGER"}>
            <div className="gow-pane-label">LEDGER — CAPABILITIES & MILESTONES</div>
            {DISCIPLINES.map((d, i) => (
              <div key={d.title} className={`gow-ledger ${pane === "LEDGER" && i === sel ? "on" : ""}`}>
                <span className="gow-ledger-name">{d.title}</span>
                <span className="gow-ledger-sub">{d.note} · {d.count} recorded</span>
              </div>
            ))}
            {TIMELINE.slice(0, 6).map((t, i) => (
              <div key={`${t.date}-${t.title}`} className={`gow-ledger ${pane === "LEDGER" && DISCIPLINES.length + i === sel ? "on" : ""}`}>
                <span className="gow-ledger-name">{t.title}</span>
                <span className="gow-ledger-sub">{t.date} · {t.detail}</span>
              </div>
            ))}
            <p className="gow-note">Skill groups for reference: {SKILLS.map((s) => s.label).join(" · ")}</p>
          </section>
        </div>
      </div>
      {open ? <ProjectDetail project={open} theme="gow" onClose={() => setOpen(null)} extra="TRIAL RECORD" /> : null}
    </GameShell>
  );
}
