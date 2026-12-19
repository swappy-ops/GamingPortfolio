import { useState } from "react";
import { GameFrame } from "../../components/GameFrame";
import { ProjectDetail } from "../../components/ProjectDetail";
import { move, useGameKeys } from "../../components/keys";
import {
  DISCIPLINES,
  PROJECTS,
  SKILLS,
  WRITING,
  type SharedProject,
} from "../../data/portfolio";
import "./budokai.css";

/**
 * BUDOKAI TENKAICHI 3 · the character select: a carousel of fighters whose
 * stats are literally record counts, an aura that flares on the chosen
 * card, slam-in italic names, speed-line energy backdrop and a battle
 * record screen of the archive's projects. Nothing powered-up is invented.
 */

type Fighter = {
  id: string;
  name: string;
  tag: string;
  power: number; // recorded entries only
  detail: string;
  aura: string;
};

const FIGHTERS: Fighter[] = [
  ...DISCIPLINES.map((d, i) => ({
    id: `disc-${d.title}`,
    name: d.title.toUpperCase(),
    tag: ["TYPE: INTERFACE", "TYPE: LEADERSHIP", "TYPE: SOUND", "TYPE: RESEARCH", "TYPE: WORD"][i],
    power: d.count,
    detail: d.note,
    aura: ["#ffb02e", "#5ac8fa", "#ff6b5e", "#8ee06a", "#c58cf0"][i],
  })),
  ...SKILLS.map((g, i) => ({
    id: `skill-${g.label}`,
    name: g.label.toUpperCase().split(" ").slice(0, 2).join(" "),
    tag: "SUPPORT CLASS",
    power: g.items.length,
    detail: g.items.slice(0, 6).join(" · "),
    aura: ["#5ac8fa", "#ff6b5e", "#c58cf0", "#8ee06a", "#ffb02e"][i],
  })),
];

export function BudokaiGame({ onExit }: { onExit: () => void }) {
  const [sel, setSel] = useState(0);
  const [records, setRecords] = useState(false);
  const [open, setOpen] = useState<SharedProject | null>(null);
  const [selected, setSelected] = useState<Fighter | null>(null);
  const f = FIGHTERS[sel];
  const maxP = Math.max(...FIGHTERS.map((x) => x.power));

  useGameKeys((e) => {
    if (open) {
      if (e.key === "Escape" || e.key === "Enter") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (selected && !records) {
      if (e.key === "Enter") {
        setSelected(null);
        return true;
      }
      if (e.key === "Escape") {
        setSelected(null);
        return true;
      }
      return true;
    }
    if (records) {
      if (e.key === "ArrowUp") { setPsel((v) => move(v, -1, PROJECTS.length)); return true; }
      if (e.key === "ArrowDown") { setPsel((v) => move(v, 1, PROJECTS.length)); return true; }
      if (e.key === "Enter") {
        setOpen(PROJECTS[psel]);
        return true;
      }
      if (e.key === "b" || e.key === "B" || e.key === "Escape") {
        setRecords(false);
        return true;
      }
      return true;
    }
    if (e.key === "ArrowLeft") { setSel((s) => move(s, -1, FIGHTERS.length)); return true; }
    if (e.key === "ArrowRight") { setSel((s) => move(s, 1, FIGHTERS.length)); return true; }
    if (e.key === "b" || e.key === "B") {
      setRecords(true);
      return true;
    }
    if (e.key === "Enter") {
      setSelected(f);
      return true;
    }
    return false;
  });

  const [psel, setPsel] = useState(0);

  return (
    <GameFrame theme="budokai-tenkaichi" label="Budokai Tenkaichi character select" exitText="ESC · EXIT" onExit={onExit}>
      <div className="bt-energy" data-par="3" aria-hidden="true">
        <div className="bt-rays" />
        <div className="bt-floor" />
        <div className="bt-velvet" />
      </div>

      <h2 className="bt-banner">
        <span className="bt-kicker">SELECT YOUR FIGHTER</span>
        DISCIPLINE CLASH · TENKAICHI EDITION
      </h2>

      {/* carousel */}
      <div className="bt-carousel">
        {FIGHTERS.map((x, i) => {
          const off = i - sel;
          return (
            <button
              key={x.id}
              className={`bt-card ${i === sel ? "on" : ""}`}
              style={{
                transform: `translateX(calc(-50% + ${(off * 118) % (FIGHTERS.length * 118)}px)) scale(${i === sel ? 1 : 0.82})`,
                zIndex: i === sel ? 5 : 1,
                opacity: Math.abs(off) > 3 ? 0 : 1,
                ["--aura" as never]: x.aura,
              }}
              onClick={() => setSel(i)}
            >
              <span className="bt-avatar" aria-hidden="true">
                <i className="bt-silhouette" />
                <i className="bt-glow" />
              </span>
              <b>{x.name}</b>
              <span className="bt-power">
                <label>RECORDS</label>
                <i><u style={{ width: `${(x.power / maxP) * 100}%` }} /></i>
                <em>{x.power}</em>
              </span>
            </button>
          );
        })}
      </div>

      {/* selected fighter info */}
      <div className="bt-info" key={f.id}>
        <div className="bt-name" data-slam>
          <b style={{ ["--aura" as never]: f.aura }}>{f.name}</b>
          <span>{f.tag}</span>
        </div>
        <p className="bt-desc">{f.detail}</p>
        <div className="bt-vitals">
          <span><label>RECORDED ENTRIES</label><i>{f.power}</i></span>
          <span><label>RANK BASIS</label><i>ARCHIVE COUNT · NO INVENTED POWER LEVELS</i></span>
          <span><label>BATTLE RECORD</label><i>PRESS B</i></span>
        </div>
      </div>

      {/* select confirmation slam */}
      {selected ? (
        <div className="bt-vs">
          <div className="bt-vs-flash" />
          <h3>
            {selected.name}
            <span>ENTERS THE TENKAICHI TOURNAMENT</span>
          </h3>
          <p>
            “{selected.detail}”
            <br />
            <em>· every number above came straight from the archive. ENTER to close.</em>
          </p>
        </div>
      ) : null}

      {/* battle records */}
      {records ? (
        <div className="bt-records">
          <div className="bt-records-head">
            BATTLE RECORD · {PROJECTS.length} MATCHES · {WRITING.length} EXHIBITION ROUNDS (WRITING)
          </div>
          <ul>
            {PROJECTS.map((p, i) => (
              <li key={p.id}>
                <button
                  className={i === psel ? "on" : ""}
                  onClick={() => setOpen(p)}
                >
                  <b>VS {p.title.toUpperCase()}</b>
                  <span>{p.category}</span>
                  <i>{p.date ?? p.year}</i>
                  <u>{p.status === "live" ? "WIN" : p.badge ?? "RECORDED"}</u>
                </button>
              </li>
            ))}
          </ul>
          <div className="bt-records-foot">↑↓ MOVE · ENTER HIGHLIGHT REEL · B BACK</div>
        </div>
      ) : null}

      <div className="bt-keys">
        <span>←→ CYCLE</span>
        <span>⏎ LOCK IN</span>
        <span>B BATTLE RECORD</span>
        <span>ESC EXIT</span>
      </div>

      {open ? <ProjectDetail project={open} theme="budokai-tenkaichi" onClose={() => setOpen(null)} extra="HIGHLIGHT REEL" /> : null}
    </GameFrame>
  );
}
