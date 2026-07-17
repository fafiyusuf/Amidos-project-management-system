import TaskCard from "@/components/TaskCard";

const COLUMN_STYLES = {
  todo: "border-t-slate2",
  in_progress: "border-t-amber",
  completed: "border-t-teal",
};

export default function TaskColumn({ status, label, tasks, onEdit, onDelete, onStatusChange }) {
  return (
    <div className="flex min-w-[280px] flex-1 flex-col">
      <div className={`mb-3 flex items-center justify-between border-t-2 pt-2.5 ${COLUMN_STYLES[status]}`}>
        <h3 className="font-mono text-xs uppercase tracking-wide text-ink">{label}</h3>
        <span className="rounded-full bg-paper2 px-2 py-0.5 font-mono text-[11px] text-slate2">
          {tasks.length}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2.5">
        {tasks.length === 0 ? (
          <div className="rounded-md border border-dashed border-line py-6 text-center font-mono text-[11px] text-slate2">
            Nothing here
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={onEdit}
              onDelete={onDelete}
              onStatusChange={onStatusChange}
            />
          ))
        )}
      </div>
    </div>
  );
}
