import { describe, expect, it } from "vitest";
import { assertSupportedUpload, fileToDocumentContent, titleFromFilename } from "../src/lib/import-file";

describe("file import", () => {
  it("turns markdown into structured document content", async () => {
    const content = await fileToDocumentContent(
      "brief.md",
      Buffer.from("# Team brief\n\n- First item\n- Second item\n"),
    );

    expect(content.type).toBe("doc");
    expect(JSON.stringify(content)).toContain("Team brief");
    expect(JSON.stringify(content)).toContain("First item");
  });

  it("rejects unsupported file types", () => {
    expect(() => assertSupportedUpload("notes.pdf", 1200)).toThrow(/Unsupported file type/);
    expect(titleFromFilename("Q1 Plan.docx")).toBe("Q1 Plan");
  });
});
