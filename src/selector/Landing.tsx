import { useEffect, useRef } from "react";
import { GAMES, type GameId } from "../games/registry";
import { PERSONAL, SOURCE_NOTE, SOURCE_OF_TRUTH } from "../data/portfolio";

/**
 * Landing: game selector with live previews. Every card carries an animated
 * CSS preview of that interface's interaction model, so visitors understand
 * how each environment is navigated before entering it.
 * Keyboard (arrows + Enter), mouse and touch all work here.
 */
export function Landing({ onEnter }: { onEnter: (r: GameId | "landing") => void }) {
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const cards = cardRefs.current.filter(Boolean) as HTMLButtonElement[];
      const idx = cards.findIndex((c) => c === document.activeElement);
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        cards[Math.min(cards.length - 1, idx + 1)]?.focus();
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        cards[Math.max(0, idx - 1)]?.focus();
      } else if (e.key === "Enter" && idx >= 0) {
        onEnter(GAMES[idx].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onEnter]);

  return (
    <div className="landing">
      <header className="land-head">
        <div className="land-kicker">SELECT YOUR EXPERIENCE</div>
        <h1 className="land-title">{PERSONAL.name}</h1>
        <p className="land-tag">{PERSONAL.headline}</p>
        <p className="land-sub">
          One portfolio, eleven ways to explore it. Every interface runs on the same data from the{" "}
          <a href={SOURCE_OF_TRUTH.repo} target="_blank" rel="noreferrer">
            FinalPortfolio archive
          </a>{" "}
          — nothing is invented, and missing details are marked as not recorded.
        </p>
      </header>

      <div className="land-grid">
        {GAMES.map((g, i) => (
          <button
            key={g.id}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            className={`land-card lc-${g.id}`}
            onClick={() => onEnter(g.id)}
            aria-label={`Enter the ${g.name} inspired interface — ${g.model}`}
          >
            <div className={`land-prev land-prev-${g.id}`} aria-hidden="true">
              <Preview id={g.id} />
            </div>
            <div className="land-body">
              <div className="land-no">{String(i + 1).padStart(2, "0")}</div>
              <div className="land-name">{g.name}</div>
              <div className="land-insp">{g.inspiration}</div>
              <div className="land-model">{g.model}</div>
              <div className="land-cta">PRESS ENTER / CLICK TO START ▸</div>
            </div>
          </button>
        ))}
      </div>

      <footer className="land-foot">
        <span>{SOURCE_NOTE}</span>
        <span className="land-links">
          <a href={SOURCE_OF_TRUTH.live} target="_blank" rel="noreferrer">
            Original portfolio
          </a>
          {" · "}
          <a href={SOURCE_OF_TRUTH.biodata} target="_blank" rel="noreferrer">
            Biodata
          </a>
          {" · "}
          <a href={SOURCE_OF_TRUTH.repo} target="_blank" rel="noreferrer">
            Source repository
          </a>
        </span>
        <span className="land-disclaimer">
          Original interfaces inspired by the interaction patterns of the named games. No game
          assets, artwork or audio are used.
        </span>
      </footer>
    </div>
  );
}

/* Small animated preview diagrams — pure CSS shapes, no game assets. */
function Preview({ id }: { id: GameId }) {
  switch (id) {
    case "skyrim":
      return (
        <>
          <div className="pv-bar" />
          <div className="pv-row" />
          <div className="pv-row short" />
          <div className="pv-row" />
        </>
      );
    case "minecraft":
      return (
        <>
          <div className="pv-grid3">
            {Array.from({ length: 9 }, (_, i) => (
              <i key={i} className={i === 4 ? "on" : ""} />
            ))}
          </div>
          <div className="pv-hotbar">
            {Array.from({ length: 6 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
        </>
      );
    case "cyberpunk":
      return (
        <>
          <div className="pv-scan" />
          <div className="pv-bars yellow">
            <i />
            <i />
            <i />
          </div>
          <div className="pv-line" />
        </>
      );
    case "kingdom-come":
      return (
        <>
          <div className="pv-quill" />
          <div className="pv-line sepia" />
          <div className="pv-line sepia short" />
          <div className="pv-line sepia" />
        </>
      );
    case "halo":
      return (
        <>
          <div className="pv-shield" />
          <div className="pv-list">
            <i className="on" />
            <i />
            <i />
          </div>
        </>
      );
    case "counter-strike":
      return (
        <>
          <div className="pv-cross" />
          <div className="pv-slots">
            <i />
            <i />
            <i />
          </div>
        </>
      );
    case "pokemon":
      return (
        <>
          <div className="pv-boxgrid">
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} className={i === 5 ? "on" : ""} />
            ))}
          </div>
          <div className="pv-boxlabel">BOX 1</div>
        </>
      );
    case "god-of-war":
      return (
        <>
          <div className="pv-rune" />
          <div className="pv-line bronze" />
          <div className="pv-line bronze short" />
        </>
      );
    case "ratchet-clank":
      return (
        <>
          <div className="pv-bolt" />
          <div className="pv-line orange short" />
          <div className="pv-line orange" />
        </>
      );
    case "budokai-tenkaichi":
      return (
        <>
          <div className="pv-roster">
            {Array.from({ length: 5 }, (_, i) => (
              <i key={i} className={i === 2 ? "on" : ""} />
            ))}
          </div>
          <div className="pv-aura" />
        </>
      );
    case "gta-v":
      return (
        <>
          <div className="pv-map">
            <i className="m1" />
            <i className="m2" />
            <i className="m3" />
          </div>
          <div className="pv-charwheel">
            <i />
            <i className="on" />
            <i />
          </div>
        </>
      );
  }
}
