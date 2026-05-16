import type { LandingSection } from "../types/landing";
import { buildHtmlDocument } from "../utils/buildHtmlDocument";

interface ExportButtonProps {
  sections: LandingSection[];
  hasInvalidSections: boolean;
}

export function ExportButton({
  sections,
  hasInvalidSections
}: ExportButtonProps) {
  const handleExport = () => {
    const html = buildHtmlDocument(sections);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "ai-generated-landing.html";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={sections.length === 0 || hasInvalidSections}
      className="rounded-full border border-ink/10 bg-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#20362f] disabled:cursor-not-allowed disabled:bg-forest/50"
    >
      Export HTML
    </button>
  );
}
