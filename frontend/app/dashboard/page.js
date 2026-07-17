"use client";

import { useEffect, useState, useMemo } from "react";
import AuthGuard from "@/components/AuthGuard";
import Navbar from "@/components/Navbar";
import ProjectCard from "@/components/ProjectCard";
import ProjectModal from "@/components/ProjectModal";
import ConfirmDialog from "@/components/ConfirmDialog";
import Button from "@/components/Button";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

function DashboardContent() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await api.listProjects();
      setProjects(res.projects);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return projects;
    const q = search.toLowerCase();
    return projects.filter(
      (p) => p.name.toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q)
    );
  }, [projects, search]);

  async function handleCreateOrEdit(form) {
    if (editing) {
      const res = await api.updateProject(editing.id, form);
      setProjects((prev) => prev.map((p) => (p.id === editing.id ? { ...p, ...res.project } : p)));
    } else {
      const res = await api.createProject(form);
      setProjects((prev) => [{ ...res.project, taskCount: 0, completedCount: 0 }, ...prev]);
    }
    setEditing(null);
  }

  async function handleDelete(project) {
    await api.deleteProject(project.id);
    setProjects((prev) => prev.filter((p) => p.id !== project.id));
  }

  const firstName = user?.name?.split(" ")[0];

  return (
    <div className="min-h-screen bg-blueprint">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-1 font-mono text-xs uppercase tracking-wide text-slate2">Workspace</p>
            <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
              {firstName ? `${firstName}'s projects` : "Your projects"}
            </h1>
          </div>
          <Button
            variant="accent"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            + New project
          </Button>
        </div>

        <div className="mb-6">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by name or description…"
            className="w-full max-w-sm rounded-md border border-line bg-paper2 px-3 py-2 text-sm text-ink outline-none placeholder:text-slate2/50 focus:border-amber sm:w-80"
          />
        </div>

        {error && (
          <div className="mb-6 rounded-md border border-rust/30 bg-rust/5 px-4 py-3 text-sm text-rust">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center font-mono text-sm text-slate2">Loading projects…</div>
        ) : filtered.length === 0 ? (
          <div className="crosshair-corners rounded-lg border border-dashed border-line bg-surface/40 py-16 text-center">
            <p className="mb-3 text-sm text-slate2">
              {projects.length === 0
                ? "No projects yet. Start by creating your first one."
                : "No projects match your search."}
            </p>
            {projects.length === 0 && (
              <Button variant="accent" onClick={() => setModalOpen(true)}>
                + New project
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onEdit={(p) => {
                  setEditing(p);
                  setModalOpen(true);
                }}
                onDelete={(p) => setDeleting(p)}
              />
            ))}
          </div>
        )}
      </main>

      <ProjectModal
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
        title="Delete project?"
        message={`"${deleting?.name}" and all of its tasks will be permanently removed. This can't be undone.`}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && handleDelete(deleting)}
      />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  );
}
