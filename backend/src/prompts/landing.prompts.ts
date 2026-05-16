import type { LandingSectionType } from "@ai-landing-builder/contracts";

export function buildLandingStructurePrompt(description: string): string {
  return `
You are generating a landing page plan for the following business:
"${description}"

Return JSON only with this format:
{
  "sections": [
    { "type": "hero", "title": "..." },
    { "type": "benefits", "title": "..." },
    { "type": "testimonials", "title": "..." },
    { "type": "cta", "title": "..." },
    { "type": "faq", "title": "..." }
  ]
}

Rules:
- Use exactly five sections.
- Use these section types only: hero, benefits, testimonials, cta, faq.
- Tailor titles to the business.
`.trim();
}

export function buildSectionHtmlPrompt(
  sectionType: LandingSectionType,
  description: string
): string {
  return `
Generate one landing page HTML section for this business:
"${description}"

Section type: ${sectionType}

Rules:
- Return HTML only.
- The markup must start with <section.
- Do not include <script>.
- Do not include inline event handlers like onclick=.
- Use clean semantic HTML with inline-safe utility-free styling via class names only.
- Keep the HTML under 5000 characters.
`.trim();
}
