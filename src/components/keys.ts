import { useEffect, useRef } from "react";

/**
 * Keyboard helper for game interfaces.
 *
 * Runs in the CAPTURE phase so a game can consume a key (return true) before
 * the app-level ESC handler tries to exit to the selector — e.g. ESC closes
 * an open detail panel first, and only exits when no panel is open.
 * Mouse/touch users always have visible buttons for the same actions.
 */
export function useGameKeys(handler: (e: KeyboardEvent) => boolean | void) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (ref.current(e) === true) {
        e.stopPropagation();
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", fn, true);
    return () => window.removeEventListener("keydown", fn, true);
  }, []);
}

/** Simple index-in-list movement with wrap-around. */
export function move(i: number, delta: number, len: number): number {
  if (len === 0) return 0;
  return (i + delta + len) % len;
}
