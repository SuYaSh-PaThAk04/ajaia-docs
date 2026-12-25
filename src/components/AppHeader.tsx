"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { SessionUser } from "@/lib/types";
import { api } from "@/lib/client";

export function AppHeader({ user }: { user: SessionUser }) {
  const router = useRouter();

  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="border-b border-[var(--line)] bg-[var(--paper)]">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/dashboard" className="text-lg font-semibold tracking-tight text-teal-800">
          Ajaia Docs
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <div className="text-right">
            <div className="font-medium">{user.name}</div>
            <div className="text-stone-500">{user.email}</div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-md border border-stone-300 px-3 py-1.5 hover:bg-stone-100"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
