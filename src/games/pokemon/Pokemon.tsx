import { useEffect, useRef, useState } from "react";
import { GameFrame } from "../../components/GameFrame";
import { ProjectDetail } from "../../components/ProjectDetail";
import { move, useGameKeys } from "../../components/keys";
import {
  CATEGORIES,
  DISCIPLINES,
  PERSONAL,
  PROJECTS,
  SKILLS,
  type SharedProject,
} from "../../data/portfolio";
import "./pokemon.css";

/**
 * POKÉMON · a full battle screen where wild PROJECTS appear: enemy info
 * box with an animated HP-style integrity bar, a typewriter text box, the
 * four-option battle menu, a party of featured works, the PC box system by
 * category, and a bag of tool stacks. Sprites are original pixel shapes.
 */

type Scene = "encounter" | "battle" | "team" | "box" | "bag";

const MON_COLORS: Record<string, { body: string; dark: string }> = {
  "Products & Systems": { body: "#7ab648", dark: "#4d8a2e" },
  "College & Community": { body: "#f6c945", dark: "#c99a1e" },
  "Research & Community": { body: "#5fa8e8", dark: "#2f77bd" },
  "Creative Practice": { body: "#e8746b", dark: "#bd463f" },
};

function integrity(p: SharedProject): number {
  let score = 2;
  if (p.date) score++;
  if (p.paragraphs.length > 1) score++;
  if (p.facts.length) score++;
  if (p.links.length) score++;
  if (p.related.length) score++;
  if (p.status === "live") score += 2;
  return Math.min(10, score) * 10;
}

/* one original pixel "mon": blob body, eyes, feet */
function Mon({ cat, size = 96 }: { cat: string; size?: number }) {
  const c = MON_COLORS[cat] ?? MON_COLORS["Products & Systems"];
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} className="pk-mon" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="5" y="1" width="6" height="1" fill={c.dark} />
      <rect x="3" y="2" width="10" height="2" fill={c.body} />
      <rect x="2" y="4" width="12" height="7" fill={c.body} />
      <rect x="4" y="11" width="8" height="2" fill={c.body} />
      <rect x="4" y="13" width="3" height="2" fill={c.dark} />
      <rect x="9" y="13" width="3" height="2" fill={c.dark} />
      <rect x="4" y="5" width="2" height="2" fill="#fff" />
      <rect x="10" y="5" width="2" height="2" fill="#fff" />
      <rect x="5" y="6" width="1" height="1" fill="#1a1a2e" />
      <rect x="10" y="6" width="1" height="1" fill="#1a1a2e" />
      <rect x="7" y="8" width="2" height="1" fill={c.dark} />
      <rect x="6" y="9" width="4" height="1" fill={c.dark} />
      <rect x="3" y="3" width="2" height="1" fill="#ffffff66" />
    </svg>
  );
}

export function PokemonGame({ onExit }: { onExit: () => void }) {
  const [idx, setIdx] = useState(() => {
    const f = PROJECTS.findIndex((p) => p.featured);
    return f < 0 ? 0 : f;
  });
  const [scene, setScene] = useState<Scene>("encounter");
  const [line, setLine] = useState(0);
  const [typed, setTyped] = useState("");
  const [open, setOpen] = useState<SharedProject | null>(null);
  const [cursor, setCursor] = useState(0);
  const [box, setBox] = useState(0);
  const [hpAnim, setHpAnim] = useState(false);
  const timer = useRef<number | null>(null);

  const foe = PROJECTS[idx];
  const hp = integrity(foe);
  const party = PROJECTS.filter((p) => p.featured).slice(0, 6);

  const MENU = ["FIGHT", "BAG", "TEAM", "STORE"];
  const LINES = [
    `A wild ${foe.title.toUpperCase()} appeared!`,
    `${foe.category.toUpperCase()}-type · logged ${foe.date ?? foe.year}.`,
    foe.peek,
    `Press FIGHT to open its full dex entry.`,
  ];

  useEffect(() => {
    if (scene === "encounter" || scene === "battle") {
      const t = window.setTimeout(() => setHpAnim(true), 500);
      return () => clearTimeout(t);
    }
  }, [scene, idx]);

  /* typewriter */
  const full = LINES[line % LINES.length];
  useEffect(() => {
    if (scene !== "battle" && scene !== "encounter") return;
    setTyped("");
    let i = 0;
    timer.current = window.setInterval(() => {
      i++;
      setTyped(full.slice(0, i));
      if (i >= full.length && timer.current) clearInterval(timer.current);
    }, 26);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [full, scene, idx]);

  const advance = () => {
    if (scene === "encounter") {
      setScene("battle");
      return;
    }
    if (typed.length < full.length) {
      setTyped(full);
      if (timer.current) clearInterval(timer.current);
      return;
    }
    setLine((l) => l + 1);
  };

  useGameKeys((e) => {
    if (open) {
      if (e.key === "Escape" || e.key === "Enter") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (scene === "encounter") {
      if (e.key === "Enter" || e.key === " ") {
        advance();
        return true;
      }
      return false;
    }
    if (e.key === "r" || e.key === "R") {
      onExit();
      return true;
    }
    if (e.key === "f" || e.key === "F" || (scene === "battle" && e.key === "Enter" && line === 0)) {
      setOpen(foe);
      return true;
    }
    if (e.key === "b" || e.key === "B") {
      setScene(scene === "bag" ? "battle" : "bag");
      return true;
    }
    if (e.key === "t" || e.key === "T") {
      setScene(scene === "team" ? "battle" : "team");
      return true;
    }
    if (e.key === "s" || e.key === "S") {
      setScene(scene === "box" ? "battle" : "box");
      return true;
    }
    if (e.key === " " || (scene === "battle" && e.key === "Enter")) {
      advance();
      return true;
    }
    if (scene === "battle") {
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        setCursor((c) => (c + (e.key === "ArrowUp" ? -1 : 1) + MENU.length) % MENU.length);
        return true;
      }
      if (e.key === "ArrowLeft") {
        setIdx((v) => move(v, -1, PROJECTS.length));
        setLine(0);
        return true;
      }
      if (e.key === "ArrowRight") {
        setIdx((v) => move(v, 1, PROJECTS.length));
        setLine(0);
        return true;
      }
      if (e.key === "Enter") {
        if (cursor === 0) setOpen(foe);
        if (cursor === 1) setScene("bag");
        if (cursor === 2) setScene("team");
        if (cursor === 3) setScene("box");
        return true;
      }
    }
    if (scene === "box") {
      if (e.key === "ArrowLeft") { setBox((v) => move(v, -1, CATEGORIES.length)); return true; }
      if (e.key === "ArrowRight") { setBox((v) => move(v, 1, CATEGORIES.length)); return true; }
      if (e.key === "ArrowUp") { setCursor((c) => move(c, -6, 30)); return true; }
      if (e.key === "ArrowDown") { setCursor((c) => move(c, 6, 30)); return true; }
      if (e.key === "Enter") {
        const list = PROJECTS.filter((p) => p.category === CATEGORIES[box]);
        const p = list[cursor % Math.max(list.length, 1)];
        if (p) setOpen(p);
        return true;
      }
    }
    return false;
  });

  const boxList = PROJECTS.filter((p) => p.category === CATEGORIES[box]);

  return (
    <GameFrame theme="pokemon" label="Pokémon-style battle interface" exitText="R · RUN" onExit={onExit}>
      <div className="pk-field" aria-hidden="true">
        <div className="pk-sky" data-par="3" />
        <div className="pk-grass far" />
        <div className="pk-grass near" />
        <div className="pk-platform enemy" />
        <div className="pk-platform own" />
      </div>

      {scene === "encounter" ? (
        <div className="pk-flash" onAnimationEnd={() => undefined} />
      ) : null}

      {/* enemy HUD */}
      <div className="pk-einfo" key={foe.id}>
        <div className="pk-einfo-top">
          <span className="pk-ename">{foe.title}</span>
          <span className="pk-egender">♂</span>
          <span className="pk-elv">Lv{foe.year.slice(-2)}</span>
        </div>
        <div className="pk-hprow">
          <span className="pk-hplabel">HP</span>
          <span className="pk-hpbar">
            <i
              className={hpAnim ? "drain" : ""}
              style={{ width: hpAnim ? `${hp}%` : "100%", background: hp > 50 ? "#5ec95e" : hp > 20 ? "#f0c040" : "#e05a52" }}
            />
          </span>
          <span className="pk-etyp">{foe.category.split(" ")[0].toUpperCase()}</span>
        </div>
      </div>
      <div className={`pk-foe-sprite ${scene === "encounter" ? "shake-in" : "idle"}`} key={`m-${foe.id}`}>
        <Mon cat={foe.category} size={110} />
      </div>

      {/* own trainer card */}
      <div className="pk-own">
        <div className="pk-own-info">
          <div className="pk-own-top">
            <span>{PERSONAL.alias.toUpperCase()}</span>
            <span className="pk-elv">HELD: {SKILLS.length + 1}</span>
          </div>
          <div className="pk-hprow">
            <span className="pk-hplabel">XP</span>
            <span className="pk-hpbar">
              <i style={{ width: `${Math.min(100, PROJECTS.length * 6)}%`, background: "#5ec95e" }} />
            </span>
            <span className="pk-hpnum">{PROJECTS.length}/{PROJECTS.length}</span>
          </div>
        </div>
        <div className="pk-own-sprite" aria-hidden="true">
          <Mon cat="Products & Systems" size={88} />
        </div>
      </div>

      {/* text box + battle menu */}
      {scene === "battle" || scene === "encounter" ? (
        <div className="pk-textbox" onClick={advance} role="button" aria-label="Advance dialog">
          <p className="pk-type">
            {typed}
            <span className="pk-caret">{typed.length >= full.length ? "▼" : ""}</span>
          </p>
          {scene === "battle" ? (
            <nav className="pk-menu" aria-label="Battle menu">
              <span className="pk-cursor" style={{ transform: `translateY(${cursor * 34}px)` }}>▶</span>
              {MENU.map((m) => (
                <button
                  key={m}
                  className={m === MENU[cursor] ? "on" : ""}
                  onClick={() => {
                    if (m === "FIGHT") setOpen(foe);
                    if (m === "BAG") setScene("bag");
                    if (m === "TEAM") setScene("team");
                    if (m === "STORE") setScene("box");
                  }}
                >
                  {m}
                </button>
              ))}
            </nav>
          ) : null}
        </div>
      ) : null}

      {scene === "team" ? (
        <div className="pk-screen pk-team">
          <div className="pk-screen-head">TEAM · featured works ({party.length}/6)</div>
          <div className="pk-slots">
            {Array.from({ length: 6 }, (_, i) => {
              const p = party[i];
              return (
                <button
                  key={i}
                  className={`pk-slot ${p ? "" : "empty"}`}
                  onClick={() => p && setOpen(p)}
                >
                  {p ? (
                    <>
                      <Mon cat={p.category} size={54} />
                      <span className="pk-slot-name">{p.title}</span>
                      <span className="pk-slot-hp">
                        <i style={{ width: `${integrity(p)}%` }} />
                      </span>
                    </>
                  ) : (
                    <span className="pk-slot-empty">· empty slot ·</span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="pk-screen-foot">Press T to return to battle</div>
        </div>
      ) : null}

      {scene === "box" ? (
        <div className="pk-screen pk-box">
          <div className="pk-screen-head">
            STORAGE · {String(box + 1).padStart(2, "0")} · {CATEGORIES[box].toUpperCase()}
          </div>
          <div className="pk-box-tabs">
            {CATEGORIES.map((c, i) => (
              <button key={c} className={i === box ? "on" : ""} onClick={() => setBox(i)}>
                BOX {i + 1}
              </button>
            ))}
          </div>
          <div className="pk-box-grid">
            {Array.from({ length: Math.max(30, boxList.length) }, (_, i) => {
              const p = boxList[i];
              return (
                <button
                  key={i}
                  className={`pk-bslot ${i === cursor ? "cur" : ""} ${p ? "" : "void"}`}
                  onMouseEnter={() => setCursor(i)}
                  onClick={() => p && setOpen(p)}
                >
                  {p ? <Mon cat={p.category} size={38} /> : null}
                </button>
              );
            })}
          </div>
          <div className="pk-screen-foot">
            {boxList[cursor % Math.max(boxList.length, 1)]?.title ?? "empty"} · ◀▶ switch box · ENTER inspect
          </div>
        </div>
      ) : null}

      {scene === "bag" ? (
        <div className="pk-screen pk-bag">
          <div className="pk-screen-head">BAG · tools x{SKILLS.flatMap((g) => g.items).length}</div>
          <div className="pk-bag-list">
            {SKILLS.map((g, i) => (
              <div key={g.label} className="pk-bagrow">
                <span className="pk-bagicon" style={{ background: Object.values(MON_COLORS)[i % 4].body }} />
                <b>{g.label.toUpperCase()}</b>
                <span className="pk-bagsub">{g.items.slice(0, 4).join(" · ")}{g.items.length > 4 ? " …" : ""}</span>
                <span className="pk-bagx">×{g.items.length}</span>
              </div>
            ))}
            <div className="pk-bagrow key">
              <span className="pk-bagicon" style={{ background: "#f0c040" }} />
              <b>IMPORTANT · PROFILE KEYS</b>
              <span className="pk-bagsub">
                {DISCIPLINES.map((d) => d.title).join(" · ")}
              </span>
              <span className="pk-bagx">×{DISCIPLINES.length}</span>
            </div>
          </div>
          <div className="pk-screen-foot">Press B to return to battle</div>
        </div>
      ) : null}

      <div className="pk-hints">
        {scene === "battle"
          ? "↑↓ MENU · ←→ SWAP WILD · ENTER CHOOSE · SPACE ADVANCE"
          : scene === "encounter"
            ? "PRESS ENTER / A"
            : "ESC-STYLE RETURN · R RUNS TO THE SELECTOR"}
      </div>

      {open ? <ProjectDetail project={open} theme="pokemon" onClose={() => setOpen(null)} extra={`DEX ENTRY · No.${String(PROJECTS.indexOf(open) + 1).padStart(3, "0")}`} /> : null}
    </GameFrame>
  );
}
