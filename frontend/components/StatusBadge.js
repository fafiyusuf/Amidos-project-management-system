const CONFIG = {
  todo: { label: "To Do", classes: "bg-slate2/10 text-slate2 border-slate2/30" },
  in_progress: { label: "In Progress", classes: "bg-amber/15 text-amber border-amber/40 shadow-[0_0_12px_-4px_rgba(242,169,59,0.6)]" },
  completed: { label: "Completed", classes: "bg-teal/15 text-teal border-teal/40 shadow-[0_0_12px_-4px_rgba(62,207,192,0.6)]" },
};

export default function StatusBadge({ status }) {
  const cfg = CONFIG[status] || CONFIG.todo;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wide ${cfg.classes}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {cfg.label}
    </span>
  );
}

export const STATUS_OPTIONS = [
  { value: "todo", label: "To Do" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];
