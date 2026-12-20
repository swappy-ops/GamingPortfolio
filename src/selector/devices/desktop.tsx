import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { GAMES, type GameId } from "../../games/registry";
import { PERSONAL, SOURCE_OF_TRUTH } from "../../data/portfolio";
import { GameArt } from "../icons";
import { move, useGameKeys } from "../../components/keys";
import { toggleSound, soundOn } from "../../components/sound";
import type { DeviceProps } from "../types";

/**
 * CONSOLE 1 · "SWAPPY 95" · a retro desktop: drag-in-place icon grid on a teal
 * wallpaper (positions persist), a README window, a working clock taskbar, a
 * start menu that also switches the other five consoles, and a standby screen.
 * Double-click or Enter launches, like every desktop since 1995.
 */

type DItem =
  | { kind: "app"; gid: GameId; name: string }
  | { kind: "readme"; name: string }
  | { kind: "net"; name: string };

const ITEMS: DItem[] = [
  ...GAMES.map((g) => ({ kind: "app" as const, gid: g.id, name: g.name })),
  { kind: "readme", name: "README.txt" },
  { kind: "net", name: "Archive.url" },
];

const POS_KEY = "gp-ds-pos";
type Pt = { x: number; y: number };

function loadPos(): Record<number, Pt> {
  try {
    return JSON.parse(window.localStorage.getItem(POS_KEY) || "{}") as Record<number, Pt>;
  } catch {
    return {};
  }
}

const CONSOLES = [
  { d: "desktop", n: "Swappy 95 (desktop)" },
  { d: "psp", n: "Porta · XMB" },
  { d: "ps2", n: "SwapStation · disc browser" },
  { d: "vita", n: "ViVita · live bubbles" },
  { d: "xbox", n: "The Box · blade dash" },
  { d: "nds", n: "Duo DS · clamshell" },
] as const;

export function Desktop({ onLaunch, onDevice, onAbout }: DeviceProps) {
  const [focus, setFocus] = useState(0);
  const [start, setStart] = useState(false);
  const [startSel, setStartSel] = useState(0);
  const [readme, setReadme] = useState(true);
  const [standby, setStandby] = useState(false);
  const [clock, setClock] = useState(() => new Date());
  const [pos, setPos] = useState<Record<number, Pt>>(loadPos);
  const [dragIdx, setDragIdx] = useState(-1);
  const iconsRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ i: number; sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);
  const justDragged = useRef(false);

  // Freeze the flow layout into pixel positions the moment a drag starts,
  // so every icon can then be placed by hand.
  const freezeLayout = (): Record<number, Pt> => {
    if (Object.keys(pos).length) return pos;
    const box = iconsRef.current;
    if (!box) return pos;
    const rect = box.getBoundingClientRect();
    const next: Record<number, Pt> = {};
    Array.from(box.children).forEach((el, i) => {
      const r = (el as HTMLElement).getBoundingClientRect();
      next[i] = { x: Math.round(r.left - rect.left), y: Math.round(r.top - rect.top) };
    });
    setPos(next);
    return next;
  };

  const onIconDown = (i: number) => (e: RPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    const p = freezeLayout();
    justDragged.current = false;
    const cur = p[i] ?? { x: 0, y: 0 };
    drag.current = { i, sx: e.clientX, sy: e.clientY, ox: cur.x, oy: cur.y, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragIdx(i);
  };

  const onIconMove = (e: RPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    const box = iconsRef.current;
    if (!d || !box) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
    d.moved = true;
    justDragged.current = true;
    const w = box.clientWidth - 110;
    const h = box.clientHeight - 96;
    setPos((p) => ({
      ...p,
      [d.i]: { x: Math.max(0, Math.min(w, d.ox + dx)), y: Math.max(0, Math.min(h, d.oy + dy)) },
    }));
  };

  const onIconUp = () => {
    if (!drag.current) return;
    drag.current = null;
    setDragIdx(-1);
    try {
      window.localStorage.setItem(POS_KEY, JSON.stringify(pos));
    } catch {
      /* private mode: this session still drags */
    }
  };

  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const startLen = CONSOLES.length + 2; // consoles + about + standby

  const activate = (i: number) => {
    const it = ITEMS[i];
    if (it.kind === "app") onLaunch(it.gid, "window");
    else if (it.kind === "readme") setReadme(true);
    else window.open(SOURCE_OF_TRUTH.repo, "_blank");
  };

  useGameKeys((e) => {
    if (standby) {
      setStandby(false);
      return true;
    }
    if (start) {
      if (e.key === "Escape") {
        setStart(false);
        return true;
      }
      if (e.key === "ArrowDown") {
        setStartSel((s) => move(s, 1, startLen));
        return true;
      }
      if (e.key === "ArrowUp") {
        setStartSel((s) => move(s, -1, startLen));
        return true;
      }
      if (e.key === "Enter") {
        if (startSel < CONSOLES.length) onDevice(CONSOLES[startSel].d);
        else if (startSel === CONSOLES.length) onAbout();
        else setStandby(true);
        setStart(false);
        return true;
      }
      return false;
    }
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      setFocus((f) => move(f, 1, ITEMS.length));
      return true;
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      setFocus((f) => move(f, -1, ITEMS.length));
      return true;
    }
    if (e.key === "Enter") {
      activate(focus);
      return true;
    }
    return false;
  });

  const hh = String(clock.getHours()).padStart(2, "0");
  const mm = String(clock.getMinutes()).padStart(2, "0");

  return (
    <div className="ds">
      {/* wallpaper */}
      <div className="ds-wall" aria-hidden="true">
        <span className="ds-mark">SWAPPY OS</span>
        <i className="ds-cloud c1" />
        <i className="ds-cloud c2" />
        <i className="ds-cloud c3" />
        <i className="ds-stars" />
      </div>

      {/* desktop icons: drag to rearrange, positions persist */}
      <div className="ds-icons" ref={iconsRef}>
        {ITEMS.map((it, i) => (
          <button
            key={it.name}
            className={`ds-icon ${i === focus ? "on" : ""} ${dragIdx === i ? "dragging" : ""}`}
            style={{
              animationDelay: `${0.05 + i * 0.045}s`,
              ...(pos[i] ? { position: "absolute", left: pos[i].x, top: pos[i].y } : null),
            }}
            onPointerDown={onIconDown(i)}
            onPointerMove={onIconMove}
            onPointerUp={onIconUp}
            onClick={() => {
              if (justDragged.current) {
                justDragged.current = false;
                return;
              }
              setFocus(i);
            }}
            onDoubleClick={() => activate(i)}
            onContextMenu={(e) => {
              e.preventDefault();
              activate(i);
            }}
            aria-label={it.kind === "app" ? `Launch ${it.name}` : it.name}
          >
            {it.kind === "app" ? (
              <GameArt id={it.gid} style={{ ["--s" as never]: 0.58 }} />
            ) : it.kind === "readme" ? (
              <i className="ds-file">
                <u />
                <u />
                <u />
              </i>
            ) : (
              <i className="ds-url">
                <u />
              </i>
            )}
            <span
              onDoubleClick={() => activate(i)}
              onClick={() => {
                setFocus(i);
                if (it.kind === "net") activate(i);
              }}
            >
              {it.name}
            </span>
          </button>
        ))}
      </div>

      {/* README window */}
      {readme ? (
        <div className="ds-win" role="dialog" aria-label="Readme">
          <div className="ds-tbar">
            <b>README.txt · Archive Notepad</b>
            <span>
              <button aria-label="minimize" onClick={() => setReadme(false)}>
                _
              </button>
              <button aria-label="about" onClick={onAbout}>
                ?
              </button>
              <button aria-label="close" onClick={() => setReadme(false)}>
                ×
              </button>
            </span>
          </div>
          <div className="ds-doc">
            <h3>{PERSONAL.name}</h3>
            <p className="ds-alias">
              a.k.a. {PERSONAL.alias} · {PERSONAL.location}
            </p>
            <p className="ds-head">{PERSONAL.headline}</p>
            {PERSONAL.summary.slice(0, 2).map((s, i) => (
              <p key={i}>{s}</p>
            ))}
            <p className="ds-note">
              11 interfaces, 1 archive. Double-click an icon or press Enter. Drag icons to
              rearrange the desktop, it keeps the layout. The taskbar start menu switches between
              six selector consoles; keys 1-6 work anywhere.
            </p>
          </div>
        </div>
      ) : null}

      {/* start menu */}
      {start ? (
        <div className="ds-start">
          <div className="ds-start-brand">
            <b>
              SWAPPY OS<span>1.1</span>
            </b>
          </div>
          <ul>
            {CONSOLES.map((c, i) => (
              <li key={c.d}>
                <button
                  className={i === startSel ? "on" : ""}
                  onClick={() => {
                    onDevice(c.d);
                    setStart(false);
                  }}
                  onMouseEnter={() => setStartSel(i)}
                >
                  <i className={`dg dg-${c.d}`} /> {c.n}
                </button>
              </li>
            ))}
            <li>
              <button
                className={startSel === CONSOLES.length ? "on" : ""}
                onClick={() => {
                  onAbout();
                  setStart(false);
                }}
                onMouseEnter={() => setStartSel(CONSOLES.length)}
              >
                <i className="dg dg-about" /> About this portfolio
              </button>
            </li>
            <li>
              <button
                className={startSel === CONSOLES.length + 1 ? "on" : ""}
                onClick={() => {
                  setStandby(true);
                  setStart(false);
                }}
                onMouseEnter={() => setStartSel(CONSOLES.length + 1)}
              >
                <i className="dg dg-power" /> Stand by…
              </button>
            </li>
          </ul>
        </div>
      ) : null}

      {/* taskbar */}
      <div className="ds-task">
        <button className={`ds-startbtn ${start ? "on" : ""}`} onClick={() => setStart((s) => !s)}>
          start
        </button>
        <i className="ds-sep" />
        <div className="ds-quick">
          {(["psp", "ps2", "vita", "xbox", "nds"] as const).map((d) => (
            <button
              key={d}
              onClick={() => onDevice(d)}
              title={`Switch to ${d} console`}
              aria-label={`Switch to ${d}`}
            >
              <i className={`dg dg-${d}`} />
            </button>
          ))}
        </div>
        <i className="ds-sep" />
        <div className="ds-tasks">
          <button className={readme ? "on" : ""} onClick={() => setReadme((r) => !r)}>
            README.txt
          </button>
        </div>
        <div className="ds-tray">
          <button onClick={() => toggleSound()} title="menu sounds" aria-label="toggle menu sounds">
            {soundOn() ? "♪" : "✕"}
          </button>
          <span className="ds-clock" title={clock.toDateString()}>
            {hh}:{mm}
          </span>
        </div>
      </div>

      {standby ? (
        <button className="ds-standby" onClick={() => setStandby(false)} aria-label="wake">
          <span>stand by · click or press any key</span>
        </button>
      ) : null}
    </div>
  );
}
