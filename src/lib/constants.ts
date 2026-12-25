export const SESSION_COOKIE = "ajaia_session";
export const DEMO_PASSWORD = "demo123";
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const ALLOWED_UPLOAD_EXTENSIONS = [".txt", ".md", ".docx"] as const;

export const SEEDED_USERS = [
  {
    name: "Alice Chen",
    email: "alice@ajaia.demo",
    password: DEMO_PASSWORD,
  },
  {
    name: "Bob Patel",
    email: "bob@ajaia.demo",
    password: DEMO_PASSWORD,
  },
  {
    name: "Carol Nguyen",
    email: "carol@ajaia.demo",
    password: DEMO_PASSWORD,
  },
] as const;

export const EMPTY_DOC = {
  type: "doc",
  content: [{ type: "paragraph" }],
};
