export type SessionUser = {
  id: string;
  name: string;
  email: string;
};

export type TipTapNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TipTapNode[];
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  text?: string;
};

export type DocumentSummary = {
  id: string;
  title: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  updatedAt: string;
  importedFrom?: string | null;
  access: "owner" | "editor";
};

export type Collaborator = {
  id: string;
  name: string;
  email: string;
};

export type DocumentDetail = DocumentSummary & {
  content: TipTapNode;
  collaborators: Collaborator[];
};
