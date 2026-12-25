export function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function normalizeTitle(title: unknown) {
  if (typeof title !== "string") return null;
  const trimmed = title.trim();
  if (!trimmed) return null;
  if (trimmed.length > 120) return null;
  return trimmed;
}
