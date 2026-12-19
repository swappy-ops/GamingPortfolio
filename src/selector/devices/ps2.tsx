import { useState } from "react";
import { GAMES } from "../../games/registry";
import { PERSONAL, PROJECTS, WRITING, SKILLS, EDUCATION, CERTIFICATIONS } from "../../data/portfolio";
import { AURA, GameArt } from "../icons";
import { move, useGameKeys } from "../../components/keys";
import type { DeviceProps } from "../types";

/**
 * CONSOLE 3 · "SWAPSTATION" · the dark disc-browser: a slow starfield, a
 * vertical game list whose selected title throws a spinning disc with a
 * per-game sheen, and two memory-card blocks whose saved-data bars are
 * literal record counts from the archive.
 */

const CARDS = [
  { label: "Memory Card (Slot A)", owner: PERSONAL.alias, free: null },
  { label: "Memory Card (Slot B)", owner: "not recorded", free: 8 },
];

const SAVE = [
  { name: "PROJECTS", blocks: PROJECTS.length, color: "#7ec8ff" },
  { name: "WRITING", blocks: WRITING.length, color: "#8ee06a" },
  { name: "SKILL GROUPS", blocks: SKILLS.length, color: "#ffb02e" },
  { name: "EDUCATION", blocks: EDUCATION.length, color: "#c58cf0" },
  { name: "CERTS", blocks: CERTIFICATIONS.length, color: "#ff6b5e" },
];
const MAXB = Math.max(...SAVE.map((s) => s.blocks));

export function Ps2({ onLaunch }: DeviceProps) {
  const [sel, setSel] = useState(0);
  const g = GAMES[sel];

  useGameKeys((e) => {
    if (e.key === "ArrowDown") {
      setSel((s) => move(s, 1, GAMES.length));
      return true;
    }
    if (e.key === "ArrowUp") {
      setSel((s) => move(s, -1, GAMES.length));
      return true;
    }
    if (e.key === "Enter") {
      onLaunch(g.id, "disc");
      return true;
    }
    return false;
  });

  return (
    <div className="p2">
      <div className="p2-stars" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <div className="p2-top">
        <b>SWAPSTATION</b>
        <span>Browser 2.00 · {PERSONAL.alias}'s disc library</span>
      </div>

      <div className="p2-body">
        {/* disc */}
        <div className="p2-discwrap">
          <div
            className="p2-disc"
            key={g.id}
            style={{ ["--aura" as never]: AURA[g.id] }}
            aria-hidden="true"
          >
            <i className="p2-sheen" />
            <i className="p2-hole" />
            <i className="p2-rings" />
          </div>
          <span className="p2-spinlabel">{g.name} · OPTICAL PORTFOLIO DISC</span>
        </div>

        {/* list */}
        <ul className="p2-list">
          {GAMES.map((x, i) => (
            <li key={x.id}>
              <button
                className={i === sel ? "on" : ""}
                onMouseEnter={() => setSel(i)}
                onClick={() => onLaunch(x.id, "disc")}
              >
                <u className="p2-caret" aria-hidden="true">
                  ▶
                </u>
                <GameArt id={x.id} style={{ ["--s" as never]: 0.42 }} />
                <b>{x.name}</b>
                <span>{x.inspiration.replace(/^Inspired by /, "")}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="p2-info" key={g.id}>
        <p>{g.model}</p>
        <span>⏎ START · ↑↓ MOVE · press 1–6 to swap console</span>
      </div>

      {/* memory cards */}
      <div className="p2-cards">
        {CARDS.map((c, ci) => (
          <div key={c.label} className={`p2-card ${ci === 1 ? "dim" : ""}`}>
            <div className="p2-card-top">
              <b>{c.label}</b>
              <span>{c.owner}</span>
            </div>
            {ci === 0 ? (
              <ul>
                {SAVE.map((s) => (
                  <li key={s.name}>
                    <span>{s.name}</span>
                    <i className="p2-blocks">
                      {Array.from({ length: MAXB }, (_, k) => (
                        <u
                          key={k}
                          style={{
                            background: k < s.blocks ? s.color : "transparent",
                            borderColor: k < s.blocks ? s.color : "#3a4a63",
                          }}
                        />
                      ))}
                    </i>
                    <em>{s.blocks}</em>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="p2-nodata">No data recorded · insert a second life</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
