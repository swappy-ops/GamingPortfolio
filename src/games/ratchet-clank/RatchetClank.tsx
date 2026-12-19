import { useState } from "react";
import { GameFrame } from "../../components/GameFrame";
import { ProjectDetail } from "../../components/ProjectDetail";
import { move, useGameKeys } from "../../components/keys";
import { PROJECTS, SKILLS, type SharedProject } from "../../data/portfolio";
import "./ratchet-clank.css";

/**
 * RATCHET & CLANK · the gadget vendor: bolt counter, bouncing chrome tool
 * grid, comic mission cards tagged by "planet" (category), and Clank-style
 * advice strip. Springy overshoot everything. Original CSS toys.
 */

const GADGET_COLORS = ["#ffb02e", "#5ac8fa", "#ff6b5e", "#8ee06a", "#c58cf0"];

export function RatchetClankGame({ onExit }: { onExit: () => void }) {
  const [tool, setTool] = useState(0);
  const [mission, setMission] = useState(0);
  const [open, setOpen] = useState<SharedProject | null>(null);
  const [side, setSide] = useState<"tools" | "missions">("tools");

  const allTools = SKILLS.flatMap((g) => g.items.map((it) => ({ it, g: g.label })));
  const t = allTools[tool % allTools.length];
  const usedIn = PROJECTS.filter((p) => p.peek.includes(t.it) || p.facts.some((f) => f.value.includes(t.it)));
  const missions = [...PROJECTS].sort((a, b) => Number(b.featured) - Number(a.featured));
  const m = missions[mission % missions.length];

  useGameKeys((e) => {
    if (open) {
      if (e.key === "Escape" || e.key === "Enter") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      setSide(e.key === "ArrowLeft" ? "tools" : "missions");
      return true;
    }
    if (side === "tools") {
      if (e.key === "ArrowUp") { setTool((v) => move(v, -1, allTools.length)); return true; }
      if (e.key === "ArrowDown") { setTool((v) => move(v, 1, allTools.length)); return true; }
    } else {
      if (e.key === "ArrowUp") { setMission((v) => move(v, -1, missions.length)); return true; }
      if (e.key === "ArrowDown") { setMission((v) => move(v, 1, missions.length)); return true; }
      if (e.key === "Enter") {
        setOpen(m);
        return true;
      }
    }
    return false;
  });

  return (
    <GameFrame theme="ratchet-clank" label="Ratchet & Clank gadget vendor" exitText="ESC · LEAVE SHIP" onExit={onExit}>
      <div className="rc-space" data-par="3" aria-hidden="true">
        <i className="neb n1" /><i className="neb n2" />
        <span className="star s1" /><span className="star s2" /><span className="star s3" /><span className="star s4" />
      </div>

      <header className="rc-top">
        <div className="rc-logo">
          GADGET<span>VENDOR-MEISTER</span>
        </div>
        <div className="rc-counters">
          <div className="rc-bolts">
            <i className="rc-bolt-icon" aria-hidden="true" />
            <b>{PROJECTS.length}</b>
            <span>BOLTS (= RECORDED WORKS)</span>
          </div>
          <div className="rc-ships">
            <b>{SKILLS.flatMap((g) => g.items).length}</b>
            <span>GADGETS OWNED</span>
          </div>
        </div>
      </header>

      <div className="rc-hub">
        {/* gadget grid */}
        <section className={`rc-panel rc-tools ${side === "tools" ? "focus" : ""}`}>
          <div className="rc-panel-head">TOOLS & GADGETS</div>
          <div className="rc-grid">
            {allTools.map((x, i) => (
              <button
                key={x.it}
                className={`rc-gadget ${i === tool % allTools.length ? "on" : ""}`}
                style={{ ["--gc" as never]: GADGET_COLORS[i % GADGET_COLORS.length] }}
                onClick={() => {
                  setTool(i);
                  setSide("tools");
                }}
                onMouseEnter={() => {
                  setTool(i);
                  setSide("tools");
                }}
              >
                <i className="rc-orb" aria-hidden="true" />
                <b>{x.it}</b>
                <span>{x.g}</span>
              </button>
            ))}
          </div>
        </section>

        {/* selected gadget card */}
        <aside className="rc-detail" key={t.it}>
          <div className="rc-vid">
            <div className="rc-weapon-tag">GADGET No.{String(tool + 1).padStart(3, "0")}</div>
            <h3>{t.it}</h3>
            <p className="rc-cls">{t.g.toUpperCase()} CLASS</p>
            <div className="rc-bars">
              <div><label>POW-AAAH!</label><span><i style={{ width: "100%" }} /></span><em>recorded</em></div>
              <div><label>SCOPE</label><span><i style={{ width: "100%" }} /></span><em>recorded</em></div>
              <div><label>NOT RECORDED</label><span><i style={{ width: "22%" }} className="honest" /></span><em>we won't make up the rest</em></div>
            </div>
            <p className="rc-blurb">
              Listed in the archive’s working vocabulary under “{t.g}”.
              {usedIn.length ? ` Mentioned on the job: ${usedIn[0].title}.` : " No job explicitly lists it · and we say so."}
            </p>
            <div className="rc-clank">
              <i aria-hidden="true" />
              <p>“Statistically speaking, every gadget here is something {"" /* keep quote cute */}actually made. Oh my circuits.”</p>
            </div>
          </div>
        </aside>

        {/* missions */}
        <section className={`rc-panel rc-missions ${side === "missions" ? "focus" : ""}`}>
          <div className="rc-panel-head">COMPLETED MISSIONS · ENTER TO DEBRIEF</div>
          <div className="rc-cards">
            {missions.map((p, i) => (
              <button
                key={p.id}
                className={`rc-card ${i === mission % missions.length ? "on" : ""}`}
                onClick={() => {
                  setMission(i);
                  setSide("missions");
                  setOpen(p);
                }}
                onMouseEnter={() => {
                  setMission(i);
                  setSide("missions");
                }}
              >
                <span className="rc-planet">{p.category}</span>
                <b>{p.title}</b>
                <span className="rc-year">{p.date ?? p.year}</span>
                <span className={`rc-done ${p.status === "live" ? "shipped" : ""}`}>
                  {p.status === "live" ? "✓ SHIPPED" : p.badge ?? "ON RECORD"}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="rc-keys">
        <span>←→ PANELS</span>
        <span>↑↑↓↓ PICK</span>
        <span>⏎ DEBRIEF</span>
        <span>ESC LEAVE</span>
      </div>

      {open ? <ProjectDetail project={open} theme="ratchet-clank" onClose={() => setOpen(null)} extra="DEBRIEF FILE" /> : null}
    </GameFrame>
  );
}
