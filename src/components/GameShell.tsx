import { type ReactNode } from "react";

export interface GameShellProps {
  /** Short game id used for theming, e.g. "skyrim". */
  theme: string;
  /** Game display name shown in the chrome, e.g. "SKYRIM". */
  title: string;
  /** Current screen / tab name, e.g. "QUESTS". */
  screen?: string;
  /** Visible navigation instructions (keyboard + pointer). */
  hints: string[];
  onExit: () => void;
  children: ReactNode;
}

/**
 * Shared chrome for every game interface: title bar, exit control and a
 * visible hints bar. Themed per game through the `theme` class.
 */
export function GameShell({ theme, title, screen, hints, onExit, children }: GameShellProps) {
  return (
    <div className={`game game-${theme}`}>
      <header className="game-bar">
        <button
          className="game-exit"
          onClick={onExit}
          title="Return to the game selector"
          aria-label="Exit to game selector"
        >
          ◄ EXIT
        </button>
        <div className="game-title">
          <span className="game-name">{title}</span>
          {screen ? <span className="game-screen">{screen}</span> : null}
        </div>
        <div className="game-branding">SWAPPY · GAMING PORTFOLIO</div>
      </header>
      <main className="game-body">{children}</main>
      <footer className="game-hints">
        {hints.map((h) => (
          <span key={h} className="hint">
            {h}
          </span>
        ))}
      </footer>
    </div>
  );
}
