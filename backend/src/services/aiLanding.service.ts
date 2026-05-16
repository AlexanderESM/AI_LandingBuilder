import {
  AiStructureResponseSchema,
  GenerateLandingResponseSchema,
  LANDING_SECTION_TYPES,
  type GenerateLandingResponse,
  type LandingSection,
  type LandingSectionType
} from "@ai-landing-builder/contracts";
import {
  buildLandingStructurePrompt,
  buildSectionHtmlPrompt
} from "../prompts/landing.prompts.js";
import {
  buildFallbackLanding,
  buildFallbackSection
} from "./fallbackLanding.service.js";
import { sanitizeGeneratedHtml } from "./htmlSanitizer.service.js";
import { validateGeneratedHtml } from "./htmlValidation.service.js";
import { logger } from "../utils/logger.js";

const PROVIDER_TIMEOUT_MS = Number(process.env.AI_PROVIDER_TIMEOUT_MS ?? 15000);
const MAX_PROVIDER_RETRIES = 2;

type SectionPlan = {
  type: LandingSectionType;
  title: string;
};

type ProviderMode = "mock" | "openai" | "anthropic";

interface AiProvider {
  generateStructure(description: string): Promise<SectionPlan[]>;
  generateSectionHtml(
    sectionType: LandingSectionType,
    description: string,
    title: string
  ): Promise<string>;
}

class ProviderRequestError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly retryable = false
  ) {
    super(message);
    this.name = "ProviderRequestError";
  }
}

class MockAiProvider implements AiProvider {
  async generateStructure(_description: string): Promise<SectionPlan[]> {
    return [
      { type: "hero", title: "Hero" },
      { type: "benefits", title: "Benefits" },
      { type: "testimonials", title: "Testimonials" },
      { type: "cta", title: "Call to action" },
      { type: "faq", title: "FAQ" }
    ];
  }

  async generateSectionHtml(
    sectionType: LandingSectionType,
    description: string,
    _title: string
  ): Promise<string> {
    return buildFallbackSection(sectionType, description).html;
  }
}

class OpenAiProvider implements AiProvider {
  constructor(private readonly apiKey: string) {}

  async generateStructure(description: string): Promise<SectionPlan[]> {
    const prompt = buildLandingStructurePrompt(description);
    const content = await executeWithRetry("openai", async () =>
      this.requestText("https://api.openai.com/v1/chat/completions", {
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7
      })
    );

    return parseStructureResponse(content);
  }

  async generateSectionHtml(
    sectionType: LandingSectionType,
    description: string,
    title: string
  ): Promise<string> {
    const prompt = `${buildSectionHtmlPrompt(sectionType, description)}

Section title: ${title}`;

    return executeWithRetry("openai", async () =>
      this.requestText("https://api.openai.com/v1/chat/completions", {
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7
      })
    );
  }

  private async requestText(url: string, body: object): Promise<string> {
    let response: Response;

    try {
      response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS)
      });
    } catch {
      throw createFetchFailure("OpenAI");
    }

    if (!response.ok) {
      throw new ProviderRequestError(
        `OpenAI request failed with status ${response.status}`,
        response.status,
        isRetryableStatus(response.status)
      );
    }

    const json = (await response.json()) as {
      choices?: Array<{ message?: { content?: string | null } }>;
    };

    const content = json.choices?.[0]?.message?.content?.trim();

    if (!content) {
      throw new ProviderRequestError("OpenAI returned an empty response");
    }

    return content;
  }
}

class AnthropicProvider implements AiProvider {
  constructor(private readonly apiKey: string) {}

  async generateStructure(description: string): Promise<SectionPlan[]> {
    const content = await executeWithRetry("anthropic", async () =>
      this.requestText(buildLandingStructurePrompt(description))
    );

    return parseStructureResponse(content);
  }

  async generateSectionHtml(
    sectionType: LandingSectionType,
    description: string,
    title: string
  ): Promise<string> {
    return executeWithRetry("anthropic", async () =>
      this.requestText(
        `${buildSectionHtmlPrompt(sectionType, description)}

Section title: ${title}`
      )
    );
  }

  private async requestText(prompt: string): Promise<string> {
    let response: Response;

    try {
      response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": this.apiKey,
          "anthropic-version": "2023-06-01",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: process.env.ANTHROPIC_MODEL ?? "claude-3-5-sonnet-latest",
          max_tokens: 1400,
          temperature: 0.7,
          messages: [{ role: "user", content: prompt }]
        }),
        signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS)
      });
    } catch {
      throw createFetchFailure("Anthropic");
    }

    if (!response.ok) {
      throw new ProviderRequestError(
        `Anthropic request failed with status ${response.status}`,
        response.status,
        isRetryableStatus(response.status)
      );
    }

    const json = (await response.json()) as {
      content?: Array<{ type?: string; text?: string }>;
    };

    const content = json.content
      ?.filter((item) => item.type === "text" && item.text)
      .map((item) => item.text)
      .join("\n")
      .trim();

    if (!content) {
      throw new ProviderRequestError("Anthropic returned an empty response");
    }

    return content;
  }
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status >= 500;
}

function createFetchFailure(provider: string): ProviderRequestError {
  return new ProviderRequestError(
    `${provider} request failed before a response was received`,
    undefined,
    true
  );
}

async function executeWithRetry<T>(
  provider: ProviderMode,
  operation: () => Promise<T>
): Promise<T> {
  for (let attempt = 0; attempt <= MAX_PROVIDER_RETRIES; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      const isRetryable =
        error instanceof ProviderRequestError && error.retryable;

      if (!isRetryable || attempt >= MAX_PROVIDER_RETRIES) {
        throw error;
      }

      const delayMs = 250 * 2 ** attempt;

      logger.warn("Retrying AI provider request", {
        provider,
        attempt: attempt + 1,
        delayMs,
        reason: error.message
      });

      await sleep(delayMs);
    }
  }

  throw new Error("Retry loop exited unexpectedly");
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function parseStructureResponse(content: string): SectionPlan[] {
  const normalized = content
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "");

  const parsed = JSON.parse(normalized) as unknown;
  const result = AiStructureResponseSchema.parse(parsed);

  return result.sections.map((section) => ({
    type: section.type,
    title: section.title
  }));
}

function resolveProviderMode(): {
  mode: ProviderMode;
  warnings: string[];
} {
  const requestedMode = (process.env.AI_PROVIDER ?? "mock").toLowerCase();
  const warnings: string[] = [];

  if (requestedMode === "openai") {
    if (!process.env.OPENAI_API_KEY) {
      warnings.push(
        "OPENAI_API_KEY is missing, so the backend automatically switched to mock provider."
      );
      return { mode: "mock", warnings };
    }

    warnings.push(
      "OpenAI provider is enabled. If a provider call fails or returns unsafe HTML, the backend will fall back to safe mock sections."
    );
    return { mode: "openai", warnings };
  }

  if (requestedMode === "anthropic") {
    if (!process.env.ANTHROPIC_API_KEY) {
      warnings.push(
        "ANTHROPIC_API_KEY is missing, so the backend automatically switched to mock provider."
      );
      return { mode: "mock", warnings };
    }

    warnings.push(
      "Anthropic provider is enabled. If a provider call fails or returns unsafe HTML, the backend will fall back to safe mock sections."
    );
    return { mode: "anthropic", warnings };
  }

  return { mode: "mock", warnings };
}

function createProvider(mode: ProviderMode): AiProvider {
  if (mode === "openai" && process.env.OPENAI_API_KEY) {
    return new OpenAiProvider(process.env.OPENAI_API_KEY);
  }

  if (mode === "anthropic" && process.env.ANTHROPIC_API_KEY) {
    return new AnthropicProvider(process.env.ANTHROPIC_API_KEY);
  }

  return new MockAiProvider();
}

function normalizeStructure(sectionPlans: SectionPlan[]): SectionPlan[] {
  return LANDING_SECTION_TYPES.map((type) => {
    const matchedPlan = sectionPlans.find((section) => section.type === type);

    return {
      type,
      title: matchedPlan?.title ?? type.toUpperCase()
    };
  });
}

export async function generateLanding(
  description: string
): Promise<GenerateLandingResponse> {
  const startedAt = Date.now();
  const warnings: string[] = [];
  const trimmedDescription = description.trim();

  if (!trimmedDescription) {
    throw new Error("Business description is required");
  }

  const { mode, warnings: providerWarnings } = resolveProviderMode();
  warnings.push(...providerWarnings);
  const provider = createProvider(mode);

  logger.info("Starting landing generation", {
    provider: mode
  });

  let structure: SectionPlan[];

  try {
    structure = normalizeStructure(
      await provider.generateStructure(trimmedDescription)
    );
  } catch (error) {
    warnings.push(
      "AI structure generation failed, so a full fallback landing was returned."
    );

    logger.warn("Structure generation failed, using full fallback landing", {
      provider: mode,
      error: error instanceof Error ? error.message : "unknown error"
    });

    const fallbackResponse = GenerateLandingResponseSchema.parse({
      sections: buildFallbackLanding(trimmedDescription),
      warnings
    });

    logger.info("Landing generation finished", {
      provider: mode,
      durationMs: Date.now() - startedAt,
      usedFallback: true
    });

    return fallbackResponse;
  }

  const sections: LandingSection[] = [];
  let usedFallback = false;

  for (const section of structure) {
    try {
      const html = await provider.generateSectionHtml(
        section.type,
        trimmedDescription,
        section.title
      );
      const sanitizedHtml = sanitizeGeneratedHtml(html);

      validateGeneratedHtml(sanitizedHtml);

      sections.push({
        id: `${section.type}-${sections.length + 1}`,
        type: section.type,
        title: section.title,
        html: sanitizedHtml
      });
    } catch (error) {
      usedFallback = true;
      warnings.push(
        `Section "${section.type}" was replaced with fallback content: ${
          error instanceof Error ? error.message : "unknown generation error"
        }`
      );

      logger.warn("Section generation fell back to mock content", {
        provider: mode,
        sectionType: section.type,
        error: error instanceof Error ? error.message : "unknown error"
      });

      sections.push(buildFallbackSection(section.type, trimmedDescription));
    }
  }

  const response = GenerateLandingResponseSchema.parse({
    sections,
    warnings
  });

  logger.info("Landing generation finished", {
    provider: mode,
    durationMs: Date.now() - startedAt,
    usedFallback
  });

  return response;
}
