"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/client";
import type { DocumentDetail } from "@/lib/types";

export function ShareDialog({
  document,
  onClose,
  onUpdated,
}: {
  document: DocumentDetail;
  onClose: () => void;
  onUpdated: (document: DocumentDetail) => void;
}) {
  const [email, setEmail] = useState("bob@ajaia.demo");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function share(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await api<{ document: DocumentDetail }>(`/api/documents/${document.id}/share`, {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      onUpdated(data.document);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to share.");
    } finally {
      setBusy(false);
    }
  }

  async function revoke(collaboratorEmail: string) {
    setBusy(true);
    setError("");
    try {
      const data = await api<{ document: DocumentDetail }>(`/api/documents/${document.id}/share`, {
        method: "DELETE",
        body: JSON.stringify({ email: collaboratorEmail }),
      });
      onUpdated(data.document);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to remove access.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/30 p-4">
      <div className="w-full max-w-md rounded-2xl bg-[var(--paper)] p-5 shadow-lg">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Share document</h2>
          <button type="button" onClick={onClose} className="text-sm text-stone-500 hover:underline">
            Close
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          Grant another seeded user edit access by email. They will see this under Shared with me.
        </p>
        {document.access === "owner" ? (
          <form onSubmit={share} className="mt-4 flex gap-2">
            <input
              className="flex-1 rounded-md border border-stone-300 px-3 py-2 text-sm"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="bob@ajaia.demo"
            />
            <button
              type="submit"
              disabled={busy}
              className="rounded-md bg-teal-800 px-3 py-2 text-sm text-white disabled:opacity-60"
            >
              Share
            </button>
          </form>
        ) : (
          <p className="mt-4 text-sm text-stone-600">Only the owner can change sharing.</p>
        )}
        {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
        <div className="mt-4">
          <p className="text-sm font-medium">People with access</p>
          <ul className="mt-2 space-y-2 text-sm">
            <li>
              {document.ownerName} · {document.ownerEmail} · Owner
            </li>
            {document.collaborators.map((person) => (
              <li key={person.id} className="flex items-center justify-between gap-2">
                <span>
                  {person.name} · {person.email} · Can edit
                </span>
                {document.access === "owner" ? (
                  <button
                    type="button"
                    onClick={() => revoke(person.email)}
                    className="text-red-700 hover:underline"
                  >
                    Remove
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
