import { useState } from "react";
import { GameShell } from "../../components/GameShell";
import { ProjectDetail } from "../../components/ProjectDetail";
import { useGameKeys } from "../../components/keys";
import { PROJECTS, SKILLS, type SharedProject } from "../../data/portfolio";

/**
 * RATCHET & CLANK — gadget vendor interface.
 * Skills are tools and gadgets on a vendor shelf with bolt icons; each gadget
 * lists the missions (projects) it was recorded as used in — grounding the
 * upgrade idea in real cross-references from the archive's stack facts.
 */

const PANES = ["VENDOR", "MISSIONS"] as const;

function missionRefs(skill: string): SharedProject[] {
  const s = skill.toLowerCase();
  return PROJECTS.filter(
    (p) =>
      p.facts.some((f) => f.value.toLowerCase().includes(s)) ||
      p.paragraphs.some((par) => par.toLowerCase().includes(s)),
  );
}

export function RatchetClankGame({ onExit }: { onExit: () => void }) {
  const [pane, setPane] = useState<(typeof PANES)[number]>("VENDOR");
  const [gadget, setGadget] = useState(0);
  const [sel, setSel] = useState(0);
  const [open, setOpen] = useState<SharedProject | null>(null);

  const flat = SKILLS.flatMap((g) => g.items.map((item) => ({ item, group: g.label })));
  const refs = missionRefs(flat[gadget].item);

  useGameKeys((e) => {
    if (open) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === "Backspace") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (e.key === "ArrowRight") {
      setPane(PANES[(PANES.indexOf(pane) + 1) % PANES.length]);
      return true;
    }
    if (e.key === "ArrowLeft") {
      setPane(PANES[(PANES.indexOf(pane) + PANES.length - 1) % PANES.length]);
      return true;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const len = pane === "VENDOR" ? flat.length : PROJECTS.length;
      setSel((s) => (s + (e.key === "ArrowDown" ? 1 : -1) + len) % len);
      if (pane === "VENDOR") setGadget((g) => (g + (e.key === "ArrowDown" ? 1 : -1) + flat.length) % flat.length);
      return true;
    }
    if (e.key === "Enter" && pane === "MISSIONS") {
      setOpen(PROJECTS[sel]);
      return true;
    }
    return false;
  });

  return (
    <GameShell
      theme="rc"
      title="Ratchet & Clank"
      screen={pane === "VENDOR" ? "GADGET VENDOR" : "MISSION LOG"}
      hints={["←→ vendor / missions", "↑↓ select", "Enter inspect mission", "Esc exit"]}
      onExit={onExit}
    >
      <div className="rc-wrap">
        {pane === "VENDOR" ? (
          <div className="rc-vendor">
            <div className="rc-shelf">
              <div className="rc-label">GADGETS & TOOLS — SKILLS AS EQUIPMENT ({flat.length})</div>
              <div className="rc-grid">
                {flat.map((f, i) => (
                  <button
                    key={`${f.group}-${f.item}`}
                    className={`rc-gadget ${i === gadget ? "sel" : ""}`}
                    onClick={() => setGadget(i)}
                  >
                    <span className="rc-bolt">◈</span>
                    <span className="rc-gadget-name">{f.item}</span>
                    <span className="rc-gadget-sub">{f.group}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="rc-info">
              <div className="rc-label">GADGET INFO</div>
              <div className="rc-info-name">{flat[gadget].item}</div>
              <div className="rc-info-sub">{flat[gadget].group.toUpperCase()}</div>
              <div className="rc-label" style={{ marginTop: 14 }}>DEPLOYED IN — RECORDED MISSIONS ({refs.length})</div>
              <div className="rc-refs">
                {refs.length ? (
                  refs.map((p) => (
                    <button key={p.id} className="rc-ref" onClick={() => setOpen(p)}>
                      ▸ {p.title}
                    </button>
                  ))
                ) : (
                  <p className="rc-note">No project in the archive records this tool by name — capability listed in the working vocabulary only.</p>
                )}
              </div>
              <p className="rc-note">
                Upgrade idea, grounded: a gadget’s “rank” here is simply how many recorded missions used it. Nothing is invented.
              </p>
            </div>
          </div>
        ) : (
          <div className="rc-missions">
            <div className="rc-label">MISSION LOG — PROJECTS AS COMPLETED OPERATIONS</div>
            <div className="rc-missions-list">
              {PROJECTS.map((p, i) => (
                <button
                  key={p.id}
                  className={`rc-mission ${i === sel ? "sel" : ""}`}
                  onClick={() => {
                    setSel(i);
                    setOpen(p);
                  }}
                >
                  <span className="rc-m-no">M{p.no}</span>
                  <span className="rc-m-name">{p.title}</span>
                  <span className="rc-m-sub">{p.category} · {p.date ?? p.year}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      {open ? <ProjectDetail project={open} theme="rc" onClose={() => setOpen(null)} extra="MISSION RECORD" /> : null}
    </GameShell>
  );
}
