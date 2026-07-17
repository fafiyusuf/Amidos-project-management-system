import Link from "next/link";

export default function ProjectCard({ project, onEdit, onDelete }) {
  const pct =
    project.taskCount > 0 ? Math.round((project.completedCount / project.taskCount) * 100) : 0;

  return (
    <div className="crosshair-corners group relative flex flex-col justify-between rounded-lg border border-line bg-surface p-5 text-ink shadow-card transition-all hover:-translate-y-0.5 hover:border-amber/40 hover:shadow-glow">
      <div>
        <div className="mb-2 flex items-start justify-between gap-2">
          <Link href={`/projects/${project.id}`} className="font-display text-base font-semibold hover:text-amber hover:underline">
            {project.name}
          </Link>
          <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <button
              onClick={() => onEdit(project)}
              aria-label={`Edit ${project.name}`}
              className="rounded p-1 text-slate2 hover:bg-white/10 hover:text-ink"
            >
              ✎
            </button>
            <button
              onClick={() => onDelete(project)}
              aria-label={`Delete ${project.name}`}
              className="rounded p-1 text-slate2 hover:bg-rust/10 hover:text-rust"
            >
              ✕
            </button>
          </div>
        </div>
        <p className="mb-4 line-clamp-2 text-sm text-slate2">
          {project.description || "No description yet."}
        </p>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] uppercase tracking-wide text-slate2">
          <span>
            {project.completedCount || 0} / {project.taskCount || 0} tasks
          </span>
          <span>{pct}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper2">
          <div
            className="h-full rounded-full bg-teal shadow-[0_0_8px_0_rgba(62,207,192,0.7)] transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
