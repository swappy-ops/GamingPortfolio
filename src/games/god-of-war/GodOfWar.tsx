import { useState } from "react";
import { GameFrame } from "../../components/GameFrame";
import { ProjectDetail } from "../../components/ProjectDetail";
import { move, useGameKeys } from "../../components/keys";
import {
  CATEGORIES,
  CERTIFICATIONS,
  EDUCATION,
  PERSONAL,
  PROJECTS,
  SKILLS,
  SOURCE_OF_TRUTH,
  TIMELINE,
  type SharedProject,
} from "../../data/portfolio";
import "./god-of-war.css";

/**
 * GOD OF WAR · the Norse pause menu: black ink field with falling ash,
 * vertical rune tabs, a runic skill tree whose branches are the archive's
 * skill groups, a realms map whose constellations are project categories,
 * and slow letter-spaced reveals. All art original.
 */

const TABS = ["STATUS", "MOVES", "REALMS", "JOURNAL", "ARTEFACTS"] as const;

export function GodOfWarGame({ onExit }: { onExit: () => void }) {
  const [tab, setTab] = useState(0);
  const [branch, setBranch] = useState(0);
  const [sel, setSel] = useState(0);
  const [open, setOpen] = useState<SharedProject | null>(null);

  const realmProjects = PROJECTS.filter((p) => p.category === CATEGORIES[sel % CATEGORIES.length]);

  useGameKeys((e) => {
    if (open) {
      if (e.key === "Escape" || e.key === "Enter") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const d = e.key === "ArrowUp" ? -1 : 1;
      if (TABS[tab] === "MOVES") setBranch((b) => move(b, d, SKILLS.length));
      else if (TABS[tab] === "REALMS") setSel((s) => move(s, d, CATEGORIES.length));
      else if (TABS[tab] === "JOURNAL") setSel((s) => move(s, d, TIMELINE.length));
      else setSel((s) => move(s, d, 10));
      return true;
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      setTab((t) => (t + (e.key === "ArrowLeft" ? -1 : 1) + TABS.length) % TABS.length);
      setSel(0);
      return true;
    }
    if (e.key === "Enter") {
      if (TABS[tab] === "REALMS") {
        const p = realmProjects[0];
        if (p) setOpen(p);
      } else if (TABS[tab] === "JOURNAL") {
        const t = TIMELINE[sel % TIMELINE.length];
        const p = PROJECTS.find((x) => x.title === t.title);
        if (p) setOpen(p);
      }
      return true;
    }
    return false;
  });

  return (
    <GameFrame theme="god-of-war" label="God of War pause menu" exitText="ESC · OPTIONS" onExit={onExit}>
      <div className="gw-ink" data-par="3" aria-hidden="true">
        <div className="gw-mist m1" />
        <div className="gw-mist m2" />
        <div className="gw-ash">
          {Array.from({ length: 22 }, (_, i) => (
            <i key={i} style={{ left: `${(i * 43) % 100}%`, animationDelay: `${(i * 733) % 9000}ms`, animationDuration: `${9 + (i % 7)}s` }} />
          ))}
        </div>
      </div>

      <nav className="gw-rail" aria-label="Pause menu">
        {TABS.map((t, i) => (
          <button
            key={t}
            className={`gw-rune ${i === tab ? "on" : ""}`}
            onClick={() => setTab(i)}
          >
            <svg viewBox="0 0 24 24" className="gw-rune-mark" aria-hidden="true">
              <path d={RUNES[i]} />
            </svg>
            <span>{t}</span>
          </button>
        ))}
      </nav>

      <section className="gw-body" key={tab}>
        <h2 className="gw-heading" data-text={TABS[tab]}>
          {TABS[tab]}
        </h2>

        {TABS[tab] === "STATUS" ? (
          <div className="gw-status">
            <div className="gw-axe" aria-hidden="true">
              <svg viewBox="0 0 120 220">
                <path className="handle" d="M60 30 V200" />
                <path className="head" d="M26 34 Q60 4 94 34 L86 66 Q60 48 34 66 Z" />
                <path className="band" d="M40 90 H80 M40 100 H80" />
                <circle className="gem" cx="60" cy="48" r="6" />
              </svg>
            </div>
            <div className="gw-id">
              <h3>{PERSONAL.name.toUpperCase()}</h3>
              <p className="gw-alias">KNOWN TO BARDS AS “{PERSONAL.alias.toUpperCase()}” · OF {PERSONAL.location.toUpperCase()}</p>
              <p className="gw-lore">{PERSONAL.headline}</p>
              <div className="gw-meter">
                <span>RECORDED WORKS · {PROJECTS.length}</span>
                <div className="gw-meter-bar">
                  <i style={{ width: "100%" }} />
                </div>
              </div>
              <div className="gw-meter">
                <span>TOOLS CARRIED · {SKILLS.flatMap((g) => g.items).length}</span>
                <div className="gw-meter-bar cold">
                  <i style={{ width: "100%" }} />
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {TABS[tab] === "MOVES" ? (
          <div className="gw-tree">
            <svg viewBox="0 0 760 260" className="gw-tree-svg">
              {SKILLS.map((g, i) => {
                const x = 90 + i * 145;
                const on = i === branch;
                return (
                  <g key={g.label} className={on ? "on" : ""} transform="translate(0,0)">
                    <path d={`M380 40 C ${380 + (x - 380) * 0.4} 90, ${x} 120, ${x} 170`} className="gw-link" />
                    <circle cx="380" cy="40" r={i === 0 ? 12 : 0} className="gw-core" />
                    <circle cx={x} cy={182} r="14" className="gw-node" onClick={() => setBranch(i)} />
                    <text x={x} y={222} className="gw-nodelabel">
                      {g.label.toUpperCase().slice(0, 14)}
                    </text>
                  </g>
                );
              })}
              <circle cx="380" cy="40" r="12" className="gw-core" />
              <text x="380" y="16" className="gw-nodelabel core">SWAPPY</text>
            </svg>
            <div className="gw-moves">
              <div className="gw-moves-head">
                {SKILLS[branch].label.toUpperCase()} · {SKILLS[branch].items.length} techniques
              </div>
              <div className="gw-chips stg" key={branch}>
                {SKILLS[branch].items.map((it) => (
                  <span className="gw-chip" key={it}>{it}</span>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {TABS[tab] === "REALMS" ? (
          <div className="gw-realms">
            <div className="gw-realm-map">
              {CATEGORIES.map((c, i) => (
                <button
                  key={c}
                  className={`gw-realm ${i === sel % CATEGORIES.length ? "on" : ""}`}
                  style={{
                    left: `${[22, 68, 30, 72][i]}%`,
                    top: `${[26, 20, 68, 64][i]}%`,
                  }}
                  onClick={() => setSel(i)}
                >
                  <i className="gw-star" />
                  <span>{c.toUpperCase()}</span>
                  <em>{PROJECTS.filter((p) => p.category === c).length} records</em>
                </button>
              ))}
              <svg className="gw-constel" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <path d="M24 29 L70 23 M70 23 L32 71 M32 71 L74 67 M24 29 L32 71 M70 23 L74 67" />
              </svg>
            </div>
            <div className="gw-realm-list">
              <div className="gw-moves-head">{CATEGORIES[sel % CATEGORIES.length].toUpperCase()}</div>
              {realmProjects.map((p) => (
                <button key={p.id} className="gw-jrow" onClick={() => setOpen(p)}>
                  <b>{p.title}</b>
                  <span>{p.date ?? p.year}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {TABS[tab] === "JOURNAL" ? (
          <div className="gw-journal stg">
            {TIMELINE.map((t, i) => (
              <button
                key={`${t.title}-${i}`}
                className={`gw-jrow wide ${i === sel % TIMELINE.length ? "on" : ""}`}
                onClick={() => setSel(i)}
              >
                <span className="gw-jdate">{t.date}</span>
                <b>{t.title}</b>
                <p>{i === sel % TIMELINE.length ? t.detail : `${t.kind} · ${t.certainty}`}</p>
              </button>
            ))}
          </div>
        ) : null}

        {TABS[tab] === "ARTEFACTS" ? (
          <div className="gw-art stg">
            {CERTIFICATIONS.map((c) => (
              <div className="gw-artifact" key={c.label}>
                <b>{c.label}</b>
                <span>{c.note}</span>
                <i className="gw-seal" aria-hidden="true">ᛟ</i>
              </div>
            ))}
            {EDUCATION.map((e) => (
              <div className="gw-artifact" key={e.id}>
                <b>{e.school}</b>
                <span>{e.programme} · {e.period}</span>
                <i className="gw-seal" aria-hidden="true">ᚨ</i>
              </div>
            ))}
            <div className="gw-artifact">
              <b>THE LIFELINE SCROLL</b>
              <span>
                <a href={SOURCE_OF_TRUTH.repo} target="_blank" rel="noreferrer">
                  FinalPortfolio archive ↗
                </a>
              </span>
              <i className="gw-seal" aria-hidden="true">ᛉ</i>
            </div>
          </div>
        ) : null}
      </section>

      <div className="gw-keys">
        <span>↑ ↓ CONTEMPLATE</span>
        <span>← → CHANGE PAGE</span>
        <span>ENTER OPEN</span>
        <span>ESC LEAVE</span>
      </div>

      {open ? <ProjectDetail project={open} theme="god-of-war" onClose={() => setOpen(null)} extra="SAGA ENTRY" /> : null}
    </GameFrame>
  );
}

const RUNES = [
  "M6 4 L12 20 L18 4 M9 12 H15",
  "M5 4 V20 M5 4 L15 12 L5 12 M15 12 L5 20",
  "M7 3 V21 M7 3 L16 12 L7 12 M11 17 L17 12",
  "M6 4 V20 M6 4 Q16 8 6 12 Q16 16 6 20",
  "M4 4 L12 20 L20 4 M8 10 H16",
];
