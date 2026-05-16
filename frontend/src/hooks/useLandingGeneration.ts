import {
  GenerateLandingRequestSchema,
  type LandingSection
} from "@ai-landing-builder/contracts";
import { useRef, useState } from "react";
import { generateLanding } from "../api/landingApi";

export function useLandingGeneration() {
  const latestRequestIdRef = useRef(0);
  const [sections, setSections] = useState<LandingSection[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [promptError, setPromptError] = useState<string | null>(null);

  const generateForDescription = async (businessDescription: string) => {
    const parsed = GenerateLandingRequestSchema.safeParse({ businessDescription });

    if (!parsed.success) {
      const promptIssue = parsed.error.flatten().fieldErrors.businessDescription?.[0];
      setPromptError(promptIssue ?? "Invalid business description");
      setError(null);
      return;
    }

    const requestId = latestRequestIdRef.current + 1;
    latestRequestIdRef.current = requestId;

    setIsLoading(true);
    setError(null);
    setPromptError(null);
    setWarnings([]);
    setSections([]);

    try {
      const result = await generateLanding(parsed.data);

      if (latestRequestIdRef.current !== requestId) {
        return;
      }

      setSections(result.sections);
      setWarnings(result.warnings);
    } catch (requestError) {
      if (latestRequestIdRef.current !== requestId) {
        return;
      }

      setSections([]);
      setWarnings([]);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unexpected error while generating landing"
      );
    } finally {
      if (latestRequestIdRef.current === requestId) {
        setIsLoading(false);
      }
    }
  };

  return {
    sections,
    setSections,
    warnings,
    isLoading,
    error,
    promptError,
    generateForDescription
  };
}
