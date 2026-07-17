"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Field from "@/components/Field";
import Button from "@/components/Button";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email, form.password);
      router.push("/dashboard");
    } catch (err) {
      setError(err.message || "Could not sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-blueprint px-4">
      <div className="crosshair-corners w-full max-w-sm rounded-lg border border-line bg-paper p-8 text-ink shadow-sm">
        <div className="mb-8">
          <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-sm border-2 border-ink font-display text-sm font-bold">
            D
          </span>
          <h1 className="font-display text-2xl font-semibold">Welcome back</h1>
          <p className="mt-1 text-sm text-slate2">Sign in to pick up where you left off.</p>
        </div>

        <form onSubmit={onSubmit}>
          <Field label="Email">
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-ink"
              placeholder="you@company.com"
            />
          </Field>
          <Field label="Password">
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-ink"
              placeholder="••••••••"
            />
          </Field>

          {error && (
            <div className="mb-4 rounded-md border border-rust/30 bg-rust/5 px-3 py-2 text-sm text-rust">
              {error}
            </div>
          )}

          <Button type="submit" variant="accent" className="w-full" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate2">
          No account yet?{" "}
          <Link href="/register" className="font-medium text-ink underline underline-offset-2">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
