import { useState } from "react";
import { GAMES } from "../../games/registry";
import { PERSONAL, PROJECTS, WRITING, TIMELINE, isOngoing } from "../../data/portfolio";
import { AURA, GameIcon } from "../icons";
import { move, useGameKeys } from "../../components/keys";
import type { DeviceProps } from "../types";

/**
 * CONSOLE 4 · "VIVITA" · the touch-bar dashboard: a horizontal ribbon of
 * rounded tiles that slides with the thumb, a live backdrop whose colour and
 * grain shift to the focused game, a bottom activity strip, and a faux
 * rear-touch "bubble" of the whole portfolio's records.
 */

const COLS = 4;

export function Vita({ onLaunch }: DeviceProps) {
  const [sel, setSel] = useState(0);
  const g = GAMES[sel];
  const ongoing = TIMELINE.filter(isOngoing);

  useGameKeys((e) => {
    if (e.key === "ArrowRight") {
      setSel((s) => move(s, 1, GAMES.length));
      return true;
    }
    if (e.key === "ArrowLeft") {
      setSel((s) => move(s, -1, GAMES.length));
      return true;
    }
    if (e.key === "ArrowDown") {
      setSel((s) => Math.min(GAMES.length - 1, s + COLS));
      return true;
    }
    if (e.key === "ArrowUp") {
      setSel((s) => Math.max(0, s - COLS));
      return true;
    }
    if (e.key === "Enter") {
      onLaunch(g.id, "bubble");
      return true;
    }
    return false;
  });

  return (
    <div className="vi" style={{ ["--focus" as never]: AURA[g.id] }}>
      <div className="vi-bg" aria-hidden="true">
        <i className="vi-aurora" />
        <i className="vi-dots" />
      </div>

      {/* top bar: user + clock */}
      <div className="vi-top">
        <div className="vi-user">
          <i className="vi-avatar">{PERSONAL.alias[0]}</i>
          <span>
            <b>{PERSONAL.alias}</b>
            <em>{PERSONAL.headline}</em>
          </span>
        </div>
        <div className="vi-clock">
          {new Date().toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}
        </div>
      </div>

      {/* live header reacts to focus */}
      <div className="vi-live" key={g.id}>
        <span className="vi-badge" style={{ ["--aura" as never]: AURA[g.id] }}>
          <GameIcon id={g.id} style={{ ["--s" as never]: 1.35 }} />
        </span>
        <div>
          <h2>{g.name}</h2>
          <p>{g.model}</p>
          <div className="vi-hints">
            {g.hints.map((h) => (
              <span key={h}>{h}</span>
            ))}
          </div>
        </div>
        <button className="vi-launch" onClick={() => onLaunch(g.id, "bubble")}>
          LAUNCH <u>⏎</u>
        </button>
      </div>

      {/* ribbon of tiles */}
      <div className="vi-track">
        <div
          className="vi-ribbon"
          style={{ transform: `translateX(calc(50% - ${sel * 148 + 74}px))` }}
        >
          {GAMES.map((x, i) => (
            <button
              key={x.id}
              className={`vi-tile ${i === sel ? "on" : ""}`}
              style={{
                ["--aura" as never]: AURA[x.id],
                transform: `translateY(${Math.abs(i - sel) * 6}px) scale(${i === sel ? 1.12 : 0.92})`,
              }}
              onMouseEnter={() => setSel(i)}
              onClick={() => (i === sel ? onLaunch(x.id, "bubble") : setSel(i))}
              aria-label={x.name}
            >
              <GameIcon id={x.id} style={{ ["--s" as never]: 1.05 }} />
              <b>{x.name}</b>
              <i className="vi-tile-dot" />
            </button>
          ))}
        </div>
      </div>

      {/* activity strip */}
      <div className="vi-activity">
        <div className="vi-act-card">
          <label>PORTAL</label>
          <b>{PROJECTS.length} projects</b>
          <span>{WRITING.length} writings on the shelf</span>
        </div>
        <div className="vi-act-card">
          <label>ONGOING</label>
          <b>{ongoing.length} live threads</b>
          <span>{ongoing[0]?.title ?? "as recorded"}</span>
        </div>
        <div className="vi-act-card wide">
          <label>THE ARCHIVE</label>
          <b>Nothing invented</b>
          <span>Every tile reads one shared, cited data model.</span>
        </div>
      </div>
    </div>
  );
}
