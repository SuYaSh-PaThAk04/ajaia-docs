import { getSessionUser } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { getDocumentAccess, toDetail } from "@/lib/access";
import { jsonError, normalizeTitle } from "@/lib/http";
import { DocumentModel } from "@/models/Document";
import { Share } from "@/models/Share";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) return jsonError("Not signed in.", 401);

  try {
    const { id } = await ctx.params;
    await connectDb();
    const result = await getDocumentAccess(id, user.id);
    if (result.status !== 200) return jsonError(result.error, result.status);
    return Response.json({ document: await toDetail(result.document, result.access) });
  } catch (error) {
    console.error(error);
    return jsonError("Unable to open document.", 500);
  }
}

export async function PATCH(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) return jsonError("Not signed in.", 401);

  try {
    const { id } = await ctx.params;
    await connectDb();
    const result = await getDocumentAccess(id, user.id);
    if (result.status !== 200) return jsonError(result.error, result.status);

    const body = (await request.json()) as { title?: string; content?: unknown };
    const updates: { title?: string; content?: unknown } = {};

    if (body.title !== undefined) {
      const title = normalizeTitle(body.title);
      if (!title) return jsonError("Title must be between 1 and 120 characters.", 400);
      updates.title = title;
    }

    if (body.content !== undefined) {
      if (!body.content || typeof body.content !== "object") {
        return jsonError("Document content is invalid.", 400);
      }
      updates.content = body.content;
    }

    if (!updates.title && updates.content === undefined) {
      return jsonError("Nothing to update.", 400);
    }

    const document = await DocumentModel.findByIdAndUpdate(id, updates, { returnDocument: "after" });
    if (!document) return jsonError("Document not found.", 404);
    return Response.json({ document: await toDetail(document, result.access) });
  } catch (error) {
    console.error(error);
    return jsonError("Unable to save document.", 500);
  }
}

export async function DELETE(
  _request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) return jsonError("Not signed in.", 401);

  try {
    const { id } = await ctx.params;
    await connectDb();
    const result = await getDocumentAccess(id, user.id);
    if (result.status !== 200) return jsonError(result.error, result.status);
    if (result.access !== "owner") {
      return jsonError("Only the owner can delete this document.", 403);
    }

    await Share.deleteMany({ documentId: id });
    await DocumentModel.findByIdAndDelete(id);
    return Response.json({ ok: true });
  } catch (error) {
    console.error(error);
    return jsonError("Unable to delete document.", 500);
  }
}
