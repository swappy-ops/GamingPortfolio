import { useState } from "react";
import { GameShell } from "../../components/GameShell";
import { ProjectDetail } from "../../components/ProjectDetail";
import { useGameKeys } from "../../components/keys";
import { PROJECTS, SKILLS, type SharedProject } from "../../data/portfolio";

/**
 * MINECRAFT — inventory-based exploration.
 * Projects are item stacks in a slot grid ("builds"), the hotbar carries the
 * five skill groups, and the crafting table explains each build as a recipe:
 * the recorded facts of the project are its ingredients. Nothing is invented.
 */

const CAT_CLASS: Record<string, string> = {
  "Products & Systems": "mc-cat-products",
  "College & Community": "mc-cat-college",
  "Research & Community": "mc-cat-research",
  "Creative Practice": "mc-cat-creative",
};

const COLS = 8;

export function MinecraftGame({ onExit }: { onExit: () => void }) {
  const [tab, setTab] = useState<"inv" | "craft">("inv");
  const [cursor, setCursor] = useState(0);
  const [hotbar, setHotbar] = useState(0);
  const [open, setOpen] = useState<SharedProject | null>(null);
  const [sel, setSel] = useState<SharedProject | null>(null);

  const n = PROJECTS.length;

  useGameKeys((e) => {
    if (open) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === "Backspace") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (e.key === "Tab") {
      setTab((t) => (t === "inv" ? "craft" : "inv"));
      return true;
    }
    if (tab === "inv") {
      const moves: Record<string, number> = {
        ArrowRight: 1,
        ArrowLeft: -1,
        ArrowDown: COLS,
        ArrowUp: -COLS,
      };
      if (moves[e.key] !== undefined) {
        setCursor((c) => (c + moves[e.key] + n * 2) % n);
        return true;
      }
      if (e.key === "Enter" || e.key === " ") {
        setSel(PROJECTS[cursor]);
        return true;
      }
      if (/^[1-5]$/.test(e.key)) {
        setHotbar(Number(e.key) - 1);
        return true;
      }
    } else {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        setSel((s) => {
          const i = s ? PROJECTS.findIndex((p) => p.id === s.id) : -1;
          const d = e.key === "ArrowDown" ? 1 : -1;
          return PROJECTS[(i + d + n) % n];
        });
        return true;
      }
      if (e.key === "Enter" && sel) {
        setOpen(sel);
        return true;
      }
    }
    return false;
  });

  const skillRows = Math.ceil(SKILLS[hotbar].items.length / 5);

  return (
    <GameShell
      theme="minecraft"
      title="Minecraft"
      screen={tab === "inv" ? "INVENTORY" : "CRAFTING TABLE"}
      hints={["Click slots to inspect", "←→↑↓ move cursor", "Tab switch inventory / crafting", "1–5 hotbar", "Esc exit"]}
      onExit={onExit}
    >
      <div className="mc-wrap">
        <div className="mc-tabs" role="tablist">
          <button
            role="tab"
            aria-selected={tab === "inv"}
            className={`mc-tab ${tab === "inv" ? "on" : ""}`}
            onClick={() => setTab("inv")}
          >
            INVENTORY
          </button>
          <button
            role="tab"
            aria-selected={tab === "craft"}
            className={`mc-tab ${tab === "craft" ? "on" : ""}`}
            onClick={() => setTab("craft")}
          >
            CRAFTING TABLE
          </button>
        </div>

        {tab === "inv" ? (
          <div className="mc-grid-area">
            <div className="mc-panel">
              <div className="mc-label">BUILDS — PROJECTS AS ITEM STACKS ({n})</div>
              <div className="mc-grid" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
                {PROJECTS.map((p, i) => (
                  <button
                    key={p.id}
                    className={`mc-slot ${CAT_CLASS[p.category] ?? ""} ${i === cursor ? "cur" : ""} ${sel?.id === p.id ? "sel" : ""} ${p.featured ? "feat" : ""}`}
                    onClick={() => {
                      setCursor(i);
                      setSel(p);
                    }}
                    onDoubleClick={() => setOpen(p)}
                    title={p.title}
                    aria-label={`${p.title} — ${p.category}`}
                  >
                    <span className="mc-count">{p.no}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mc-panel">
              <div className="mc-label">HOTBAR — SKILL GROUPS</div>
              <div className="mc-hotbar">
                {SKILLS.map((g, i) => (
                  <button
                    key={g.label}
                    className={`mc-slot mc-skill ${i === hotbar ? "cur" : ""}`}
                    onClick={() => setHotbar(i)}
                    title={g.label}
                    aria-label={`Skill group ${g.label}`}
                  >
                    <span className="mc-hotno">{i + 1}</span>
                  </button>
                ))}
              </div>
              <div className="mc-hotname">{SKILLS[hotbar].label.toUpperCase()}</div>
              <div className="mc-skills" style={{ gridTemplateColumns: `repeat(5, 1fr)`, gridTemplateRows: `repeat(${skillRows}, 1fr)` }}>
                {SKILLS[hotbar].items.map((s) => (
                  <span key={s} className="mc-skill-chip">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {sel ? (
              <div className="mc-panel mc-info">
                <div className="mc-label">{sel.title}</div>
                <div className="mc-info-sub">
                  {sel.category} · {sel.date ?? sel.year} {sel.badge ? `· ${sel.badge}` : ""}
                </div>
                <p className="mc-para">{sel.peek}</p>
                <button className="mc-craftbtn" onClick={() => setOpen(sel)}>
                  OPEN FULL DESCRIPTION
                </button>
              </div>
            ) : (
              <div className="mc-panel mc-info">
                <div className="mc-label">SELECT A BUILD</div>
                <p className="mc-para">Click or move the cursor onto a slot to see what was built. Featured work glows gold. Double-click (or Enter) opens the full record.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="mc-craft-area">
            <div className="mc-label">RECIPES — EVERY BUILD WITH ITS RECORDED INGREDIENTS</div>
            <div className="mc-recipes">
              {PROJECTS.map((p) => (
                <button
                  key={p.id}
                  className={`mc-recipe ${sel?.id === p.id ? "sel" : ""}`}
                  onClick={() => setSel(p)}
                >
                  <div className="mc-recipe-out">
                    <span className={`mc-icon ${CAT_CLASS[p.category] ?? ""}`} />
                    <span className="mc-recipe-title">{p.title}</span>
                  </div>
                  <div className="mc-recipe-ing">
                    {p.facts.length ? (
                      p.facts.map((f) => (
                        <span key={f.label} className="mc-ing">
                          {f.value}
                        </span>
                      ))
                    ) : (
                      <span className="mc-ing none">no recorded ingredients — concept or proposal</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
            {sel ? (
              <div className="mc-panel mc-info">
                <div className="mc-label">{sel.title}</div>
                <p className="mc-para">{sel.peek}</p>
                <button className="mc-craftbtn" onClick={() => setOpen(sel)}>
                  OPEN FULL DESCRIPTION
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>
      {open ? <ProjectDetail project={open} theme="minecraft" onClose={() => setOpen(null)} extra="ITEM DESCRIPTION" /> : null}
    </GameShell>
  );
}
