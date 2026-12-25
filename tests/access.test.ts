import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { getDocumentAccess } from "../src/lib/access";
import { seedUsers } from "../src/lib/seed";
import { DocumentModel } from "../src/models/Document";
import { Share } from "../src/models/Share";
import { User } from "../src/models/User";
import { EMPTY_DOC } from "../src/lib/constants";

let memory: MongoMemoryServer;

describe("document access and sharing", () => {
  beforeAll(async () => {
    memory = await MongoMemoryServer.create();
    await mongoose.connect(memory.getUri(), { dbName: "ajaia-docs-test" });
  });

  beforeEach(async () => {
    await Promise.all([User.deleteMany({}), DocumentModel.deleteMany({}), Share.deleteMany({})]);
    await seedUsers();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await memory.stop();
  });

  it("lets the owner save formatted content and reopen it", async () => {
    const alice = await User.findOne({ email: "alice@ajaia.demo" });
    expect(alice).toBeTruthy();

    const formatted = {
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 1 },
          content: [{ type: "text", text: "Launch notes" }],
        },
        {
          type: "paragraph",
          content: [{ type: "text", marks: [{ type: "bold" }], text: "Ship the editor" }],
        },
      ],
    };

    const created = await DocumentModel.create({
      title: "Launch notes",
      content: formatted,
      ownerId: alice!._id,
    });

    await DocumentModel.findByIdAndUpdate(created._id, {
      title: "Launch notes v2",
      content: formatted,
    });

    const reopened = await getDocumentAccess(created._id.toString(), alice!._id.toString());
    expect(reopened.status).toBe(200);
    if (reopened.status !== 200) return;
    expect(reopened.document.title).toBe("Launch notes v2");
    expect(reopened.document.content).toEqual(formatted);
  });

  it("denies access until the owner shares the document", async () => {
    const alice = await User.findOne({ email: "alice@ajaia.demo" });
    const bob = await User.findOne({ email: "bob@ajaia.demo" });
    const carol = await User.findOne({ email: "carol@ajaia.demo" });

    const document = await DocumentModel.create({
      title: "Private draft",
      content: EMPTY_DOC,
      ownerId: alice!._id,
    });

    const bobBefore = await getDocumentAccess(document._id.toString(), bob!._id.toString());
    expect(bobBefore.status).toBe(403);

    await Share.create({ documentId: document._id, userId: bob!._id, role: "editor" });

    const bobAfter = await getDocumentAccess(document._id.toString(), bob!._id.toString());
    expect(bobAfter.status).toBe(200);
    if (bobAfter.status === 200) {
      expect(bobAfter.access).toBe("editor");
    }

    const carolAccess = await getDocumentAccess(document._id.toString(), carol!._id.toString());
    expect(carolAccess.status).toBe(403);
  });
});
