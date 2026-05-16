import type { LandingSection } from "@ai-landing-builder/contracts";

export function buildHtmlDocument(sections: LandingSection[]): string {
  const body = sections.map((section) => section.html).join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AI Generated Landing</title>
</head>
<body>
${body}
</body>
</html>`;
}
