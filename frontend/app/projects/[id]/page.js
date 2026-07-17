"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import AuthGuard from "@/components/AuthGuard";
import Navbar from "@/components/Navbar";
import TaskColumn from "@/components/TaskColumn";
import TaskModal from "@/components/TaskModal";
import ConfirmDialog from "@/components/ConfirmDialog";
import Button from "@/components/Button";
import { api, ApiClientError } from "@/lib/api";

const COLUMNS = [
  { status: "todo", label: "To Do" },
  { status: "in_progress", label: "In Progress" },
  { status: "completed", label: "Completed" },
];

function ProjectDetailContent() {
  const { id } = useParams();
  const router = useRouter();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [projectRes, tasksRes] = await Promise.all([
        api.getProject(id),
        api.listTasks(id),
      ]);
      setProject(projectRes.project);
      setTasks(tasksRes.tasks);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 404) {
        router.replace("/dashboard");
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    let list = tasks;
    if (statusFilter !== "all") list = list.filter((t) => t.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) => t.title.toLowerCase().includes(q) || (t.description || "").toLowerCase().includes(q)
      );
    }
    return list;
  }, [tasks, search, statusFilter]);

  const grouped = useMemo(() => {
    const map = { todo: [], in_progress: [], completed: [] };
    filtered.forEach((t) => map[t.status]?.push(t));
    return map;
  }, [filtered]);

  async function handleCreateOrEdit(form) {
    if (editing) {
      const res = await api.updateTask(id, editing.id, form);
      setTasks((prev) => prev.map((t) => (t.id === editing.id ? res.task : t)));
    } else {
      const res = await api.createTask(id, form);
      setTasks((prev) => [res.task, ...prev]);
    }
    setEditing(null);
  }

  async function handleDelete(task) {
    await api.deleteTask(id, task.id);
    setTasks((prev) => prev.filter((t) => t.id !== task.id));
  }

  async function handleStatusChange(task, status) {
    const previous = tasks;
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status } : t)));
    try {
      await api.updateTask(id, task.id, { status });
    } catch (err) {
      setTasks(previous);
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen bg-blueprint">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <Link href="/dashboard" className="mb-4 inline-block font-mono text-xs text-slate2 hover:text-ink">
          ← All projects
        </Link>

        {loading ? (
          <div className="py-20 text-center font-mono text-sm text-slate2">Loading project…</div>
        ) : (
          <>
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                  {project?.name}
                </h1>
                {project?.description && (
                  <p className="mt-1.5 max-w-xl text-sm text-slate2">{project.description}</p>
                )}
              </div>
              <Button
                variant="accent"
                onClick={() => {
                  setEditing(null);
                  setModalOpen(true);
                }}
              >
                + New task
              </Button>
            </div>

            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks…"
                className="w-full rounded-md border border-line bg-paper2 px-3 py-2 text-sm text-ink outline-none placeholder:text-slate2/50 focus:border-amber sm:w-64"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-md border border-line bg-paper2 px-3 py-2 text-sm text-ink outline-none placeholder:text-slate2/50 focus:border-amber sm:w-48"
              >
                <option value="all">All statuses</option>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            {error && (
              <div className="mb-6 rounded-md border border-rust/30 bg-rust/5 px-4 py-3 text-sm text-rust">
                {error}
              </div>
            )}

            {tasks.length === 0 ? (
              <div className="crosshair-corners rounded-lg border border-dashed border-line bg-surface/40 py-16 text-center">
                <p className="mb-3 text-sm text-slate2">No tasks yet. Break this project down into steps.</p>
                <Button variant="accent" onClick={() => setModalOpen(true)}>
                  + New task
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-6 sm:flex-row">
                {COLUMNS.map((col) => (
                  <TaskColumn
                    key={col.status}
                    status={col.status}
                    label={col.label}
                    tasks={grouped[col.status]}
                    onEdit={(t) => {
                      setEditing(t);
                      setModalOpen(true);
                    }}
                    onDelete={(t) => setDeleting(t)}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <TaskModal
        open={modalOpen}
        initial={editing}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSubmit={handleCreateOrEdit}
      />

      <ConfirmDialog
        open={!!deleting}
        title="Delete task?"
        message={`"${deleting?.title}" will be permanently removed.`}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && handleDelete(deleting)}
      />
    </div>
  );
}

export default function ProjectDetailPage() {
  return (
    <AuthGuard>
      <ProjectDetailContent />
    </AuthGuard>
  );
}
