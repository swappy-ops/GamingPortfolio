import { useState } from "react";
import { GameShell } from "../../components/GameShell";
import { useGameKeys } from "../../components/keys";
import {
  CATEGORIES,
  EXPERIENCE,
  PROJECTS,
  WRITING,
  projectsIn,
  type SharedProject,
} from "../../data/portfolio";

/**
 * POKÉMON PC BOX — storage-system exploration.
 * Every project, role and writing piece lives in a PC box; the visitor moves
 * a cursor between slots, inspects entries and builds a party of featured
 * work. Party capacity is 6, like the game's — selection is the visitor's.
 */

interface Entry {
  kind: "project" | "role" | "writing";
  id: string;
  title: string;
  sub: string;
  project?: SharedProject;
}

const GRID_COLS = 6;
const GRID_ROWS = 5;
const SLOTS = GRID_COLS * GRID_ROWS;

interface Box {
  name: string;
  entries: Entry[];
}

const BOXES: Box[] = [
  ...CATEGORIES.map((c, i) => ({
    name: `BOX ${i + 1} — ${c.toUpperCase()}`,
    entries: projectsIn(c).map<Entry>((p) => ({
      kind: "project",
      id: p.id,
      title: p.title,
      sub: `${p.date ?? p.year} · ${p.badge ?? "recorded"}`,
      project: p,
    })),
  })),
  {
    name: "BOX 5 — EXPERIENCE",
    entries: EXPERIENCE.map<Entry>((x) => ({ kind: "role", id: x.id, title: x.title, sub: x.period })),
  },
  {
    name: `BOX 6 — WRITING (${WRITING.length} PIECES)`,
    entries: WRITING.map<Entry>((w) => ({ kind: "writing", id: w.id, title: w.title, sub: w.date })),
  },
];

export function PokemonGame({ onExit }: { onExit: () => void }) {
  const [box, setBox] = useState(0);
  const [cursor, setCursor] = useState(0);
  const [inspected, setInspected] = useState<Entry | null>(null);
  const [party, setParty] = useState<string[]>(
    PROJECTS.filter((p) => p.featured).slice(0, 6).map((p) => p.id),
  );

  const entries = BOXES[box].entries;
  const cur = entries[cursor];

  const toggleParty = (id: string) => {
    setParty((p) => {
      if (p.includes(id)) return p.filter((x) => x !== id);
      if (p.length >= 6) return p;
      return [...p, id];
    });
  };

  useGameKeys((e) => {
    if (e.key === "ArrowRight") {
      setCursor((c) => (c + 1) % Math.max(entries.length, 1));
      return true;
    }
    if (e.key === "ArrowLeft") {
      setCursor((c) => (c - 1 + entries.length) % Math.max(entries.length, 1));
      return true;
    }
    if (e.key === "ArrowDown") {
      setCursor((c) => (c + GRID_COLS) % Math.max(entries.length, 1));
      return true;
    }
    if (e.key === "ArrowUp") {
      setCursor((c) => (c - GRID_COLS + entries.length * 2) % Math.max(entries.length, 1));
      return true;
    }
    if ((e.key === "Enter" || e.key.toLowerCase() === "a") && cur) {
      setInspected(cur);
      return true;
    }
    if (e.key.toLowerCase() === "p" && cur?.kind === "project") {
      toggleParty(cur.id);
      return true;
    }
    return false;
  });

  return (
    <GameShell
      theme="pokemon"
      title="Pokémon PC"
      screen={BOXES[box].name}
      hints={["←→↑↓ move cursor", "Enter / A inspect", "P toggle party (projects)", "←→ on box tabs switch boxes", "Esc exit"]}
      onExit={onExit}
    >
      <div className="pk-wrap">
        <div className="pk-boxbar" role="tablist">
          {BOXES.map((b, i) => (
            <button
              key={b.name}
              role="tab"
              aria-selected={i === box}
              className={`pk-boxtab ${i === box ? "on" : ""}`}
              onClick={() => {
                setBox(i);
                setCursor(0);
              }}
            >
              {b.name}
            </button>
          ))}
        </div>

        <div className="pk-main">
          <div className="pk-screen">
            <div className="pk-grid">
              {Array.from({ length: SLOTS }, (_, i) => {
                const e = entries[i];
                const inParty = e?.kind === "project" && party.includes(e.id);
                return (
                  <button
                    key={i}
                    className={`pk-slot ${e ? `filled pk-${e.kind}` : ""} ${inParty ? "party" : ""} ${i === cursor ? "cur" : ""}`}
                    onClick={() => {
                      setCursor(i);
                      if (e) setInspected(e);
                    }}
                    aria-label={e ? e.title : "empty slot"}
                  >
                    {e ? <span className="pk-dot" /> : null}
                    {inParty ? <span className="pk-ball" /> : null}
                  </button>
                );
              })}
            </div>
            <div className="pk-boxfoot">{BOXES[box].name} · {entries.length}/{SLOTS} SLOTS USED</div>
          </div>

          <aside className="pk-detail">
            {inspected ? (
              <>
                <div className="pk-mon-title">{inspected.title}</div>
                <div className="pk-mon-sub">{inspected.sub}</div>
                {inspected.kind === "project" ? (
                  <>
                    <p className="pk-para">{inspected.project!.peek}</p>
                    {inspected.project!.facts.length ? (
                      <div className="pk-facts">
                        {inspected.project!.facts.map((f) => (
                          <div key={f.label} className="pk-fact">
                            <span className="pk-fact-k">{f.label}</span>
                            <span className="pk-fact-v">{f.value}</span>
                          </div>
                        ))}
                      </div>
                    ) : null}
                    {inspected.project!.links.length ? (
                      <div className="pk-links">
                        {inspected.project!.links.map((l) => (
                          <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
                            ▸ {l.label}
                          </a>
                        ))}
                      </div>
                    ) : null}
                    <button className={`pk-partybtn ${party.includes(inspected.id) ? "on" : ""}`} onClick={() => toggleParty(inspected.id)}>
                      {party.includes(inspected.id) ? "★ IN PARTY — REMOVE" : "☆ ADD TO PARTY"}
                    </button>
                  </>
                ) : inspected.kind === "role" ? (
                  <p className="pk-para">Role in the archive’s Experience & Leadership chapter. Period as recorded: {inspected.sub}.</p>
                ) : (
                  <p className="pk-para">A titled piece from the Daybook index ({inspected.sub}). Full texts live in the original portfolio’s Writing section.</p>
                )}
              </>
            ) : (
              <>
                <div className="pk-mon-title">PARTY — FEATURED WORK</div>
                <div className="pk-party">
                  {party.length ? (
                    party.map((id) => {
                      const p = PROJECTS.find((x) => x.id === id)!;
                      return (
                        <div key={id} className="pk-party-row">
                          <span className="pk-ball static" />
                          <span>{p.title}</span>
                        </div>
                      );
                    })
                  ) : (
                    <p className="pk-para dim">No party selected. Press P on a project to add it (max 6).</p>
                  )}
                </div>
                <p className="pk-note">The party starts with the archive’s own featured projects. Select an entry to inspect it.</p>
              </>
            )}
          </aside>
        </div>
      </div>
    </GameShell>
  );
}
