import type {
  LandingSection,
  LandingSectionType
} from "@ai-landing-builder/contracts";

function buildBaseStyles(): string {
  return 'style="padding:72px 24px;font-family:Arial,sans-serif;background:#fffaf4;color:#1f1a17;"';
}

function buildSectionMarkup(
  title: string,
  content: string,
  extra = ""
): string {
  return `<section ${buildBaseStyles()} ${extra}>
  <div style="max-width:960px;margin:0 auto;">
    ${title}
    ${content}
  </div>
</section>`;
}

export function buildFallbackSection(
  type: LandingSectionType,
  description: string
): LandingSection {
  const contentByType: Record<
    LandingSectionType,
    { title: string; html: string }
  > = {
    hero: {
      title: "Hero",
      html: buildSectionMarkup(
        '<p style="font-size:14px;letter-spacing:0.18em;text-transform:uppercase;color:#a45f36;">AI landing draft</p><h1 style="font-size:52px;line-height:1.1;margin:16px 0;">A stronger first impression for your business</h1>',
        `<p style="font-size:20px;line-height:1.7;max-width:680px;">${description} presented as a clean, conversion-focused landing page with clear value, proof, and a strong call to action.</p>
        <div style="margin-top:28px;display:flex;gap:16px;flex-wrap:wrap;">
          <a href="#contact" style="display:inline-block;padding:14px 24px;background:#d7642b;color:white;text-decoration:none;border-radius:999px;">Book a visit</a>
          <span style="display:inline-block;padding:14px 24px;border:1px solid #d9c9bb;border-radius:999px;">Fast launch-ready copy</span>
        </div>`
      )
    },
    benefits: {
      title: "Benefits",
      html: buildSectionMarkup(
        '<h2 style="font-size:36px;margin-bottom:24px;">Why customers choose this brand</h2>',
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:18px;">
          <div style="padding:20px;border:1px solid #e4d6c8;border-radius:20px;background:#fff;">Distinct positioning tailored to the business idea.</div>
          <div style="padding:20px;border:1px solid #e4d6c8;border-radius:20px;background:#fff;">Clear offer structure that helps visitors decide quickly.</div>
          <div style="padding:20px;border:1px solid #e4d6c8;border-radius:20px;background:#fff;">Mobile-friendly storytelling focused on conversion.</div>
        </div>`
      )
    },
    testimonials: {
      title: "Testimonials",
      html: buildSectionMarkup(
        '<h2 style="font-size:36px;margin-bottom:24px;">What people are likely to say</h2>',
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px;">
          <div style="margin:0;padding:24px;border-radius:20px;background:#fff;border:1px solid #e4d6c8;"><p style="margin:0;">"The experience feels thoughtful, polished, and easy to recommend."</p></div>
          <div style="margin:0;padding:24px;border-radius:20px;background:#fff;border:1px solid #e4d6c8;"><p style="margin:0;">"A great example of how strong presentation can lift a local business."</p></div>
        </div>`
      )
    },
    cta: {
      title: "CTA",
      html: buildSectionMarkup(
        '<h2 id="contact" style="font-size:36px;margin-bottom:16px;">Ready to turn interest into action?</h2>',
        '<p style="font-size:18px;line-height:1.7;max-width:720px;">Invite visitors to book, order, schedule a demo, or start a conversation with one clear next step.</p><a href="mailto:hello@example.com" style="margin-top:24px;display:inline-block;padding:14px 24px;background:#29453b;color:white;text-decoration:none;border-radius:999px;">Contact the team</a>'
      )
    },
    faq: {
      title: "FAQ",
      html: buildSectionMarkup(
        '<h2 style="font-size:36px;margin-bottom:24px;">Frequently asked questions</h2>',
        `<div style="display:grid;gap:16px;">
          <div style="padding:18px 20px;border-radius:18px;background:#fff;border:1px solid #e4d6c8;"><p style="margin:0 0 12px;font-weight:700;">What makes this offer different?</p><p style="margin:0;">It is shaped around the business description and emphasizes positioning, trust, and conversion.</p></div>
          <div style="padding:18px 20px;border-radius:18px;background:#fff;border:1px solid #e4d6c8;"><p style="margin:0 0 12px;font-weight:700;">Can the landing page be customized?</p><p style="margin:0;">Yes. Every HTML block can be edited before export.</p></div>
        </div>`
      )
    }
  };

  const template = contentByType[type];

  return {
    id: `${type}-fallback`,
    type,
    title: template.title,
    html: template.html,
    isFallback: true
  };
}

export function buildFallbackLanding(description: string): LandingSection[] {
  const sectionTypes: LandingSectionType[] = [
    "hero",
    "benefits",
    "testimonials",
    "cta",
    "faq"
  ];

  return sectionTypes.map((type) => buildFallbackSection(type, description));
}
