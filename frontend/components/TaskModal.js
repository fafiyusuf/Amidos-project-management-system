"use client";

import { useState, useEffect } from "react";
import Modal from "@/components/Modal";
import Field from "@/components/Field";
import Button from "@/components/Button";
import { STATUS_OPTIONS } from "@/components/StatusBadge";

export default function TaskModal({ open, onClose, onSubmit, initial }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "todo",
    dueDate: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({
        title: initial?.title || "",
        description: initial?.description || "",
        status: initial?.status || "todo",
        dueDate: initial?.dueDate ? initial.dueDate.slice(0, 10) : "",
      });
      setError("");
    }
  }, [open, initial]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSubmit({ ...form, dueDate: form.dueDate || null });
      onClose();
    } catch (err) {
      setError(err.message || "Could not save task");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? "Edit task" : "New task"}>
      <form onSubmit={handleSubmit}>
        <Field label="Title">
          <input
            autoFocus
            required
            maxLength={200}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full rounded-md border border-line bg-paper2 px-3 py-2 text-sm text-ink outline-none placeholder:text-slate2/50 focus:border-amber"
            placeholder="Set up webhook signature verification"
          />
        </Field>
        <Field label="Description" hint="Optional">
          <textarea
            rows={3}
            maxLength={5000}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full resize-none rounded-md border border-line bg-paper2 px-3 py-2 text-sm text-ink outline-none placeholder:text-slate2/50 focus:border-amber"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Status">
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full rounded-md border border-line bg-paper2 px-3 py-2 text-sm text-ink outline-none placeholder:text-slate2/50 focus:border-amber"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Due date" hint="Optional">
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              className="w-full rounded-md border border-line bg-paper2 px-3 py-2 text-sm text-ink outline-none placeholder:text-slate2/50 focus:border-amber"
            />
          </Field>
        </div>

        {error && (
          <div className="mb-4 mt-2 rounded-md border border-rust/30 bg-rust/5 px-3 py-2 text-sm text-rust">
            {error}
          </div>
        )}

        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="accent" disabled={saving}>
            {saving ? "Saving…" : initial ? "Save changes" : "Create task"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
