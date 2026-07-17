"use client";

import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <header className="border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-amber font-display text-xs font-bold text-paper shadow-[0_0_16px_-4px_rgba(242,169,59,0.8)]">
            A
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-ink">Amidos</span>
        </Link>

        {user && (
          <div className="flex items-center gap-4">
            <span className="hidden font-mono text-xs text-slate2 sm:inline">{user.email}</span>
            <button
              onClick={() => {
                logout();
                router.replace("/login");
              }}
              className="rounded-md border border-line px-3 py-1.5 text-sm text-ink hover:bg-white/5"
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
