import { type ReactNode } from "react";

export interface GameFrameProps {
  /** Game id, e.g. "skyrim". Drives .gm-{theme} styling. */
  theme: string;
  /** Human label for screen readers. */
  label: string;
  /** Diegetic exit control text, e.g. "ESC · MAIN MENU" or "SELECT ✕ QUIT". */
  exitText: string;
  onExit: () => void;
  /** Optional in-world prompt strip (bottom). Games may render their own. */
  prompt?: ReactNode;
  children: ReactNode;
}

/**
 * Full-bleed frame for a game interface. No generic chrome: every game
 * screen fills the viewport and styles its own exit + prompt through
 * the .gm-{theme} class. The boot overlay plays a themed power-on
 * animation on mount (pure CSS, reduced-motion aware).
 */
export function GameFrame({ theme, label, exitText, onExit, prompt, children }: GameFrameProps) {
  return (
    <div className={`gm gm-${theme}`} role="application" aria-label={label}>
      <div className={`gm-boot gm-boot-${theme}`} aria-hidden="true" />
      <div className="gm-world">{children}</div>
      <div className="gm-mark" aria-hidden="true">
        SWAPPY · GAMING PORTFOLIO
      </div>
      {prompt ? <div className="gm-prompt">{prompt}</div> : null}
      <button className="gm-exit" onClick={onExit}>
        {exitText}
      </button>
    </div>
  );
}

/** A keycap-style token used inside game prompts. */
export function Key({ k }: { k: string }) {
  return <span className="gm-key">{k}</span>;
}
