import { describe, expect, it } from "vitest";
import { buildHtmlDocument } from "./buildHtmlDocument";

describe("buildHtmlDocument", () => {
  it("wraps sections into a full html document", () => {
    const documentHtml = buildHtmlDocument([
      {
        id: "hero-1",
        type: "hero",
        title: "Hero",
        html: "<section><h1>Hello</h1></section>"
      }
    ]);

    expect(documentHtml).toContain("<!DOCTYPE html>");
    expect(documentHtml).toContain("<title>AI Generated Landing</title>");
    expect(documentHtml).toContain("<section><h1>Hello</h1></section>");
  });
});
