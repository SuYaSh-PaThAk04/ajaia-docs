import { getSessionUser } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { getDocumentAccess, toDetail } from "@/lib/access";
import { isValidEmail, jsonError } from "@/lib/http";
import { Share } from "@/models/Share";
import { User } from "@/models/User";

export const runtime = "nodejs";

export async function POST(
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
    if (result.access !== "owner") {
      return jsonError("Only the owner can share this document.", 403);
    }

    const body = (await request.json()) as { email?: string };
    const email = body.email?.trim().toLowerCase() ?? "";
    if (!isValidEmail(email)) {
      return jsonError("Enter a valid email address.", 400);
    }
    if (email === user.email) {
      return jsonError("You already own this document.", 400);
    }

    const recipient = await User.findOne({ email });
    if (!recipient) {
      return jsonError("No user found with that email. Try bob@ajaia.demo or carol@ajaia.demo.", 404);
    }

    await Share.updateOne(
      { documentId: result.document._id, userId: recipient._id },
      { $setOnInsert: { role: "editor" } },
      { upsert: true },
    );

    return Response.json({ document: await toDetail(result.document, "owner") });
  } catch (error) {
    console.error(error);
    return jsonError("Unable to share document.", 500);
  }
}

export async function DELETE(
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
    if (result.access !== "owner") {
      return jsonError("Only the owner can change sharing.", 403);
    }

    const body = (await request.json()) as { email?: string };
    const email = body.email?.trim().toLowerCase() ?? "";
    if (!isValidEmail(email)) {
      return jsonError("Enter a valid email address.", 400);
    }

    const recipient = await User.findOne({ email });
    if (!recipient) return jsonError("No user found with that email.", 404);

    await Share.deleteOne({ documentId: result.document._id, userId: recipient._id });
    return Response.json({ document: await toDetail(result.document, "owner") });
  } catch (error) {
    console.error(error);
    return jsonError("Unable to update sharing.", 500);
  }
}
