import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../index.js";

describe("POST /api/generate-landing", () => {
  it("returns a validation error for an invalid request body", async () => {
    const app = createApp();

    const response = await request(app)
      .post("/api/generate-landing")
      .send({ businessDescription: "too short" });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid request body",
        details: expect.any(Object)
      }
    });
  });
});
