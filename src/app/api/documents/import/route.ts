import { getSessionUser } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { toSummary } from "@/lib/access";
import { jsonError } from "@/lib/http";
import { assertSupportedUpload, fileToDocumentContent, titleFromFilename } from "@/lib/import-file";
import { DocumentModel } from "@/models/Document";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return jsonError("Not signed in.", 401);

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return jsonError("Choose a file to import.", 400);
    }

    assertSupportedUpload(file.name, file.size);
    const buffer = Buffer.from(await file.arrayBuffer());
    const content = await fileToDocumentContent(file.name, buffer);

    await connectDb();
    const document = await DocumentModel.create({
      title: titleFromFilename(file.name),
      content,
      ownerId: user.id,
      importedFrom: file.name,
    });

    return Response.json({ document: await toSummary(document, "owner") }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to import file.";
    const status = message.includes("Unsupported") || message.includes("too large") ? 400 : 500;
    if (status === 500) console.error(error);
    return jsonError(message, status);
  }
}
