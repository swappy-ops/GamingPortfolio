import { useState } from "react";
import { GameShell } from "../../components/GameShell";
import { ProjectDetail } from "../../components/ProjectDetail";
import { useGameKeys } from "../../components/keys";
import {
  CERTIFICATIONS,
  CATEGORIES,
  DISCIPLINES,
  EDUCATION,
  EXPERIENCE,
  PROJECTS,
  SKILLS,
  TIMELINE,
  isOngoing,
  type SharedProject,
} from "../../data/portfolio";

/**
 * SKYRIM — character menu interface.
 * Left column: menu categories driven by the arrow keys. Right: the category
 * contents as a two-column list/detail view. Projects appear as QUESTS with
 * status drawn only from the archive; the journal is the recorded timeline.
 */

type MenuKey = "skills" | "attributes" | "inventory" | "quests" | "journal";

const MENU: { key: MenuKey; label: string }[] = [
  { key: "skills", label: "SKILLS" },
  { key: "attributes", label: "ATTRIBUTES" },
  { key: "inventory", label: "INVENTORY" },
  { key: "quests", label: "QUESTS" },
  { key: "journal", label: "JOURNAL" },
];

export function SkyrimGame({ onExit }: { onExit: () => void }) {
  const [menu, setMenu] = useState(0);
  const [sel, setSel] = useState(0);
  const [open, setOpen] = useState<SharedProject | null>(null);

  const quests = [...PROJECTS].sort((a, b) => Number(b.featured) - Number(a.featured));

  const lists: Record<MenuKey, { id: string; head: string; sub?: string; project?: SharedProject }[]> = {
    skills: SKILLS.flatMap((g) => g.items.map((item) => ({ id: `s-${item}`, head: item, sub: g.label }))),
    attributes: [
      ...DISCIPLINES.map((d) => ({ id: `d-${d.title}`, head: d.title, sub: d.note })),
      ...EDUCATION.map((e) => ({ id: `e-${e.id}`, head: e.school, sub: `${e.programme} · ${e.period}` })),
      ...CERTIFICATIONS.map((c) => ({ id: `c-${c.label}`, head: c.label, sub: c.note })),
    ],
    inventory: SKILLS.flatMap((g) => g.items.map((item) => ({ id: `i-${item}`, head: item, sub: "tool carried" }))),
    quests: quests.map((p) => ({ id: p.id, head: p.title, sub: `${p.category} · ${p.date ?? p.year}`, project: p })),
    journal: TIMELINE.map((t) => ({ id: `${t.date}-${t.title}`, head: t.title, sub: `${t.date} · ${t.kind} · ${t.certainty}` })),
  };

  const key = MENU[menu].key;
  const list = lists[key];
  const cur = list[Math.min(sel, list.length - 1)];

  useGameKeys((e) => {
    if (open) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === "Backspace") {
        setOpen(null);
        return true;
      }
      return false;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const d = e.key === "ArrowUp" ? -1 : 1;
      if (e.shiftKey) {
        setMenu((m) => (m + d + MENU.length) % MENU.length);
        setSel(0);
      } else {
        setSel((s) => (s + d + list.length) % list.length);
      }
      return true;
    }
    if ((e.key === "Enter" || e.key === " ") && cur?.project) {
      setOpen(cur.project);
      return true;
    }
    return false;
  });

  return (
    <GameShell
      theme="skyrim"
      title="Skyrim"
      screen={MENU[menu].label}
      hints={["↑↓ move in list", "Shift+↑↓ switch menu category", "Enter inspect quest", "Esc exit to selector"]}
      onExit={onExit}
    >
      <div className="sk-wrap">
        <nav className="sk-menu" aria-label="Character menu categories">
          <div className="sk-head">{open ? "CLOSE" : "CHARACTER"}</div>
          {MENU.map((m, i) => (
            <button
              key={m.key}
              className={`sk-item ${i === menu ? "on" : ""}`}
              onClick={() => {
                setMenu(i);
                setSel(0);
              }}
            >
              {i === menu ? "▸ " : ""}
              {m.label}
            </button>
          ))}
          <div className="sk-id">
            <div className="sk-id-name">SWAPNIL S. KARKI</div>
            <div className="sk-id-sub">ALIAS “SWAPPY” · NOIDA, UTTAR PRADESH</div>
          </div>
        </nav>

        <section className="sk-list" aria-label="Category contents">
          <div className="sk-colhead">
            {key === "quests" ? "QUEST LOG — PROJECTS AS QUESTS" : MENU[menu].label}
          </div>
          <div className="sk-rows">
            {list.map((item, i) => (
              <button
                key={item.id}
                className={`sk-row ${i === Math.min(sel, list.length - 1) ? "on" : ""}`}
                onClick={() => {
                  setSel(i);
                  if (item.project) setOpen(item.project);
                }}
              >
                <span className="sk-row-head">{item.head}</span>
                {item.sub ? <span className="sk-row-sub">{item.sub}</span> : null}
                {item.project ? (
                  <span className={`sk-stage stage-${item.project.status ?? "none"}`}>
                    {item.project.badge ?? "RECORDED"}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </section>

        <aside className="sk-detail" aria-label="Details">
          <div className="sk-colhead">RECORD</div>
          {key === "quests" && cur?.project ? (
            <>
              <h3 className="sk-h">{cur.project.title}</h3>
              <div className="sk-kv">
                <span>{cur.project.category}</span>
                <span>{cur.project.date ?? cur.project.year}</span>
              </div>
              <p className="sk-para">{cur.project.peek}</p>
              {cur.project.facts.length ? (
                <dl className="sk-facts">
                  {cur.project.facts.map((f) => (
                    <div key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              <button className="sk-open" onClick={() => cur.project && setOpen(cur.project)}>
                READ FULL QUEST LOG
              </button>
            </>
          ) : key === "skills" && cur ? (
            <>
              <h3 className="sk-h">{cur.head}</h3>
              <p className="sk-para">Perk listed under “{cur.sub}” in the archive’s working vocabulary. Skill levels are not invented — the archive records capabilities, not numbers.</p>
              <p className="sk-note">Group: {cur.sub}</p>
            </>
          ) : key === "attributes" && cur ? (
            <>
              <h3 className="sk-h">{cur.head}</h3>
              <p className="sk-para">{cur.sub}</p>
            </>
          ) : key === "journal" && cur ? (
            <>
              <h3 className="sk-h">{cur.head}</h3>
              <p className="sk-para">{TIMELINE.find((t) => `${t.date}-${t.title}` === cur.id)?.detail}</p>
            </>
          ) : cur ? (
            <>
              <h3 className="sk-h">{cur.head}</h3>
              <p className="sk-para">Carried in the inventory from the archive’s tool record.</p>
            </>
          ) : null}
          {key === "quests" ? (
            <p className="sk-note">{PROJECTS.length} quests recorded · categories: {CATEGORIES.join(" · ")}</p>
          ) : null}
          {key === "journal" ? (
            <p className="sk-note">
              Ongoing entries: {TIMELINE.filter(isOngoing).length} · closed: {TIMELINE.filter((t) => !isOngoing(t)).length}
            </p>
          ) : null}
          {key === "skills" ? <p className="sk-note">{SKILLS.map((g) => `${g.label}: ${g.items.length}`).join(" · ")}</p> : null}
          {key === "attributes" ? (
            <p className="sk-note">Experience entries recorded: {EXPERIENCE.length}</p>
          ) : null}
        </aside>
      </div>
      {open ? <SkyrimDetail project={open} onClose={() => setOpen(null)} /> : null}
    </GameShell>
  );
}

/* Reuse the shared project detail overlay, themed for Skyrim. */
function SkyrimDetail({ project, onClose }: { project: SharedProject; onClose: () => void }) {
  return <ProjectDetail project={project} theme="skyrim" onClose={onClose} extra="QUEST LOG" />;
}
