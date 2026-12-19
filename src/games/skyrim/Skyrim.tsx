import { useEffect, useMemo, useRef, useState } from "react";
import { GameFrame } from "../../components/GameFrame";
import { ProjectDetail } from "../../components/ProjectDetail";
import { move, useGameKeys } from "../../components/keys";
import {
  CATEGORIES,
  DISCIPLINES,
  EDUCATION,
  PERSONAL,
  PROJECTS,
  SKILLS,
  TIMELINE,
  isOngoing,
  type SharedProject,
} from "../../data/portfolio";
import "./skyrim.css";

/**
 * SKYRIM · the game's movement menu, rebuilt as a full HUD: layered ridge
 * skybox with parallax, drifting fog, snowfall, the curved health/stamina/
 * magicka gauge over a compass ribbon, left tab rail, "LOCATION DISCOVERED"
 * toasts and the iconic quit-confirmation dialog.
 */

type Tab = "INVENTORY" | "MAGIC" | "QUESTS" | "JOURNAL" | "SYSTEM";

type SkRow = {
  id: string;
  head: string;
  sub: string;
  tag: string;
  project?: SharedProject;
};

const TABS: { key: Tab; flavor: string }[] = [
  { key: "INVENTORY", flavor: "TOOL PURSUIT · things carried from the working road" },
  { key: "MAGIC", flavor: "DISCIPLINE · powers learned, none invented" },
  { key: "QUESTS", flavor: "QUEST LOG · the archive's recorded labours" },
  { key: "JOURNAL", flavor: "JOURNAL · chronicle of the Last Dragonborn of Noida" },
  { key: "SYSTEM", flavor: "SYSTEM · who walks this road" },
];

export function SkyrimGame({ onExit }: { onExit: () => void }) {
  const [tab, setTab] = useState(2);
  const [sel, setSel] = useState(0);
  const [open, setOpen] = useState<SharedProject | null>(null);
  const [quit, setQuit] = useState(false);
  const [yes, setYes] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const world = useRef<HTMLDivElement>(null);

  const quests = useMemo(
    () => [...PROJECTS].sort((a, b) => Number(b.featured) - Number(a.featured)),
    [],
  );

  const rows = useMemo<SkRow[]>(() => {
    switch (TABS[tab].key) {
      case "INVENTORY":
        return SKILLS.flatMap((g) =>
          g.items.map((item) => ({ id: `s-${item}`, head: item, sub: g.label, tag: "misc item" })),
        );
      case "MAGIC":
        return [
          ...DISCIPLINES.map((d) => ({
            id: `d-${d.title}`,
            head: d.title,
            sub: d.note,
            tag: `power · ${d.count} recorded`,
          })),
          ...EDUCATION.map((e) => ({
            id: `e-${e.id}`,
            head: e.school,
            sub: `${e.programme} · ${e.period}`,
            tag: "learned at the guild",
          })),
        ];
      case "QUESTS":
        return quests.map((p) => ({
          id: p.id,
          head: p.title,
          sub: `${p.category} · ${p.date ?? p.year}`,
          tag: p.badge ?? "recorded",
          project: p,
        }));
      case "JOURNAL":
        return TIMELINE.map((t, i) => ({
          id: `t-${i}`,
          head: t.title,
          sub: `${t.date} · ${t.kind}`,
          tag: isOngoing(t) ? "ongoing" : "completed",
        }));
      case "SYSTEM":
        return [
          { id: "who", head: PERSONAL.name, sub: PERSONAL.headline, tag: "the one prophesied" },
          {
            id: "alias",
            head: `Alias “${PERSONAL.alias}”`,
            sub: PERSONAL.location,
            tag: "bards' name",
          },
          ...PERSONAL.profiles.map((p) => ({
            id: p.url,
            head: p.label,
            sub: p.handle ?? p.url,
            tag: "scroll sent outward",
          })),
        ];
    }
  }, [tab, quests]);

  const cur = rows[Math.min(sel, rows.length - 1)];

  useEffect(() => {
    setToast(TABS[tab].flavor);
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [tab]);

  useEffect(() => {
    const el = world.current;
    if (!el) return;
    const onMove = (e: MouseEvent) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      el.style.setProperty("--px", String(x));
      el.style.setProperty("--py", String(y));
    };
    el.addEventListener("mousemove", onMove);
    return () => el.removeEventListener("mousemove", onMove);
  }, []);

  useGameKeys((e) => {
    if (quit) {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") setYes((v) => !v);
      if (e.key === "Enter") {
        if (yes) onExit();
        else setQuit(false);
        return true;
      }
      if (e.key === "Escape") {
        setQuit(false);
        return true;
      }
      return true; // swallow movement keys while the dialog is up
    }
    if (open) {
      if (e.key === "Escape" || e.key === "Enter") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      setSel((s) => move(s, e.key === "ArrowUp" ? -1 : 1, rows.length));
      return true;
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight" || (e.key === "Tab" && e.shiftKey)) {
      const d = e.key === "ArrowLeft" ? -1 : 1;
      setTab((t) => (t + d + TABS.length) % TABS.length);
      setSel(0);
      return true;
    }
    if ((e.key === "Enter" || e.key === " " || e.key.toLowerCase() === "e") && cur?.project) {
      setOpen(cur.project);
      return true;
    }
    if (e.key === "Escape") {
      setQuit(true);
      return true;
    }
    return false;
  });

  const t = TABS[tab].key;

  return (
    <GameFrame
      theme="skyrim"
      label="Skyrim-style character menu"
      exitText="ESC · SYSTEM"
      onExit={() => setQuit(true)}
    >
      <div className="sk-sky" ref={world}>
        <div className="sk-aurora" aria-hidden="true" />
        <div className="sk-ridge r1" aria-hidden="true" />
        <div className="sk-ridge r2" aria-hidden="true" />
        <div className="sk-ridge r3" aria-hidden="true" />
        <div className="sk-fog f1" aria-hidden="true" />
        <div className="sk-fog f2" aria-hidden="true" />
        <div className="sk-snow" aria-hidden="true">
          {Array.from({ length: 26 }, (_, i) => (
            <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 911) % 7000}ms`, animationDuration: `${7 + (i % 6)}s` }} />
          ))}
        </div>
      </div>

      {/* the curved gauge + compass ribbon, straight off the HUD */}
      <div className="sk-hud" aria-hidden="true">
        <svg viewBox="0 0 340 46" className="sk-arcs">
          <path className="arc a-hp" d="M 30 42 Q 170 -6 310 42" strokeDasharray="10 0" />
          <path className="arc a-st" d="M 52 44 Q 170 6 288 44" />
          <path className="arc a-mg" d="M 74 45 Q 170 17 266 45" />
        </svg>
        <div className="sk-compass">
          <div className="sk-cardinals">
            {["W", "", "", "NW", "", "", "N", "", "", "NE", "", "", "E"].map((c, i) => (
              <span key={i} className={c === "N" ? "card n" : "card"}>
                {c}
              </span>
            ))}
          </div>
          <span className="sk-mark quest">◆</span>
          <span className="sk-mark place">□</span>
        </div>
        <div className="sk-legend">
          <span>SHIPPED {PROJECTS.filter((p) => p.status === "live").length}</span>
          <span>ONGOING {TIMELINE.filter(isOngoing).length}</span>
          <span>GROUPS {SKILLS.length}</span>
        </div>
      </div>

      <nav className="sk-rail" aria-label="Character menu">
        <div className="sk-rail-title">{t}</div>
        {TABS.map((m, i) => (
          <button
            key={m.key}
            className={`sk-tab ${i === tab ? "on" : ""}`}
            onClick={() => {
              setTab(i);
              setSel(0);
            }}
          >
            <span className="sk-tab-arrow">›</span>
            {m.key}
          </button>
        ))}
        <div className="sk-who">
          <strong>{PERSONAL.alias.toUpperCase()}</strong>
          <span>{PERSONAL.location}</span>
        </div>
      </nav>

      <section className="sk-panel" key={t}>
        <div className="sk-panel-head stg">
          <span className="sk-panel-label">{t}</span>
          <span className="sk-panel-count">{rows.length} entries</span>
        </div>
        <div className="sk-rows stg">
          {rows.map((r, i) => (
            <button
              key={r.id}
              className={`sk-row ${i === Math.min(sel, rows.length - 1) ? "on" : ""}`}
              onClick={() => {
                setSel(i);
                if ("project" in r && r.project) setOpen(r.project);
              }}
            >
              <span className="sk-row-l">
                <span className="sk-head">{r.head}</span>
                <span className="sk-sub">{r.sub}</span>
              </span>
              <span className="sk-row-r">{r.tag}</span>
              <span className="sk-shine" aria-hidden="true" />
            </button>
          ))}
        </div>
        {t === "JOURNAL" && cur ? (
          <p className="sk-aside">{TIMELINE[Math.min(sel, TIMELINE.length - 1)]?.detail}</p>
        ) : null}
        {t === "QUESTS" ? (
          <p className="sk-aside">
            The holds of this province: {CATEGORIES.join(" · ")}. Nothing is invented here · the
            Greybeards only shout what the archive recorded.
          </p>
        ) : null}
      </section>

      {toast ? (
        <div className={`sk-toast ${tab === 2 ? "discovered" : ""}`} key={toast}>
          {tab === 2 ? (
            <>
              <span className="sk-toast-kicker">LOCATION DISCOVERED</span>
              <span className="sk-toast-main">THE ARCHIVE OF PROJECTS</span>
            </>
          ) : (
            <>
              <span className="sk-toast-kicker">{t}</span>
              <span className="sk-toast-main">{toast.split(" · ")[0]}</span>
            </>
          )}
        </div>
      ) : null}

      <div className="sk-prompt">
        <span className="sk-keycap">E</span>
        <span>{cur && "project" in cur && cur.project ? "EXAMINE QUEST" : "SELECT"}</span>
        <span className="sk-keycap">←→</span>
        <span>SWITCH MENU</span>
      </div>

      {quit ? (
        <div className="sk-quit" role="dialog" aria-label="Wait to continue?">
          <p>Wait until you are ready to continue?</p>
          <div className="sk-quit-opts">
            <button className={yes ? "on" : ""} onClick={() => onExit()}>
              YES
            </button>
            <button className={!yes ? "on" : ""} onClick={() => setQuit(false)}>
              NO
            </button>
          </div>
        </div>
      ) : null}

      {open ? <ProjectDetail project={open} theme="skyrim" onClose={() => setOpen(null)} extra="QUEST LOG" /> : null}
    </GameFrame>
  );
}
