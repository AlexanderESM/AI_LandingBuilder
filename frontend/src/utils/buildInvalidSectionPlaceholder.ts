import type { LandingSection } from "@ai-landing-builder/contracts";

export function buildInvalidSectionPlaceholder(section: LandingSection): string {
  return `<section style="padding:48px 24px;border:2px dashed #d7642b;background:#fff6ef;color:#6d3114;font-family:Arial,sans-serif;">
  <div style="max-width:960px;margin:0 auto;">
    <p style="margin:0 0 12px;font-size:12px;letter-spacing:0.18em;text-transform:uppercase;">Section hidden from preview</p>
    <h2 style="margin:0 0 12px;font-size:32px;">${section.title}</h2>
    <p style="margin:0;font-size:16px;line-height:1.6;">This block contains invalid or unsafe HTML. Fix the markup in the editor before previewing or exporting it.</p>
  </div>
</section>`;
}
