import { useState } from "react";
import { GameShell } from "../../components/GameShell";
import { ProjectDetail } from "../../components/ProjectDetail";
import { useGameKeys } from "../../components/keys";
import { PROJECTS, SKILLS, type SharedProject } from "../../data/portfolio";

/**
 * COUNTER-STRIKE — tactical loadout.
 * Skill groups are equipment slots; every project is an operation record.
 * The archive holds no competitive statistics, so none are shown — the
 * scoreboard area displays honest record counts only.
 */

const PANELS = ["LOADOUT", "OPERATIONS"] as const;

/* Equipment slot names, one per skill group — capability, not weapon claims. */
const SLOTS = ["PRIMARY — BUILD", "SECONDARY — DESIGN", "TACTICAL — AI & SYSTEMS", "GEAR — VISUAL", "UTILITY — AUDIO"];

export function CounterStrikeGame({ onExit }: { onExit: () => void }) {
  const [panel, setPanel] = useState<(typeof PANELS)[number]>("LOADOUT");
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
      setPanel(PANELS[(PANELS.indexOf(panel) + 1) % PANELS.length]);
      return true;
    }
    if (e.key === "ArrowLeft") {
      setPanel(PANELS[(PANELS.indexOf(panel) + PANELS.length - 1) % PANELS.length]);
      return true;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const len = panel === "LOADOUT" ? SLOTS.length : PROJECTS.length;
      setSel((s) => (s + (e.key === "ArrowDown" ? 1 : -1) + len) % len);
      return true;
    }
    if (e.key === "Enter" && panel === "OPERATIONS") {
      setOpen(PROJECTS[sel]);
      return true;
    }
    return false;
  });

  return (
    <GameShell
      theme="csgo"
      title="CS:GO"
      screen={panel}
      hints={["←→ switch loadout / operations", "↑↓ move in list", "Click to inspect", "Esc exit"]}
      onExit={onExit}
    >
      <div className="cs-wrap">
        <div className="cs-tabs" role="tablist">
          {PANELS.map((p) => (
            <button
              key={p}
              role="tab"
              aria-selected={p === panel}
              className={`cs-tab ${p === panel ? "on" : ""}`}
              onClick={() => setPanel(p)}
            >
              {p}
            </button>
          ))}
        </div>

        {panel === "LOADOUT" ? (
          <div className="cs-loadout">
            <div className="cs-slots">
              {SLOTS.map((s, i) => (
                <button
                  key={s}
                  className={`cs-slot ${i === sel ? "sel" : ""}`}
                  onClick={() => setSel(i)}
                >
                  <span className="cs-slot-label">{s}</span>
                  <span className="cs-slot-name">{SKILLS[i].label.toUpperCase()}</span>
                </button>
              ))}
            </div>
            <div className="cs-load-detail">
              <div className="cs-panel-label">EQUIPPED CAPABILITIES — {SKILLS[sel].label.toUpperCase()}</div>
              <div className="cs-items">
                {SKILLS[sel].items.map((s) => (
                  <span key={s} className="cs-item">
                    {s}
                  </span>
                ))}
              </div>
              <p className="cs-note">
                Tools and capabilities from the archive’s working vocabulary, arranged like an equipment
                menu. The archive records no competitive statistics — none are shown.
              </p>
              <div className="cs-scoreboard">
                <div className="cs-score-row">
                  <span>OPERATIONS RECORDED</span>
                  <span>{PROJECTS.length}</span>
                </div>
                <div className="cs-score-row">
                  <span>STATUS: LIVE</span>
                  <span>{PROJECTS.filter((p) => p.status === "live").length}</span>
                </div>
                <div className="cs-score-row">
                  <span>STATUS: VERIFIED / CONFIRMED</span>
                  <span>{PROJECTS.filter((p) => p.status === "verified" || p.status === "confirmed").length}</span>
                </div>
                <div className="cs-score-row dim">
                  <span>STATUS: PROPOSAL / CONCEPT</span>
                  <span>{PROJECTS.filter((p) => p.status === "proposal" || p.status === "resume").length}</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="cs-ops">
            <div className="cs-panel-label">OPERATION RECORDS — PROJECTS AS COMPLETED OPERATIONS</div>
            <div className="cs-oplist">
              {PROJECTS.map((p, i) => (
                <button
                  key={p.id}
                  className={`cs-op ${i === sel ? "sel" : ""}`}
                  onClick={() => {
                    setSel(i);
                    setOpen(p);
                  }}
                >
                  <span className={`cs-op-badge st-${p.status ?? "none"}`}>{(p.status ?? "recorded").toUpperCase()}</span>
                  <span className="cs-op-name">{p.title}</span>
                  <span className="cs-op-map">{p.category} · {p.date ?? p.year}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      {open ? <ProjectDetail project={open} theme="csgo" onClose={() => setOpen(null)} extra="OPERATION RECORD" /> : null}
    </GameShell>
  );
}
