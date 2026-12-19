import { useState } from "react";
import { GameFrame } from "../../components/GameFrame";
import { ProjectDetail } from "../../components/ProjectDetail";
import { move, useGameKeys } from "../../components/keys";
import {
  DISCIPLINES,
  EDUCATION,
  EXPERIENCE,
  PERSONAL,
  PROJECTS,
  SKILLS,
  TIMELINE,
  type SharedProject,
} from "../../data/portfolio";
import "./cyberpunk.css";

/**
 * CYBERPUNK 2077 · the pause-menu: left slanted tab tags, character
 * attributes as a hex-diagram whose values are literally the number of
 * recorded tools per skill group, cyberware chips, gigs with status, a
 * braindance-style detail overlay and an NCPD-style news ticker built
 * from the archive timeline.
 */

const TABS = ["BODATA", "CYBERWARE", "GIGS", "MEMORY WIPES", "FIXERS"] as const;

export function CyberpunkGame({ onExit }: { onExit: () => void }) {
  const [tab, setTab] = useState(0);
  const [sel, setSel] = useState(0);
  const [open, setOpen] = useState<SharedProject | null>(null);
  const [glitch, setGlitch] = useState(0);

  const switchTab = (i: number) => {
    setTab((i + TABS.length) % TABS.length);
    setSel(0);
    setGlitch((g) => g + 1);
  };

  const gigs = PROJECTS;
  const rows = useMemoRows(tab, gigs);
  const cur = rows[Math.min(sel, rows.length - 1)];
  const liveCount = PROJECTS.filter((p) => p.status === "live").length;

  /* radar values: derived counts, nothing invented */
  const max = Math.max(...SKILLS.map((g) => g.items.length));
  const pts = SKILLS.map((g, i) => {
    const a = (Math.PI * 2 * i) / SKILLS.length - Math.PI / 2;
    const r = 34 + (g.items.length / max) * 56;
    return `${50 + Math.cos(a) * r},${50 + Math.sin(a) * r}`;
  }).join(" ");

  useGameKeys((e) => {
    if (open) {
      if (e.key === "Escape" || e.key === "Enter") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      switchTab(tab + (e.key === "ArrowLeft" ? -1 : 1));
      return true;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      setSel((s) => move(s, e.key === "ArrowUp" ? -1 : 1, rows.length));
      return true;
    }
    if ((e.key === "Enter" || e.key === " ") && cur?.project) {
      setOpen(cur.project);
      return true;
    }
    return false;
  });

  return (
    <GameFrame
      theme="cyberpunk"
      label="Cyberpunk 2077-style character screen"
      exitText="ESC"
      onExit={onExit}
    >
      <div className="cp-city" data-par="3" aria-hidden="true">
        <i className="glow red" />
        <i className="glow cyan" />
        <div className="cp-grid" />
        <div className="cp-scanbar" />
      </div>
      <div className="fx-scan" aria-hidden="true" />

      <header className="cp-top">
        <div className="cp-clock">
          <b>20:26</b>
          <span>NIGHT CITY · {PERSONAL.location.toUpperCase()}</span>
        </div>
        <div className="cp-news" aria-hidden="true">
          <div className="cp-news-track">
            {[...TIMELINE, ...TIMELINE].map((t, i) => (
              <span key={i}>
                <em>{t.date.toUpperCase()}</em> {t.title.toUpperCase()} · {t.kind.toUpperCase()}
              </span>
            ))}
          </div>
        </div>
      </header>

      <nav className="cp-rail" aria-label="Pause menu tabs">
        {TABS.map((t, i) => (
          <button
            key={t}
            className={`cp-tag ${i === tab ? "on" : ""}`}
            onClick={() => switchTab(i)}
          >
            {t}
          </button>
        ))}
        <div className="cp-cred">
          <span>STREET CRED</span>
          <b>{String(PROJECTS.length).padStart(2, "0")}</b>
          <i>recorded operations · {liveCount} online</i>
        </div>
      </nav>

      <section className={`cp-panel ${glitch ? "" : ""}`} key={tab}>
        <div className="cp-panel-title" data-text={TABS[tab]}>
          {TABS[tab]}
        </div>

        {TABS[tab] === "BODATA" ? (
          <div className="cp-body">
            <svg viewBox="0 0 100 100" className="cp-hex">
              {[82, 66, 50].map((r) => (
                <polygon
                  key={r}
                  points={SKILLS.map((_, i) => {
                    const a = (Math.PI * 2 * i) / SKILLS.length - Math.PI / 2;
                    return `${50 + Math.cos(a) * r},${50 + Math.sin(a) * r}`;
                  }).join(" ")}
                  className="hexring"
                />
              ))}
              <polygon points={pts} className="hexarea" />
              {SKILLS.map((_, i) => {
                const a = (Math.PI * 2 * i) / SKILLS.length - Math.PI / 2;
                return (
                  <circle key={i} cx={50 + Math.cos(a) * 90} cy={50 + Math.sin(a) * 90} r="1.4" className="hexdot" />
                );
              })}
            </svg>
            <ul className="cp-stats">
              {SKILLS.map((g, i) => (
                <li key={g.label} style={{ animationDelay: `${i * 90}ms` }}>
                  <span className="cp-stat-name">{g.label.toUpperCase()}</span>
                  <span className="cp-stat-bar">
                    <i style={{ width: `${(g.items.length / max) * 100}%` }} />
                  </span>
                  <b>{g.items.length}</b>
                  <em>recorded</em>
                </li>
              ))}
            </ul>
            <div className="cp-idcard">
              <div className="cp-avatar" aria-hidden="true">
                <svg viewBox="0 0 60 60" className="cp-face">
                  <path d="M30 6 C42 6 48 16 48 26 C48 40 40 52 30 54 C20 52 12 40 12 26 C12 16 18 6 30 6Z" />
                  <path d="M20 28 h8 M32 28 h8 M26 40 q4 4 8 0" />
                </svg>
              </div>
              <div>
                <h3 data-text={PERSONAL.alias.toUpperCase()}>{PERSONAL.alias.toUpperCase()}</h3>
                <p>{PERSONAL.headline}</p>
                <span className="cp-chip">NETRUNNER CLASS · SELF-BUILT</span>
              </div>
            </div>
          </div>
        ) : null}

        {TABS[tab] !== "BODATA" ? (
          <div className="cp-rows stg">
            {rows.map((r, i) => (
              <button
                key={r.id}
                className={`cp-row ${i === Math.min(sel, rows.length - 1) ? "on" : ""}`}
                onClick={() => {
                  setSel(i);
                  if (r.project) setOpen(r.project);
                }}
                data-glitch={r.head}
              >
                <span className="cp-row-main">
                  <b data-text={r.head}>{r.head}</b>
                  <span className="cp-row-sub">{r.sub}</span>
                </span>
                {r.chip ? <span className={`cp-chip ${r.chipTone ?? ""}`}>{r.chip}</span> : null}
                <span className="cp-row-notch" aria-hidden="true" />
              </button>
            ))}
          </div>
        ) : null}
      </section>

      <div className="cp-hintbar">
        <span><kbd>←→</kbd> TABS</span>
        <span><kbd>↑↓</kbd> SELECT</span>
        <span><kbd>ENTER</kbd> {cur && "project" in cur && cur.project ? "PLAY BRAINDANCE" : "INSPECT"}</span>
        <span><kbd>ESC</kbd> EXIT</span>
      </div>

      {open ? <ProjectDetail project={open} theme="cyberpunk" onClose={() => setOpen(null)} extra="BRAINDANCE :: MEMORY PLAYBACK" /> : null}
    </GameFrame>
  );
}

function useMemoRows(tab: number, gigs: SharedProject[]) {
  const [memo, setMemo] = useState<{ tab: number; rows: Row[] }>({ tab: -1, rows: [] });
  if (memo.tab !== tab) {
    const rows: Row[] =
      TABS[tab] === "CYBERWARE"
        ? SKILLS.flatMap((g) =>
            g.items.map((x) => ({ id: `${g.label}-${x}`, head: x, sub: g.label.toUpperCase(), chip: "INSTALLED", chipTone: "cyan" })),
          )
        : TABS[tab] === "GIGS"
          ? gigs.map((p) => ({
              id: p.id,
              head: p.title,
              sub: `${p.category.toUpperCase()} · ${p.date ?? p.year}`,
              chip: p.status === "live" ? "ONLINE" : (p.badge ?? "RECORDED"),
              chipTone: p.status === "live" ? "green" : p.status === "proposal" ? "amber" : "",
              project: p,
            }))
          : TABS[tab] === "MEMORY WIPES"
            ? TIMELINE.map((t, i) => ({
                id: `w-${i}`,
                head: t.title,
                sub: `${t.date.toUpperCase()} · ${t.kind.toUpperCase()}`,
                chip: /present/i.test(t.date) ? "RUNNING" : "ARCHIVED",
                chipTone: /present/i.test(t.date) ? "green" : "",
              }))
            : [
                ...EXPERIENCE.map((x) => ({ id: x.id, head: x.title, sub: x.period.toUpperCase(), chip: "CONTRACT" })),
                ...EDUCATION.map((x) => ({ id: x.id, head: x.school, sub: `${x.programme.toUpperCase()} · ${x.period}`, chip: "GUILD" })),
                ...DISCIPLINES.map((d) => ({ id: d.title, head: d.title.toUpperCase(), sub: d.note.toUpperCase(), chip: `${d.count} OPS` })),
              ];
    setMemo({ tab, rows });
  }
  return memo.rows;
}

type Row = {
  id: string;
  head: string;
  sub: string;
  chip?: string;
  chipTone?: string;
  project?: SharedProject;
};
