import type {
  GenerateLandingRequest,
  GenerateLandingResponse
} from "@ai-landing-builder/contracts";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

type ApiErrorResponse = {
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
};

export async function generateLanding(
  payload: GenerateLandingRequest
): Promise<GenerateLandingResponse> {
  const response = await fetch(`${API_URL}/api/generate-landing`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    let message = "Failed to generate landing";

    try {
      const json = (await response.json()) as ApiErrorResponse;
      message = json.error?.message ?? message;
    } catch {
      message = await response.text();
    }

    throw new Error(message || "Failed to generate landing");
  }

  return (await response.json()) as GenerateLandingResponse;
}
