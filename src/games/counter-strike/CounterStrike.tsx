import { useEffect, useState } from "react";
import { GameFrame } from "../../components/GameFrame";
import { ProjectDetail } from "../../components/ProjectDetail";
import { move, useGameKeys } from "../../components/keys";
import { PROJECTS, SKILLS, TIMELINE, type SharedProject } from "../../data/portfolio";
import "./counter-strike.css";

/**
 * COUNTER-STRIKE · the round HUD: radar with sweep, HP/armor over real
 * record counts (nothing fabricated), ammo-indexed project counter, a
 * kill-feed of timeline events, the TAB scoreboard and the buy menu where
 * skill groups are loadout categories.
 */

export function CounterStrikeGame({ onExit }: { onExit: () => void }) {
  const [panel, setPanel] = useState<"buy" | "score">("buy");
  const [cat, setCat] = useState(0);
  const [sel, setSel] = useState(0);
  const [open, setOpen] = useState<SharedProject | null>(null);
  const [feed, setFeed] = useState(TIMELINE.slice(-4));
  const [tick, setTick] = useState(0);

  const items = SKILLS[cat].items;
  const verified = PROJECTS.filter((p) => p.status === "live" || p.status === "verified" || p.status === "confirmed").length;
  const proposals = PROJECTS.filter((p) => p.status === "proposal").length;

  useEffect(() => {
    const t = setInterval(() => {
      setFeed((f) => {
        const next = TIMELINE[(TIMELINE.indexOf(f[f.length - 1]) + 1 + TIMELINE.length) % TIMELINE.length];
        return [...f.slice(-3), next];
      });
      setTick((v) => v + 1);
    }, 5200);
    return () => clearInterval(t);
  }, []);

  useGameKeys((e) => {
    if (open) {
      if (e.key === "Escape" || e.key === "Enter") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (e.key === "Tab") {
      setPanel(panel === "score" ? "buy" : "score");
      return true;
    }
    if (e.key === "b" || e.key === "B") {
      setPanel("buy");
      return true;
    }
    if (panel === "buy") {
      if (e.key === "ArrowLeft") { setCat((c) => move(c, -1, SKILLS.length)); setSel(0); return true; }
      if (e.key === "ArrowRight") { setCat((c) => move(c, 1, SKILLS.length)); setSel(0); return true; }
      if (e.key === "ArrowUp") { setSel((s) => move(s, -1, items.length)); return true; }
      if (e.key === "ArrowDown") { setSel((s) => move(s, 1, items.length)); return true; }
      return false;
    }
    if (panel === "score") {
      if (e.key === "ArrowUp") { setSel((s) => move(s, -1, PROJECTS.length)); return true; }
      if (e.key === "ArrowDown") { setSel((s) => move(s, 1, PROJECTS.length)); return true; }
      if (e.key === "Enter" || e.key === " ") {
        setOpen(PROJECTS[sel]);
        return true;
      }
    }
    return false;
  });

  return (
    <GameFrame theme="counter-strike" label="Counter-Strike HUD and buy menu" exitText="ESC · EXIT" onExit={onExit}>
      <div className="cs-dust" data-par="3" aria-hidden="true">
        <div className="cs-floor" />
        <div className="cs-wall" />
        <div className="cs-light" />
      </div>
      <div className="cs-cross" aria-hidden="true">
        <i className="u" /><i className="d" /><i className="l" /><i className="r" /><i className="c" />
      </div>

      {/* radar */}
      <div className="cs-radar" aria-hidden="true">
        <div className="cs-radar-map">
          <i className="rm a" /><i className="rm b" /><i className="rm c" />
          <span className="cs-sweep" />
          <b className="me" />
          <b className="tm t1" /><b className="tm t2" />
        </div>
        <span className="cs-radar-label">BOMBSITE A · {SKILLS[cat].label.toUpperCase()}</span>
      </div>

      {/* kill feed */}
      <div className="cs-feed" aria-live="polite">
        {feed.map((f, i) => (
          <div className="cs-feedrow" key={`${f.title}-${tick}-${i}`} style={{ animationDelay: `${i * 0.05}s` }}>
            <span className="cs-killer">{f.kind.toUpperCase()}</span>
            <span className="cs-wpn">›</span>
            <span className="cs-victim">{f.title}</span>
            <span className="cs-date">{f.date}</span>
          </div>
        ))}
      </div>

      {/* score / timer */}
      <div className="cs-score">
        <span className="side ct">{verified}</span>
        <div className="cs-clock">
          <b>20:26</b>
          <span>ROUND · ARCHIVE LIVE</span>
        </div>
        <span className="side tt">{proposals}</span>
      </div>
      <div className="cs-econ">
        <span className="money">${PROJECTS.length}</span>
        <span>RECORDS BANKED · NOTHING INVENTED, NOTHING SPENT</span>
      </div>

      {/* hp / ammo */}
      <div className="cs-hp">
        <div className="cs-bar hp">
          <i style={{ width: `${(verified / Math.max(PROJECTS.length, 1)) * 100}%` }} />
          <b>{verified}</b>
        </div>
        <div className="cs-bar ap">
          <i style={{ width: `${((PROJECTS.length - proposals) / Math.max(PROJECTS.length, 1)) * 100}%` }} />
          <b>{PROJECTS.length - proposals}</b>
        </div>
        <span className="cs-hplabel">HP · VERIFIED RECORDS · AP · NON-PROPOSAL RECORDS</span>
      </div>
      <div className="cs-weapon">
        <b>
          {items[sel]}<span className="cs-wsub"> · {SKILLS[cat].label}</span>
        </b>
        <div className="cs-ammo">
          <strong>{String(items.length).padStart(2, "0")}</strong>
          <span>/ {SKILLS.flatMap((g) => g.items).length} TOOL COUNT</span>
        </div>
      </div>

      {/* buy menu / scoreboard */}
      {panel === "buy" ? (
        <div className="cs-buy">
          <div className="cs-buy-head">
            BUY MENU
            <span>←→ CATEGORY · ↑↓ ITEM · TAB SCOREBOARD · B BACK</span>
          </div>
          <div className="cs-cats">
            {SKILLS.map((g, i) => (
              <button key={g.label} className={i === cat ? "on" : ""} onClick={() => { setCat(i); setSel(0); }}>
                <em>{i + 1}</em> {g.label}
              </button>
            ))}
          </div>
          <div className="cs-items stg" key={cat}>
            {items.map((it, i) => (
              <button
                key={it}
                className={`cs-item ${i === sel ? "on" : ""}`}
                onClick={() => setSel(i)}
              >
                <span className="cs-slotno">{String(i + 1).padStart(2, "0")}</span>
                <b>{it}</b>
                <span className="cs-price">REC</span>
                <i className="cs-itemline" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="cs-score-table">
          <div className="cs-buy-head">
            SCOREBOARD · FULL SERVER LIST
            <span>TAB BUY · ↑↓ MOVE · ENTER INSPECT</span>
          </div>
          <table>
            <thead>
              <tr><th>#</th><th>PROJECT</th><th>SIDE</th><th>STATUS</th><th>LOGGED</th></tr>
            </thead>
            <tbody>
              {PROJECTS.map((p, i) => (
                <tr
                  key={p.id}
                  className={i === sel ? "on" : ""}
                  onClick={() => setOpen(p)}
                >
                  <td>{String(i + 1).padStart(2, "0")}</td>
                  <td><b>{p.title}</b></td>
                  <td className={p.featured ? "ct" : "tt"}>{p.featured ? "MVP" : p.category}</td>
                  <td>{p.badge ?? p.status ?? "LOGGED"}</td>
                  <td>{p.date ?? p.year}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {open ? <ProjectDetail project={open} theme="counter-strike" onClose={() => setOpen(null)} extra="ROUND REPORT" /> : null}
    </GameFrame>
  );
}
