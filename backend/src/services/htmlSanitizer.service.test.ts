import { describe, expect, it } from "vitest";
import { sanitizeGeneratedHtml } from "./htmlSanitizer.service.js";

describe("sanitizeGeneratedHtml", () => {
  it("removes script tags and inline handlers", () => {
    const sanitized = sanitizeGeneratedHtml(
      '<section><script>alert(1)</script><a href="javascript:alert(1)" onclick="alert(1)">Bad</a><p>Safe</p></section>'
    );

    expect(sanitized).not.toContain("<script");
    expect(sanitized).not.toContain("onclick=");
    expect(sanitized).not.toContain("javascript:");
    expect(sanitized).toContain("<p>Safe</p>");
  });
});
