import { useMemo, useState } from "react";
import { ExportButton } from "../components/ExportButton";
import { LandingPreview } from "../components/LandingPreview";
import { PromptForm } from "../components/PromptForm";
import { SectionEditor } from "../components/SectionEditor";
import { useLandingGeneration } from "../hooks/useLandingGeneration";
import { buildInvalidSectionPlaceholder } from "../utils/buildInvalidSectionPlaceholder";
import { buildHtmlDocument } from "../utils/buildHtmlDocument";
import { validateHtml } from "../utils/validateHtml";

const DEFAULT_PROMPT = "Site for a coffee shop in Amsterdam";

export default function App() {
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const {
    sections,
    setSections,
    warnings,
    isLoading,
    error,
    promptError,
    generateForDescription
  } = useLandingGeneration();

  const validationErrors = useMemo(() => {
    const nextErrors: Record<string, string> = {};

    sections.forEach((section) => {
      try {
        validateHtml(section.html);
      } catch (validationError) {
        nextErrors[section.id] =
          validationError instanceof Error
            ? validationError.message
            : "Invalid HTML";
      }
    });

    return nextErrors;
  }, [sections]);

  const previewSections = useMemo(
    () =>
      sections.map((section) =>
        validationErrors[section.id]
          ? {
              ...section,
              html: buildInvalidSectionPlaceholder(section)
            }
          : section
      ),
    [sections, validationErrors]
  );

  const previewHtml = useMemo(
    () => buildHtmlDocument(previewSections),
    [previewSections]
  );

  const hasInvalidSections = Object.keys(validationErrors).length > 0;

  const handleGenerate = async () => {
    await generateForDescription(prompt.trim());
  };

  const handleSectionChange = (id: string, html: string) => {
    setSections((currentSections) => {
      const nextSections = currentSections.map((section) =>
        section.id === id ? { ...section, html } : section
      );
      return nextSections;
    });
  };

  return (
    <main className="min-h-screen px-4 py-8 text-ink md:px-8">
      <div className="mx-auto max-w-7xl">
        <section className="mb-8 overflow-hidden rounded-[32px] border border-black/10 bg-[linear-gradient(135deg,rgba(41,69,59,0.97),rgba(24,24,28,0.94))] p-8 text-white shadow-[0_28px_90px_rgba(22,20,23,0.18)]">
          <p className="mb-3 text-sm uppercase tracking-[0.32em] text-white/65">
            AI Landing Builder
          </p>
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <h1 className="font-display text-4xl leading-tight md:text-6xl">
                Turn a business idea into a landing page draft in minutes.
              </h1>
            </div>
            <div className="flex flex-col justify-between gap-4 text-sm text-white/75">
              <p>
                Generate five polished HTML sections, edit each block, preview
                the full result instantly, and export a standalone HTML file.
              </p>
              <div className="flex flex-wrap gap-3">
                <ExportButton
                  sections={sections}
                  hasInvalidSections={hasInvalidSections}
                />
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <div className="space-y-6">
            <PromptForm
              value={prompt}
              isLoading={isLoading}
              validationMessage={promptError}
              onChange={setPrompt}
              onSubmit={handleGenerate}
            />

            {error ? (
              <div
                role="alert"
                className="rounded-[24px] border border-[#c64334]/20 bg-[#fff0ee] px-4 py-3 text-sm text-[#8f2519]"
              >
                {error}
              </div>
            ) : null}

            {warnings.length > 0 ? (
              <div
                role="alert"
                className="rounded-[24px] border border-[#d1a347]/25 bg-[#fff9ec] p-4 text-sm text-[#825d1a]"
              >
                <h2 className="mb-2 font-semibold text-ink">Warnings</h2>
                <ul className="space-y-2">
                  {warnings.map((warning) => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {hasInvalidSections ? (
              <div
                role="alert"
                className="rounded-[24px] border border-[#c64334]/20 bg-[#fff0ee] px-4 py-3 text-sm text-[#8f2519]"
              >
                Preview uses safe placeholders for invalid blocks, and export is
                disabled until all sections pass validation.
              </div>
            ) : null}

            <SectionEditor
              sections={sections}
              validationErrors={validationErrors}
              onChange={handleSectionChange}
            />
          </div>

          <LandingPreview html={previewHtml} />
        </div>
      </div>
    </main>
  );
}
