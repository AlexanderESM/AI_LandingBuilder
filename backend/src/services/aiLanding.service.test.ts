import { afterEach, describe, expect, it, vi } from "vitest";
import { generateLanding } from "./aiLanding.service.js";

const originalEnv = {
  AI_PROVIDER: process.env.AI_PROVIDER,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
  OPENAI_MODEL: process.env.OPENAI_MODEL,
  ANTHROPIC_MODEL: process.env.ANTHROPIC_MODEL,
  AI_PROVIDER_TIMEOUT_MS: process.env.AI_PROVIDER_TIMEOUT_MS
};

afterEach(() => {
  vi.restoreAllMocks();
  process.env.AI_PROVIDER = originalEnv.AI_PROVIDER;
  process.env.OPENAI_API_KEY = originalEnv.OPENAI_API_KEY;
  process.env.ANTHROPIC_API_KEY = originalEnv.ANTHROPIC_API_KEY;
  process.env.OPENAI_MODEL = originalEnv.OPENAI_MODEL;
  process.env.ANTHROPIC_MODEL = originalEnv.ANTHROPIC_MODEL;
  process.env.AI_PROVIDER_TIMEOUT_MS = originalEnv.AI_PROVIDER_TIMEOUT_MS;
});

describe("generateLanding", () => {
  it("returns the five expected sections in mock mode", async () => {
    process.env.AI_PROVIDER = "mock";

    const result = await generateLanding(
      "Site for a coffee shop in Amsterdam with mobile ordering and a cozy vibe."
    );

    expect(result.sections).toHaveLength(5);
    expect(result.sections.map((section) => section.type)).toEqual([
      "hero",
      "benefits",
      "testimonials",
      "cta",
      "faq"
    ]);
    expect(result.warnings).toEqual([]);
  });

  it("falls back to mock mode when the OpenAI key is missing", async () => {
    process.env.AI_PROVIDER = "openai";
    process.env.OPENAI_API_KEY = "";

    const result = await generateLanding(
      "Landing for a bakery with handcrafted pastries and local delivery."
    );

    expect(result.sections).toHaveLength(5);
    expect(result.warnings).toContain(
      "OPENAI_API_KEY is missing, so the backend automatically switched to mock provider."
    );
  });

  it("returns a full fallback landing when AI structure JSON is malformed", async () => {
    process.env.AI_PROVIDER = "openai";
    process.env.OPENAI_API_KEY = "test-key";

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: "{not-valid-json" } }]
        })
      )
    );

    const result = await generateLanding(
      "Landing for a gym with classes, memberships, and onboarding offers."
    );

    expect(result.sections).toHaveLength(5);
    expect(result.sections.every((section) => section.isFallback)).toBe(true);
    expect(
      result.warnings.includes(
        "AI structure generation failed, so a full fallback landing was returned."
      )
    ).toBe(true);
  });

  it("falls back when sanitized HTML is still invalid", async () => {
    process.env.AI_PROVIDER = "openai";
    process.env.OPENAI_API_KEY = "test-key";

    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    sections: [
                      { type: "hero", title: "Hero" },
                      { type: "benefits", title: "Benefits" },
                      { type: "testimonials", title: "Testimonials" },
                      { type: "cta", title: "CTA" },
                      { type: "faq", title: "FAQ" }
                    ]
                  })
                }
              }
            ]
          })
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            choices: [{ message: { content: "<div>Missing section tag</div>" } }]
          })
        )
      )
      .mockImplementation(() =>
        Promise.resolve(
          new Response(
            JSON.stringify({
              choices: [
                { message: { content: "<section><div>Safe section</div></section>" } }
              ]
            })
          )
        )
      );

    const result = await generateLanding(
      "Landing for a gym with classes, memberships, and onboarding offers."
    );

    expect(result.sections[0].isFallback).toBe(true);
    expect(result.warnings.some((warning) => warning.includes('Section "hero"'))).toBe(
      true
    );
  });

  it("retries transient provider failures before succeeding", async () => {
    process.env.AI_PROVIDER = "openai";
    process.env.OPENAI_API_KEY = "test-key";

    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("retry", { status: 500 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    sections: [
                      { type: "hero", title: "Hero" },
                      { type: "benefits", title: "Benefits" },
                      { type: "testimonials", title: "Testimonials" },
                      { type: "cta", title: "CTA" },
                      { type: "faq", title: "FAQ" }
                    ]
                  })
                }
              }
            ]
          })
        )
      )
      .mockImplementation(() =>
        Promise.resolve(
          new Response(
            JSON.stringify({
              choices: [
                { message: { content: "<section><div>Safe section</div></section>" } }
              ]
            })
          )
        )
      );

    const result = await generateLanding(
      "Landing for a design studio with portfolio highlights and client testimonials."
    );

    expect(fetchMock).toHaveBeenCalled();
    expect(result.sections).toHaveLength(5);
    expect(result.sections.every((section) => section.html.includes("<section"))).toBe(
      true
    );
  });
});
