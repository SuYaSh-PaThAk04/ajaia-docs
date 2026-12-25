import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { DocumentWorkspace } from "@/components/DocumentWorkspace";

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const { id } = await params;
  return <DocumentWorkspace user={user} documentId={id} />;
}
