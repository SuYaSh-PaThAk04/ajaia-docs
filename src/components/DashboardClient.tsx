"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { api } from "@/lib/client";
import type { DocumentSummary, SessionUser } from "@/lib/types";

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

function DocumentList({
  title,
  empty,
  documents,
  onOpen,
  onDelete,
}: {
  title: string;
  empty: string;
  documents: DocumentSummary[];
  onOpen: (id: string) => void;
  onDelete?: (id: string) => void;
}) {
  return (
    <section className="rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-5">
      <h2 className="text-lg font-semibold">{title}</h2>
      {documents.length === 0 ? (
        <p className="mt-4 text-sm text-stone-500">{empty}</p>
      ) : (
        <ul className="mt-4 divide-y divide-[var(--line)]">
          {documents.map((document) => (
            <li key={document.id} className="flex items-center justify-between gap-3 py-3">
              <button type="button" onClick={() => onOpen(document.id)} className="min-w-0 text-left">
                <div className="truncate font-medium">{document.title}</div>
                <div className="text-xs text-stone-500">
                  {document.access === "owner" ? "Owned by you" : `Shared by ${document.ownerName}`}
                  {" · "}
                  Updated {formatDate(document.updatedAt)}
                  {document.importedFrom ? ` · Imported from ${document.importedFrom}` : ""}
                </div>
              </button>
              {onDelete ? (
                <button
                  type="button"
                  onClick={() => onDelete(document.id)}
                  className="text-sm text-red-700 hover:underline"
                >
                  Delete
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function DashboardClient({ user }: { user: SessionUser }) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [owned, setOwned] = useState<DocumentSummary[]>([]);
  const [shared, setShared] = useState<DocumentSummary[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  async function load(showSpinner = true) {
    if (showSpinner) setLoading(true);
    setError("");
    try {
      const data = await api<{ owned: DocumentSummary[]; shared: DocumentSummary[] }>("/api/documents");
      setOwned(data.owned);
      setShared(data.shared);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load documents.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    api<{ owned: DocumentSummary[]; shared: DocumentSummary[] }>("/api/documents")
      .then((data) => {
        if (cancelled) return;
        setOwned(data.owned);
        setShared(data.shared);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Unable to load documents.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function createDocument() {
    setBusy(true);
    setError("");
    try {
      const data = await api<{ document: DocumentSummary }>("/api/documents", {
        method: "POST",
        body: JSON.stringify({ title: "Untitled document" }),
      });
      router.push(`/documents/${data.document.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create document.");
      setBusy(false);
    }
  }

  async function importFile(file: File) {
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const data = await api<{ document: DocumentSummary }>("/api/documents/import", {
        method: "POST",
        body: form,
      });
      router.push(`/documents/${data.document.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to import file.");
      setBusy(false);
    }
  }

  async function deleteDocument(id: string) {
    if (!confirm("Delete this document? This cannot be undone.")) return;
    setError("");
    try {
      await api(`/api/documents/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete document.");
    }
  }

  return (
    <div className="min-h-screen">
      <AppHeader user={user} />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Your documents</h1>
            <p className="mt-2 text-stone-600">
              Create a draft, import a .txt, .md, or .docx file, or open something shared with you.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={createDocument}
              className="rounded-md bg-teal-800 px-4 py-2 text-white hover:bg-teal-900 disabled:opacity-60"
            >
              New document
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => fileInput.current?.click()}
              className="rounded-md border border-stone-300 bg-white px-4 py-2 hover:bg-stone-50 disabled:opacity-60"
            >
              Upload file
            </button>
            <input
              ref={fileInput}
              type="file"
              accept=".txt,.md,.docx,text/plain,text/markdown,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void importFile(file);
                event.target.value = "";
              }}
            />
          </div>
        </div>

        <p className="mt-3 text-sm text-stone-500">
          Supported uploads: .txt, .md, and .docx up to 2 MB. Other file types are rejected. Sample
          files:{" "}
          <a className="text-teal-800 hover:underline" href="/samples/team-brief.md">
            team-brief.md
          </a>
          {" · "}
          <a className="text-teal-800 hover:underline" href="/samples/meeting-notes.txt">
            meeting-notes.txt
          </a>
        </p>
        {error ? <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
        {loading ? <p className="mt-8 text-stone-500">Loading documents...</p> : null}

        {!loading ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <DocumentList
              title="Owned by me"
              empty="You have not created any documents yet."
              documents={owned}
              onOpen={(id) => router.push(`/documents/${id}`)}
              onDelete={deleteDocument}
            />
            <DocumentList
              title="Shared with me"
              empty="No documents have been shared with you yet."
              documents={shared}
              onOpen={(id) => router.push(`/documents/${id}`)}
            />
          </div>
        ) : null}
      </main>
    </div>
  );
}
