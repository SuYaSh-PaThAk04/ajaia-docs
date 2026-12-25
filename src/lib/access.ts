import mongoose from "mongoose";
import { DocumentModel } from "@/models/Document";
import { Share } from "@/models/Share";
import { User } from "@/models/User";
import type { Collaborator, DocumentDetail, DocumentSummary, TipTapNode } from "@/lib/types";

export async function getDocumentAccess(documentId: string, userId: string) {
  if (!mongoose.isValidObjectId(documentId)) {
    return { status: 404 as const, error: "Document not found." };
  }

  const document = await DocumentModel.findById(documentId);
  if (!document) {
    return { status: 404 as const, error: "Document not found." };
  }

  if (document.ownerId.toString() === userId) {
    return { status: 200 as const, document, access: "owner" as const };
  }

  const share = await Share.findOne({ documentId: document._id, userId });
  if (!share) {
    return { status: 403 as const, error: "You do not have access to this document." };
  }

  return { status: 200 as const, document, access: "editor" as const };
}

async function ownerInfo(ownerId: mongoose.Types.ObjectId) {
  const owner = await User.findById(ownerId);
  return {
    ownerName: owner?.name ?? "Unknown",
    ownerEmail: owner?.email ?? "",
  };
}

export async function toSummary(
  document: {
    _id: mongoose.Types.ObjectId;
    title: string;
    ownerId: mongoose.Types.ObjectId;
    updatedAt?: Date;
    importedFrom?: string | null;
  },
  access: "owner" | "editor",
): Promise<DocumentSummary> {
  const owner = await ownerInfo(document.ownerId);
  return {
    id: document._id.toString(),
    title: document.title,
    ownerId: document.ownerId.toString(),
    ownerName: owner.ownerName,
    ownerEmail: owner.ownerEmail,
    updatedAt: (document.updatedAt ?? new Date()).toISOString(),
    importedFrom: document.importedFrom ?? null,
    access,
  };
}

export async function toDetail(
  document: {
    _id: mongoose.Types.ObjectId;
    title: string;
    ownerId: mongoose.Types.ObjectId;
    updatedAt?: Date;
    importedFrom?: string | null;
    content: unknown;
  },
  access: "owner" | "editor",
): Promise<DocumentDetail> {
  const summary = await toSummary(document, access);
  const shares = await Share.find({ documentId: document._id });
  const collaborators: Collaborator[] = [];

  for (const share of shares) {
    const user = await User.findById(share.userId);
    if (!user) continue;
    collaborators.push({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    });
  }

  return {
    ...summary,
    content: document.content as TipTapNode,
    collaborators,
  };
}
