import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { GAMES, type GameId } from "../games/registry";
import { PERSONAL, SOURCE_NOTE, SOURCE_OF_TRUTH } from "../data/portfolio";
import { sfx, soundOn, toggleSound } from "../components/sound";
import { DeviceGlyph } from "./icons";
import type { DeviceId, DeviceProps } from "./types";
import { Desktop } from "./devices/desktop";
import { Psp } from "./devices/psp";
import { Ps2 } from "./devices/ps2";
import { Vita } from "./devices/vita";
import { Xbox } from "./devices/xbox";
import { Nds } from "./devices/nds";

/**
 * The selector is a stack of six console interfaces over the same eleven
 * games. One console owns the screen at a time; the dock (or keys 1-6, or M)
 * swaps the whole operating environment with a device-flavoured boot flash,
 * and launching a game plays that console's own power transition.
 */

const DEVICES: { id: DeviceId; name: string; kind: string; component: ComponentType<DeviceProps> }[] = [
  { id: "desktop", name: "Swappy 95", kind: "desktop", component: Desktop },
  { id: "psp", name: "Porta", kind: "cross media bar", component: Psp },
  { id: "ps2", name: "SwapStation", kind: "disc browser", component: Ps2 },
  { id: "vita", name: "ViVita", kind: "live bubbles", component: Vita },
  { id: "xbox", name: "The Box", kind: "blade dashboard", component: Xbox },
  { id: "nds", name: "Duo DS", kind: "clamshell", component: Nds },
];

function loadDevice(): DeviceId {
  try {
    const d = window.localStorage.getItem("gp-console") as DeviceId | null;
    if (d && DEVICES.some((x) => x.id === d)) return d;
  } catch {
    /* ignore */
  }
  return "desktop";
}

export function Selector({ onEnter }: { onEnter: (r: GameId | "landing") => void }) {
  const [device, setDevice] = useState<DeviceId>(loadDevice);
  const [about, setAbout] = useState(false);
  const [flashKey, setFlashKey] = useState(0);
  const [showFlash, setShowFlash] = useState(false);
  const [flip, setFlip] = useState<{ flavor: string; gid: GameId } | null>(null);
  const [toast, setToast] = useState(() => {
    try {
      return !window.localStorage.getItem("gp-console-seen");
    } catch {
      return true;
    }
  });
  const first = useRef(true);
  const rootRef = useRef<HTMLDivElement>(null);

  // pointer parallax published as --mx/--my for layer depth inside consoles
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--mx", (((e.clientX / window.innerWidth) * 2 - 1)).toFixed(3));
        el.style.setProperty("--my", (((e.clientY / window.innerHeight) * 2 - 1)).toFixed(3));
      });
    };
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, [device]);

  const switchDevice = useCallback((d: DeviceId) => {
    setDevice((prev) => {
      if (prev === d) return prev;
      sfx.swap();
      setShowFlash(true);
      setFlashKey((k) => k + 1);
      try {
        window.localStorage.setItem("gp-console", d);
        window.localStorage.setItem("gp-console-seen", "1");
      } catch {
        /* ignore */
      }
      setToast(false);
      return d;
    });
  }, []);

  const launch = useCallback(
    (gid: GameId, flavor: string) => {
      if (flip) return;
      sfx.launch();
      setFlip({ flavor, gid });
      window.setTimeout(() => onEnter(gid), 620);
    },
    [flip, onEnter],
  );

  // Global selector keys: 1-6 swap consoles, M cycles, ? opens about.
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      const n = Number(e.key);
      if (n >= 1 && n <= DEVICES.length) {
        e.preventDefault();
        switchDevice(DEVICES[n - 1].id);
        return;
      }
      if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        const i = DEVICES.findIndex((d) => d.id === device);
        switchDevice(DEVICES[(i + 1) % DEVICES.length].id);
        return;
      }
      if (e.key === "?") {
        e.preventDefault();
        setAbout((a) => !a);
        return;
      }
      if (e.key === "Escape" && about) {
        setAbout(false);
        sfx.back();
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [device, about, switchDevice]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => setShowFlash(false), 850);
    return () => clearTimeout(t);
  }, [flashKey]);

  const Active = DEVICES.find((d) => d.id === device)!.component;
  const idx = DEVICES.findIndex((d) => d.id === device);

  return (
    <div className={`sel sel-${device}`} data-idx={idx} ref={rootRef}>
      <Active onLaunch={launch} onDevice={switchDevice} onAbout={() => setAbout(true)} />

      {/* console boot flash on swap */}
      {showFlash ? <div key={flashKey} className={`sel-boot sb-${device}`} aria-hidden="true" /> : null}

      {/* launch transition, flavoured per console */}
      {flip ? (
        <div className={`sel-flip sf-${flip.flavor}`} aria-hidden="true">
          <i className="sf-core" />
          {flip.flavor === "window" ? (
            <b className="sf-window">
              {GAMES.find((g) => g.id === flip.gid)?.name}
            </b>
          ) : null}
          {flip.flavor === "disc" ? <i className="sf-disc" /> : null}
          {flip.flavor === "clam" ? <i className="sf-clam" /> : null}
        </div>
      ) : null}

      {/* swap dock */}
      <nav className="sel-dock" aria-label="switch selector console">
        {DEVICES.map((d, i) => (
          <button
            key={d.id}
            className={`sd-btn ${d.id === device ? "on" : ""}`}
            onClick={() => switchDevice(d.id)}
            title={`${d.name} · ${d.kind} (press ${i + 1})`}
          >
            <DeviceGlyph id={d.id} />
            <span className="sd-name">{d.name}</span>
            <u className="sd-key">{i + 1}</u>
          </button>
        ))}
        <i className="sd-div" />
        <button className="sd-btn sd-a" onClick={() => setAbout(true)} title="about (press ?)">
          ?
          <span className="sd-name">About</span>
        </button>
      </nav>

      {/* first-visit hint */}
      {toast ? (
        <button className="sel-toast" onClick={() => setToast(false)} aria-label="dismiss hint">
          <b>One portfolio. Six selector consoles.</b>
          Press <kbd>1</kbd>-<kbd>6</kbd> or <kbd>M</kbd> to swap the whole interface.
        </button>
      ) : null}

      {/* shared about drawer */}
      {about ? (
        <div className="sel-about" role="dialog" aria-label="about this portfolio">
          <div className="sa-back" onClick={() => setAbout(false)} />
          <aside className="sa-panel">
            <header>
              <h3>ABOUT THIS BUILD</h3>
              <button onClick={() => setAbout(false)} aria-label="close">
                ×
              </button>
            </header>
            <p className="sa-lead">
              {PERSONAL.name} · {PERSONAL.headline}
            </p>
            <p className="sa-note">{SOURCE_NOTE}</p>

            <h4>Selector consoles</h4>
            <ul className="sa-devs">
              {DEVICES.map((d, i) => (
                <li key={d.id}>
                  <button
                    onClick={() => {
                      switchDevice(d.id);
                      setAbout(false);
                    }}
                  >
                    <DeviceGlyph id={d.id} />
                    <b>{d.name}</b>
                    <span>{d.kind}</span>
                    <u>{i + 1}</u>
                  </button>
                </li>
              ))}
            </ul>

            <h4>Archive</h4>
            <p className="sa-links">
              <a href={SOURCE_OF_TRUTH.live} target="_blank" rel="noreferrer">
                Original portfolio
              </a>
              <a href={SOURCE_OF_TRUTH.biodata} target="_blank" rel="noreferrer">
                Biodata
              </a>
              <a href={SOURCE_OF_TRUTH.repo} target="_blank" rel="noreferrer">
                Source repository
              </a>
            </p>
            <button className="sa-sound" onClick={() => toggleSound()}>
              Menu sounds: {soundOn() ? "ON" : "OFF"} (toggle)
            </button>
            <p className="sa-disc">
              Original interfaces inspired by the interaction patterns of the named games. No
              game assets, artwork or audio files are used; sounds are synthesised blips.
            </p>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
