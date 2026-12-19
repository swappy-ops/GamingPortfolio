import { useState } from "react";
import { GameShell } from "../../components/GameShell";
import { ProjectDetail } from "../../components/ProjectDetail";
import { useGameKeys } from "../../components/keys";
import {
  DISCIPLINES,
  EDUCATION,
  PERSONAL,
  PROJECTS,
  SKILLS,
  TIMELINE,
  isOngoing,
  stageOf,
  type SharedProject,
} from "../../data/portfolio";

/**
 * CYBERPUNK 2077 — Night-City character interface.
 * Attributes and street cred are drawn only from recorded information:
 * discipline counts, education and the timeline. Gigs = projects with an
 * honest completion state (no invented eddies, no invented ranks).
 */

const TABS = ["CHARACTER", "CYBERWARE", "GIGS", "STREET CRED"] as const;
type Tab = (typeof TABS)[number];

const GIG_STATE: Record<string, { label: string; cls: string }> = {
  shipped: { label: "COMPLETE", cls: "ok" },
  recorded: { label: "VERIFIED", cls: "ok" },
  "in progress": { label: "OPEN CONTRACT", cls: "warn" },
  unresolved: { label: "UNRESOLVED", cls: "bad" },
};

export function CyberpunkGame({ onExit }: { onExit: () => void }) {
  const [tab, setTab] = useState<Tab>("GIGS");
  const [sel, setSel] = useState(0);
  const [open, setOpen] = useState<SharedProject | null>(null);

  useGameKeys((e) => {
    if (open) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === "Backspace") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (e.key === "ArrowRight") {
      setTab(TABS[(TABS.indexOf(tab) + 1) % TABS.length]);
      setSel(0);
      return true;
    }
    if (e.key === "ArrowLeft") {
      setTab(TABS[(TABS.indexOf(tab) + TABS.length - 1) % TABS.length]);
      setSel(0);
      return true;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const len = tab === "GIGS" ? PROJECTS.length : tab === "STREET CRED" ? TIMELINE.length : tab === "CYBERWARE" ? SKILLS.length : EDUCATION.length;
      setSel((s) => (s + (e.key === "ArrowDown" ? 1 : -1) + len) % len);
      return true;
    }
    if (e.key === "Enter" && tab === "GIGS") {
      setOpen(PROJECTS[sel]);
      return true;
    }
    return false;
  });

  return (
    <GameShell
      theme="cyberpunk"
      title="Cyberpunk 2077"
      screen={tab}
      hints={["←→ switch tabs", "↑↓ move in list", "Enter open gig", "Esc exit"]}
      onExit={onExit}
    >
      <div className="cp-wrap">
        <div className="cp-tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={t === tab}
              className={`cp-tab ${t === tab ? "on" : ""}`}
              onClick={() => {
                setTab(t);
                setSel(0);
              }}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="cp-scanline" aria-hidden="true" />

        {tab === "CHARACTER" ? (
          <div className="cp-char">
            <div className="cp-idcard">
              <div className="cp-handle">V · {PERSONAL.alias.toUpperCase()}</div>
              <div className="cp-realname">{PERSONAL.name}</div>
              <div className="cp-hl">{PERSONAL.headline}</div>
              <div className="cp-loc">SECTOR: {PERSONAL.location.toUpperCase()}</div>
            </div>
            <div className="cp-attrs">
              <div className="cp-label">ATTRIBUTES — RECORDED DISCIPLINES</div>
              {DISCIPLINES.map((d) => (
                <div key={d.title} className="cp-attr">
                  <div className="cp-attr-name">
                    {d.title.toUpperCase()} <span className="cp-attr-note">{d.note}</span>
                  </div>
                  <div className="cp-bar">
                    <i style={{ width: `${Math.max(8, (d.count / 21) * 100)}%` }} />
                    <span className="cp-bar-val">{d.count} RECORDED</span>
                  </div>
                </div>
              ))}
              <div className="cp-label" style={{ marginTop: 18 }}>
                EDUCATION RECORD
              </div>
              {EDUCATION.map((e2) => (
                <div key={e2.id} className="cp-edu">
                  <span className="cp-edu-school">{e2.school}</span>
                  <span className="cp-edu-prog">{e2.programme} · {e2.period} {e2.badge ? `· ${e2.badge}` : ""}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {tab === "CYBERWARE" ? (
          <div className="cp-cyber">
            <div className="cp-label">CAPABILITY SLOTS — SKILL GROUPS AS CYBERWARE</div>
            {SKILLS.map((g, gi) => (
              <div key={g.label} className={`cp-slot ${gi === sel ? "sel" : ""}`} onClick={() => setSel(gi)}>
                <div className="cp-slot-name">◈ {g.label.toUpperCase()}</div>
                <div className="cp-chips">
                  {g.items.map((s) => (
                    <span key={s} className="cp-chip">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
            <p className="cp-note">Capability names come verbatim from the archive’s working vocabulary. No stat numbers are invented.</p>
          </div>
        ) : null}

        {tab === "GIGS" ? (
          <div className="cp-gigs">
            <div className="cp-label">COMPLETED GIGS & OPERATIONS — PROJECTS</div>
            <div className="cp-giglist">
              {PROJECTS.map((p, i) => {
                const st = GIG_STATE[stageOf(p.status)];
                return (
                  <button
                    key={p.id}
                    className={`cp-gig ${i === sel ? "sel" : ""}`}
                    onClick={() => {
                      setSel(i);
                      setOpen(p);
                    }}
                  >
                    <span className={`cp-state ${st.cls}`}>{st.label}</span>
                    <span className="cp-gig-name">{p.title}</span>
                    <span className="cp-gig-fix">{p.category} · {p.date ?? p.year}</span>
                  </button>
                );
              })}
            </div>
            <p className="cp-note">States map only to the archive’s own statuses (live / verified / proposal / resume-only / historical / TBD). No reward amounts are invented.</p>
          </div>
        ) : null}

        {tab === "STREET CRED" ? (
          <div className="cp-cred">
            <div className="cp-label">STREET CRED — RECORDED MILESTONES (TIMELINE)</div>
            <div className="cp-credlist">
              {TIMELINE.map((t, i) => (
                <div key={`${t.date}-${t.title}`} className={`cp-cred-item ${i === sel ? "sel" : ""}`} onClick={() => setSel(i)}>
                  <span className="cp-cred-year">{t.year}</span>
                  <span className="cp-cred-title">{t.title}</span>
                  <span className="cp-cred-detail">{t.detail}</span>
                  <span className="cp-cred-cert">{t.certainty.toUpperCase()}{isOngoing(t) ? " · ONGOING" : ""}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
      {open ? <ProjectDetail project={open} theme="cyberpunk" onClose={() => setOpen(null)} extra="GIG REPORT" /> : null}
    </GameShell>
  );
}
