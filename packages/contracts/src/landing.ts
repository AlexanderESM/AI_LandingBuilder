import { z } from "zod";

export const LANDING_SECTION_TYPES = [
  "hero",
  "benefits",
  "testimonials",
  "cta",
  "faq"
] as const;

export const HTML_MAX_LENGTH = 12000;

export const LandingSectionTypeSchema = z.enum(LANDING_SECTION_TYPES);

export const LandingSectionSchema = z.object({
  id: z.string().min(1),
  type: LandingSectionTypeSchema,
  title: z.string().min(1),
  html: z.string().min(1).max(HTML_MAX_LENGTH),
  isFallback: z.boolean().optional()
});

export const GenerateLandingRequestSchema = z.object({
  businessDescription: z
    .string()
    .trim()
    .min(10, "Description is too short")
    .max(2000, "Description is too long")
});

export const GenerateLandingResponseSchema = z.object({
  sections: z.array(LandingSectionSchema).length(5),
  warnings: z.array(z.string())
});

export const AiStructureSectionSchema = z.object({
  type: LandingSectionTypeSchema,
  title: z.string().trim().min(1).max(120)
});

export const AiStructureResponseSchema = z.object({
  sections: z.array(AiStructureSectionSchema).min(1)
});

export type LandingSectionType = z.infer<typeof LandingSectionTypeSchema>;
export type LandingSection = z.infer<typeof LandingSectionSchema>;
export type GenerateLandingRequest = z.infer<typeof GenerateLandingRequestSchema>;
export type GenerateLandingResponse = z.infer<
  typeof GenerateLandingResponseSchema
>;
export type AiStructureResponse = z.infer<typeof AiStructureResponseSchema>;
