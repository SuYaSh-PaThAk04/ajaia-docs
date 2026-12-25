"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { AppHeader } from "@/components/AppHeader";
import { EditorToolbar } from "@/components/EditorToolbar";
import { ShareDialog } from "@/components/ShareDialog";
import { api } from "@/lib/client";
import type { DocumentDetail, SessionUser, TipTapNode } from "@/lib/types";

export function DocumentWorkspace({
  user,
  documentId,
}: {
  user: SessionUser;
  documentId: string;
}) {
  const [document, setDocument] = useState<DocumentDetail | null>(null);
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("Loading...");
  const [error, setError] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  const saveTimer = useRef<number | null>(null);
  const latestContent = useRef<TipTapNode | null>(null);
  const titleRef = useRef(title);
  const documentRef = useRef<DocumentDetail | null>(null);

  useEffect(() => {
    titleRef.current = title;
  }, [title]);

  useEffect(() => {
    documentRef.current = document;
  }, [document]);

  async function save() {
    const current = documentRef.current;
    if (!current) return;
    const nextTitle = titleRef.current.trim() || current.title;
    setStatus("Saving...");
    try {
      const data = await api<{ document: DocumentDetail }>(`/api/documents/${documentId}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: nextTitle,
          content: latestContent.current ?? current.content,
        }),
      });
      setDocument(data.document);
      setStatus("Saved");
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save.");
      setStatus("Save failed");
    }
  }

  const saveRef = useRef(save);
  const scheduleSaveRef = useRef<() => void>(() => undefined);

  function scheduleSave() {
    setStatus("Unsaved changes");
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      void saveRef.current();
    }, 700);
  }

  useEffect(() => {
    saveRef.current = save;
    scheduleSaveRef.current = scheduleSave;
  });

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit],
    content: { type: "doc", content: [{ type: "paragraph" }] },
    editorProps: {
      attributes: {
        class: "min-h-[70vh]",
      },
    },
    onUpdate: ({ editor: current }) => {
      latestContent.current = current.getJSON() as TipTapNode;
      scheduleSaveRef.current();
    },
  });

  const accessLabel = useMemo(() => {
    if (!document) return "";
    return document.access === "owner" ? "You own this document" : `Shared by ${document.ownerName}`;
  }, [document]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setError("");
      try {
        const data = await api<{ document: DocumentDetail }>(`/api/documents/${documentId}`);
        if (cancelled) return;
        setDocument(data.document);
        setTitle(data.document.title);
        latestContent.current = data.document.content;
        editor?.commands.setContent(data.document.content);
        setStatus("Saved");
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Unable to open document.");
        setStatus("Unavailable");
      }
    }

    if (editor) void load();
    return () => {
      cancelled = true;
    };
  }, [documentId, editor]);

  if (error && !document) {
    return (
      <div className="min-h-screen">
        <AppHeader user={user} />
        <main className="mx-auto max-w-3xl px-4 py-16">
          <h1 className="text-2xl font-semibold">Cannot open this document</h1>
          <p className="mt-3 text-red-700">{error}</p>
          <Link href="/dashboard" className="mt-6 inline-block text-teal-800 hover:underline">
            Back to documents
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <AppHeader user={user} />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Link href="/dashboard" className="text-sm text-teal-800 hover:underline">
            ← All documents
          </Link>
          <div className="flex items-center gap-3 text-sm text-stone-500">
            <span>{accessLabel}</span>
            <span>{status}</span>
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="rounded-md border border-stone-300 bg-white px-3 py-1.5 text-stone-800 hover:bg-stone-50"
            >
              Share
            </button>
          </div>
        </div>

        {document?.importedFrom ? (
          <p className="mb-3 text-sm text-stone-500">Imported from {document.importedFrom}</p>
        ) : null}

        <input
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            scheduleSave();
          }}
          onBlur={() => {
            if (!title.trim()) setTitle(document?.title ?? "Untitled document");
          }}
          className="mb-4 w-full border-0 bg-transparent text-3xl font-semibold outline-none"
          aria-label="Document title"
        />

        <EditorToolbar editor={editor} />
        <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--paper)] px-6 py-8 shadow-sm">
          <EditorContent editor={editor} />
        </div>
        {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
      </main>
      {shareOpen && document ? (
        <ShareDialog
          document={document}
          onClose={() => setShareOpen(false)}
          onUpdated={(next) => setDocument(next)}
        />
      ) : null}
    </div>
  );
}
