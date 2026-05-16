interface LandingPreviewProps {
  html: string;
}

export function LandingPreview({ html }: LandingPreviewProps) {
  return (
    <section className="flex min-h-[680px] flex-col rounded-[28px] border border-black/10 bg-white/75 p-4 shadow-[0_24px_80px_rgba(22,20,23,0.08)] backdrop-blur">
      <div className="mb-4 px-2">
        <p className="text-sm uppercase tracking-[0.3em] text-forest/70">
          Preview
        </p>
        <h2 className="font-display text-2xl text-ink">Live landing page</h2>
      </div>
      <iframe
        title="Landing preview"
        srcDoc={html}
        sandbox=""
        className="min-h-[620px] w-full flex-1 rounded-[24px] border border-black/10 bg-white"
      />
    </section>
  );
}
