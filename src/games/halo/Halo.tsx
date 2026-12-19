import { useState } from "react";
import { GameShell } from "../../components/GameShell";
import { useGameKeys } from "../../components/keys";
import { EDUCATION, PERSONAL, PROJECTS, TIMELINE, type SharedProject } from "../../data/portfolio";

/**
 * HALO — campaign interface.
 * Projects are missions with briefing screens and mission reports. Campaign
 * progress is expressed only through the archive's own statuses. The "cortana
 * log" column is the recorded timeline.
 */

type View = "campaign" | "briefing" | "report";

export function HaloGame({ onExit }: { onExit: () => void }) {
  const [sel, setSel] = useState(0);
  const [view, setView] = useState<View>("campaign");
  const [mission, setMission] = useState<SharedProject | null>(null);

  useGameKeys((e) => {
    if (view === "campaign") {
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        setSel((s) => (s + (e.key === "ArrowDown" ? 1 : -1) + PROJECTS.length) % PROJECTS.length);
        return true;
      }
      if (e.key === "Enter" || e.key === " ") {
        setMission(PROJECTS[sel]);
        setView("briefing");
        return true;
      }
      return false;
    }
    if (e.key === "Escape" || e.key === "Backspace") {
      if (view === "report") setView("briefing");
      else setView("campaign");
      return true;
    }
    if (e.key === "Enter" && view === "briefing") {
      setView("report");
      return true;
    }
    return false;
  });

  if (view !== "campaign" && mission) {
    return (
      <GameShell
        theme="halo"
        title="Halo"
        screen={view === "briefing" ? "MISSION BRIEFING" : "MISSION REPORT"}
        hints={["Enter open report (from briefing)", "Backspace / Esc back", "Esc exit"]}
        onExit={onExit}
      >
        <div className="hl-screen">
          <div className="hl-topbar">
            <span className="hl-tag">CAMPAIGN · {mission.category.toUpperCase()}</span>
            <span className="hl-code">MISSION {mission.no}</span>
          </div>
          {view === "briefing" ? (
            <div className="hl-brief">
              <h2 className="hl-mission-name">{mission.title}</h2>
              <div className="hl-meta">{mission.date ?? mission.year} {mission.badge ? `· ${mission.badge}` : ""}</div>
              <div className="hl-section-label">BRIEFING</div>
              {mission.paragraphs.map((p, i) => (
                <p key={i} className="hl-para">{p}</p>
              ))}
              <div className="hl-section-label">OBJECTIVES (RECORDED FACTS)</div>
              {mission.facts.length ? (
                <ul className="hl-objs">
                  {mission.facts.map((f) => (
                    <li key={f.label}>
                      <span className="hl-obj-k">{f.label}:</span> {f.value}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="hl-para dim">No recorded facts in the archive for this mission.</p>
              )}
              <button className="hl-go" onClick={() => setView("report")}>
                OPEN MISSION REPORT ▸
              </button>
            </div>
          ) : (
            <div className="hl-report">
              <h2 className="hl-mission-name">{mission.title} — REPORT</h2>
              <div className="hl-section-label">OUTCOME (STATUS AS RECORDED)</div>
              <p className="hl-para">
                {mission.badge ? `${mission.badge} — ` : ""}
                {mission.status ? mission.status.toUpperCase() : "RECORDED"} · archive status note applies; no invented completion percentage.
              </p>
              <div className="hl-section-label">ARTEFACTS</div>
              {mission.links.length ? (
                <div className="hl-links">
                  {mission.links.map((l) => (
                    <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
                      ▸ {l.label}
                    </a>
                  ))}
                </div>
              ) : (
                <p className="hl-para dim">No public artefact recorded.</p>
              )}
              <div className="hl-section-label">RELATED MISSIONS IN THE ARCHIVE</div>
              <div className="hl-related">
                {mission.related.length ? mission.related.map((r) => (
                  <span key={r.id} className="hl-rel">{r.title}</span>
                )) : <p className="hl-para dim">None recorded.</p>}
              </div>
              <button className="hl-go" onClick={() => setView("briefing")}>
                ◂ BACK TO BRIEFING
              </button>
            </div>
          )}
        </div>
      </GameShell>
    );
  }

  return (
    <GameShell
      theme="halo"
      title="Halo"
      screen="CAMPAIGN"
      hints={["↑↓ select mission", "Enter open briefing", "Esc exit"]}
      onExit={onExit}
    >
      <div className="hl-screen">
        <div className="hl-campaign">
          <div className="hl-left">
            <div className="hl-tag">CAMPAIGN SCREEN</div>
            <h2 className="hl-title">{PERSONAL.name}</h2>
            <div className="hl-sub">{PERSONAL.headline}</div>
            <div className="hl-stats">
              <div className="hl-stat">
                <span className="hl-stat-num">{PROJECTS.length}</span>
                <span className="hl-stat-label">MISSIONS</span>
              </div>
              <div className="hl-stat">
                <span className="hl-stat-num">{PROJECTS.filter((p) => p.status === "live").length}</span>
                <span className="hl-stat-label">LIVE</span>
              </div>
              <div className="hl-stat">
                <span className="hl-stat-num">{TIMELINE.length}</span>
                <span className="hl-stat-label">LOG ENTRIES</span>
              </div>
              <div className="hl-stat">
                <span className="hl-stat-num">{EDUCATION.length}</span>
                <span className="hl-stat-label">SCHOOLING</span>
              </div>
            </div>
          </div>
          <div className="hl-missions">
            <div className="hl-tag">SELECT MISSION</div>
            {PROJECTS.map((p, i) => (
              <button
                key={p.id}
                className={`hl-mission ${i === sel ? "sel" : ""}`}
                onClick={() => {
                  setSel(i);
                  setMission(p);
                  setView("briefing");
                }}
              >
                <span className="hl-m-no">{p.no}</span>
                <span className="hl-m-name">{p.title}</span>
                <span className="hl-m-status">{(p.status ?? "recorded").toUpperCase()}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </GameShell>
  );
}
