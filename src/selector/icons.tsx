import type { CSSProperties } from "react";
import type { GameId } from "../games/registry";

/** Per-game signature colour, used by discs, bubbles, tiles and glows. */
export const AURA: Record<GameId, string> = {
  skyrim: "#d3b683",
  minecraft: "#7ec850",
  cyberpunk: "#f7e120",
  "kingdom-come": "#c9a15f",
  halo: "#7ec8ff",
  "counter-strike": "#a3e2a9",
  pokemon: "#f2cc60",
  "god-of-war": "#c69b59",
  "ratchet-clank": "#ff9518",
  "budokai-tenkaichi": "#ffb02e",
  "gta-v": "#5aa0d9",
};

/**
 * Miniature interface dioramas, one per game. Pure CSS shapes (no game
 * assets) reused inside every selector console: desktop icons, XMB rows,
 * disc art, live bubbles, blades and the DS touch grid.
 * Scale with the --s custom property.
 */
export function GameArt({ id, style }: { id: GameId; style?: CSSProperties }) {
  return (
    <span className={`ga ga-${id}`} style={style} aria-hidden="true">
      {scene(id)}
    </span>
  );
}

function scene(id: GameId) {
  switch (id) {
    case "skyrim":
      return (
        <>
          <i className="pv-bar" />
          <i className="pv-row" />
          <i className="pv-row short" />
        </>
      );
    case "minecraft":
      return (
        <>
          <i className="pv-grid3">
            <i />
            <i />
            <i />
            <i />
            <i className="on" />
            <i />
          </i>
          <i className="pv-hotbar">
            <i />
            <i />
            <i />
          </i>
        </>
      );
    case "cyberpunk":
      return (
        <>
          <i className="pv-scan" />
          <i className="pv-bars">
            <i />
            <i />
            <i />
          </i>
        </>
      );
    case "kingdom-come":
      return (
        <>
          <i className="pv-quill" />
          <i className="pv-line sepia" />
          <i className="pv-line sepia short" />
        </>
      );
    case "halo":
      return (
        <>
          <i className="pv-shield" />
          <i className="pv-list">
            <i className="on" />
            <i />
          </i>
        </>
      );
    case "counter-strike":
      return (
        <>
          <i className="pv-cross" />
          <i className="pv-slots">
            <i />
            <i />
            <i />
          </i>
        </>
      );
    case "pokemon":
      return (
        <>
          <i className="pv-boxgrid">
            <i />
            <i />
            <i className="on" />
            <i />
            <i />
            <i />
          </i>
        </>
      );
    case "god-of-war":
      return (
        <>
          <i className="pv-rune" />
          <i className="pv-line bronze" />
          <i className="pv-line bronze short" />
        </>
      );
    case "ratchet-clank":
      return (
        <>
          <i className="pv-bolt" />
          <i className="pv-line orange short" />
        </>
      );
    case "budokai-tenkaichi":
      return (
        <>
          <i className="pv-roster">
            <i />
            <i className="on" />
            <i />
          </i>
          <i className="pv-aura" />
        </>
      );
    case "gta-v":
      return (
        <>
          <i className="pv-map">
            <i className="m1" />
            <i className="m2" />
          </i>
        </>
      );
  }
}

/** Console silhouettes for the swap dock. */
export function DeviceGlyph({ id }: { id: string }) {
  return <i className={`dg dg-${id}`} aria-hidden="true" />;
}

/**
 * Original icon marks, one per game: simple hand-drawn SVG silhouettes in the
 * game's signature colour. No assets, no logos. Used by ViVita tiles, Box
 * blades, and the SwapStation record sleeves. Scales with --s.
 */
export function GameIcon({ id, style }: { id: GameId; style?: CSSProperties }) {
  return (
    <span
      className={`gi gi-${id}`}
      style={{ ["--aura" as never]: AURA[id], ...style }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64">
        {mark(id)}
      </svg>
    </span>
  );
}

function mark(id: GameId) {
  switch (id) {
    case "skyrim":
      // broadsword under a crescent moon over peaks
      return (
        <>
          <path d="M12 10a8 8 0 1 0 8 11 10 10 0 0 1-8-11Z" fill="var(--aura)" />
          <path d="M4 48 15 33l8 9 9-13 9 12 8-10 8 17Z" fill="currentColor" opacity=".35" />
          <path d="M32 14l4 6v22l-4 6-4-6V20Z" fill="var(--aura)" />
          <path d="M23 44h18v4H23Z M30 50h4v8h-4Z" fill="currentColor" />
        </>
      );
    case "minecraft":
      // pixel pickaxe
      return (
        <>
          <path d="M10 26C18 10 46 10 54 26l-7 5c-6-10-24-10-30 0Z" fill="currentColor" />
          <path d="M29 26h6l-2 30h-2Z" fill="var(--aura)" />
          <rect x="10" y="26" width="8" height="8" fill="currentColor" opacity=".55" />
          <rect x="46" y="26" width="8" height="8" fill="currentColor" opacity=".55" />
        </>
      );
    case "cyberpunk":
      // cyber-chip with a bolt
      return (
        <>
          <rect x="16" y="16" width="32" height="32" rx="3" fill="none" stroke="currentColor" strokeWidth="4" />
          {[24, 32, 40].map((p) => (
            <g key={p} stroke="currentColor" strokeWidth="3.4" strokeLinecap="round">
              <path d={`M${p} 8v6M${p} 50v6`} />
              <path d={`M8 ${p}h6M50 ${p}h6`} />
            </g>
          ))}
          <path d="M36 20l-12 14h7l-5 10 14-15h-8Z" fill="var(--aura)" />
        </>
      );
    case "kingdom-come":
      // heraldic shield and sword
      return (
        <>
          <path d="M32 6l20 6v15c0 14-9 23-20 28C21 50 12 41 12 27V12Z" fill="currentColor" opacity=".35" stroke="currentColor" strokeWidth="3" />
          <path d="M32 15l3 5v16l-3 6-3-6V20Z" fill="var(--aura)" />
          <path d="M26 42h12v4H26Z" fill="var(--aura)" opacity=".7" />
          <path d="M19 19l5 4M45 19l-5 4" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case "halo":
      // a world inside its ring
      return (
        <>
          <circle cx="32" cy="31" r="14" fill="currentColor" />
          <path d="M26 23a9 9 0 0 1 9 3" stroke="#fff" strokeWidth="2.4" fill="none" opacity=".5" strokeLinecap="round" />
          <g transform="rotate(-20 32 32)">
            <ellipse cx="32" cy="32" rx="27" ry="9" fill="none" stroke="var(--aura)" strokeWidth="5" />
          </g>
        </>
      );
    case "counter-strike":
      // reticle and a shell
      return (
        <>
          <circle cx="27" cy="27" r="14" fill="none" stroke="currentColor" strokeWidth="3.6" />
          <path d="M27 3v10M27 41v10M3 27h10M41 27h10" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
          <circle cx="27" cy="27" r="2.8" fill="var(--aura)" />
          <g transform="rotate(38 47 47)">
            <rect x="42" y="38" width="9" height="16" rx="2" fill="var(--aura)" />
            <path d="M42 43h9" stroke="currentColor" strokeWidth="2.4" />
          </g>
        </>
      );
    case "pokemon":
      // capture orb, straight-seam variant
      return (
        <>
          <circle cx="32" cy="32" r="22" fill="var(--aura)" />
          <path d="M10 34a22 22 0 0 0 44 0Z" fill="#eef2f8" />
          <path d="M10 32h44" stroke="currentColor" strokeWidth="5" />
          <circle cx="32" cy="32" r="8.5" fill="currentColor" />
          <circle cx="32" cy="32" r="4" fill="#f4f7fb" />
        </>
      );
    case "god-of-war":
      // war axe over a rune ring
      return (
        <>
          <circle cx="32" cy="32" r="25" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 8" opacity=".6" />
          <g transform="rotate(18 32 32)">
            <rect x="29" y="10" width="6" height="44" rx="3" fill="currentColor" />
            <path d="M35 12c11 0 16 9 12 18-2 5-8 8-12 8Z" fill="var(--aura)" />
            <path d="M29 15c-8 1-12 8-9 16 2 4 6 6 9 6Z" fill="var(--aura)" opacity=".8" />
          </g>
        </>
      );
    case "ratchet-clank":
      // gear and a spark
      return (
        <>
          <g transform="rotate(12 30 34)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <rect key={a} x="26" y="12" width="8" height="10" fill="currentColor" transform={`rotate(${a} 30 34)`} />
            ))}
            <circle cx="30" cy="34" r="17" fill="currentColor" />
            <circle cx="30" cy="34" r="7" fill="var(--aura)" opacity=".35" />
          </g>
          <path d="M47 4l-9 11h5l-4 9 10-12h-5Z" fill="var(--aura)" />
        </>
      );
    case "budokai-tenkaichi":
      // ki sphere firing
      return (
        <>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d="M32 2v10" stroke="var(--aura)" strokeWidth="4.4" strokeLinecap="round" transform={`rotate(${a} 32 32)`} />
          ))}
          <circle cx="32" cy="32" r="13" fill="var(--aura)" />
          <circle cx="32" cy="32" r="7" fill="#fff" opacity=".85" />
          <circle cx="27" cy="27" r="2.6" fill="#fff" />
        </>
      );
    case "gta-v":
      // coast palm and skyline at sundown
      return (
        <>
          <circle cx="47" cy="15" r="9" fill="var(--aura)" opacity=".9" />
          <path d="M6 44h10v-8h7v8h6V32h7v12h6l5-9v9h11v6H6Z" fill="currentColor" opacity=".5" />
          <path d="M26 52c-1-12 1-19 6-25" stroke="currentColor" strokeWidth="5" fill="none" strokeLinecap="round" />
          <ellipse cx="30" cy="24" rx="11" ry="4" transform="rotate(-18 30 24)" fill="var(--aura)" />
          <ellipse cx="30" cy="24" rx="11" ry="4" transform="rotate(28 30 24)" fill="currentColor" />
          <ellipse cx="30" cy="24" rx="10" ry="3.6" transform="rotate(72 30 24)" fill="currentColor" opacity=".75" />
          <path d="M4 52h56" stroke="currentColor" strokeWidth="3" />
        </>
      );
  }
}

