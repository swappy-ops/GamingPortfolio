import { useState } from "react";
import { GAMES, type GameId } from "../../games/registry";
import { PERSONAL } from "../../data/portfolio";
import { AURA, GameArt, GameIcon } from "../icons";
import { move, useGameKeys } from "../../components/keys";
import { sfx } from "../../components/sound";
import type { DeviceProps } from "../types";

/**
 * CONSOLE 6 · "DUO DS" · a clamshell: hinge, speakers and clickable
 * hardware. The top screen is the game-card display; the bottom is a touch
 * grid of every interface, four across like the DS menu. D-pad moves the
 * cursor, A launches, X opens about, START confirms, SELECT swaps consoles.
 */

type Cell = { gid: GameId; name: string } | { gid: null; name: string };

const CELLS: Cell[] = [
  ...GAMES.map((g) => ({ gid: g.id, name: g.name })),
  { gid: null, name: "About" },
];
const COLS = 4;

export function Nds({ onLaunch, onDevice, onAbout }: DeviceProps) {
  const [sel, setSel] = useState(0);
  const cur = CELLS[sel];
  const aura = cur.gid ? AURA[cur.gid] : "#7ee787";

  const pick = (c: Cell) => {
    if (c.gid) onLaunch(c.gid, "clam");
    else onAbout();
  };

  useGameKeys((e) => {
    const k = e.key.toLowerCase();
    if (e.key === "ArrowRight") {
      setSel((s) => move(s, 1, CELLS.length));
      return true;
    }
    if (e.key === "ArrowLeft") {
      setSel((s) => move(s, -1, CELLS.length));
      return true;
    }
    if (e.key === "ArrowDown") {
      setSel((s) => move(s, COLS, CELLS.length));
      return true;
    }
    if (e.key === "ArrowUp") {
      setSel((s) => move(s, -COLS, CELLS.length));
      return true;
    }
    if (e.key === "Enter" || k === "a") {
      pick(cur);
      return true;
    }
    if (k === "x") {
      onAbout();
      return true;
    }
    if (k === "b") {
      sfx.back();
      return true;
    }
    if (k === "select") {
      onDevice("psp");
      return true;
    }
    return false;
  });

  return (
    <div className="nd">
      {/* the view out of the bus window the console is riding in */}
      <div className="nd-bus" aria-hidden="true">
        <div className="bus-pane">
          <i className="bus-sky" />
          <i className="bus-sun" />
          <i className="bus-hills" />
          <i className="bus-fields" />
          <i className="bus-poles" />
          <i className="bus-wires" />
          <i className="bus-smudge" />
        </div>
        <i className="bus-seal" />
        <span className="bus-tag">ROUTE 11 · LIBRARY EXPRESS · SEAT BY THE WINDOW</span>
      </div>

      <div className="nd-shell">
        {/* TOP SCREEN */}
        <div className="nd-lid">
          <i className="nd-cam" aria-hidden="true" />
          <div className="nd-topscr" style={{ ["--aura" as never]: aura }} key={cur.name}>
            <div className="nd-card">
              {cur.gid ? (
                <GameArt id={cur.gid} style={{ ["--s" as never]: 2.6 }} />
              ) : (
                <i className="nd-about-art" />
              )}
            </div>
            <div className="nd-caption">
              <b>{cur.name}</b>
              <span>
                {cur.gid
                  ? GAMES.find((g) => g.id === cur.gid)!.inspiration
                  : `${PERSONAL.name} · data-honesty notes`}
              </span>
            </div>
            <i className="nd-touchhint">touch the lower screen</i>
          </div>
          <i className="nd-led" title="power" />
          <span className="nd-logomark">duo · DS</span>
        </div>

        {/* HINGE */}
        <div className="nd-hinge" aria-hidden="true">
          <i />
          <i />
        </div>

        {/* BOTTOM: hardware + touch screen */}
        <div className="nd-base">
          <div className="nd-side left">
            <button className="nd-l" onClick={() => onDevice("xbox")} aria-label="L shoulder: previous console">
              L
            </button>
            <div className="nd-dpad">
              <button className="dp up" onClick={() => setSel((s) => move(s, -COLS, CELLS.length))} aria-label="up">
                ▮
              </button>
              <button className="dp left" onClick={() => setSel((s) => move(s, -1, CELLS.length))} aria-label="left">
                ▮
              </button>
              <i className="dp mid" />
              <button className="dp right" onClick={() => setSel((s) => move(s, 1, CELLS.length))} aria-label="right">
                ▮
              </button>
              <button className="dp down" onClick={() => setSel((s) => move(s, COLS, CELLS.length))} aria-label="down">
                ▮
              </button>
            </div>
          </div>

          <div className="nd-scrwrap">
            <div className="nd-botscr">
              <div className="nd-menu">
                <span>{PERSONAL.alias}'s interfaces</span>
                <u>▾ {String(sel + 1).padStart(2, "0")}/{String(CELLS.length).padStart(2, "0")}</u>
              </div>
              <div className="nd-grid">
                {CELLS.map((c, i) => (
                  <button
                    key={c.name}
                    className={`nd-cell ${i === sel ? "on" : ""}`}
                    style={{ ["--aura" as never]: c.gid ? AURA[c.gid] : "#7ee787" }}
                    onClick={() => {
                      if (i === sel) pick(c);
                      else setSel(i);
                    }}
                  >
                    {c.gid ? (
                      <GameIcon id={c.gid} style={{ ["--s" as never]: 0.66 }} />
                    ) : (
                      <i className="nd-about-art small" />
                    )}
                    <b>{c.name}</b>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="nd-side right">
            <button className="nd-r" onClick={() => onDevice("vita")} aria-label="R shoulder: next console">
              R
            </button>
            <div className="nd-abxy">
              <button className="ab x" onClick={onAbout}>
                X
              </button>
              <button className="ab y" onClick={() => onDevice("desktop")}>
                Y
              </button>
              <button
                className="ab a"
                onClick={() => pick(cur)}
              >
                A
              </button>
              <button className="ab b" onClick={() => sfx.back()}>
                B
              </button>
            </div>
          </div>
        </div>

        {/* pill buttons */}
        <div className="nd-pills">
          <button onClick={() => setSel((s) => move(s, -1, CELLS.length))}>SELECT</button>
          <button className="start" onClick={() => pick(cur)}>
            START
          </button>
        </div>
        <div className="nd-mic" aria-hidden="true" />
      </div>

      <div className="nd-hand">
        ←→↑↓ cursor · A / START launch · X about · L/R swap console · press 1–6 for any console
      </div>
    </div>
  );
}
