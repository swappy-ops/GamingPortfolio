import { useState } from "react";
import { GAMES } from "../../games/registry";
import { PERSONAL, PROJECTS, WRITING, SKILLS, EDUCATION, CERTIFICATIONS } from "../../data/portfolio";
import { AURA, GameIcon } from "../icons";
import { move, useGameKeys } from "../../components/keys";
import type { DeviceProps } from "../types";

/**
 * CONSOLE 3 · "SWAPSTATION" · a worn hi-fi: dig through the record crate,
 * lift a sleeve onto the platter, drop the needle to launch. The signal rack
 * under the deck is the archive's real record counts, nothing inflated.
 */

const RACK = [
  { name: "PROJECTS", blocks: PROJECTS.length, color: "#7ec8ff" },
  { name: "WRITING", blocks: WRITING.length, color: "#8ee06a" },
  { name: "SKILL GROUPS", blocks: SKILLS.length, color: "#ffb02e" },
  { name: "EDUCATION", blocks: EDUCATION.length, color: "#c58cf0" },
  { name: "CERTS", blocks: CERTIFICATIONS.length, color: "#ff6b5e" },
];
const MAXB = Math.max(...RACK.map((s) => s.blocks));

export function Ps2({ onLaunch }: DeviceProps) {
  const [sel, setSel] = useState(0);
  const [needle, setNeedle] = useState(false);
  const g = GAMES[sel];

  const lift = (i: number) => {
    setSel(i);
    setNeedle(true);
  };
  const dropNeedle = () => {
    setNeedle(true);
    window.setTimeout(() => onLaunch(g.id, "disc"), 340);
  };

  useGameKeys((e) => {
    if (e.key === "ArrowDown") {
      lift(move(sel, 1, GAMES.length));
      return true;
    }
    if (e.key === "ArrowUp") {
      lift(move(sel, -1, GAMES.length));
      return true;
    }
    if (e.key === "Enter") {
      dropNeedle();
      return true;
    }
    if (e.key === "Escape") {
      setNeedle(false);
      return true;
    }
    return false;
  });

  return (
    <div className="p2">
      <div className="p2-room" aria-hidden="true">
        <i className="p2-lamp" />
        <i className="p2-dust" />
      </div>

      <div className="p2-top">
        <b>SWAPSTATION</b>
        <span>HI-FI DECK · {PERSONAL.alias}'s record shelf</span>
      </div>

      <div className="p2-deck">
        {/* turntable */}
        <section className="p2-plinth">
          <div className="p2-platter">
            <div className="p2-record" key={g.id} style={{ ["--aura" as never]: AURA[g.id] }}>
              <i className="p2-grooves" />
              <i className="p2-label">
                <GameIcon id={g.id} style={{ ["--s" as never]: 0.62 }} />
              </i>
              <i className="p2-hole" />
              <i className="p2-sheen" />
            </div>

            {/* tonearm */}
            <div className={`p2-arm ${needle ? "on" : ""}`} aria-hidden="true">
              <i className="p2-arm-weight" />
              <i className="p2-arm-tube" />
              <i className="p2-arm-head" />
            </div>
            <i className="p2-arm-pivot" aria-hidden="true" />

            <span className="p2-33" aria-hidden="true">
              33⅓
            </span>
            <span className="p2-45" aria-hidden="true">
              45
            </span>
          </div>

          <div className="p2-front">
            <i className={`p2-power ${needle ? "play" : "stop"}`}>
              <u />
            </i>
            <div className="p2-now" key={`n-${g.id}`}>
              <b>{g.name}</b>
              <span>{g.inspiration.replace(/^Inspired by /, "")} · SIDE A</span>
            </div>
            <span className="p2-brand">MODEL GP-11</span>
          </div>

          <p className="p2-notes">
            {g.model}
            <span>⏎ DROP THE NEEDLE · ↑↓ FLIP THE CRATE · ESC RESTS THE ARM</span>
          </p>
        </section>

        {/* record crate */}
        <aside className="p2-crate" aria-label="record crate">
          <div className="p2-crate-body">
            {GAMES.map((x, i) => (
              <button
                key={x.id}
                className={`p2-sleeve ${i === sel ? "on" : ""}`}
                style={{
                  ["--aura" as never]: AURA[x.id],
                  zIndex: i === sel ? 9 : 5,
                }}
                onMouseEnter={() => lift(i)}
                onClick={() => (i === sel ? dropNeedle() : lift(i))}
                aria-label={`Play ${x.name}`}
              >
                <i className="p2-vinyl" aria-hidden="true" />
                <i className="p2-face" aria-hidden="true">
                  <GameIcon id={x.id} style={{ ["--s" as never]: 0.72 }} />
                </i>
                <b>{x.name}</b>
                <u className="p2-no">{String(i + 1).padStart(2, "0")}</u>
              </button>
            ))}
            <i className="p2-dividers" aria-hidden="true" />
          </div>
          <span className="p2-crate-lab">RECORDS · {GAMES.length} LP · ALL PRESSINGS VERIFIED</span>
        </aside>
      </div>

      {/* signal rack: the archive's actual counts */}
      <div className="p2-rack">
        <span className="p2-rack-lab">SIGNAL RACK · ARCHIVE COUNTS</span>
        <div className="p2-rack-rows">
          {RACK.map((s) => (
            <div key={s.name} className="p2-meter">
              <span>{s.name}</span>
              <i className="p2-leds">
                {Array.from({ length: MAXB }, (_, k) => (
                  <u
                    key={k}
                    style={{
                      background: k < s.blocks ? s.color : "#241f19",
                      boxShadow: k < s.blocks ? `0 0 6px ${s.color}` : "none",
                    }}
                  />
                ))}
              </i>
              <em>{s.blocks}</em>
            </div>
          ))}
        </div>
        <span className="p2-spare">slot B · no data recorded · insert a second life</span>
      </div>
    </div>
  );
}
