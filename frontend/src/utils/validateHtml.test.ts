import { describe, expect, it } from "vitest";
import { validateHtml } from "./validateHtml";

describe("validateHtml", () => {
  it("accepts a safe section", () => {
    expect(() =>
      validateHtml("<section><h1>Safe content</h1></section>")
    ).not.toThrow();
  });

  it("rejects dangerous tags and urls", () => {
    expect(() =>
      validateHtml('<section><iframe src="https://example.com"></iframe></section>')
    ).toThrow(/disallowed tag/i);

    expect(() =>
      validateHtml('<section><a href="javascript:alert(1)">Bad</a></section>')
    ).toThrow(/javascript/i);
  });
});
