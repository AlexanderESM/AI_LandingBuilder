import type { GenerateLandingResponse } from "@ai-landing-builder/contracts";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

const { mockGenerateLanding } = vi.hoisted(() => ({
  mockGenerateLanding: vi.fn<
    (payload: { businessDescription: string }) => Promise<GenerateLandingResponse>
  >()
}));

vi.mock("../api/landingApi", () => ({
  generateLanding: mockGenerateLanding
}));

describe("App", () => {
  beforeEach(() => {
    mockGenerateLanding.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it("shows validation feedback, safe preview placeholders, and disables export for invalid edited html", async () => {
    mockGenerateLanding.mockResolvedValue({
      sections: [
        {
          id: "hero-1",
          type: "hero",
          title: "Hero",
          html: "<section><h1>Valid hero</h1></section>"
        },
        {
          id: "benefits-1",
          type: "benefits",
          title: "Benefits",
          html: "<section><div>Benefits</div></section>"
        },
        {
          id: "testimonials-1",
          type: "testimonials",
          title: "Testimonials",
          html: "<section><div>Testimonials</div></section>"
        },
        {
          id: "cta-1",
          type: "cta",
          title: "CTA",
          html: "<section><div>CTA</div></section>"
        },
        {
          id: "faq-1",
          type: "faq",
          title: "FAQ",
          html: "<section><div>FAQ</div></section>"
        }
      ],
      warnings: []
    });

    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /generate landing/i }));

    await waitFor(() => {
      expect(mockGenerateLanding).toHaveBeenCalledWith({
        businessDescription: "Site for a coffee shop in Amsterdam"
      });
    });

    const exportButton = screen.getByRole("button", { name: /export html/i });
    expect(exportButton.hasAttribute("disabled")).toBe(false);

    const textareas = screen.getAllByRole("textbox");
    const heroEditor = textareas[1];
    await user.clear(heroEditor);
    await user.type(heroEditor, '<section><script>alert("x")</script></section>');

    expect(
      await screen.findByText(/preview uses safe placeholders for invalid blocks/i)
    ).toBeTruthy();
    expect(screen.getByText(/html contains a disallowed tag/i)).toBeTruthy();
    expect(exportButton.hasAttribute("disabled")).toBe(true);

    const iframe = screen.getByTitle(/landing preview/i);
    const srcDoc = iframe.getAttribute("srcdoc") ?? "";
    expect(srcDoc).toContain("Section hidden from preview");
    expect(srcDoc).not.toContain("<script>alert");
  });

  it("shows a client-side validation error for a too-short description", async () => {
    const user = userEvent.setup();
    render(<App />);

    const promptField = screen.getByLabelText(/business description/i);
    await user.clear(promptField);
    await user.type(promptField, "too short");
    await user.click(screen.getByRole("button", { name: /generate landing/i }));

    expect(await screen.findByText(/description is too short/i)).toBeTruthy();
    expect(mockGenerateLanding).not.toHaveBeenCalled();
  });

  it("clears stale warnings when a new request fails", async () => {
    mockGenerateLanding
      .mockResolvedValueOnce({
        sections: [
          {
            id: "hero-1",
            type: "hero",
            title: "Hero",
            html: "<section><h1>Valid hero</h1></section>"
          },
          {
            id: "benefits-1",
            type: "benefits",
            title: "Benefits",
            html: "<section><div>Benefits</div></section>"
          },
          {
            id: "testimonials-1",
            type: "testimonials",
            title: "Testimonials",
            html: "<section><div>Testimonials</div></section>"
          },
          {
            id: "cta-1",
            type: "cta",
            title: "CTA",
            html: "<section><div>CTA</div></section>"
          },
          {
            id: "faq-1",
            type: "faq",
            title: "FAQ",
            html: "<section><div>FAQ</div></section>"
          }
        ],
        warnings: ["Initial warning"]
      })
      .mockRejectedValueOnce(new Error("Backend failed"));

    const user = userEvent.setup();
    render(<App />);

    const generateButton = screen.getByRole("button", { name: /generate landing/i });

    await user.click(generateButton);
    expect(await screen.findByText("Initial warning")).toBeTruthy();

    await user.click(generateButton);

    expect(await screen.findByText("Backend failed")).toBeTruthy();
    expect(screen.queryByText("Initial warning")).toBeNull();
  });

  it("disables repeated generation while a request is in flight", async () => {
    let resolveRequest: ((value: GenerateLandingResponse) => void) | undefined;

    mockGenerateLanding.mockImplementationOnce(
      () =>
        new Promise<GenerateLandingResponse>((resolve) => {
          resolveRequest = resolve;
        })
    );

    const user = userEvent.setup();
    render(<App />);

    const generateButton = screen.getByRole("button", { name: /generate landing/i });
    await user.click(generateButton);

    expect(mockGenerateLanding).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole("button", { name: /generating/i }).hasAttribute("disabled")
    ).toBe(true);

    resolveRequest?.({
      sections: [
        {
          id: "hero-1",
          type: "hero",
          title: "Resolved Hero",
          html: "<section><h1>Resolved result</h1></section>"
        },
        {
          id: "benefits-1",
          type: "benefits",
          title: "Benefits",
          html: "<section><div>Benefits</div></section>"
        },
        {
          id: "testimonials-1",
          type: "testimonials",
          title: "Testimonials",
          html: "<section><div>Testimonials</div></section>"
        },
        {
          id: "cta-1",
          type: "cta",
          title: "CTA",
          html: "<section><div>CTA</div></section>"
        },
        {
          id: "faq-1",
          type: "faq",
          title: "FAQ",
          html: "<section><div>FAQ</div></section>"
        }
      ],
      warnings: ["Resolved warning"]
    });

    await waitFor(() => {
      expect(screen.getByText("Resolved Hero")).toBeTruthy();
      expect(screen.getByText("Resolved warning")).toBeTruthy();
    });
  });

  it("renders a fallback badge when the backend returns fallback sections", async () => {
    mockGenerateLanding.mockResolvedValue({
      sections: [
        {
          id: "hero-1",
          type: "hero",
          title: "Hero",
          html: "<section><h1>Valid hero</h1></section>",
          isFallback: true
        },
        {
          id: "benefits-1",
          type: "benefits",
          title: "Benefits",
          html: "<section><div>Benefits</div></section>"
        },
        {
          id: "testimonials-1",
          type: "testimonials",
          title: "Testimonials",
          html: "<section><div>Testimonials</div></section>"
        },
        {
          id: "cta-1",
          type: "cta",
          title: "CTA",
          html: "<section><div>CTA</div></section>"
        },
        {
          id: "faq-1",
          type: "faq",
          title: "FAQ",
          html: "<section><div>FAQ</div></section>"
        }
      ],
      warnings: ["Fallback used"]
    });

    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /generate landing/i }));

    expect(await screen.findByText("Fallback")).toBeTruthy();
  });
});
