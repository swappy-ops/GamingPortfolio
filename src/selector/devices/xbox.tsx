import { useState } from "react";
import { GAMES } from "../../games/registry";
import { PERSONAL, PROJECTS, WRITING, DISCIPLINES, SOURCE_OF_TRUTH } from "../../data/portfolio";
import { AURA, GameIcon } from "../icons";
import { move, useGameKeys } from "../../components/keys";
import type { DeviceProps } from "../types";

/**
 * CONSOLE 5 · "THE BOX" · the blade dashboard: translucent vertical blades
 * that slide sideways with the shoulder keys, square tiles with a green
 * focus glow, and a detail blade to the right whose tile flips between the
 * game diorama and its inspiration, like the 360 guide.
 */

type BladeItem =
  | { kind: "game"; gid: (typeof GAMES)[number]["id"]; label: string }
  | { kind: "link"; label: string; url: string }
  | { kind: "note"; label: string; text: string };

const PROFILE: BladeItem[] = [
  { kind: "note", label: PERSONAL.name, text: PERSONAL.headline },
  { kind: "note", label: "From", text: PERSONAL.location },
  ...DISCIPLINES.map(
    (d): BladeItem => ({ kind: "note", label: d.title, text: `${d.count} recorded · ${d.note}` }),
  ),
];

const ARCHIVE: BladeItem[] = [
  { kind: "link", label: "Original portfolio", url: SOURCE_OF_TRUTH.live },
  { kind: "link", label: "Biodata", url: SOURCE_OF_TRUTH.biodata },
  { kind: "link", label: "Source repository", url: SOURCE_OF_TRUTH.repo },
  {
    kind: "note",
    label: `${PROJECTS.length} projects`,
    text: `${WRITING.length} writings · all counted, none inflated`,
  },
];

export function Xbox({ onLaunch }: DeviceProps) {
  const [blade, setBlade] = useState(0); // 0 games, 1 profile, 2 archive
  const [sel, setSel] = useState(0);
  const game = GAMES[Math.min(sel, GAMES.length - 1)];
  const items: BladeItem[] =
    blade === 0 ? GAMES.map((g) => ({ kind: "game", gid: g.id, label: g.name })) : blade === 1 ? PROFILE : ARCHIVE;

  useGameKeys((e) => {
    if (e.key === "ArrowRight") {
      setBlade((b) => move(b, 1, 3));
      setSel(0);
      return true;
    }
    if (e.key === "ArrowLeft") {
      setBlade((b) => move(b, -1, 3));
      setSel(0);
      return true;
    }
    if (e.key === "ArrowDown") {
      setSel((s) => move(s, 1, items.length));
      return true;
    }
    if (e.key === "ArrowUp") {
      setSel((s) => move(s, -1, items.length));
      return true;
    }
    if (e.key === "Enter") {
      const it = items[sel];
      if (it.kind === "game") onLaunch(it.gid, "blade");
      else if (it.kind === "link") window.open(it.url, "_blank");
      return true;
    }
    return false;
  });

  return (
    <div className="xb">
      <div className="xb-glow" aria-hidden="true" />
      <div className="xb-mesh" aria-hidden="true" />

      {/* avatar strip */}
      <div className="xb-top">
        <i className="xb-gp">{PERSONAL.alias[0]}</i>
        <span>{PERSONAL.alias}</span>
        <b>GAMING PORTFOLIO</b>
        <u>swappy-os · online with work</u>
      </div>

      {/* blades */}
      <div className="xb-rail" style={{ transform: `translateX(calc(-${blade} * 52%))` }}>
        {/* GAMES blade */}
        <section className={`xb-blade ${blade === 0 ? "on" : ""}`}>
          <header>
            <h2>games</h2>
            <span>select an experience</span>
          </header>
          <ul>
            {GAMES.map((g, i) => (
              <li key={g.id}>
                <button
                  className={`xb-tile ${i === sel ? "on" : ""}`}
                  style={{ ["--aura" as never]: AURA[g.id] }}
                  onMouseEnter={() => setSel(i)}
                  onClick={() => onLaunch(g.id, "blade")}
                >
                  <i className="xb-tile-art">
                    <GameIcon id={g.id} style={{ ["--s" as never]: 0.82 }} />
                  </i>
                  <span>{g.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* PROFILE blade */}
        <section className={`xb-blade ${blade === 1 ? "on" : ""}`}>
          <header>
            <h2>profile</h2>
            <span>the human behind the HUD</span>
          </header>
          <ul className="rows">
            {PROFILE.map((p, i) => (
              <li key={p.label}>
                <button className={`xb-row ${i === sel ? "on" : ""}`} onMouseEnter={() => setSel(i)}>
                  <b>{p.kind === "note" ? p.label : p.label}</b>
                  <span>{p.kind === "note" ? p.text : ""}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* ARCHIVE blade */}
        <section className={`xb-blade ${blade === 2 ? "on" : ""}`}>
          <header>
            <h2>archive</h2>
            <span>source of truth</span>
          </header>
          <ul className="rows">
            {ARCHIVE.map((a, i) => (
              <li key={a.label}>
                <button
                  className={`xb-row ${i === sel ? "on" : ""}`}
                  onMouseEnter={() => setSel(i)}
                  onClick={() => a.kind === "link" && window.open(a.url, "_blank")}
                >
                  <b>{a.label}</b>
                  <span>{a.kind === "note" ? a.text : a.kind === "link" ? "open ↗" : ""}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* detail blade, slides from the right */}
      {blade === 0 ? (
        <aside className="xb-detail" key={game.id}>
          <div className="xb-flip">
            <i className="xb-flip-front" style={{ ["--aura" as never]: AURA[game.id] }}>
              <GameIcon id={game.id} style={{ ["--s" as never]: 1.75 }} />
            </i>
            <i className="xb-flip-back">
              <b>{game.name}</b>
              <span>{game.inspiration.replace(/^Inspired by /, "")}</span>
            </i>
          </div>
          <h3>{game.name}</h3>
          <p>{game.model}</p>
          <div className="xb-snaps">
            {game.hints.map((h) => (
              <span key={h}>{h}</span>
            ))}
          </div>
          <button className="xb-play" onClick={() => onLaunch(game.id, "blade")}>
            ▶ PLAY
          </button>
        </aside>
      ) : null}

      <div className="xb-foot">
        LB/RB or ←→ BLADE · ↑↓ MOVE · ⏎ SELECT · press 1-6 to swap console
      </div>
    </div>
  );
}
