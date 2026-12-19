import { useState } from "react";
import { GameFrame } from "../../components/GameFrame";
import { ProjectDetail } from "../../components/ProjectDetail";
import { move, useGameKeys } from "../../components/keys";
import {
  DISCIPLINES,
  PERSONAL,
  PROJECTS,
  SOURCE_OF_TRUTH,
  type SharedProject,
} from "../../data/portfolio";
import "./gta.css";

/**
 * GTA V — the pause map: stylised coastline of CSS roads and districts,
 * blinking mission markers, the character-switch wheel (three working
 * modes), wanted-style "heat" stars, radio-style ticker and a job list.
 * Everything about the work comes from the archive verbatim.
 */

const MODES = [
  { name: "MAKER", color: "#6ea8dc", desc: "systems & code — Interface discipline", pick: DISCIPLINES[0] },
  { name: "DIRECTOR", color: "#77c04d", desc: "experience & leadership — Practice", pick: DISCIPLINES[1] },
  { name: "SOUNDBOARD", color: "#e2823c", desc: "music & spoken word — Sound", pick: DISCIPLINES[2] },
];

const JOBS: SharedProject[] = [...PROJECTS].sort((a, b) => (a.year < b.year ? 1 : -1));

export function GtaGame({ onExit }: { onExit: () => void }) {
  const [mode, setMode] = useState(1);
  const [wheel, setWheel] = useState(false);
  const [sel, setSel] = useState(0);
  const [open, setOpen] = useState<SharedProject | null>(null);
  const [flash, setFlash] = useState(0);
  const m = MODES[mode];
  const heat = Math.min(5, PROJECTS.filter((p) => p.featured).length);

  const switchTo = (i: number) => {
    setMode(i);
    setWheel(false);
    setFlash((f) => f + 1);
  };

  useGameKeys((e) => {
    if (open) {
      if (e.key === "Escape" || e.key === "Enter") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (wheel) {
      if (e.key === "ArrowLeft") switchTo((mode + 2) % 3);
      if (e.key === "ArrowRight") switchTo((mode + 1) % 3);
      if (e.key === "Enter" || e.key === "Escape" || e.key.toLowerCase() === "c") setWheel(false);
      return true;
    }
    if (e.key.toLowerCase() === "c") {
      setWheel(true);
      return true;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "Tab") {
      setSel((s) => move(s, e.key === "ArrowUp" || e.key === "Tab" ? -1 : 1, JOBS.length));
      return true;
    }
    if (e.key === "Enter" || e.key === " ") {
      setOpen(JOBS[sel]);
      return true;
    }
    return false;
  });

  /* marker placement is deterministic from the project id, like map pins */
  const pinPos = (p: SharedProject, i: number) => ({
    left: `${16 + ((i * 53 + p.title.length * 7) % 62)}%`,
    top: `${14 + ((i * 37 + p.title.length * 11) % 56)}%`,
  });

  return (
    <GameFrame theme="gta-v" label="GTA V-style pause map" exitText="ESC · PAUSE" onExit={onExit}>
      <div className={`gt-map mode-${mode}`} aria-hidden={false}>
        <div className="gt-water" />
        <div className="gt-land main" />
        <div className="gt-land north" />
        <div className="gt-park p1" />
        <div className="gt-park p2" />
        <div className="gt-road r1" />
        <div className="gt-road r2" />
        <div className="gt-road r3" />
        <div className="gt-road r4" />
        <div className="gt-highway" />
        <div className="gt-grid" />

        {JOBS.map((p, i) => (
          <button
            key={p.id}
            className={`gt-pin ${i === sel ? "on" : ""} ${p.featured ? "main" : ""}`}
            style={pinPos(p, i)}
            onClick={() => {
              setSel(i);
              setOpen(p);
            }}
            aria-label={`${p.title} — ${p.category}`}
          >
            {p.featured ? "★" : "›"}
          </button>
        ))}

        <div className="gt-player" style={{ left: "54%", top: "62%" }}>
          <i className="gt-arrow" />
        </div>
      </div>

      {/* radio strip */}
      <div className="gt-radio">
        <span className="gt-radio-name">WPR · WORK MODES RADIO</span>
        <div className="gt-radio-track">
          <span>
            NOW PLAYING — {m.name}: {m.desc} · {m.pick?.note.toUpperCase()} · CALLSIGN {PERSONAL.alias.toUpperCase()} · LIVE FROM {PERSONAL.location.toUpperCase()}
          </span>
          <span>
            TOP OF THE HOUR: {PROJECTS.length} JOBS ON RECORD · {heat}★ HEAT · SWITCH MODE WITH C
          </span>
        </div>
      </div>

      {/* wanted-style heat */}
      <div className="gt-heat" aria-label={`${heat} recorded heat`}>
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className={i < heat ? "lit" : ""}>★</span>
        ))}
      </div>

      {/* job list, pause-menu side */}
      <aside className="gt-side" style={{ borderColor: `${m.color}66` }}>
        <div className="gt-side-head">
          <span style={{ color: m.color }}>JOB LIST</span>
          <em>{JOBS.length} recorded · sorted recent first</em>
        </div>
        <div className="gt-jobs">
          {JOBS.map((p, i) => (
            <button
              key={p.id}
              className={`gt-job ${i === sel ? "on" : ""}`}
              style={i === sel ? { borderLeftColor: m.color } : undefined}
              onClick={() => {
                setSel(i);
                setOpen(p);
              }}
            >
              <span className="gt-job-no">{String(JOBS.length - i).padStart(2, "0")}</span>
              <span className="gt-job-main">
                <b>{p.title}</b>
                <span>{p.category} · {p.date ?? p.year}</span>
              </span>
              <span className="gt-job-tag" style={{ color: m.color }}>
                {p.status === "live" ? "ACTIVE" : p.badge ?? "LOGGED"}
              </span>
            </button>
          ))}
        </div>
        <button className="gt-archive" onClick={() => window.open(SOURCE_OF_TRUTH.repo, "_blank")}>
          OPEN CASE FILES (ARCHIVE) ↗
        </button>
      </aside>

      {/* character wheel */}
      {wheel ? (
        <div className="gt-wheel" role="dialog" aria-label="Switch working mode">
          {MODES.map((mm, i) => (
            <button
              key={mm.name}
              className={`gt-wheel-slot ${i === mode ? "on" : ""}`}
              style={{ transform: `rotate(${(i - 1) * 24}deg)`, borderColor: mm.color }}
              onClick={() => switchTo(i)}
            >
              <span className="gt-face" style={{ background: `${mm.color}33`, borderColor: mm.color }}>
                {mm.name[0]}
              </span>
              <b style={{ color: mm.color }}>{mm.name}</b>
              <span className="gt-wheel-sub">{mm.desc}</span>
            </button>
          ))}
          <div className="gt-wheel-hint">←→ SWITCH · C CLOSE</div>
        </div>
      ) : null}

      {flash ? <div className="gt-switchflash" key={flash} /> : null}

      <div className="gt-hint">
        <span>↑↓ MOVE ALONG JOB LIST</span>
        <span>ENTER START JOB</span>
        <span>C SWITCH MODE</span>
        <span>ESC LEAVE PAUSE</span>
      </div>

      {open ? <ProjectDetail project={open} theme="gta-v" onClose={() => setOpen(null)} extra="MISSION BRIEF" /> : null}
    </GameFrame>
  );
}
