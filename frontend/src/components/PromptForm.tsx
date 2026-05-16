interface PromptFormProps {
  value: string;
  isLoading: boolean;
  validationMessage: string | null;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function PromptForm({
  value,
  isLoading,
  validationMessage,
  onChange,
  onSubmit
}: PromptFormProps) {
  const textareaId = "business-description";
  const errorId = "business-description-error";

  return (
    <section className="rounded-[28px] border border-black/10 bg-white/75 p-6 shadow-[0_24px_80px_rgba(22,20,23,0.08)] backdrop-blur">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-forest/70">
            Prompt
          </p>
          <h2 className="font-display text-2xl text-ink">
            Describe the business
          </h2>
        </div>
        <button
          type="button"
          onClick={onSubmit}
          disabled={isLoading || !value.trim()}
          className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#be5420] disabled:cursor-not-allowed disabled:bg-accent/50"
        >
          {isLoading ? "Generating..." : "Generate landing"}
        </button>
      </div>
      <label
        htmlFor={textareaId}
        className="mb-2 block text-sm font-semibold text-ink"
      >
        Business description
      </label>
      <textarea
        id={textareaId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={6}
        aria-invalid={validationMessage ? "true" : "false"}
        aria-describedby={validationMessage ? errorId : undefined}
        placeholder="Site for a specialty coffee shop in Amsterdam with a cozy local vibe and quick mobile ordering."
        className="w-full rounded-[24px] border border-black/10 bg-paper px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20"
      />
      {validationMessage ? (
        <p
          id={errorId}
          role="alert"
          className="mt-3 rounded-[16px] border border-[#c64334]/20 bg-[#fff0ee] px-3 py-2 text-xs text-[#8f2519]"
        >
          {validationMessage}
        </p>
      ) : null}
      <p className="sr-only" aria-live="polite">
        {isLoading ? "Landing generation is in progress" : ""}
      </p>
    </section>
  );
}
