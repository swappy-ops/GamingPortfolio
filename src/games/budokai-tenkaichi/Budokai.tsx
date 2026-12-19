import { useState } from "react";
import { GameShell } from "../../components/GameShell";
import { ProjectDetail } from "../../components/ProjectDetail";
import { useGameKeys } from "../../components/keys";
import {
  CERTIFICATIONS,
  DISCIPLINES,
  EDUCATION,
  PERSONAL,
  PROJECTS,
  SKILLS,
  TIMELINE,
  type SharedProject,
} from "../../data/portfolio";

/**
 * BUDOKAI TENKAICHI — character-select roster.
 * The five disciplines are selectable fighters with stats taken only from the
 * archive (recorded counts). Battle records are the projects of that
 * discipline's category; training records are the skill groups.
 * No power levels are invented.
 */

export function BudokaiGame({ onExit }: { onExit: () => void }) {
  const [rosterSel, setRosterSel] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [mode, setMode] = useState<"battles" | "training" | null>(null);
  const [sel, setSel] = useState(0);
  const [open, setOpen] = useState<SharedProject | null>(null);

  const fighter = DISCIPLINES[rosterSel];
  const battles =
    fighter.title === "Practice"
      ? PROJECTS // practice draws on every recorded piece of work
      : fighter.title === "Interface"
        ? PROJECTS.filter((p) => p.category === "Products & Systems")
        : fighter.title === "Research"
          ? PROJECTS.filter((p) => p.category === "Research & Community")
          : fighter.title === "Sound"
            ? PROJECTS.filter((p) => p.category === "Creative Practice")
            : []; // writing battles are the 66 pieces, listed as records not projects

  useGameKeys((e) => {
    if (open) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === "Backspace") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (selected === null) {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
        const d = e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1;
        setRosterSel((r) => (r + d + DISCIPLINES.length) % DISCIPLINES.length);
        return true;
      }
      if (e.key === "Enter" || e.key === " ") {
        setSelected(rosterSel);
        setMode("battles");
        setSel(0);
        return true;
      }
      return false;
    }
    if (e.key === "b" || e.key === "t") {
      setMode(e.key === "b" ? "battles" : "training");
      setSel(0);
      return true;
    }
    if (e.key === "Backspace") {
      if (mode) setMode(null);
      else setSelected(null);
      return true;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const len = mode === "battles" ? Math.max(battles.length, 1) : SKILLS.length;
      setSel((s) => (s + (e.key === "ArrowDown" ? 1 : -1) + len) % len);
      return true;
    }
    if (e.key === "Enter" && mode === "battles" && battles[sel]) {
      setOpen(battles[sel]);
      return true;
    }
    return false;
  });

  if (selected !== null) {
    const f = DISCIPLINES[selected];
    return (
      <GameShell
        theme="bt"
        title="Budokai Tenkaichi"
        screen={`FIGHTER — ${f.title.toUpperCase()}`}
        hints={["B battle records", "T training records", "↑↓ move list", "Enter inspect", "Backspace back", "Esc exit"]}
        onExit={onExit}
      >
        <div className="bt-stage">
          <div className="bt-fighter">
            <div className="bt-portrait">
              <span className="bt-portrait-no">{f.no}</span>
            </div>
            <div className="bt-fname">{f.title.toUpperCase()}</div>
            <div className="bt-fnote">{f.note}</div>
            <div className="bt-stats">
              <div className="bt-stat">
                <span className="bt-k">RECORDED ENTRIES</span>
                <span className="bt-v">{f.count}</span>
              </div>
              <div className="bt-stat">
                <span className="bt-k">BATTLE RECORDS</span>
                <span className="bt-v">{mode === "battles" ? battles.length : f.count}</span>
              </div>
              <div className="bt-stat">
                <span className="bt-k">POWER LEVEL</span>
                <span className="bt-v dim">NOT INVENTED</span>
              </div>
            </div>
            <div className="bt-modes">
              <button className={`bt-mode ${mode === "battles" ? "on" : ""}`} onClick={() => { setMode("battles"); setSel(0); }}>
                BATTLE RECORDS
              </button>
              <button className={`bt-mode ${mode === "training" ? "on" : ""}`} onClick={() => { setMode("training"); setSel(0); }}>
                TRAINING RECORDS
              </button>
              <button className="bt-mode" onClick={() => { setSelected(null); setMode(null); }}>
                ◂ ROSTER
              </button>
            </div>
          </div>

          <div className="bt-list">
            {mode === "battles" ? (
              <>
                <div className="bt-list-label">BATTLE RECORDS — {battles.length} ENTRIES</div>
                {battles.map((p, i) => (
                  <button
                    key={p.id}
                    className={`bt-row ${i === sel ? "on" : ""}`}
                    onClick={() => {
                      setSel(i);
                      setOpen(p);
                    }}
                  >
                    <span className="bt-row-name">{p.title}</span>
                    <span className="bt-row-sub">{p.category} · {p.date ?? p.year} · {p.badge ?? "recorded"}</span>
                  </button>
                ))}
                {battles.length === 0 ? (
                  <p className="bt-note">The Writing discipline’s battles are the 66 titled pieces — read them in the original portfolio’s Writing section.</p>
                ) : null}
              </>
            ) : (
              <>
                <div className="bt-list-label">TRAINING RECORDS — SKILL GROUPS</div>
                {SKILLS.map((g, i) => (
                  <div key={g.label} className={`bt-row ${i === sel ? "on" : ""}`}>
                    <span className="bt-row-name">{g.label}</span>
                    <span className="bt-row-sub">{g.items.join(" · ")}</span>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
        {open ? <ProjectDetail project={open} theme="bt" onClose={() => setOpen(null)} extra="BATTLE RECORD" /> : null}
      </GameShell>
    );
  }

  return (
    <GameShell
      theme="bt"
      title="Budokai Tenkaichi"
      screen="CHARACTER SELECT"
      hints={["←→↑↓ pick fighter", "Enter select", "Esc exit"]}
      onExit={onExit}
    >
      <div className="bt-select">
        <div className="bt-head">
          <div className="bt-heading">CHARACTER SELECT — DISCIPLINES AS FIGHTERS</div>
          <div className="bt-sub">{PERSONAL.name} · {PERSONAL.headline}</div>
        </div>
        <div className="bt-roster">
          {DISCIPLINES.map((d, i) => (
            <button
              key={d.title}
              className={`bt-slot ${i === rosterSel ? "sel" : ""}`}
              onClick={() => setRosterSel(i)}
              onDoubleClick={() => {
                setSelected(i);
                setMode("battles");
                setSel(0);
              }}
            >
              <span className="bt-slot-no">{d.no}</span>
              <span className="bt-slot-name">{d.title.toUpperCase()}</span>
            </button>
          ))}
        </div>
        <div className="bt-preview">
          <div className="bt-fname">{DISCIPLINES[rosterSel].title.toUpperCase()}</div>
          <div className="bt-fnote">{DISCIPLINES[rosterSel].note}</div>
          <div className="bt-quip">RECORDED ENTRIES: {DISCIPLINES[rosterSel].count}</div>
          <button className="bt-start" onClick={() => { setSelected(rosterSel); setMode("battles"); setSel(0); }}>
            SELECT FIGHTER — ENTER ▸
          </button>
        </div>
        <div className="bt-foot">
          TRAINING GROUNDS: {SKILLS.length} skill groups · SCHOOLING: {EDUCATION.length} entries · CERTIFICATION: {CERTIFICATIONS.length} (resume-listed) · TIMELINE: {TIMELINE.length} recorded milestones
        </div>
      </div>
    </GameShell>
  );
}
