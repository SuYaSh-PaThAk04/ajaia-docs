import path from "node:path";
import { generateJSON } from "@tiptap/html/server";
import StarterKit from "@tiptap/starter-kit";
import { marked } from "marked";
import mammoth from "mammoth";
import { ALLOWED_UPLOAD_EXTENSIONS, EMPTY_DOC, MAX_UPLOAD_BYTES } from "@/lib/constants";
import type { TipTapNode } from "@/lib/types";

const extensions = [StarterKit];

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function textToHtml(text: string) {
  const blocks = text.replaceAll("\r\n", "\n").split(/\n{2,}/);
  if (blocks.length === 0) return "<p></p>";
  return blocks
    .map((block) => `<p>${escapeHtml(block).replaceAll("\n", "<br>")}</p>`)
    .join("");
}

function htmlToDoc(html: string): TipTapNode {
  const json = generateJSON(html || "<p></p>", extensions) as TipTapNode;
  if (!json?.type) return EMPTY_DOC;
  return json;
}

export function getUploadExtension(filename: string) {
  return path.extname(filename).toLowerCase();
}

export function assertSupportedUpload(filename: string, size: number) {
  const extension = getUploadExtension(filename);
  if (!ALLOWED_UPLOAD_EXTENSIONS.includes(extension as (typeof ALLOWED_UPLOAD_EXTENSIONS)[number])) {
    throw new Error("Unsupported file type. Upload a .txt, .md, or .docx file.");
  }
  if (size > MAX_UPLOAD_BYTES) {
    throw new Error("File is too large. Maximum size is 2 MB.");
  }
  return extension;
}

export async function fileToDocumentContent(filename: string, buffer: Buffer): Promise<TipTapNode> {
  const extension = getUploadExtension(filename);

  if (extension === ".txt") {
    return htmlToDoc(textToHtml(buffer.toString("utf8")));
  }

  if (extension === ".md") {
    const html = await marked.parse(buffer.toString("utf8"));
    return htmlToDoc(html);
  }

  if (extension === ".docx") {
    const result = await mammoth.convertToHtml({ buffer });
    return htmlToDoc(result.value);
  }

  throw new Error("Unsupported file type. Upload a .txt, .md, or .docx file.");
}

export function titleFromFilename(filename: string) {
  const base = path.basename(filename, path.extname(filename)).trim();
  return base.slice(0, 120) || "Imported document";
}
