"use client";

import { useState, useEffect } from "react";
import Modal from "@/components/Modal";
import Field from "@/components/Field";
import Button from "@/components/Button";

export default function ProjectModal({ open, onClose, onSubmit, initial }) {
  const [form, setForm] = useState({ name: "", description: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({ name: initial?.name || "", description: initial?.description || "" });
      setError("");
    }
  }, [open, initial]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSubmit(form);
      onClose();
    } catch (err) {
      setError(err.message || "Could not save project");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? "Edit project" : "New project"}>
      <form onSubmit={handleSubmit}>
        <Field label="Project name">
          <input
            autoFocus
            required
            maxLength={150}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-md border border-line bg-paper2 px-3 py-2 text-sm text-ink outline-none placeholder:text-slate2/50 focus:border-amber"
            placeholder="Warehouse Route Optimization"
          />
        </Field>
        <Field label="Description" hint="Optional — what is this project about?">
          <textarea
            rows={3}
            maxLength={5000}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full resize-none rounded-md border border-line bg-paper2 px-3 py-2 text-sm text-ink outline-none placeholder:text-slate2/50 focus:border-amber"
            placeholder="A short summary of the goal and scope."
          />
        </Field>

        {error && (
          <div className="mb-4 rounded-md border border-rust/30 bg-rust/5 px-3 py-2 text-sm text-rust">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="accent" disabled={saving}>
            {saving ? "Saving…" : initial ? "Save changes" : "Create project"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
