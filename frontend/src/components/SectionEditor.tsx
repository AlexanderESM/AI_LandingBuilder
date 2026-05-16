import type { LandingSection } from "../types/landing";

interface SectionEditorProps {
  sections: LandingSection[];
  validationErrors: Record<string, string>;
  onChange: (id: string, html: string) => void;
}

export function SectionEditor({
  sections,
  validationErrors,
  onChange
}: SectionEditorProps) {
  return (
    <section className="rounded-[28px] border border-black/10 bg-white/75 p-6 shadow-[0_24px_80px_rgba(22,20,23,0.08)] backdrop-blur">
      <div className="mb-5">
        <p className="text-sm uppercase tracking-[0.3em] text-forest/70">
          Editor
        </p>
        <h2 className="font-display text-2xl text-ink">Refine each block</h2>
      </div>
      <div className="space-y-4">
        {sections.map((section) => (
          <article
            key={section.id}
            className="rounded-[24px] border border-black/10 bg-paper/80 p-4"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold capitalize text-ink">
                  {section.title}
                </h3>
                <p className="text-xs uppercase tracking-[0.25em] text-ink/50">
                  {section.type}
                </p>
              </div>
              {section.isFallback ? (
                <span className="rounded-full bg-accentSoft px-3 py-1 text-xs font-semibold text-ink">
                  Fallback
                </span>
              ) : null}
            </div>
            <textarea
              id={`section-${section.id}`}
              value={section.html}
              onChange={(event) => onChange(section.id, event.target.value)}
              rows={10}
              aria-invalid={validationErrors[section.id] ? "true" : "false"}
              aria-describedby={
                validationErrors[section.id]
                  ? `section-${section.id}-error`
                  : undefined
              }
              className="w-full rounded-[20px] border border-black/10 bg-white px-4 py-3 font-mono text-xs text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
            {validationErrors[section.id] ? (
              <p
                id={`section-${section.id}-error`}
                role="alert"
                className="mt-3 rounded-[16px] border border-[#c64334]/20 bg-[#fff0ee] px-3 py-2 text-xs text-[#8f2519]"
              >
                {validationErrors[section.id]}
              </p>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
