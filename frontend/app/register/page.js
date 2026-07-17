"use client";

import Button from "@/components/Button";
import Field from "@/components/Field";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      router.push("/dashboard");
    } catch (err) {
      setError(err.message || "Could not create your account");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-blueprint px-4">
      <div className="crosshair-corners w-full max-w-sm rounded-lg border border-line bg-surface p-8 text-ink shadow-glow">
        <div className="mb-8">
          <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-sm bg-amber font-display text-sm font-bold text-paper shadow-[0_0_16px_-4px_rgba(242,169,59,0.8)]">
            A
          </span>
          <h1 className="font-display text-2xl font-semibold">Set up your workspace</h1>
          <p className="mt-1 text-sm text-slate2">Takes less than a minute.</p>
        </div>

        <form onSubmit={onSubmit}>
          <Field label="Full name">
            <input
              type="text"
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-md border border-line bg-paper2 px-3 py-2 text-sm text-ink outline-none placeholder:text-slate2/50 focus:border-amber"
              placeholder="Fafi Abdi"
            />
          </Field>
          <Field label="Email">
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-md border border-line bg-paper2 px-3 py-2 text-sm text-ink outline-none placeholder:text-slate2/50 focus:border-amber"
              placeholder="you@company.com"
            />
          </Field>
          <Field label="Password" hint="At least 8 characters">
            <input
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-md border border-line bg-paper2 px-3 py-2 text-sm text-ink outline-none placeholder:text-slate2/50 focus:border-amber"
              placeholder="••••••••"
            />
          </Field>

          {error && (
            <div className="mb-4 rounded-md border border-rust/30 bg-rust/5 px-3 py-2 text-sm text-rust">
              {error}
            </div>
          )}

          <Button type="submit" variant="accent" className="w-full" disabled={loading}>
            {loading ? "Creating account…" : "Create account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate2">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-ink underline underline-offset-2">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
