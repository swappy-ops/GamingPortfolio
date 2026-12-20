import { useEffect, useState } from "react";
import { GAMES, type GameId } from "../../games/registry";
import { PERSONAL, SOURCE_NOTE, SOURCE_OF_TRUTH, PROJECTS, WRITING } from "../../data/portfolio";
import { move, useGameKeys } from "../../components/keys";
import { soundOn, toggleSound } from "../../components/sound";
import type { DeviceProps } from "../types";

/**
 * CONSOLE 2 · "PORTA" · the handheld's Cross Media Bar: a horizontal row of
 * category icons over drifting light, everything except the focused column
 * falling out of focus, item labels blooming in beside the icon.
 */

type XItem = {
  label: string;
  detail: string;
  gid?: GameId;
  url?: string;
  act?: "sound" | "about";
};

const COLUMNS: { icon: string; title: string; items: XItem[] }[] = [
  {
    icon: "person",
    title: "profile",
    items: [
      { label: PERSONAL.name, detail: PERSONAL.headline },
      { label: "Alias", detail: "Swappy, since the archive says so." },
      { label: "Location", detail: PERSONAL.location },
      { label: `${PROJECTS.length} works · ${WRITING.length} writings`, detail: SOURCE_NOTE },
    ],
  },
  {
    icon: "game",
    title: "game",
    items: GAMES.map((g) => ({ label: g.name, detail: g.model, gid: g.id })),
  },
  {
    icon: "archive",
    title: "archive",
    items: [
      { label: "Original portfolio", detail: "The FinalPortfolio site this data came from.", url: SOURCE_OF_TRUTH.live },
      { label: "Biodata", detail: "Long-form record, straight from the archive.", url: SOURCE_OF_TRUTH.biodata },
      { label: "Source repository", detail: "Every fact traceable to a node in the archive repo.", url: SOURCE_OF_TRUTH.repo },
    ],
  },
  {
    icon: "settings",
    title: "settings",
    items: [
      { label: "System sounds", detail: "Menu blips synthesised in-browser, no audio files.", act: "sound" },
      { label: "Six selector consoles", detail: "Desktop, handheld bar, disc browser, live bubbles, blades, clamshell. Keys 1–6 swap." },
      { label: "About", detail: "Data honesty policy and links.", act: "about" },
    ],
  },
];

export function Psp({ onLaunch, onAbout }: DeviceProps) {
  const [col, setCol] = useState(1);
  const [row, setRow] = useState(0);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);

  const colitems = COLUMNS[col].items;
  const cur = colitems[Math.min(row, colitems.length - 1)];
  // keep the focused box in the same lane: rows past the window edge scroll up
  const shift = Math.max(0, Math.min(row - 2, colitems.length - 6));

  const run = (it: XItem) => {
    if (it.gid) onLaunch(it.gid, "flash");
    else if (it.url) window.open(it.url, "_blank");
    else if (it.act === "sound") toggleSound();
    else if (it.act === "about") onAbout();
  };

  useGameKeys((e) => {
    if (e.key === "ArrowRight") {
      setCol((c) => move(c, 1, COLUMNS.length));
      setRow(0);
      return true;
    }
    if (e.key === "ArrowLeft") {
      setCol((c) => move(c, -1, COLUMNS.length));
      setRow(0);
      return true;
    }
    if (e.key === "ArrowDown") {
      setRow((r) => move(r, 1, COLUMNS[col].items.length));
      return true;
    }
    if (e.key === "ArrowUp") {
      setRow((r) => move(r, -1, COLUMNS[col].items.length));
      return true;
    }
    if (e.key === "Enter") {
      run(cur);
      return true;
    }
    return false;
  });

  const date = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${String(
    now.getDate(),
  ).padStart(2, "0")}`;
  const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  return (
    <div className="xm">
      <div className="xm-sky" aria-hidden="true">
        <i className="xm-wave w1" />
        <i className="xm-wave w2" />
        <i className="xm-wave w3" />
        <i className="xm-grain" />
      </div>

      <div className="xm-status">
        <span className="xm-batt">
          <i style={{ width: "78%" }} />
        </span>
        <b>{hhmm}</b>
        <span>{date}</span>
      </div>

      {/* the bar */}
      <div className="xm-bar" style={{ transform: `translateX(calc(50vw - var(--cw) * ${col} - var(--cw) / 2))` }}>
        {COLUMNS.map((c, i) => (
          <div
            key={c.title}
            className={`xm-col ${i === col ? "on" : ""}`}
            style={{ transitionDelay: "0s" }}
            onClick={() => {
              setCol(i);
              setRow(0);
            }}
          >
            <button className={`xm-icon xi-${c.icon}`} aria-label={c.title}>
              <i />
            </button>
            {i === col ? (
              <div className="xm-items" style={{ transform: `translateY(${-shift * 58}px)` }}>
                {c.items.map((it, j) => (
                  <button
                    key={it.label}
                    className={`xm-item ${j === row ? "on" : ""}`}
                    style={{ animationDelay: `${j * 0.05}s` }}
                    onMouseEnter={() => setRow(j)}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      setRow(j);
                      run(it);
                    }}
                  >
                    <i className={`xm-dot ${it.gid ? "g" : ""}`} />
                    <span>
                      {it.act === "sound" ? `System sounds: ${soundOn() ? "on" : "off"}` : it.label}
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      {/* detail panel */}
      <div className="xm-detail" key={`${col}-${row}`}>
        <b>{cur?.label}</b>
        <p>{cur?.detail}</p>
        <span className="xm-act">
          {cur?.gid ? "PRESS ⏎ TO LAUNCH" : cur?.url ? "PRESS ⏎ TO VISIT" : "PRESS ⏎"} · ←→ CATEGORY · ↑↓ ITEM
        </span>
      </div>
    </div>
  );
}
