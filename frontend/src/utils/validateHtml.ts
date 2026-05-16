import { HTML_MAX_LENGTH } from "@ai-landing-builder/contracts";

const INLINE_HANDLER_PATTERN = /\son\w+\s*=/i;
const DANGEROUS_URL_PATTERN =
  /\b(?:href|src|action|formaction)\s*=\s*["']?\s*javascript:/i;
const DISALLOWED_TAG_PATTERN = /<(?:script|iframe|object|embed)\b/i;

export function validateHtml(html: string): void {
  if (!html.trim()) {
    throw new Error("HTML is empty");
  }

  if (!html.includes("<section")) {
    throw new Error("HTML must include a <section tag");
  }

  if (html.length > HTML_MAX_LENGTH) {
    throw new Error(`HTML exceeds the ${HTML_MAX_LENGTH} character limit`);
  }

  if (DISALLOWED_TAG_PATTERN.test(html)) {
    throw new Error("HTML contains a disallowed tag");
  }

  if (INLINE_HANDLER_PATTERN.test(html)) {
    throw new Error("Inline event handlers are not allowed");
  }

  if (DANGEROUS_URL_PATTERN.test(html)) {
    throw new Error("javascript: URLs are not allowed");
  }
}
