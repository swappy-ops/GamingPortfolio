import { PERSONAL, STATUS_NOTE, type SharedProject } from "../data/portfolio";

/**
 * Shared detail overlay used by every game interface to present one project.
 * Content is identical across games — only the theme class changes — so a
 * project stays the same project everywhere.
 */
export function ProjectDetail({
  project,
  theme,
  onClose,
  extra,
}: {
  project: SharedProject;
  theme: string;
  onClose: () => void;
  /** Game-flavoured line above the facts, e.g. "QUEST LOG" or "MISSION REPORT". */
  extra?: string;
}) {
  return (
    <div className={`pd pd-${theme}`} role="dialog" aria-label={project.title}>
      <div className="pd-backdrop" onClick={onClose} />
      <div className="pd-panel">
        <button className="pd-close" onClick={onClose} aria-label="Close details">
          ✕
        </button>
        {extra ? <div className="pd-kind">{extra}</div> : null}
        <h2 className="pd-title">{project.title}</h2>
        <div className="pd-meta">
          <span>{project.category}</span>
          <span>{project.date ?? project.year}</span>
          {project.badge ? <span className="pd-badge">{project.badge}</span> : null}
        </div>
        {project.status ? <p className="pd-status">{STATUS_NOTE[project.status]}</p> : null}
        <div className="pd-scroll">
          {project.paragraphs.map((p, i) => (
            <p key={i} className="pd-para">
              {p}
            </p>
          ))}
          {project.facts.length ? (
            <dl className="pd-facts">
              {project.facts.map((f) => (
                <div key={f.label} className="pd-fact">
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {project.links.length ? (
            <div className="pd-links">
              {project.links.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
                  {l.label} ↗
                </a>
              ))}
            </div>
          ) : null}
          {project.related.length ? (
            <div className="pd-related">
              <span className="pd-rel-label">Connections in the archive:</span>
              {project.related.map((r) => (
                <span key={r.id} className="pd-rel">
                  {r.title}
                </span>
              ))}
            </div>
          ) : null}
        </div>
        <div className="pd-foot">
          Source of truth: {PERSONAL.name} archive · {PERSONAL.location}
        </div>
      </div>
    </div>
  );
}
