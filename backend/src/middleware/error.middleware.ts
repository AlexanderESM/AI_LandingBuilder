import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import type { ApiErrorResponse } from "../types/api.js";
import { AppError } from "../utils/app-error.js";
import { logger } from "../utils/logger.js";

export function errorMiddleware(
  error: unknown,
  _request: Request,
  response: Response<ApiErrorResponse>,
  _next: NextFunction
) {
  if (error instanceof AppError) {
    logger.warn("Application error", {
      code: error.code,
      statusCode: error.statusCode,
      details: error.details
    });

    response.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
        ...(error.details !== undefined ? { details: error.details } : {})
      }
    });
    return;
  }

  if (error instanceof ZodError) {
    logger.warn("Schema validation failure", {
      issues: error.flatten()
    });

    response.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid request body",
        details: error.flatten()
      }
    });
    return;
  }

  logger.error("Unhandled server error", {
    error:
      error instanceof Error
        ? {
            name: error.name,
            message: error.message,
            stack: error.stack
          }
        : { value: String(error) }
  });

  response.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "Failed to generate landing"
    }
  });
}
