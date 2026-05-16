import { Router } from "express";
import { GenerateLandingRequestSchema } from "../schemas/landing.schema.js";
import { generateLanding } from "../services/aiLanding.service.js";
import { AppError } from "../utils/app-error.js";

export const landingRouter = Router();

landingRouter.post("/generate-landing", async (request, response, next) => {
  try {
    const parsed = GenerateLandingRequestSchema.safeParse(request.body);

    if (!parsed.success) {
      next(
        new AppError(400, "VALIDATION_ERROR", "Invalid request body", {
          details: parsed.error.flatten()
        })
      );
      return;
    }

    const result = await generateLanding(parsed.data.businessDescription);
    response.json(result);
  } catch (error) {
    next(
      new AppError(
        502,
        "AI_PROVIDER_ERROR",
        "Failed to generate landing",
        error instanceof Error ? error.message : error
      )
    );
  }
});
