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
