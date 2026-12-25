"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { DEMO_PASSWORD, SEEDED_USERS } from "@/lib/constants";
import { api } from "@/lib/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("alice@ajaia.demo");
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center gap-8 px-4 py-10 md:flex-row md:items-center">
      <section className="flex-1">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-teal-800">Ajaia Docs</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Write together, without the clutter.</h1>
        <p className="mt-4 max-w-xl text-stone-600">
          Create a document, format it, import a file, and share it with a teammate. This demo uses
          seeded accounts so reviewers can try the sharing flow immediately.
        </p>
        <div className="mt-6 rounded-xl border border-[var(--line)] bg-[var(--paper)] p-4">
          <p className="text-sm font-medium">Demo accounts</p>
          <p className="mt-1 text-sm text-stone-500">Password for every account: {DEMO_PASSWORD}</p>
          <ul className="mt-3 space-y-2 text-sm">
            {SEEDED_USERS.map((user) => (
              <li key={user.email}>
                <button
                  type="button"
                  className="text-left text-teal-800 hover:underline"
                  onClick={() => {
                    setEmail(user.email);
                    setPassword(DEMO_PASSWORD);
                  }}
                >
                  {user.name} · {user.email}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-6 shadow-sm"
      >
        <h2 className="text-xl font-semibold">Sign in</h2>
        <label className="mt-5 block text-sm font-medium">
          Email
          <input
            className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            type="email"
            required
          />
        </label>
        <label className="mt-4 block text-sm font-medium">
          Password
          <input
            className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            type="password"
            required
          />
        </label>
        {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="mt-5 w-full rounded-md bg-teal-800 px-4 py-2.5 font-medium text-white hover:bg-teal-900 disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </main>
  );
}
