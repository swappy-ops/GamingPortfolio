import { useEffect, useRef, type ReactNode } from "react";
import { sfx } from "./sound";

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
 * animation on mount (pure CSS), plus a startup sting when sound is on.
 * Pointer position is published as --mx/--my (-1..1) so any layer marked
 * data-par gets depth parallax for free.
 */
export function GameFrame({ theme, label, exitText, onExit, prompt, children }: GameFrameProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    sfx.boot();
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        el.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
    };
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <div className={`gm gm-${theme}`} ref={ref} role="application" aria-label={label}>
      <div className={`gm-boot gm-boot-${theme}`} aria-hidden="true" />
      <div className="gm-world">{children}</div>
      <div className="gm-mark" aria-hidden="true">
        SWAPPY · GAMING PORTFOLIO
      </div>
      {prompt ? <div className="gm-prompt">{prompt}</div> : null}
      <button
        className="gm-exit"
        onClick={() => {
          sfx.back();
          onExit();
        }}
      >
        {exitText}
      </button>
    </div>
  );
}

/** A keycap-style token used inside game prompts. */
export function Key({ k }: { k: string }) {
  return <span className="gm-key">{k}</span>;
}
