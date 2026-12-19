import { useEffect, useState } from "react";
import { GameFrame } from "../../components/GameFrame";
import { ProjectDetail } from "../../components/ProjectDetail";
import { move, useGameKeys } from "../../components/keys";
import {
  PROJECTS,
  SKILLS,
  PERSONAL,
  SOURCE_OF_TRUTH,
  isOngoing,
  TIMELINE,
  type SharedProject,
} from "../../data/portfolio";
import "./minecraft.css";

/**
 * MINECRAFT — title screen (panorama, splash text, stone buttons) that
 * loads a "world": blocky terrain, crosshair, hotbar of tool-groups, heart
 * row for the recorded works, XP bar for ongoing entries. E/Tab opens the
 * inventory GUI; C opens the crafting table where each project is the
 * output of its documented ingredients. All sprites are original CSS/SVG.
 */

/* tiny original pixel sprites — 8×8, char → color */
const PAL: Record<string, string> = {
  g: "#5ba23c", G: "#3f7a2a", d: "#7a5a3a", D: "#5c4227", c: "#b9b9b9", C: "#8f8f8f",
  y: "#e8c341", o: "#d67e28", b: "#4aa3d8", B: "#2c72a8", w: "#f3f3f3", n: "#8f8f8f",
  r: "#b03030", R: "#7c1f1f", p: "#8a4fb0", u: "#3a3a3a", k: "#1d1d1d", m: "#57d188",
};
type Sprite = { w: number; rows: string[] };

const SPRITES: Record<string, Sprite> = {
  grass: { w: 8, rows: ["gggggggg", "gGgggGgg", "dddddddd", "dDdddDdd", "ddDddddD", "DdddDddd", "ddDddddD", "dDddddDd"] },
  diamond: { w: 8, rows: ["........", "..bbbb..", ".bBbbbB.", "bbmbbbbb", "bbbbbBbb", ".bbbbB..", "..bb....", "........"] },
  pick: { w: 8, rows: ["CCCC....", "cCccc...", "..cCd...", "....d...", "....d...", "...d....", "..d.....", ".d......"] },
  sword: { w: 8, rows: [".....cc.", "....ccC.", "...cc...", "..cc....", ".cc..yy.", "Cc.yy...", "y.......".padEnd(8, "."), "y.......".padEnd(8, ".")], },
  book: { w: 8, rows: [".wwwwww.", ".wBwwww.", ".wwwwBw.", ".wBwwww.", ".wwwwBw.", ".wBwwww.", ".wwwwww.", ".DDDDDD."], },
  apple: { w: 8, rows: ["...g....", ".rr.rR..", "rRrrrRr.", "rrRrrrr.", "rRrrRrr.", ".rrrrr..", "..rr....", "........"], },
  potion: { w: 8, rows: ["...CC...", "...cc...", "..cccc..", ".cpPPpc.", ".cPrRrc.", ".cPrrPc.", "..cccc..", "........"], },
  torch: { w: 8, rows: ["........", "..yy....", ".yyoy...", ".yyoy...", "..d.....", "..d.....", "..d.....", "..DD...."], },
  bow: { w: 8, rows: [".....yy.", "...yy.y.", ".yy...y.", "yy....y.", "yy...y..", ".yy.y...", "..y.....", "........"], },
  emerald: { w: 8, rows: ["........", "...mm...", "..mMm...", ".mMmmm..", ".mmmmM..", "..mmmM..", "...m....", "........"], },
  chest: { w: 8, rows: [".DDDDDD.", "DyyyyyD.", "DdDyyD D".replace(" ", "D"), "DdDDDDdD", "DdDyyDdD", "DdDDDDdD", "DyyyyyyD", ".DDDDDD."], },
  redstone: { w: 8, rows: ["........", "..RR....", ".RrR.RR.", "RRrRRrR.", ".RrRRR..", "..R.RrR.", ".....R..", "........"], },
  note: { w: 8, rows: ["........", "...DDDD.", "...DddD.", "..DddddDD", "..Ddddd.D", "..Ddddd..", "....DD...", "........"], },
  map: { w: 8, rows: ["DDDDDDDD", "DwwwwwWD", "DwgygWWD", "DWwgWWgD", "DgWwWWWD", "DWWgWWWD", "DwWWwWW D".replace(" ", "D"), "DDDDDDDD"], },
  feather: { w: 8, rows: ["......w.", ".....ww.", "....ww..", "...ww...", "..ww.C..", ".ww.....", "Cw......", "........"], },
};

function Pixel({ name, size = 28 }: { name: keyof typeof SPRITES; size?: number }) {
  const sp = SPRITES[name];
  return (
    <svg
      viewBox={`0 0 ${sp.w} ${sp.w}`}
      width={size}
      height={size}
      className="mc-sprite"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {sp.rows.flatMap((row, y) =>
        [...row].map((ch, x) =>
          ch === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={PAL[ch]} />,
        ),
      )}
    </svg>
  );
}

const SPLASHES = [
  "No invented metrics!",
  "100% archive-derived!",
  "Local-first forever!",
  "Also built in Godot… engine!",
  "Foliage-inducing typography!",
  "Certified by the Greybeards!",
  `${PROJECTS.length} works crafted!`,
  "Works on GitHub Pages!",
];

type Screen = "title" | "world" | "inv" | "craft";

const HOTBAR: { sprite: keyof typeof SPRITES; label: string; sub: string }[] = [
  ...SKILLS.map((g, i) => ({
    sprite: (["pick", "sword", "feather", "note", "potion"] as const)[i % 5],
    label: g.label,
    sub: `${g.items.length} tools carried`,
  })),
  { sprite: "map", label: "The Archive", sub: "source of truth on GitHub" },
  { sprite: "chest", label: "Projects", sub: "open the inventory" },
];

/* recipes: ingredients are literal archive facts about each project */
const RECIPES = PROJECTS.map((p) => ({
  project: p,
  grid: [p.category, p.year, p.badge ?? "crafting"],
  out: p.title,
}));

export function MinecraftGame({ onExit }: { onExit: () => void }) {
  const [screen, setScreen] = useState<Screen>("title");
  const [splash] = useState(() => SPLASHES[Math.floor(Math.random() * SPLASHES.length)]);
  const [slot, setSlot] = useState(6);
  const [inv, setInv] = useState(0);
  const [craft, setCraft] = useState(0);
  const [open, setOpen] = useState<SharedProject | null>(null);
  const [quit, setQuit] = useState(false);
  const [crafted, setCrafted] = useState(false);

  const hearts = PROJECTS.slice(0, 20);
  const xpPct = Math.round((TIMELINE.filter(isOngoing).length / TIMELINE.length) * 100);
  const recipe = RECIPES[craft % RECIPES.length];

  useEffect(() => {
    if (!crafted) return;
    const t = setTimeout(() => setCrafted(false), 900);
    return () => clearTimeout(t);
  }, [crafted]);

  useGameKeys((e) => {
    if (quit) {
      if (e.key === "Enter") onExit();
      if (e.key === "Escape") {
        setQuit(false);
        return true;
      }
      return true;
    }
    if (open) {
      if (e.key === "Escape" || e.key === "Enter") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (screen === "title") {
      if (e.key === "Enter" || e.key === " ") {
        setScreen("world");
        return true;
      }
      return false;
    }
    if (e.key === "Escape") {
      if (screen === "inv" || screen === "craft") {
        setScreen("world");
        return true;
      }
      setQuit(true);
      return true;
    }
    if (e.key === "e" || e.key === "E" || e.key === "Tab") {
      setScreen(screen === "inv" ? "world" : "inv");
      return true;
    }
    if (e.key === "c" || e.key === "C") {
      setScreen(screen === "craft" ? "world" : "craft");
      return true;
    }
    if (/^[1-9]$/.test(e.key)) {
      const n = Number(e.key) - 1;
      if (n < HOTBAR.length) {
        setSlot(n);
        if (n === 5) window.open(SOURCE_OF_TRUTH.repo, "_blank");
        if (n === 6) setScreen(screen === "inv" ? "world" : "inv");
      }
      return true;
    }
    if (screen === "inv") {
      if (e.key === "ArrowLeft") { setInv((v) => move(v, -1, 36)); return true; }
      if (e.key === "ArrowRight") { setInv((v) => move(v, 1, 36)); return true; }
      if (e.key === "ArrowUp") { setInv((v) => move(v, -9, 36)); return true; }
      if (e.key === "ArrowDown") { setInv((v) => move(v, 9, 36)); return true; }
      if (e.key === "Enter") {
        const p = PROJECTS[Math.min(inv, PROJECTS.length - 1)];
        if (inv < PROJECTS.length) setOpen(p);
        return true;
      }
    }
    if (screen === "craft") {
      if (e.key === "ArrowLeft") { setCraft((v) => move(v, -1, RECIPES.length)); return true; }
      if (e.key === "ArrowRight") { setCraft((v) => move(v, 1, RECIPES.length)); return true; }
      if (e.key === "Enter") {
        setOpen(recipe.project);
        return true;
      }
    }
    return false;
  });

  return (
    <GameFrame theme="minecraft" label="Minecraft-style inventory interface" exitText="ESC · QUIT TO TITLE" onExit={() => setQuit(true)}>
      {/* world / panorama background */}
      <div className={`mc-sky ${screen === "title" ? "pano" : ""}`} aria-hidden="true">
        <div className="mc-sun" />
        <div className="mc-hills h1" />
        <div className="mc-hills h2" />
        <div className="mc-hills h3" />
        <div className="mc-clouds" />
      </div>

      {screen === "title" ? (
        <div className="mc-title">
          <h1 className="mc-logo">
            GAMING<span>PORTFOLIO</span>
          </h1>
          <div className="mc-splash" title={splash}>
            {splash}
          </div>
          <div className="mc-menu">
            <button className="mc-btn main" onClick={() => setScreen("world")}>
              SINGLEPLAYER — ENTER THE WORLD
            </button>
            <button className="mc-btn" onClick={() => { setScreen("craft"); }}>
              CRAFTING TABLE — HOW IT WAS BUILT
            </button>
            <button className="mc-btn" onClick={() => window.open(SOURCE_OF_TRUTH.repo, "_blank")}>
              SERVER LIST — THE ARCHIVE (GITHUB)
            </button>
          </div>
          <p className="mc-fineprint">
            {PERSONAL.name} · {PERSONAL.location} — v{PROJECTS.length}.{SKILLS.length} · works
            from the FinalPortfolio archive, nothing fabricated
          </p>
        </div>
      ) : null}

      {screen !== "title" ? (
        <>
          {/* HUD: hearts + crosshair + hotbar + xp */}
          <div className="mc-crosshair" aria-hidden="true">+</div>
          <div className="mc-hearts" aria-hidden="true">
            {hearts.map((p, i) => (
              <span key={p.id} className={`mc-heart ${i % 2 ? "r" : ""}`} title={`${p.title}`} />
            ))}
          </div>
          <div className="mc-xp">
            <span className="mc-xp-level" title="ongoing entries (%)">{xpPct}</span>
            <span className="mc-xp-bar"><i style={{ width: `${xpPct}%` }} /></span>
          </div>

          <div className="mc-hotbar">
            {HOTBAR.map((h, i) => (
              <button
                key={h.label}
                className={`mc-slot ${i === slot ? "cur" : ""}`}
                onClick={() => {
                  setSlot(i);
                  if (i === 5) window.open(SOURCE_OF_TRUTH.repo, "_blank");
                  if (i === 6) setScreen(screen === "inv" ? "world" : "inv");
                }}
                aria-label={`${h.label} — ${h.sub}`}
              >
                <Pixel name={h.sprite} />
                <span className="mc-slot-n">{i + 1}</span>
              </button>
            ))}
          </div>
          <div className="mc-held">
            <strong>{HOTBAR[slot].label}</strong>
            <span>{HOTBAR[slot].sub}</span>
          </div>
        </>
      ) : null}

      {screen === "inv" ? (
        <div className="mc-gui mc-gui-inv">
          <div className="mc-gui-title">Inventory — recorded works ({PROJECTS.length})</div>
          <div className="mc-grid">
            {Array.from({ length: 27 }, (_, i) => {
              const p = PROJECTS[i];
              return (
                <button
                  key={i}
                  className={`mc-slot ${i === inv ? "cur" : ""} ${p ? "" : "empty"}`}
                  onClick={() => {
                    setInv(i);
                    if (p) setOpen(p);
                  }}
                  onMouseEnter={() => setInv(i)}
                >
                  {p ? <Pixel name={(["diamond", "emerald", "book", "redstone", "sword", "potion"][PROJECTS.indexOf(p) % 6] as keyof typeof SPRITES)} /> : null}
                  {p ? (
                    <span className="mc-stack">×1</span>
                  ) : null}
                </button>
              );
            })}
          </div>
          <div className="mc-hover">
            {PROJECTS[inv] ? (
              <div className="mc-tooltip">
                <strong>{PROJECTS[inv].title}</strong>
                <span>{PROJECTS[inv].category} · {PROJECTS[inv].date ?? PROJECTS[inv].year}</span>
                <em>{PROJECTS[inv].peek}</em>
                <span className="mc-tip-cta">Press Enter to read the build log</span>
              </div>
            ) : (
              <span className="mc-empty-note">Slot {inv + 1} — the archive has nothing here yet, and nothing will be invented.</span>
            )}
          </div>
        </div>
      ) : null}

      {screen === "craft" ? (
        <div className="mc-gui mc-gui-craft">
          <div className="mc-gui-title">Crafting — what each build is made of</div>
          <div className="mc-craft">
            <div className="mc-grid3">
              {recipe.grid.map((cell, i) => (
                <div key={i} className="mc-slot filled" title={cell}>
                  <Pixel name={(["map", "note", "chest"][i] as keyof typeof SPRITES)} />
                  <span className="mc-ing">{cell}</span>
                </div>
              ))}
            </div>
            <div className={`mc-arrow ${crafted ? "go" : ""}`} aria-hidden="true">➤</div>
            <button
              className={`mc-slot mc-out ${crafted ? "pop" : ""}`}
              onClick={() => {
                setCrafted(true);
                setOpen(recipe.project);
              }}
              onMouseEnter={() => setCrafted(true)}
            >
              <Pixel name="diamond" size={34} />
              <span className="mc-ing">{recipe.out}</span>
            </button>
          </div>
          <div className="mc-recipe-nav">
            <button onClick={() => setCraft((v) => move(v, -1, RECIPES.length))}>◀ previous recipe</button>
            <span>{(craft % RECIPES.length) + 1} / {RECIPES.length} — {recipe.project.category}</span>
            <button onClick={() => setCraft((v) => move(v, 1, RECIPES.length))}>next recipe ▶</button>
          </div>
        </div>
      ) : null}

      {quit ? (
        <div className="mc-quit" role="dialog" aria-label="Save and quit">
          <h3>Saving world</h3>
          <div className="mc-savebar"><i /></div>
          <p>All {PROJECTS.length} records are still exactly what the archive said.</p>
          <div className="mc-quit-btns">
            <button className="mc-btn" onClick={onExit}>BACK TO TITLE — LEAVE PORTFOLIO</button>
            <button className="mc-btn" onClick={() => setQuit(false)}>BACK TO GAME</button>
          </div>
        </div>
      ) : null}

      {open ? <ProjectDetail project={open} theme="minecraft" onClose={() => setOpen(null)} extra="BUILD LOG" /> : null}
    </GameFrame>
  );
}
