import { STATUS_OPTIONS } from "@/components/StatusBadge";

function formatDate(d) {
  if (!d) return null;
  return new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const due = formatDate(task.dueDate);
  const overdue = task.dueDate && task.status !== "completed" && new Date(task.dueDate) < new Date().setHours(0, 0, 0, 0);

  return (
    <div className="group rounded-md border border-line bg-surface p-3.5 shadow-card transition-all hover:border-amber/30 hover:shadow-glow">
      <div className="mb-2 flex items-start justify-between gap-2">
        <button
          onClick={() => onEdit(task)}
          className="text-left text-sm font-medium text-ink hover:text-amber hover:underline"
        >
          {task.title}
        </button>
        <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={() => onEdit(task)}
            aria-label={`Edit ${task.title}`}
            className="rounded p-1 text-slate2 hover:bg-white/10 hover:text-ink"
          >
            ✎
          </button>
          <button
            onClick={() => onDelete(task)}
            aria-label={`Delete ${task.title}`}
            className="rounded p-1 text-slate2 hover:bg-rust/10 hover:text-rust"
          >
            ✕
          </button>
        </div>
      </div>

      {task.description && (
        <p className="mb-3 line-clamp-2 text-xs text-slate2">{task.description}</p>
      )}

      <div className="flex items-center justify-between gap-2">
        <select
          value={task.status}
          onChange={(e) => onStatusChange(task, e.target.value)}
          className="rounded border border-line bg-paper2 px-1.5 py-1 font-mono text-[10px] uppercase tracking-wide text-ink outline-none"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {due && (
          <span className={`font-mono text-[11px] ${overdue ? "text-rust" : "text-slate2"}`}>
            {overdue ? "Overdue " : ""}
            {due}
          </span>
        )}
      </div>
    </div>
  );
}
