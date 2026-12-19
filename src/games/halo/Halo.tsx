import { useEffect, useState } from "react";
import { GameFrame } from "../../components/GameFrame";
import { ProjectDetail } from "../../components/ProjectDetail";
import { move, useGameKeys } from "../../components/keys";
import { PROJECTS, PERSONAL, type SharedProject } from "../../data/portfolio";
import "./halo.css";

/**
 * HALO · campaign select under a slowly turning ring, motion tracker with
 * a live sweep, segmented shields, waypoint chevrons on the selected
 * mission, and typewriter briefing screens. Missions are projects, ordered
 * as recorded; progress text is status language from the archive.
 */

export function HaloGame({ onExit }: { onExit: () => void }) {
  const [sel, setSel] = useState(0);
  const [screen, setScreen] = useState<"select" | "brief">("select");
  const [open, setOpen] = useState<SharedProject | null>(null);
  const [typed, setTyped] = useState(0);
  const mission = PROJECTS[sel];
  const completed = PROJECTS.filter((p) => p.status === "live" || p.status === "verified" || p.status === "confirmed").length;

  useEffect(() => {
    if (screen !== "brief") return;
    setTyped(0);
    const t = setInterval(() => {
      setTyped((v) => {
        if (v >= (mission.paragraphs[0]?.length ?? 0)) {
          clearInterval(t);
          return v;
        }
        return v + 2;
      });
    }, 18);
    return () => clearInterval(t);
  }, [screen, mission]);

  useGameKeys((e) => {
    if (open) {
      if (e.key === "Escape" || e.key === "Enter") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (e.key === "Backspace") {
      if (screen === "brief") setScreen("select");
      return true;
    }
    if (e.key === "ArrowUp") {
      setSel((s) => move(s, -1, PROJECTS.length));
      return true;
    }
    if (e.key === "ArrowDown") {
      setSel((s) => move(s, 1, PROJECTS.length));
      return true;
    }
    if (e.key === "Enter" || e.key === " ") {
      if (screen === "select") setScreen("brief");
      else setOpen(mission);
      return true;
    }
    return false;
  });

  return (
    <GameFrame theme="halo" label="Halo campaign select" exitText="ESC · ABORT" onExit={onExit}>
      <div className="hl-space" data-par="3" aria-hidden="true">
        <div className="hl-stars" />
        <div className="hl-planet" />
        <div className="hl-ring">
          <i />
        </div>
        <div className="hl-haze" />
      </div>

      {/* diegetic HUD */}
      <div className="hl-tracker" aria-hidden="true">
        <span className="hl-sweep" />
        <i className="dot d1" />
        <i className="dot d2" />
        <i className="dot self" />
      </div>
      <div className="hl-shields" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i} className={i < Math.round((completed / PROJECTS.length) * 8) ? "on" : ""} />
        ))}
        <span>SHIELDS · {completed}/{PROJECTS.length} RECORDS VERIFIED</span>
      </div>
      <div className="hl-ammo" aria-hidden="true">
        <b>{String(PROJECTS.length - sel).padStart(2, "0")}</b>
        <span>/ {PROJECTS.length} MISSIONS INDEXED</span>
      </div>

      <h2 className="hl-title">
        <span className="hl-title-sub">CAMPAIGN INDEX</span>
        THE RECORD OF SWAPPY
      </h2>

      {screen === "select" ? (
        <ol className="hl-missions stg">
          {PROJECTS.map((p, i) => (
            <li key={p.id}>
              <button
                className={`hl-mission ${i === sel ? "on" : ""}`}
                onClick={() => {
                  setSel(i);
                  setScreen("brief");
                }}
              >
                {i === sel ? <span className="hl-waypoint" aria-hidden="true">▲</span> : null}
                <span className="hl-m-no">{String(i + 1).padStart(2, "0")}</span>
                <span className="hl-m-name">{p.title.toUpperCase()}</span>
                <span className="hl-m-cat">{p.category}</span>
                <span className={`hl-m-status s-${p.status ?? "none"}`}>
                  {p.status === "live" ? "COMPLETE" : p.badge ?? "LOGGED"}
                </span>
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <section className="hl-brief" key={mission.id}>
          <div className="hl-brief-head">
            <span className="hl-class">MISSION BRIEFING · {mission.category.toUpperCase()}</span>
            <h3>{mission.title.toUpperCase()}</h3>
            <p className="hl-date">LOGGED {mission.date ?? mission.year} · {PERSONAL.alias.toUpperCase()} ON POINT</p>
          </div>
          <p className="hl-brief-text">
            {mission.paragraphs[0]?.slice(0, typed)}
            {typed < (mission.paragraphs[0]?.length ?? 0) ? <span className="hl-cursor" /> : null}
          </p>
          <div className="hl-brief-obj">
            <span>OBJECTIVE</span>
            <b>ENTER · READ FULL MISSION REPORT</b>
            <b className="ghost">BACKSPACE · RETURN TO INDEX</b>
          </div>
        </section>
      )}

      <div className="hl-keys">
        <span>▲▼ SCROLL INDEX</span>
        <span>⏎ BRIEF / REPORT</span>
        <span>⌫ BACK</span>
        <span>ESC ABORT</span>
      </div>

      {open ? <ProjectDetail project={open} theme="halo" onClose={() => setOpen(null)} extra="MISSION REPORT" /> : null}
    </GameFrame>
  );
}
