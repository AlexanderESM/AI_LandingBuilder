import { HTML_MAX_LENGTH } from "@ai-landing-builder/contracts";

export function validateGeneratedHtml(generatedHtml: string): void {
  if (!generatedHtml.trim()) {
    throw new Error("Invalid layout: empty HTML");
  }

  if (!generatedHtml.includes("<section")) {
    throw new Error("Invalid layout: missing section tag");
  }

  if (generatedHtml.length > HTML_MAX_LENGTH) {
    throw new Error("Invalid layout: HTML too long");
  }
}
