import { getSessionUser } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { toSummary } from "@/lib/access";
import { EMPTY_DOC } from "@/lib/constants";
import { jsonError, normalizeTitle } from "@/lib/http";
import { DocumentModel } from "@/models/Document";
import { Share } from "@/models/Share";

export const runtime = "nodejs";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return jsonError("Not signed in.", 401);

  try {
    await connectDb();
    const ownedDocs = await DocumentModel.find({ ownerId: user.id }).sort({ updatedAt: -1 });
    const shares = await Share.find({ userId: user.id });
    const sharedIds = shares.map((share) => share.documentId);
    const sharedDocs = await DocumentModel.find({ _id: { $in: sharedIds } }).sort({ updatedAt: -1 });

    const owned = await Promise.all(ownedDocs.map((doc) => toSummary(doc, "owner")));
    const shared = await Promise.all(sharedDocs.map((doc) => toSummary(doc, "editor")));

    return Response.json({ owned, shared });
  } catch (error) {
    console.error(error);
    return jsonError("Unable to load documents.", 500);
  }
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return jsonError("Not signed in.", 401);

  try {
    const body = (await request.json().catch(() => ({}))) as { title?: string };
    const title = normalizeTitle(body.title) ?? "Untitled document";

    await connectDb();
    const document = await DocumentModel.create({
      title,
      content: EMPTY_DOC,
      ownerId: user.id,
    });

    return Response.json({ document: await toSummary(document, "owner") }, { status: 201 });
  } catch (error) {
    console.error(error);
    return jsonError("Unable to create document.", 500);
  }
}
