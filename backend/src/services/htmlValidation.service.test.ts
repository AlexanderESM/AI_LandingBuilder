import { describe, expect, it } from "vitest";
import { validateGeneratedHtml } from "./htmlValidation.service.js";

describe("validateGeneratedHtml", () => {
  it("accepts safe section markup", () => {
    expect(() =>
      validateGeneratedHtml("<section><h1>Safe block</h1></section>")
    ).not.toThrow();
  });

  it("rejects markup without a section tag", () => {
    expect(() =>
      validateGeneratedHtml("<div><h1>Safe block</h1></div>")
    ).toThrow(/missing section tag/i);
  });

  it("rejects empty markup", () => {
    expect(() =>
      validateGeneratedHtml("   ")
    ).toThrow(/empty html/i);
  });
});
